import { useColorScheme } from '@/hooks/use-color-scheme';
import { Text, TextProps, StyleSheet } from 'react-native';

type ThemeTextProps = TextProps & {
  lightColor?: string;
  darkColor?: string;
  type?: 'default' | 'title' | 'defaultSemiBold' | 'subtitle' | 'caption';
};

export function ThemedText({
  style,
  lightColor,
  darkColor,
  type = 'default',
  ...props
}: ThemeTextProps) {
  const colorScheme = useColorScheme();
  const color = lightColor ?? (colorScheme === 'dark' ? '#fff' : '#000');

  return (
    <Text
      style={[
        { color },
        type === 'defaultSemiBold' && styles.defaultSemiBold,
        type === 'title' && styles.title,
        type === 'subtitle' && styles.subtitle,
        type === 'caption' && styles.caption,
        style,
      ]}
      {...props}
    />
  );
}

const styles = StyleSheet.create({
  defaultSemiBold: {
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 22,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    lineHeight: 28,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
  },
  caption: {
    fontSize: 12,
    lineHeight: 16,
  },
});
