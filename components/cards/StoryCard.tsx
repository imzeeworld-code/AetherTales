import React from 'react';
import { Pressable, View, Text, Image, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { Badge } from '@/components/ui/Badge';

const { width } = Dimensions.get('window');

interface StoryCardProps {
  story: {
    id: string;
    title: string;
    summary?: string | null;
    category: string;
    cover_url?: string | null;
    word_count?: number;
    like_count?: number;
    view_count?: number;
  };
  onPress: (id: string) => void;
  size?: 'sm' | 'md' | 'lg';
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function StoryCard({ story, onPress, size = 'md' }: StoryCardProps) {
  const scale = useSharedValue(1);
  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const cardWidth = size === 'sm' ? 140 : size === 'lg' ? width - 32 : 200;
  const cardHeight = size === 'sm' ? 200 : size === 'lg' ? 240 : 280;

  return (
    <AnimatedPressable
      onPress={() => onPress(story.id)}
      onPressIn={() => { scale.value = withSpring(0.97, { damping: 15 }); }}
      onPressOut={() => { scale.value = withSpring(1, { damping: 12 }); }}
      style={[animStyle, { width: cardWidth, marginRight: 12 }]}
    >
      <View
        style={{
          width: cardWidth,
          height: cardHeight,
          borderRadius: 20,
          overflow: 'hidden',
          backgroundColor: '#1A1A28',
          borderWidth: 1,
          borderColor: 'rgba(255,255,255,0.08)',
        }}
      >
        {story.cover_url ? (
          <Image
            source={{ uri: story.cover_url }}
            style={{ width: '100%', height: '100%', position: 'absolute' }}
            resizeMode="cover"
          />
        ) : (
          <LinearGradient
            colors={['#7C3AED', '#4F46E5']}
            style={{ width: '100%', height: '100%', position: 'absolute' }}
          />
        )}

        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.85)']}
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            padding: 14,
            paddingTop: 40,
          }}
        >
          <Badge label={story.category} size="sm" />
          <Text
            style={{
              color: '#fff',
              fontSize: size === 'lg' ? 18 : 15,
              fontWeight: '700',
              marginTop: 6,
              lineHeight: 22,
            }}
            numberOfLines={2}
          >
            {story.title}
          </Text>
          {size === 'lg' && story.summary && (
            <Text
              style={{ color: 'rgba(255,255,255,0.7)', fontSize: 12, marginTop: 4, lineHeight: 18 }}
              numberOfLines={2}
            >
              {story.summary}
            </Text>
          )}
          <View style={{ flexDirection: 'row', marginTop: 6, gap: 12 }}>
            {story.word_count && (
              <Text style={{ color: 'rgba(255,255,255,0.5)', fontSize: 11 }}>
                {(story.word_count / 1000).toFixed(1)}k words
              </Text>
            )}
            {story.like_count !== undefined && (
              <Text style={{ color: 'rgba(255,255,255,0.5)', fontSize: 11 }}>
                ♥ {story.like_count}
              </Text>
            )}
          </View>
        </LinearGradient>
      </View>
    </AnimatedPressable>
  );
}
