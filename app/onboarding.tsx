import React, { useRef, useState } from 'react';
import {
  View, Text, Dimensions, Pressable, Image,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  interpolate,
  Extrapolation,
  runOnJS,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuthStore } from '@/store/authStore';
import { AnimatedButton } from '@/components/ui/AnimatedButton';

const { width, height } = Dimensions.get('window');

const SLIDES = [
  {
    title: 'Stories That\nMove Your Soul',
    subtitle: 'Discover thousands of emotionally rich stories across 50 breathtaking categories — crafted to keep you up all night.',
    gradient: ['#0A0A0F', '#1A0A2E'] as [string, string],
    accentColor: '#7C3AED',
    emoji: '📚',
  },
  {
    title: 'AI That Writes\nLike a Master',
    subtitle: 'Describe your dream story. Our AI crafts it — with depth, nuance, and emotion that feels genuinely human.',
    gradient: ['#0A0A0F', '#0A1A2E'] as [string, string],
    accentColor: '#06B6D4',
    emoji: '✨',
  },
  {
    title: 'Your World,\nYour Library',
    subtitle: 'Save, bookmark, and read offline. Customise your reading experience with beautiful themes and fonts.',
    gradient: ['#0A0A0F', '#1A0A1A'] as [string, string],
    accentColor: '#EC4899',
    emoji: '🌙',
  },
];

export default function Onboarding() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const translateX = useSharedValue(0);

  const goToNext = () => {
    if (currentIndex < SLIDES.length - 1) {
      const next = currentIndex + 1;
      translateX.value = withTiming(-next * width, { duration: 350 });
      setCurrentIndex(next);
    }
  };

  const finish = async () => {
    await AsyncStorage.setItem('onboarded', 'true');
    useAuthStore.getState().setIsOnboarded(true);
    router.replace('/(auth)/login');
  };

  const isLast = currentIndex === SLIDES.length - 1;

  return (
    <View style={{ flex: 1, backgroundColor: '#0A0A0F' }}>
      {/* Slides */}
      <Animated.View
        style={{
          flexDirection: 'row',
          width: width * SLIDES.length,
          flex: 1,
          transform: [{ translateX }],
        }}
      >
        {SLIDES.map((slide, i) => (
          <LinearGradient
            key={i}
            colors={slide.gradient}
            style={{ width, height, alignItems: 'center', justifyContent: 'center', padding: 32 }}
          >
            {/* Glow orb */}
            <View
              style={{
                position: 'absolute',
                width: 300,
                height: 300,
                borderRadius: 150,
                backgroundColor: slide.accentColor,
                opacity: 0.12,
                top: height * 0.15,
              }}
            />

            <Text style={{ fontSize: 80, marginBottom: 32 }}>{slide.emoji}</Text>

            <Text
              style={{
                fontSize: 38,
                fontWeight: '800',
                color: '#F1F0FF',
                textAlign: 'center',
                lineHeight: 46,
                letterSpacing: -0.5,
              }}
            >
              {slide.title}
            </Text>

            <Text
              style={{
                fontSize: 16,
                color: 'rgba(241,240,255,0.65)',
                textAlign: 'center',
                marginTop: 20,
                lineHeight: 26,
              }}
            >
              {slide.subtitle}
            </Text>
          </LinearGradient>
        ))}
      </Animated.View>

      {/* Bottom controls */}
      <View
        style={{
          position: 'absolute',
          bottom: 50,
          left: 0,
          right: 0,
          paddingHorizontal: 32,
        }}
      >
        {/* Dots */}
        <View style={{ flexDirection: 'row', justifyContent: 'center', marginBottom: 32, gap: 8 }}>
          {SLIDES.map((_, i) => (
            <View
              key={i}
              style={{
                width: i === currentIndex ? 24 : 8,
                height: 8,
                borderRadius: 4,
                backgroundColor: i === currentIndex ? '#7C3AED' : 'rgba(255,255,255,0.25)',
              }}
            />
          ))}
        </View>

        <AnimatedButton
          label={isLast ? 'Get Started' : 'Continue'}
          onPress={isLast ? finish : goToNext}
          gradient={['#7C3AED', '#4F46E5']}
          size="lg"
        />

        {!isLast && (
          <Pressable onPress={finish} style={{ marginTop: 16, alignItems: 'center' }}>
            <Text style={{ color: 'rgba(255,255,255,0.4)', fontSize: 14 }}>Skip</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}
