import { Stack } from "expo-router";
import { InstitutionalColors } from "../constants/theme";
import { CVProvider } from "../context/CVContext";

export default function RootLayout() {
  return (
    <CVProvider>
      <Stack
        screenOptions={{
          headerStyle: {
            backgroundColor: InstitutionalColors.primary,
          },
          headerTintColor: InstitutionalColors.textOnDark,
          headerTitleStyle: {
            fontWeight: "bold",
          },
        }}
        >
        <Stack.Screen 
          name="index" 
          options={{ 
            title: "Crear CV",
            headerShown: true,
            }} 
            />
        <Stack.Screen 
          name="personal_info" 
          options={{
            title: "Información Personal",
          }}
          />
        <Stack.Screen 
          name="experience" 
          options={{
            title: "Experiencia Laboral",
          }}
          />
        <Stack.Screen 
          name="education" 
          options={{
            title: "Educación",
          }}
          />
        <Stack.Screen
          name="skills"
          options={{
            title: "Habilidades",
          }}
        />
        <Stack.Screen 
          name="preview" 
          options={{
            title: "modal",
          }}
          />
      </Stack>
    </CVProvider>
  );
} 