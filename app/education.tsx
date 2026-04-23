import { Picker } from "@react-native-picker/picker";
import { useForm } from "@tanstack/react-form";
import { useRouter } from "expo-router";
import React from "react";
import {
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { InputField } from "../components/ImputField";
import { NavigationButton } from "../components/NavigationButton";
import { InstitutionalColors } from "../constants/theme";
import { useCVContext } from "../context/CVContext";
import { Education } from "../types/cv.types";
import { createTextValidator } from "../utils/validation";

export default function EducationScreen() {
  const router = useRouter();
  const { cvData, addEducation, deleteEducation } = useCVContext();

  const form = useForm({
    defaultValues: {
      institution: "",
      degree: "",
      field: "",
      graduationYear: "",
    } satisfies Omit<Education, "id">,
    onSubmit: async ({ value }) => {
      if (form.state.errors && Object.keys(form.state.errors).length > 0) {
        Alert.alert("Error", "Por favor corregir los datos");
        return;
      }
      
      const newEducation: Education = {
        id: Date.now().toString(),
        ...value,
      };

      addEducation(newEducation);

      form.reset({
        institution: "",
        degree: "",
        field: "",
        graduationYear: "",
      });

      Alert.alert("Éxito", "Educación agregada correctamente");
    },
  });

  const handleDelete = (id: string) => {
    Alert.alert("Confirmar", "¿Estás seguro de eliminar esta educación?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Eliminar",
        style: "destructive",
        onPress: () => deleteEducation(id),
      },
    ]);
  };

  const getError = (errors: unknown[]) => {
    const first = errors?.[0];
    return typeof first === "string" ? first : undefined;
  };

  const validateInstitution = createTextValidator({
    requiredMessage: "La institución es obligatoria",
    noDigitsMessage: "La institución no debe contener números",
  });

  const validateDegree = createTextValidator({
    requiredMessage: "El título es obligatorio",
    noDigitsMessage: "El título no debe contener números",
  });

  const validateField = createTextValidator({
    requiredMessage: "El área de estudio es obligatoria",
    noDigitsMessage: "El área de estudio no debe contener números",
  });

  const currentYear = new Date().getFullYear();
  const yearOptions = Array.from(
    { length: currentYear - 1950 + 1 },
    (_, index) => String(currentYear - index)
  );

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.sectionTitle}>Agregar Nueva Educación</Text>

        <form.Field
          name="institution"
          validators={{
            onChange: validateInstitution,
          }}
        >
          {(field) => (
            <InputField
              label="Institución *"
              placeholder="Nombre de la universidad/institución"
              value={field.state.value}
              onBlur={field.handleBlur}
              onChangeText={field.handleChange}
              blockDigits
              blockDigitsMessage="La institución no debe contener números"
              error={getError(field.state.meta.errors)}
            />
          )}
        </form.Field>

        <form.Field
          name="degree"
          validators={{
            onChange: validateDegree,
          }}
        >
          {(field) => (
            <InputField
              label="Título/Grado *"
              placeholder="Ej: Licenciatura, Maestría"
              value={field.state.value}
              onBlur={field.handleBlur}
              onChangeText={field.handleChange}
              blockDigits
              blockDigitsMessage="El título no debe contener números"
              error={getError(field.state.meta.errors)}
            />
          )}
        </form.Field>

        <form.Field
          name="field"
          validators={{
            onChange: validateField,
          }}
        >
          {(field) => (
            <InputField
              label="Área de Estudio *"
              placeholder="Ej: Ingeniería en Sistemas"
              value={field.state.value}
              onBlur={field.handleBlur}
              onChangeText={field.handleChange}
              blockDigits
              blockDigitsMessage="El área de estudio no debe contener números"
              error={getError(field.state.meta.errors)}
            />
          )}
        </form.Field>

        <form.Field
          name="graduationYear"
          validators={{
            onChange: ({ value }) => {
              if (!value?.trim()) {
                return "El año de graduación es obligatorio";
              }
              if (!/^\d{4}$/.test(value.trim())) {
                return "El año debe tener 4 dígitos numéricos";
              }
              if (Number(value) > currentYear) {
                return "El año de graduación no puede ser futuro";
              }
              return undefined;
            },
          }}
        >
          {(field) => (
            <View style={styles.fieldContainer}>
              <Text style={styles.fieldLabel}>Año de Graduación *</Text>

              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={field.state.value || ""}
                  onValueChange={(itemValue) => field.handleChange(String(itemValue))}
                  onBlur={field.handleBlur}
                >
                  <Picker.Item label="Selecciona un año" value="" />
                  {yearOptions.map((year) => (
                    <Picker.Item key={year} label={year} value={year} />
                  ))}
                </Picker>
              </View>

              {getError(field.state.meta.errors) && (
                <Text style={styles.errorText}>{getError(field.state.meta.errors)}</Text>
              )}
            </View>
          )}
        </form.Field>

        <NavigationButton title="Agregar Educación" onPress={() => form.handleSubmit()} />

        {cvData.education.length > 0 && (
          <>
            <Text style={styles.listTitle}>Educación Agregada</Text>
            {cvData.education.map((edu) => (
              <View key={edu.id} style={styles.card}>
                <View style={styles.cardContent}>
                  <Text style={styles.cardTitle}>{edu.degree}</Text>
                  <Text style={styles.cardSubtitle}>{edu.field}</Text>
                  <Text style={styles.cardInstitution}>{edu.institution}</Text>
                  <Text style={styles.cardDate}>{edu.graduationYear}</Text>
                </View>
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => handleDelete(edu.id)}
                >
                  <Text style={styles.deleteButtonText}>✕</Text>
                </TouchableOpacity>
              </View>
            ))}
          </>
        )}

        <NavigationButton
          title="Volver"
          onPress={() => router.back()}
          variant="secondary"
          style={{ marginTop: 16 }}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: InstitutionalColors.background,
  },
  content: {
    padding: 20,
  },
  fieldContainer: {
    marginBottom: 16,
  },
  fieldLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 8,
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    backgroundColor: "#fff",
  },
  errorText: {
    color: "#e74c3c",
    fontSize: 12,
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: InstitutionalColors.primary,
    marginBottom: 16,
  },
  listTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: InstitutionalColors.primary,
    marginTop: 24,
    marginBottom: 12,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    flexDirection: "row",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  cardContent: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: InstitutionalColors.primary,
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 14,
    color: "#7f8c8d",
    marginBottom: 4,
  },
  cardInstitution: {
    fontSize: 14,
    color: "#95a5a6",
    marginBottom: 2,
  },
  cardDate: {
    fontSize: 12,
    color: "#95a5a6",
  },
  deleteButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#e74c3c",
    justifyContent: "center",
    alignItems: "center",
  },
  deleteButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
});
