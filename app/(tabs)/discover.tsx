import React, { useState } from 'react';
import { View, Text, ScrollView, TextInput, Pressable, StatusBar, FlatList } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useTrendingStories } from '@/hooks/useStories';
import { StoryCard } from '@/components/cards/StoryCard';

const FILTERS = ['All', 'Fantasy', 'Thriller', 'Romance', 'Sci-Fi', 'Horror', 'Mystery', 'Drama'];

export default function DiscoverScreen() {
  const [activeFilter, setActiveFilter] = useState('All');
  const [search, setSearch] = useState('');
  const { data: stories } = useTrendingStories();

  return (
    <View style={{ flex: 1, backgroundColor: '#0A0A0F' }}>
      <StatusBar barStyle="light-content" />
      <LinearGradient
        colors={['#0A1A2E', '#0A0A0F']}
        style={{ paddingTop: 60, paddingHorizontal: 20, paddingBottom: 16 }}
      >
        <Text style={{ color: '#F1F0FF', fontSize: 28, fontWeight: '800', letterSpacing: -0.5 }}>
          Discover
        </Text>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: '#1A1A28',
            borderRadius: 14,
            paddingHorizontal: 14,
            marginTop: 16,
            borderWidth: 1,
            borderColor: 'rgba(255,255,255,0.10)',
          }}
        >
          <Text style={{ fontSize: 18, marginRight: 8 }}>🔍</Text>
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search stories, authors, genres..."
            placeholderTextColor="rgba(255,255,255,0.3)"
            style={{ flex: 1, color: '#F1F0FF', fontSize: 15, paddingVertical: 14 }}
          />
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 14 }}>
          {FILTERS.map((f) => (
            <Pressable
              key={f}
              onPress={() => setActiveFilter(f)}
              style={{
                marginRight: 8,
                paddingHorizontal: 16,
                paddingVertical: 8,
                borderRadius: 100,
                backgroundColor: activeFilter === f ? '#7C3AED' : '#1A1A28',
                borderWidth: 1,
                borderColor: activeFilter === f ? '#7C3AED' : 'rgba(255,255,255,0.10)',
              }}
            >
              <Text style={{ color: '#fff', fontWeight: activeFilter === f ? '700' : '500', fontSize: 13 }}>
                {f}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </LinearGradient>

      <FlatList
        data={stories ?? []}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16, paddingBottom: 120 }}
        numColumns={2}
        columnWrapperStyle={{ gap: 12 }}
        renderItem={({ item }) => (
          <View style={{ flex: 1 }}>
            <StoryCard
              story={item}
              onPress={(id) => router.push(`/reader/${id}`)}
              size="sm"
            />
          </View>
        )}
        ListEmptyComponent={
          <View style={{ alignItems: 'center', marginTop: 80 }}>
            <Text style={{ fontSize: 48 }}>📖</Text>
            <Text style={{ color: '#F1F0FF', fontSize: 18, fontWeight: '700', marginTop: 16 }}>
              Stories coming soon
            </Text>
            <Text style={{ color: 'rgba(255,255,255,0.4)', fontSize: 14, marginTop: 8, textAlign: 'center' }}>
              Generate some AI stories to fill this library!
            </Text>
            <Pressable
              onPress={() => router.push('/generate')}
              style={{ marginTop: 24 }}
            >
              <LinearGradient
                colors={['#7C3AED', '#4F46E5']}
                style={{ paddingHorizontal: 24, paddingVertical: 14, borderRadius: 14 }}
              >
                <Text style={{ color: '#fff', fontWeight: '700', fontSize: 15 }}>✨ Generate Story</Text>
              </LinearGradient>
            </Pressable>
          </View>
        }
      />
    </View>
  );
}
