// Reemplazar los InputField de startDate y endDate por DatePicker
// NO usar TextInput para fechas, usar TouchableOpacity que abre DateTimePicker
// Al tocar el campo se abre el calendario nativo del celular
// Mostrar la fecha seleccionada en formato dd/mm/yyyy
// Usar useState para controlar showStartPicker y showEndPicker
// Agregar un Switch para marcar endDate como "Actual"
// Mantener React Hook Form Controller para los demás campos
import DateTimePicker, {
  DateTimePickerAndroid,
} from "@react-native-community/datetimepicker";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { Controller, useForm } from "react-hook-form";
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

export default function ExperienceScreen() {
  const router = useRouter();
  const { cvData, addExperience, deleteExperience } = useCVContext();
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);

  const {
    control,
    handleSubmit,
    getValues,
    reset,
    formState: { errors },
  } = useForm<Omit<Experience, "id">>({
    mode: "onChange",
    defaultValues: {
      company: "",
      position: "",
      startDate: "",
      endDate: "",
      description: "",
    },
  });

  const handleAdd = (formData: Omit<Experience, "id">) => {
    const newExperience: Experience = {
      id: Date.now().toString(),
      ...formData,
    };

    addExperience(newExperience);

    // Limpiar formulario
    reset({
      company: "",
      position: "",
      startDate: "",
      endDate: "",
      description: "",
    });

    Alert.alert("Éxito", "Experiencia agregada correctamente");
  };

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

  const openStartPicker = (
    currentValue: string,
    onChange: (value: string) => void
  ) => {
    Keyboard.dismiss();

    if (Platform.OS === "android") {
      DateTimePickerAndroid.open({
        value: parseDate(currentValue),
        mode: "date",
        display: "calendar",
        onChange: (event, selectedDate) => {
          if (event.type === "set" && selectedDate) {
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

        <Controller
          control={control}
          name="company"
          rules={{
            required: "La empresa es obligatoria",
          }}
          render={({ field: { onChange, onBlur, value } }) => (
            <InputField
              label="Empresa *"
              placeholder="Nombre de la empresa"
              value={value}
              onBlur={onBlur}
              onChangeText={onChange}
              error={errors.company?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="position"
          rules={{
            required: "El cargo es obligatorio",
          }}
          render={({ field: { onChange, onBlur, value } }) => (
            <InputField
              label="Cargo *"
              placeholder="Tu posición"
              value={value}
              onBlur={onBlur}
              onChangeText={onChange}
              error={errors.position?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="startDate"
          rules={{
            required: "La fecha de inicio es obligatoria",
            validate: (value) => {
              if (!value) {
                return true;
              }

              const startDate = parseDate(value);
              const today = new Date();
              const todayAtMidnight = new Date(
                today.getFullYear(),
                today.getMonth(),
                today.getDate()
              );

              return (
                startDate.getTime() !== todayAtMidnight.getTime() ||
                "La fecha de inicio no puede ser la fecha actual"
              );
            },
          }}
          render={({ field: { onChange, onBlur, value } }) => (
            <View style={styles.fieldContainer}>
              <Text style={styles.fieldLabel}>Fecha de Inicio *</Text>
              <TouchableOpacity
                style={styles.dateInput}
                onPress={() => openStartPicker(value, onChange)}
                onBlur={onBlur}
              >
                <Text style={value ? styles.dateText : styles.datePlaceholder}>
                  {value || "Selecciona una fecha"}
                </Text>
              </TouchableOpacity>

              {showStartPicker && Platform.OS === "ios" && (
                <DateTimePicker
                  value={parseDate(value)}
                  mode="date"
                  display="inline"
                  onChange={(_, selectedDate) => {
                    if (selectedDate) {
                      onChange(formatDate(selectedDate));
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

              {errors.startDate?.message && (
                <Text style={styles.errorText}>{errors.startDate.message}</Text>
              )}
            </View>
          )}
        />

        <Controller
          control={control}
          name="endDate"
          rules={{
            validate: (value) => {
              if (!value) {
                return true;
              }

              const startDateValue = getValues("startDate");
              if (!startDateValue) {
                return true;
              }

              const startDate = parseDate(startDateValue);
              const endDate = parseDate(value);

              return (
                endDate.getTime() > startDate.getTime() ||
                "La fecha fin debe ser mayor que la fecha inicio"
              );
            },
          }}
          render={({ field: { onChange, onBlur, value } }) => (
            <View style={styles.fieldContainer}>
              <Text style={styles.fieldLabel}>Fecha de Fin</Text>

              <TouchableOpacity
                style={styles.dateInput}
                onPress={() => openEndPicker(value, onChange)}
                onBlur={onBlur}
              >
                <Text style={value ? styles.dateText : styles.datePlaceholder}>
                  {value || "Selecciona una fecha"}
                </Text>
              </TouchableOpacity>

              {showEndPicker && Platform.OS === "ios" && (
                <DateTimePicker
                  value={parseDate(value)}
                  mode="date"
                  display="inline"
                  onChange={(_, selectedDate) => {
                    if (selectedDate) {
                      onChange(formatDate(selectedDate));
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

              {errors.endDate?.message && (
                <Text style={styles.errorText}>{errors.endDate.message}</Text>
              )}
            </View>
          )}
        />

        <Controller
          control={control}
          name="description"
          rules={{
            required: "La descripción es obligatoria",
            minLength: {
              value: 10,
              message: "La descripción debe tener al menos 10 caracteres",
            },
          }}
          render={({ field: { onChange, onBlur, value } }) => (
            <InputField
              label="Descripción"
              placeholder="Describe tus responsabilidades y logros..."
              value={value}
              onBlur={onBlur}
              onChangeText={onChange}
              multiline
              numberOfLines={4}
              style={{ height: 100, textAlignVertical: "top" }}
              error={errors.description?.message}
            />
          )}
        />

        <NavigationButton
          title="Agregar Experiencia"
          onPress={handleSubmit(handleAdd)}
        />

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