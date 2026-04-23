import DateTimePicker, { DateTimePickerAndroid } from "@react-native-community/datetimepicker";
import { useForm } from "@tanstack/react-form";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
    Alert,
    Keyboard,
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
import { Experience } from "../types/cv.types";
import { createTextValidator } from "../utils/validation";

export default function ExperienceScreen() {
  const router = useRouter();
  const { cvData, addExperience, deleteExperience } = useCVContext();
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);

  const todayAtMidnight = new Date();
  todayAtMidnight.setHours(0, 0, 0, 0);
  const yesterdayAtMidnight = new Date(todayAtMidnight);
  yesterdayAtMidnight.setDate(yesterdayAtMidnight.getDate() - 1);

  const form = useForm({
    defaultValues: {
      company: "",
      position: "",
      startDate: "",
      endDate: "",
      description: "",
    } satisfies Omit<Experience, "id">,
    onSubmit: async ({ value }) => {
      if (form.state.errors && Object.keys(form.state.errors).length > 0) {
        Alert.alert("Error", "Por favor corregir los datos");
        return;
      }

      const newExperience: Experience = {
        id: Date.now().toString(),
        ...value,
      };

      addExperience(newExperience);

      form.reset({
        company: "",
        position: "",
        startDate: "",
        endDate: "",
        description: "",
      });

      Alert.alert("Éxito", "Experiencia agregada correctamente");
    },
  });

  const handleDelete = (id: string) => {
    Alert.alert("Confirmar", "¿Estás seguro de eliminar esta experiencia?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Eliminar",
        style: "destructive",
        onPress: () => deleteExperience(id),
      },
    ]);
  };

  const formatDate = (date: Date) => {
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const parseDate = (value: string) => {
    if (!value) {
      return new Date();
    }

    const [day, month, year] = value.split("/").map(Number);
    if (!day || !month || !year) {
      return new Date();
    }

    return new Date(year, month - 1, day);
  };

  const getStartPickerValue = (currentValue: string) => {
    const parsedDate = parseDate(currentValue);

    if (parsedDate.getTime() >= todayAtMidnight.getTime()) {
      return yesterdayAtMidnight;
    }

    return parsedDate;
  };

  const openStartPicker = (
    currentValue: string,
    onChange: (value: string) => void
  ) => {
    Keyboard.dismiss();

    if (Platform.OS === "android") {
      DateTimePickerAndroid.open({
        value: getStartPickerValue(currentValue),
        mode: "date",
        display: "calendar",
        maximumDate: yesterdayAtMidnight,
        onChange: (event, selectedDate) => {
          if (event.type === "set" && selectedDate) {
            if (selectedDate.getTime() >= todayAtMidnight.getTime()) {
              return;
            }

            onChange(formatDate(selectedDate));
          }
        },
      });
      return;
    }

    setShowStartPicker(true);
  };

  const openEndPicker = (
    currentValue: string,
    onChange: (value: string) => void
  ) => {
    Keyboard.dismiss();

    if (Platform.OS === "android") {
      DateTimePickerAndroid.open({
        value: parseDate(currentValue),
        mode: "date",
        display: "calendar",
        maximumDate: todayAtMidnight,
        onChange: (event, selectedDate) => {
          if (event.type === "set" && selectedDate) {
            onChange(formatDate(selectedDate));
          }
        },
      });
      return;
    }

    setShowEndPicker(true);
  };

  const getError = (errors: unknown[]) => {
    const first = errors?.[0];
    return typeof first === "string" ? first : undefined;
  };

  const validateCompany = createTextValidator({
    requiredMessage: "La empresa es obligatoria",
    noDigitsMessage: "La empresa no debe contener números",
  });

  const validatePosition = createTextValidator({
    requiredMessage: "El cargo es obligatorio",
    noDigitsMessage: "El cargo no debe contener números",
  });

  const validateDescription = createTextValidator({
    requiredMessage: "La descripción es obligatoria",
  });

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
        <Text style={styles.sectionTitle}>Agregar Nueva Experiencia</Text>

        <form.Field
          name="company"
          validators={{
            onChange: validateCompany,
          }}
        >
          {(field) => (
            <InputField
              label="Empresa *"
              placeholder="Nombre de la empresa"
              value={field.state.value}
              onBlur={field.handleBlur}
              onChangeText={field.handleChange}
              blockDigits
              blockDigitsMessage="La empresa no debe contener números"
              error={getError(field.state.meta.errors)}
            />
          )}
        </form.Field>

        <form.Field
          name="position"
          validators={{
            onChange: validatePosition,
          }}
        >
          {(field) => (
            <InputField
              label="Cargo *"
              placeholder="Tu posición"
              value={field.state.value}
              onBlur={field.handleBlur}
              onChangeText={field.handleChange}
              blockDigits
              blockDigitsMessage="El cargo no debe contener números"
              error={getError(field.state.meta.errors)}
            />
          )}
        </form.Field>

        <form.Field
          name="startDate"
          validators={{
            onChangeListenTo: ["endDate"],
            onChange: ({ value, fieldApi }) => {
              if (!value?.trim()) {
                return "La fecha de inicio es obligatoria";
              }

              const startDate = parseDate(value);
              const today = new Date();
              const todayMidnight = new Date(
                today.getFullYear(),
                today.getMonth(),
                today.getDate()
              );

              if (startDate.getTime() >= todayMidnight.getTime()) {
                return "La fecha de inicio debe ser anterior a la fecha actual";
              }

              const endDateValue = fieldApi.form.getFieldValue("endDate");
              if (!endDateValue) {
                return undefined;
              }

              const endDate = parseDate(endDateValue);
              if (startDate.getTime() > endDate.getTime()) {
                return "La fecha de inicio no puede ser mayor que la fecha fin";
              }

              return undefined;
            },
          }}
        >
          {(field) => (
            <View style={styles.fieldContainer}>
              <Text style={styles.fieldLabel}>Fecha de Inicio *</Text>
              <TouchableOpacity
                style={styles.dateInput}
                onPress={() => openStartPicker(field.state.value, field.handleChange)}
                onBlur={field.handleBlur}
              >
                <Text
                  style={
                    field.state.value ? styles.dateText : styles.datePlaceholder
                  }
                >
                  {field.state.value || "Selecciona una fecha"}
                </Text>
              </TouchableOpacity>

              {showStartPicker && Platform.OS === "ios" && (
                <DateTimePicker
                  value={getStartPickerValue(field.state.value)}
                  mode="date"
                  display="inline"
                  maximumDate={yesterdayAtMidnight}
                  onChange={(_, selectedDate) => {
                    if (selectedDate && selectedDate.getTime() < todayAtMidnight.getTime()) {
                      field.handleChange(formatDate(selectedDate));
                    }
                  }}
                />
              )}

              {showStartPicker && Platform.OS === "ios" && (
                <TouchableOpacity
                  style={styles.closePickerButton}
                  onPress={() => setShowStartPicker(false)}
                >
                  <Text style={styles.closePickerText}>Cerrar calendario</Text>
                </TouchableOpacity>
              )}

              {getError(field.state.meta.errors) && (
                <Text style={styles.errorText}>{getError(field.state.meta.errors)}</Text>
              )}
            </View>
          )}
        </form.Field>

        <form.Field
          name="endDate"
          validators={{
            onChangeListenTo: ["startDate"],
            onChange: ({ value, fieldApi }) => {
              if (!value) {
                return undefined;
              }

              const endDate = parseDate(value);
              if (endDate.getTime() > todayAtMidnight.getTime()) {
                return "La fecha fin no puede ser mayor que la fecha actual";
              }

              const startDateValue = fieldApi.form.getFieldValue("startDate");
              if (!startDateValue) {
                return undefined;
              }

              const startDate = parseDate(startDateValue);

              return endDate.getTime() > startDate.getTime()
                ? undefined
                : "La fecha fin debe ser mayor que la fecha inicio";
            },
          }}
        >
          {(field) => (
            <View style={styles.fieldContainer}>
              <Text style={styles.fieldLabel}>Fecha de Fin</Text>

              <TouchableOpacity
                style={styles.dateInput}
                onPress={() => openEndPicker(field.state.value, field.handleChange)}
                onBlur={field.handleBlur}
              >
                <Text
                  style={
                    field.state.value ? styles.dateText : styles.datePlaceholder
                  }
                >
                  {field.state.value || "Selecciona una fecha"}
                </Text>
              </TouchableOpacity>

              {showEndPicker && Platform.OS === "ios" && (
                <DateTimePicker
                  value={parseDate(field.state.value)}
                  mode="date"
                  display="inline"
                  maximumDate={todayAtMidnight}
                  onChange={(_, selectedDate) => {
                    if (selectedDate) {
                      field.handleChange(formatDate(selectedDate));
                    }
                  }}
                />
              )}

              {showEndPicker && Platform.OS === "ios" && (
                <TouchableOpacity
                  style={styles.closePickerButton}
                  onPress={() => setShowEndPicker(false)}
                >
                  <Text style={styles.closePickerText}>Cerrar calendario</Text>
                </TouchableOpacity>
              )}

              {getError(field.state.meta.errors) && (
                <Text style={styles.errorText}>{getError(field.state.meta.errors)}</Text>
              )}
            </View>
          )}
        </form.Field>

        <form.Field
          name="description"
          validators={{
            onChange: validateDescription,
          }}
        >
          {(field) => (
            <InputField
              label="Descripción *"
              placeholder="Describe tus responsabilidades y logros..."
              value={field.state.value}
              onBlur={field.handleBlur}
              onChangeText={field.handleChange}
              multiline
              numberOfLines={4}
              style={{ height: 100, textAlignVertical: "top" }}
              error={getError(field.state.meta.errors)}
            />
          )}
        </form.Field>

        <NavigationButton title="Agregar Experiencia" onPress={() => form.handleSubmit()} />

        {cvData.experiences.length > 0 && (
          <>
            <Text style={styles.listTitle}>Experiencias Agregadas</Text>
            {cvData.experiences.map((exp) => (
              <View key={exp.id} style={styles.card}>
                <View style={styles.cardContent}>
                  <Text style={styles.cardTitle}>{exp.position}</Text>
                  <Text style={styles.cardSubtitle}>{exp.company}</Text>
                  <Text style={styles.cardDate}>
                    {exp.startDate} - {exp.endDate || "-"}
                  </Text>
                </View>
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => handleDelete(exp.id)}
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
  dateInput: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
    backgroundColor: "#fff",
  },
  dateText: {
    fontSize: 16,
    color: "#333",
  },
  datePlaceholder: {
    fontSize: 16,
    color: "#999",
  },
  errorText: {
    color: "#e74c3c",
    fontSize: 12,
    marginTop: 4,
  },
  closePickerButton: {
    alignSelf: "flex-start",
    marginTop: 8,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 6,
    backgroundColor: "#ecf0f1",
  },
  closePickerText: {
    color: InstitutionalColors.primary,
    fontSize: 13,
    fontWeight: "600",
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
