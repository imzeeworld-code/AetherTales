import React from 'react';
import { Pressable, View, Text, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import type { Category } from '@/lib/categories';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 48) / 2;

interface CategoryCardProps {
  category: Category;
  onPress: (category: Category) => void;
  index: number;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function CategoryCard({ category, onPress, index }: CategoryCardProps) {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(0);

  React.useEffect(() => {
    opacity.value = withTiming(1, { duration: 400 + index * 30 });
  }, []);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  return (
    <AnimatedPressable
      onPress={() => onPress(category)}
      onPressIn={() => { scale.value = withSpring(0.96, { damping: 15 }); }}
      onPressOut={() => { scale.value = withSpring(1, { damping: 12 }); }}
      style={[animStyle, { width: CARD_WIDTH, marginBottom: 12 }]}
    >
      <LinearGradient
        colors={category.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{
          borderRadius: 20,
          padding: 18,
          height: 120,
          justifyContent: 'space-between',
          overflow: 'hidden',
          borderWidth: 1,
          borderColor: 'rgba(255,255,255,0.12)',
        }}
      >
        {/* Background glow circle */}
        <View
          style={{
            position: 'absolute',
            right: -20,
            bottom: -20,
            width: 100,
            height: 100,
            borderRadius: 50,
            backgroundColor: 'rgba(255,255,255,0.08)',
          }}
        />
        <Text style={{ fontSize: 28 }}>{category.emoji}</Text>
        <View>
          <Text
            style={{
              color: '#fff',
              fontSize: 14,
              fontWeight: '700',
              lineHeight: 18,
            }}
            numberOfLines={2}
          >
            {category.name}
          </Text>
          <Text style={{ color: 'rgba(255,255,255,0.65)', fontSize: 10, marginTop: 2 }} numberOfLines={1}>
            {category.description}
          </Text>
        </View>
      </LinearGradient>
    </AnimatedPressable>
  );
}
