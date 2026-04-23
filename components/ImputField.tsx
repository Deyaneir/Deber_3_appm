import React, { useState } from "react";
import {
    StyleSheet,
    Text,
    TextInput,
    TextInputProps,
    View
} from "react-native";

interface InputFieldProps extends TextInputProps {
  label: string;
  error?: string;
  blockDigits?: boolean;
  blockDigitsMessage?: string;
}

export const InputField = ({
  label,
  error,
  blockDigits,
  blockDigitsMessage = "No se permiten números",
  style,
  onChangeText,
  ...rest
}: InputFieldProps) => {
  const [blockedDigitsError, setBlockedDigitsError] = useState("");

  const handleChangeText = (value: string) => {
    const nextValue = blockDigits ? value.replace(/\d/g, "") : value;

    if (blockDigits && nextValue !== value) {
      setBlockedDigitsError(blockDigitsMessage);
    } else if (blockedDigitsError) {
      setBlockedDigitsError("");
    }

    onChangeText?.(nextValue);
  };

  const displayError = error || blockedDigitsError;

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={[styles.input, displayError && styles.inputError, style]}
        placeholderTextColor="#999"
        {...rest}
        onChangeText={handleChangeText}
      />
      {displayError && <Text style={styles.errorText}>{displayError}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container:{
    marginBottom:16,
  },
  label:{
    fontSize:16,
    fontWeight:"600",
    color:"#333",
    marginBottom:8,
  },
  input:{
    borderWidth:1,
    borderColor:"#ddd",
    borderRadius:8,
    padding:12,
    fontSize:16,
    backgroundColor:"#fff",
  },
  inputError:{
    borderColor:"#e74c3c",
  },
  errorText:{
    color:"#e74c3c",
    fontSize:12,
    marginTop:4,
  },
});