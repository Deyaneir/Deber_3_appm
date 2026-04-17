// Refactorizar este formulario para usar React Hook Form (useForm, Controller)
// Reemplazar el useState de formData con useForm
// Usar useEffect para cargar los valores iniciales con reset(cvData.personalInfo)
// Agregar reglas de validación para cada campo:
// - fullName: requerido, mensaje "El nombre es obligatorio", mínimo 3 caracteres
// - email: requerido, mensaje "El email es obligatorio", formato válido de email
// - phone: opcional, solo números, máximo 15 dígitos
// - location: opcional, sin validación
// - summary: opcional, máximo 300 caracteres
// Mostrar mensajes de error en rojo debajo de cada campo en tiempo real
// Mantener los componentes InputField y NavigationButton existentes
// Al guardar usar handleSubmit(handleSave) en vez de onPress directo
import { useRouter } from "expo-router";
import React, { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import {
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet
} from "react-native";
import { InputField } from "../components/ImputField";
import { NavigationButton } from "../components/NavigationButton";
import { InstitutionalColors } from "../constants/theme";
import { useCVContext } from "../context/CVContext";
import { PersonalInfo } from "../types/cv.types";

export default function PersonalInfoScreen() {
  const router = useRouter();
  const { cvData, updatePersonalInfo } = useCVContext();

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PersonalInfo>({
    mode: "onChange",
    defaultValues: cvData.personalInfo,
  });

  useEffect(() => {
    reset(cvData.personalInfo);
  }, [cvData.personalInfo, reset]);

  const handleSave = (data: PersonalInfo) => {
    updatePersonalInfo(data);
    Alert.alert("Éxito", "Información personal guardada.", [
      { text: "OK", onPress: () => router.back() },
    ]);
  };

  return (
    <KeyboardAvoidingView
      style={styles.conteiner}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        style={styles.conteiner}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Controller
          control={control}
          name="fullName"
          rules={{
            required: "El nombre es obligatorio",
            minLength: {
              value: 3,
              message: "El nombre debe tener al menos 3 caracteres",
            },
          }}
          render={({ field: { onChange, onBlur, value } }) => (
            <InputField
              label="Nombre Completo*"
              placeholder="Juan Perez"
              value={value}
              onBlur={onBlur}
              onChangeText={onChange}
              error={errors.fullName?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="email"
          rules={{
            required: "El email es obligatorio",
            pattern: {
              value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
              message: "Ingresa un email válido",
            },
          }}
          render={({ field: { onChange, onBlur, value } }) => (
            <InputField
              label="Email*"
              placeholder="juan@gmail.com"
              value={value}
              onBlur={onBlur}
              onChangeText={onChange}
              keyboardType="email-address"
              autoCapitalize="none"
              error={errors.email?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="phone"
          rules={{
            pattern: {
              value: /^$|^\d+$/,
              message: "El teléfono solo debe contener números",
            },
            maxLength: {
              value: 15,
              message: "El teléfono no puede tener más de 15 dígitos",
            },
          }}
          render={({ field: { onChange, onBlur, value } }) => (
            <InputField
              label="Teléfono"
              placeholder="5512345678"
              value={value}
              onBlur={onBlur}
              onChangeText={onChange}
              keyboardType="phone-pad"
              error={errors.phone?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="location"
          render={({ field: { onChange, onBlur, value } }) => (
            <InputField
              label="Ubicación"
              placeholder="Quito, Ecuador"
              value={value}
              onBlur={onBlur}
              onChangeText={onChange}
              error={errors.location?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="summary"
          rules={{
            maxLength: {
              value: 300,
              message: "El resumen no puede superar los 300 caracteres",
            },
          }}
          render={({ field: { onChange, onBlur, value } }) => (
            <InputField
              label="Resumen Profesional"
              placeholder="Desarrollador con 5 años de experiencia..."
              value={value}
              onBlur={onBlur}
              onChangeText={onChange}
              multiline
              numberOfLines={4}
              style={{ height: 100, textAlignVertical: "top" }}
              error={errors.summary?.message}
            />
          )}
        />

        <NavigationButton title="Guardar" onPress={handleSubmit(handleSave)} />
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
  conteiner:{
    flex:1,
    backgroundColor:InstitutionalColors.background,
  },
  content:{
    padding:20,
  },
});