import React from 'react';
import { View, Text, FlatList, Pressable, StatusBar } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useStoriesByCategory } from '@/hooks/useStories';
import { StoryCard } from '@/components/cards/StoryCard';
import { CATEGORIES } from '@/lib/categories';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

export default function CategoryScreen() {
  const { name } = useLocalSearchParams<{ name: string }>();
  const categoryName = decodeURIComponent(name);
  const cat = CATEGORIES.find((c) => c.name === categoryName);
  const { data: stories, isLoading } = useStoriesByCategory(categoryName);

  return (
    <View style={{ flex: 1, backgroundColor: '#0A0A0F' }}>
      <StatusBar barStyle="light-content" />

      {/* Header */}
      <LinearGradient
        colors={cat?.gradient ?? ['#7C3AED', '#4F46E5']}
        style={{ paddingTop: 60, paddingHorizontal: 20, paddingBottom: 28 }}
      >
        <Pressable onPress={() => router.back()} style={{ marginBottom: 16 }}>
          <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 14 }}>← Back</Text>
        </Pressable>
        <Text style={{ fontSize: 48 }}>{cat?.emoji ?? '📚'}</Text>
        <Text style={{ color: '#fff', fontSize: 28, fontWeight: '800', marginTop: 8, letterSpacing: -0.5 }}>
          {categoryName}
        </Text>
        <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 14, marginTop: 6 }}>
          {cat?.description}
        </Text>
      </LinearGradient>

      {/* Generate in this category CTA */}
      <Animated.View entering={FadeInDown.duration(400)} style={{ margin: 16 }}>
        <Pressable
          onPress={() => router.push('/generate')}
          style={{ borderRadius: 14, overflow: 'hidden' }}
        >
          <LinearGradient
            colors={['rgba(124,58,237,0.3)', 'rgba(79,70,229,0.3)']}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              padding: 14,
              gap: 10,
              borderWidth: 1,
              borderColor: 'rgba(124,58,237,0.4)',
              borderRadius: 14,
            }}
          >
            <Text style={{ fontSize: 20 }}>✨</Text>
            <View style={{ flex: 1 }}>
              <Text style={{ color: '#F1F0FF', fontWeight: '700', fontSize: 14 }}>
                Generate a {categoryName} story
              </Text>
              <Text style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12, marginTop: 2 }}>
                Let AI craft something original for you
              </Text>
            </View>
            <Text style={{ color: '#7C3AED', fontSize: 16 }}>→</Text>
          </LinearGradient>
        </Pressable>
      </Animated.View>

      {isLoading ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <LoadingSpinner />
        </View>
      ) : (
        <FlatList
          data={stories ?? []}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16, paddingTop: 0, paddingBottom: 100 }}
          renderItem={({ item }) => (
            <View style={{ marginBottom: 16 }}>
              <StoryCard story={item} onPress={(id) => router.push(`/reader/${id}`)} size="lg" />
            </View>
          )}
          ListEmptyComponent={
            <View style={{ alignItems: 'center', marginTop: 48 }}>
              <Text style={{ fontSize: 48 }}>{cat?.emoji ?? '📚'}</Text>
              <Text style={{ color: '#F1F0FF', fontSize: 18, fontWeight: '700', marginTop: 16, textAlign: 'center' }}>
                No stories yet in {categoryName}
              </Text>
              <Text style={{ color: 'rgba(255,255,255,0.4)', fontSize: 14, marginTop: 8, textAlign: 'center' }}>
                Be the first to generate one!
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
}
