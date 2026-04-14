import React from 'react';
import { Pressable, Text, ViewStyle, TextStyle } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';

interface AnimatedButtonProps {
  onPress: () => void;
  label: string;
  gradient?: [string, string];
  style?: ViewStyle;
  textStyle?: TextStyle;
  disabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function AnimatedButton({
  onPress,
  label,
  gradient = ['#7C3AED', '#4F46E5'],
  style,
  textStyle,
  disabled = false,
  size = 'md',
}: AnimatedButtonProps) {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  const sizeStyles: Record<string, { padding: number; fontSize: number; borderRadius: number }> = {
    sm: { padding: 10, fontSize: 14, borderRadius: 12 },
    md: { padding: 16, fontSize: 16, borderRadius: 16 },
    lg: { padding: 20, fontSize: 18, borderRadius: 20 },
  };

  const s = sizeStyles[size];

  return (
    <AnimatedPressable
      onPress={disabled ? undefined : onPress}
      onPressIn={() => {
        scale.value = withSpring(0.96, { damping: 15 });
        opacity.value = withTiming(0.85, { duration: 80 });
      }}
      onPressOut={() => {
        scale.value = withSpring(1, { damping: 12 });
        opacity.value = withTiming(1, { duration: 120 });
      }}
      style={[animStyle, { borderRadius: s.borderRadius, overflow: 'hidden' }, style]}
    >
      <LinearGradient
        colors={disabled ? ['#374151', '#4B5563'] : gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ padding: s.padding, alignItems: 'center', justifyContent: 'center' }}
      >
        <Text
          style={[
            { color: '#fff', fontWeight: '700', fontSize: s.fontSize, letterSpacing: 0.3 },
            textStyle,
          ]}
        >
          {label}
        </Text>
      </LinearGradient>
    </AnimatedPressable>
  );
}
