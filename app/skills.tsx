import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import React, { useState } from "react";
import {
    Image,
    Modal,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from "react-native";
import { InputField } from "../components/ImputField";
import { NavigationButton } from "../components/NavigationButton";
import { InstitutionalColors } from "../constants/theme";
import { useCVContext } from "../context/CVContext";
import { SkillLevel } from "../types/cv.types";
import { createTextValidator } from "../utils/validation";

const DEFAULT_CATEGORY = "General";

const LEVELS: SkillLevel[] = ["Básico", "Intermedio", "Avanzado", "Experto"];

interface SkillFormState {
  name: string;
  level: SkillLevel;
}

const initialFormState: SkillFormState = {
  name: "",
  level: "Básico",
};

export default function SkillsScreen() {
  const { cvData, addSkill, deleteSkill } = useCVContext();
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [formData, setFormData] = useState<SkillFormState>(initialFormState);
  const [nameError, setNameError] = useState("");

  const userName = cvData.personalInfo.fullName || "CV";
  const validateSkillName = createTextValidator({
    requiredMessage: "El nombre de la habilidad es obligatorio",
    noDigitsMessage: "El nombre de la habilidad no debe contener números",
  });

  const openModal = () => {
    setFormData(initialFormState);
    setNameError("");
    setIsModalVisible(true);
  };

  const closeModal = () => {
    setIsModalVisible(false);
  };

  const handleSaveSkill = () => {
    const validationError = validateSkillName({ value: formData.name });

    if (validationError) {
      setNameError(validationError);
      return;
    }

    setNameError("");

    addSkill({
      id: Date.now().toString(),
      name: formData.name.trim(),
      category: DEFAULT_CATEGORY,
      level: formData.level,
    });

    closeModal();
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Image
            source={require("../assets/images/epn.png")}
            style={styles.logo}
            resizeMode="contain"
          />
          <Text style={styles.userName}>{userName}</Text>
        </View>

        <ScrollView
          style={styles.body}
          contentContainerStyle={styles.bodyContent}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.title}>Habilidades Tecnicas</Text>

          {cvData.skills.length === 0 ? (
            <View style={styles.emptyCard}>
              <MaterialIcons
                name="psychology"
                size={34}
                color={InstitutionalColors.icon}
              />
              <Text style={styles.emptyText}>
                Aun no has agregado habilidades tecnicas.
              </Text>
            </View>
          ) : (
            cvData.skills.map((skill) => (
              <View key={skill.id} style={styles.skillCard}>
                <View style={styles.skillMeta}>
                  <Text style={styles.skillName}>{skill.name}</Text>
                  <Text style={styles.skillLevel}>{skill.level}</Text>
                </View>
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => deleteSkill(skill.id)}
                  accessibilityLabel={`Eliminar ${skill.name}`}
                >
                  <MaterialIcons name="delete-outline" size={20} color="#fff" />
                </TouchableOpacity>
              </View>
            ))
          )}
        </ScrollView>

        <TouchableOpacity
          style={styles.fab}
          onPress={openModal}
          accessibilityLabel="Agregar habilidad"
        >
          <MaterialIcons name="add" size={30} color="#fff" />
        </TouchableOpacity>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Escuela Politecnica Nacional</Text>
        </View>
      </View>

      <Modal
        visible={isModalVisible}
        animationType="slide"
        transparent
        onRequestClose={closeModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Agregar Habilidad</Text>

            <InputField
              label="Nombre de la habilidad *"
              placeholder="Ej: React Native"
              value={formData.name}
              blockDigits
              blockDigitsMessage="El nombre de la habilidad no debe contener números"
              onChangeText={(value) => {
                setFormData((prev) => ({ ...prev, name: value }));
                const validationError = validateSkillName({ value });
                if (validationError) {
                  setNameError(validationError);
                  return;
                }
                if (nameError) {
                  setNameError("");
                }
              }}
              error={nameError}
            />

            <Text style={styles.fieldLabel}>Nivel</Text>
            <View style={styles.levelGrid}>
              {LEVELS.map((level) => {
                const selected = formData.level === level;
                return (
                  <TouchableOpacity
                    key={level}
                    style={[styles.levelButton, selected && styles.levelButtonSelected]}
                    onPress={() =>
                      setFormData((prev) => ({ ...prev, level }))
                    }
                  >
                    <Text
                      style={[
                        styles.levelText,
                        selected && styles.levelTextSelected,
                      ]}
                    >
                      {level}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <NavigationButton title="Guardar" onPress={handleSaveSkill} />
            <NavigationButton
              title="Cancelar"
              onPress={closeModal}
              variant="secondary"
            />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: InstitutionalColors.primary,
  },
  container: {
    flex: 1,
    backgroundColor: InstitutionalColors.background,
  },
  header: {
    backgroundColor: InstitutionalColors.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  logo: {
    width: 56,
    height: 56,
  },
  userName: {
    color: InstitutionalColors.textOnDark,
    fontSize: 16,
    fontWeight: "600",
    maxWidth: "65%",
    textAlign: "right",
  },
  body: {
    flex: 1,
    backgroundColor: InstitutionalColors.background,
  },
  bodyContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 92,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: InstitutionalColors.primary,
    marginBottom: 14,
  },
  emptyCard: {
    backgroundColor: InstitutionalColors.card,
    borderRadius: 14,
    padding: 20,
    alignItems: "center",
    gap: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  emptyText: {
    color: "#5d6880",
    textAlign: "center",
    lineHeight: 20,
  },
  skillCard: {
    backgroundColor: InstitutionalColors.card,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 1,
  },
  skillMeta: {
    flex: 1,
    paddingRight: 8,
  },
  skillName: {
    fontSize: 16,
    fontWeight: "700",
    color: InstitutionalColors.primary,
    marginBottom: 2,
  },
  skillLevel: {
    fontSize: 13,
    color: "#29406e",
    fontWeight: "600",
  },
  deleteButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#e74c3c",
    justifyContent: "center",
    alignItems: "center",
  },
  fab: {
    position: "absolute",
    right: 24,
    bottom: 72,
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: InstitutionalColors.primary,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  footer: {
    backgroundColor: InstitutionalColors.primary,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  footerText: {
    color: InstitutionalColors.textOnDark,
    textAlign: "center",
    fontSize: 13,
    fontWeight: "600",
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
  fieldLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 8,
  },
  levelGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  levelButton: {
    width: "48.5%",
    borderWidth: 1,
    borderColor: "#d0d7e2",
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
    marginBottom: 10,
    backgroundColor: "#f9fafb",
  },
  levelButtonSelected: {
    borderColor: InstitutionalColors.primary,
    backgroundColor: "#eaf0fb",
  },
  levelText: {
    color: "#4b5563",
    fontWeight: "600",
  },
  levelTextSelected: {
    color: InstitutionalColors.primary,
  },
});
