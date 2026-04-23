import { useForm } from "@tanstack/react-form";
import { useRouter } from "expo-router";
import React, { useEffect } from "react";
import {
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
} from "react-native";
import { InputField } from "../components/ImputField";
import { NavigationButton } from "../components/NavigationButton";
import { InstitutionalColors } from "../constants/theme";
import { useCVContext } from "../context/CVContext";
import { createTextValidator } from "../utils/validation";

export default function PersonalInfoScreen() {
  const router = useRouter();
  const { cvData, updatePersonalInfo } = useCVContext();

  const form = useForm({
    defaultValues: cvData.personalInfo,
    onSubmit: async ({ value }) => {
      if (form.state.errors && Object.keys(form.state.errors).length > 0) {
        Alert.alert("Error", "Por favor corregir los datos");
        return;
      }
      
      updatePersonalInfo(value);
      Alert.alert("Éxito", "Información personal guardada.", [
        { text: "OK", onPress: () => router.back() },
      ]);
    },
  });

  useEffect(() => {
    form.reset(cvData.personalInfo);
  }, [cvData.personalInfo, form]);

  const getError = (errors: unknown[]) => {
    const first = errors?.[0];
    return typeof first === "string" ? first : undefined;
  };

  const validateName = createTextValidator({
    requiredMessage: "El nombre es obligatorio",
    minLength: 2,
    minLengthMessage: "El nombre debe tener al menos 2 caracteres",
    noDigitsMessage: "El nombre no debe contener números",
  });

  const validateLocation = createTextValidator({
    requiredMessage: "La ubicación es obligatoria",
    noDigitsMessage: "La ubicación no debe contener números",
  });

  const validateSummary = createTextValidator({
    requiredMessage: "El resumen es obligatorio",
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
        <form.Field
          name="fullName"
          validators={{
            onChange: validateName,
          }}
        >
          {(field) => (
            <InputField
              label="Nombre Completo*"
              placeholder="Juan Perez"
              value={field.state.value}
              onBlur={field.handleBlur}
              onChangeText={field.handleChange}
              blockDigits
              blockDigitsMessage="El nombre no debe contener números"
              error={getError(field.state.meta.errors)}
            />
          )}
        </form.Field>

        <form.Field
          name="email"
          validators={{
            onChange: ({ value }) => {
              if (!value?.trim()) {
                return "El email es obligatorio";
              }
              if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) {
                return "Ingresa un email válido";
              }
              return undefined;
            },
          }}
        >
          {(field) => (
            <InputField
              label="Email*"
              placeholder="juan@gmail.com"
              value={field.state.value}
              onBlur={field.handleBlur}
              onChangeText={field.handleChange}
              keyboardType="email-address"
              autoCapitalize="none"
              error={getError(field.state.meta.errors)}
            />
          )}
        </form.Field>

        <form.Field
          name="phone"
          validators={{
            onChange: ({ value }) => {
              if (!value?.trim()) {
                return undefined;
              }
              if (!/^\d+$/.test(value.trim())) {
                return "El teléfono solo debe contener números";
              }
              if (value.trim().length < 7) {
                return "El teléfono debe tener al menos 7 dígitos";
              }
              return undefined;
            },
          }}
        >
          {(field) => (
            <InputField
              label="Teléfono"
              placeholder="5512345678"
              value={field.state.value}
              onBlur={field.handleBlur}
              onChangeText={field.handleChange}
              keyboardType="phone-pad"
              error={getError(field.state.meta.errors)}
            />
          )}
        </form.Field>

        <form.Field
          name="location"
          validators={{
            onChange: validateLocation,
          }}
        >
          {(field) => (
            <InputField
              label="Ubicación*"
              placeholder="Quito, Ecuador"
              value={field.state.value}
              onBlur={field.handleBlur}
              onChangeText={field.handleChange}
              blockDigits
              blockDigitsMessage="La ubicación no debe contener números"
              error={getError(field.state.meta.errors)}
            />
          )}
        </form.Field>

        <form.Field
          name="summary"
          validators={{
            onChange: validateSummary,
          }}
        >
          {(field) => (
            <InputField
              label="Resumen Profesional*"
              placeholder="Desarrollador con 5 años de experiencia..."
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

        <NavigationButton title="Guardar" onPress={() => form.handleSubmit()} />
        <NavigationButton
          title="Cancelar"
          onPress={() => router.back()}
          variant="secondary"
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
});
