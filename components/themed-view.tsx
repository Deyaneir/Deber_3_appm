import { useColorScheme } from '@/hooks/use-color-scheme';
import { View, ViewProps, StyleSheet } from 'react-native';

type ThemeViewProps = ViewProps & {
  lightColor?: string;
  darkColor?: string;
};

export function ThemedView({ style, lightColor, darkColor, ...props }: ThemeViewProps) {
  const colorScheme = useColorScheme();
  const backgroundColor = lightColor ?? (colorScheme === 'dark' ? '#000' : '#fff');

  return (
    <View
      style={[styles.container, { backgroundColor }, style]}
      {...props}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
