import { useCVContext } from "@/context/CVContext";
import { Asset } from "expo-asset";
// Se usa la API legacy de FileSystem para copiar y guardar el PDF con nombre personalizado.
import * as FileSystem from "expo-file-system/legacy";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import React, { useState } from "react";
import { Alert, Modal, Platform, StyleSheet, Text, View } from "react-native";
import { CVPreview } from "../components/CVPreview";
import { InputField } from "../components/ImputField";
import { NavigationButton } from "../components/NavigationButton";
import { InstitutionalColors } from "../constants/theme";
import { generateCvPdfHtml } from "../utils/pdf";

type PdfAction = "export" | "share";

export default function PreviewScreen() {
  const { cvData } = useCVContext();
  const [isNameModalVisible, setIsNameModalVisible] = useState(false);
  const [pendingAction, setPendingAction] = useState<PdfAction | null>(null);
  const [pdfName, setPdfName] = useState("habilidades-tecnicas");
  const [pdfNameError, setPdfNameError] = useState("");

  const userName = cvData.personalInfo.fullName || "CV";

  const sanitizeFileName = (value: string) =>
    value
      .trim()
      .replace(/[^a-zA-Z0-9-_ ]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .toLowerCase();

  const buildPdfHtml = async () => {
    const logoAsset = Asset.fromModule(require("../assets/images/epn.png"));
    await logoAsset.downloadAsync();
    const legacyFileSystem = FileSystem as unknown as {
      cacheDirectory: string | null;
      downloadAsync: (url: string, fileUri: string) => Promise<{ uri: string }>;
    };

    const candidateUris = [logoAsset.localUri, logoAsset.uri].filter(
      (uri): uri is string => Boolean(uri)
    );

    let logoDataUri = "";
    for (const uri of candidateUris) {
      try {
        const logoBase64 = await FileSystem.readAsStringAsync(uri, {
          encoding: FileSystem.EncodingType.Base64,
        });
        logoDataUri = `data:image/png;base64,${logoBase64}`;
        break;
      } catch {
        // Try next uri candidate.
      }
    }

    if (!logoDataUri && logoAsset.uri && legacyFileSystem.cacheDirectory) {
      try {
        const cachedLogoUri = `${legacyFileSystem.cacheDirectory}epn-logo-pdf.png`;
        const downloaded = await legacyFileSystem.downloadAsync(
          logoAsset.uri,
          cachedLogoUri
        );
        const logoBase64 = await FileSystem.readAsStringAsync(downloaded.uri, {
          encoding: FileSystem.EncodingType.Base64,
        });
        logoDataUri = `data:image/png;base64,${logoBase64}`;
      } catch {
        // Leave empty and use visual fallback.
      }
    }

    return generateCvPdfHtml({
      cvData,
      userName,
      logoDataUri,
    });
  };

  const createNamedPdf = async (name: string) => {
    const html = await buildPdfHtml();
    const { uri: tempUri } = await Print.printToFileAsync({ html });
    const sanitizedName = sanitizeFileName(name) || "cv";
    const fileName = `${sanitizedName}.pdf`;
    const legacyFileSystem = FileSystem as unknown as {
      documentDirectory: string | null;
      copyAsync: (options: { from: string; to: string }) => Promise<void>;
    };

    const baseDirectory = legacyFileSystem.documentDirectory ?? "";
    const outputUri = `${baseDirectory}${fileName}`;

    if (!baseDirectory) {
      throw new Error("No se encontró un directorio de documentos disponible.");
    }

    await legacyFileSystem.copyAsync({
      from: tempUri,
      to: outputUri,
    });

    return outputUri;
  };

  const savePdfToAndroidFolder = async (pdfUri: string, fileName: string) => {
    const storageAccessFramework = FileSystem.StorageAccessFramework as {
      requestDirectoryPermissionsAsync: () => Promise<{
        granted: boolean;
        directoryUri?: string;
      }>;
      createFileAsync: (
        directoryUri: string,
        fileName: string,
        mimeType: string
      ) => Promise<string>;
      readAsStringAsync: (
        uri: string,
        options?: { encoding?: FileSystem.EncodingType }
      ) => Promise<string>;
      writeAsStringAsync: (
        uri: string,
        contents: string,
        options?: { encoding?: FileSystem.EncodingType }
      ) => Promise<void>;
    };

    const permission = await storageAccessFramework.requestDirectoryPermissionsAsync();

    if (!permission.granted || !permission.directoryUri) {
      throw new Error("No se otorgó permiso para guardar el archivo.");
    }

    const destinationUri = await storageAccessFramework.createFileAsync(
      permission.directoryUri,
      fileName,
      "application/pdf"
    );

    const pdfBase64 = await storageAccessFramework.readAsStringAsync(pdfUri, {
      encoding: FileSystem.EncodingType.Base64,
    });

    await storageAccessFramework.writeAsStringAsync(destinationUri, pdfBase64, {
      encoding: FileSystem.EncodingType.Base64,
    });

    return destinationUri;
  };

  const openNameModal = (action: PdfAction) => {
    const hasAnyCvData =
      Boolean(cvData.personalInfo.fullName) ||
      Boolean(cvData.personalInfo.summary) ||
      cvData.experiences.length > 0 ||
      cvData.education.length > 0 ||
      cvData.skills.length > 0;

    if (!hasAnyCvData) {
      Alert.alert("Sin datos", "Completa al menos una sección del CV para generar el PDF.");
      return;
    }

    setPendingAction(action);
    setPdfName(`${userName}-cv`);
    setPdfNameError("");
    setIsNameModalVisible(true);
  };

  const closeNameModal = () => {
    setIsNameModalVisible(false);
    setPendingAction(null);
    setPdfNameError("");
  };

  const handlePdfAction = async () => {
    const trimmedName = pdfName.trim();

    if (!trimmedName) {
      setPdfNameError("Ingresa un nombre para el archivo PDF.");
      return;
    }

    try {
      const uri = await createNamedPdf(trimmedName);
      const fileName = `${sanitizeFileName(trimmedName) || "cv"}.pdf`;

      if (pendingAction === "export" && Platform.OS === "android") {
        const savedUri = await savePdfToAndroidFolder(uri, fileName);
        Alert.alert("PDF guardado", `Se guardó en la carpeta seleccionada: ${savedUri}`);
        closeNameModal();
        return;
      }

      if (pendingAction === "share") {
        const canShare = await Sharing.isAvailableAsync();

        if (canShare) {
          await Sharing.shareAsync(uri, {
            mimeType: "application/pdf",
            dialogTitle: "Compartir PDF de CV",
            UTI: "com.adobe.pdf",
          });
          closeNameModal();
          return;
        }
      }

      Alert.alert("PDF generado", `El archivo se guardó en: ${uri}`);
      closeNameModal();
    } catch {
      Alert.alert("Error", "No fue posible generar o compartir el PDF.");
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.previewContainer}>
        <CVPreview cvData={cvData} />
      </View>

      <View style={styles.actionsBar}>
        <NavigationButton
          title="Exportar PDF"
          onPress={() => openNameModal("export")}
          style={styles.actionButton}
        />
        <NavigationButton
          title="Compartir PDF"
          onPress={() => openNameModal("share")}
          variant="secondary"
          style={styles.actionButton}
        />
      </View>

      <Modal
        visible={isNameModalVisible}
        transparent
        animationType="fade"
        onRequestClose={closeNameModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Nombre del PDF</Text>
            <InputField
              label="Archivo"
              placeholder="mi-cv"
              value={pdfName}
              onChangeText={(value) => {
                setPdfName(value);
                if (pdfNameError) {
                  setPdfNameError("");
                }
              }}
              error={pdfNameError}
            />
            <NavigationButton title="Continuar" onPress={handlePdfAction} />
            <NavigationButton
              title="Cancelar"
              onPress={closeNameModal}
              variant="secondary"
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: InstitutionalColors.background,
  },
  previewContainer: {
    flex: 1,
    paddingBottom: 110,
  },
  actionsBar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 12,
    paddingTop: 8,
    paddingBottom: 14,
    flexDirection: "row",
    backgroundColor: InstitutionalColors.background,
    borderTopWidth: 1,
    borderTopColor: "#e5e7eb",
  },
  actionButton: {
    flex: 1,
    marginHorizontal: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
    justifyContent: "center",
    padding: 16,
  },
  modalContent: {
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: InstitutionalColors.primary,
    marginBottom: 12,
  },
});