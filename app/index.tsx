import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useRouter } from "expo-router";
import React from "react";
import {
    Image,
    SafeAreaView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { InstitutionalColors } from "../constants/theme";
import { useCVContext } from "../context/CVContext";

export default function HomeScreen() {
   const router = useRouter();
   const { cvData } = useCVContext();

   const userName = cvData.personalInfo.fullName || "CV";

   const cards = [
      {
         title: "INFORMACION PERSONAL",
         icon: "person",
         onPress: () => router.push("/personal-info"),
      },
      {
         title: "EXPERIENCIA",
         icon: "work",
         onPress: () => router.push("/experience"),
      },
      {
         title: "EDUCACION",
         icon: "school",
         onPress: () => router.push("/education"),
      },
      {
         title: "HABILIDADES",
         icon: "psychology",
         onPress: () => router.push("/skills"),
      },
      {
         title: "VISTA PREVIA",
         icon: "description",
         onPress: () => router.push("/preview"),
      },
   ];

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

            <View style={styles.body}>
               <View style={styles.grid}>
                  {cards.map((card) => (
                     <TouchableOpacity
                        key={card.title}
                        style={styles.card}
                        onPress={card.onPress}
                        activeOpacity={0.85}
                     >
                        <MaterialIcons
                           name={card.icon as keyof typeof MaterialIcons.glyphMap}
                           size={38}
                           color={InstitutionalColors.icon}
                        />
                        <Text style={styles.cardText}>{card.title}</Text>
                     </TouchableOpacity>
                  ))}
               </View>
            </View>

            <View style={styles.footer}>
               <Text style={styles.footerText}>Escuela Politécnica Nacional</Text>
            </View>
      </View>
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
      paddingHorizontal: 16,
      paddingTop: 10,
      paddingBottom: 16,
   },
   grid: {
      flexDirection: "row",
      flexWrap: "wrap",
      justifyContent: "space-between",
      rowGap: 12,
   },
   card: {
      width: "48%",
      aspectRatio: 1,
      backgroundColor: InstitutionalColors.card,
      borderRadius: 14,
      justifyContent: "flex-start",
      alignItems: "center",
      paddingHorizontal: 10,
      paddingTop: 24,
      paddingBottom: 10,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.12,
      shadowRadius: 6,
      elevation: 3,
   },
   cardText: {
      marginTop: 14,
      fontSize: 12,
      fontWeight: "700",
      color: InstitutionalColors.icon,
      textAlign: "center",
      alignSelf: "center",
      textTransform: "uppercase",
      letterSpacing: 0.4,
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
});