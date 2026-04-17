// Refactorizar este formulario para usar React Hook Form (useForm, Controller)
// Reemplazar el useState de formData con useForm
// Agregar reglas de validación para cada campo:
// - institution: requerido, mensaje "La institución es obligatoria"
// - degree: requerido, mensaje "El título es obligatorio"
// - field: requerido, mensaje "El área de estudio es obligatoria"
// - graduationYear: requerido, solo 4 dígitos numéricos, no puede ser año futuro
// Mostrar mensajes de error en rojo debajo de cada campo en tiempo real
// Mantener los componentes InputField y NavigationButton existentes
//Parte2
// Reemplazar el campo graduationYear de tipo texto
// por un DatePicker usando @react-native-community/datetimepicker
// Mostrar solo el año de la fecha seleccionada
// No permitir fechas futuras
// Integrar con React Hook Form usando Controller
import { Picker } from "@react-native-picker/picker";
import { useRouter } from "expo-router";
import React from "react";
import { Controller, useForm } from "react-hook-form";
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

export default function EducationScreen() {
   const router = useRouter();
   const { cvData, addEducation, deleteEducation } = useCVContext();

   const {
      control,
      handleSubmit,
      reset,
      formState: { errors },
   } = useForm<Omit<Education, "id">>({
      mode: "onChange",
      defaultValues: {
         institution: "",
         degree: "",
         field: "",
         graduationYear: "",
      },
   });

   const handleAdd = (formData: Omit<Education, "id">) => {
      const newEducation: Education = {
         id: Date.now().toString(),
         ...formData,
      };

      addEducation(newEducation);

      // Limpiar formulario
      reset({
         institution: "",
         degree: "",
         field: "",
         graduationYear: "",
      });

      Alert.alert("Éxito", "Educación agregada correctamente");
   };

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

            <Controller
               control={control}
               name="institution"
               rules={{ required: "La institución es obligatoria" }}
               render={({ field: { onChange, onBlur, value } }) => (
                  <InputField
                     label="Institución *"
                     placeholder="Nombre de la universidad/institución"
                     value={value}
                     onBlur={onBlur}
                     onChangeText={onChange}
                     error={errors.institution?.message}
                  />
               )}
            />

            <Controller
               control={control}
               name="degree"
               rules={{ required: "El título es obligatorio" }}
               render={({ field: { onChange, onBlur, value } }) => (
                  <InputField
                     label="Título/Grado *"
                     placeholder="Ej: Licenciatura, Maestría"
                     value={value}
                     onBlur={onBlur}
                     onChangeText={onChange}
                     error={errors.degree?.message}
                  />
               )}
            />

            <Controller
               control={control}
               name="field"
               rules={{ required: "El área de estudio es obligatoria" }}
               render={({ field: { onChange, onBlur, value } }) => (
                  <InputField
                     label="Área de Estudio *"
                     placeholder="Ej: Ingeniería en Sistemas"
                     value={value}
                     onBlur={onBlur}
                     onChangeText={onChange}
                     error={errors.field?.message}
                  />
               )}
            />

            <Controller
               control={control}
               name="graduationYear"
               rules={{
                  required: "El año de graduación es obligatorio",
                  pattern: {
                     value: /^\d{4}$/,
                     message: "El año debe tener 4 dígitos numéricos",
                  },
                  validate: (value) => {
                     const currentYear = new Date().getFullYear();
                     return (
                        Number(value) <= currentYear ||
                        "El año de graduación no puede ser futuro"
                     );
                  },
               }}
               render={({ field: { onChange, onBlur, value } }) => (
                  <View style={styles.fieldContainer}>
                     <Text style={styles.fieldLabel}>Año de Graduación *</Text>

                     <View style={styles.pickerContainer}>
                        <Picker
                           selectedValue={value || ""}
                           onValueChange={(itemValue) => onChange(itemValue)}
                           onBlur={onBlur}
                        >
                           <Picker.Item label="Selecciona un año" value="" />
                           {yearOptions.map((year) => (
                              <Picker.Item key={year} label={year} value={year} />
                           ))}
                        </Picker>
                     </View>

                     {errors.graduationYear?.message && (
                        <Text style={styles.errorText}>{errors.graduationYear.message}</Text>
                     )}
                  </View>
               )}
            />

            <NavigationButton
               title="Agregar Educación"
               onPress={handleSubmit(handleAdd)}
            />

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
