import React, { useRef } from 'react';
import {
  ScrollView, View, Text, Pressable, Dimensions,
  RefreshControl, StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, {
  FadeInDown, FadeInRight,
} from 'react-native-reanimated';
import { useFeaturedStories, useTrendingStories } from '@/hooks/useStories';
import { StoryCard } from '@/components/cards/StoryCard';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { useAuthStore } from '@/store/authStore';

const { width } = Dimensions.get('window');

export default function HomeScreen() {
  const { profile } = useAuthStore();
  const { data: featured, isLoading: featLoading, refetch: refetchFeat } = useFeaturedStories();
  const { data: trending, isLoading: trendLoading, refetch: refetchTrend } = useTrendingStories();
  const [refreshing, setRefreshing] = React.useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([refetchFeat(), refetchTrend()]);
    setRefreshing(false);
  };

  const isLoading = featLoading || trendLoading;

  return (
    <View style={{ flex: 1, backgroundColor: '#0A0A0F' }}>
      <StatusBar barStyle="light-content" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#7C3AED" />}
        contentContainerStyle={{ paddingBottom: 120 }}
      >
        {/* Hero Header */}
        <LinearGradient
          colors={['#1A0A2E', '#0A0A0F']}
          style={{ paddingTop: 60, paddingHorizontal: 20, paddingBottom: 24 }}
        >
          <Animated.View entering={FadeInDown.delay(100).duration(600)}>
            <Text style={{ color: 'rgba(241,240,255,0.5)', fontSize: 13, fontWeight: '600', letterSpacing: 1 }}>
              GOOD {getTimeGreeting().toUpperCase()}
            </Text>
            <Text style={{ color: '#F1F0FF', fontSize: 26, fontWeight: '800', marginTop: 4, letterSpacing: -0.5 }}>
              {profile?.full_name ? `${profile.full_name.split(' ')[0]},` : 'Welcome,'} what will you read today?
            </Text>
          </Animated.View>

          {/* Generate Story FAB */}
          <Animated.View entering={FadeInDown.delay(200).duration(600)} style={{ marginTop: 20 }}>
            <Pressable
              onPress={() => router.push('/generate')}
              style={{ borderRadius: 16, overflow: 'hidden' }}
            >
              <LinearGradient
                colors={['#7C3AED', '#06B6D4']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  padding: 16,
                  gap: 12,
                }}
              >
                <Text style={{ fontSize: 22 }}>✨</Text>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: '#fff', fontWeight: '700', fontSize: 15 }}>Generate a Story with AI</Text>
                  <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 12, marginTop: 2 }}>
                    Pick a genre, describe your vision, let AI write it
                  </Text>
                </View>
                <Text style={{ color: '#fff', fontSize: 18 }}>→</Text>
              </LinearGradient>
            </Pressable>
          </Animated.View>
        </LinearGradient>

        {/* Featured Stories */}
        <Animated.View entering={FadeInDown.delay(300).duration(600)} style={{ marginTop: 8 }}>
          <SectionHeader title="✦ Featured" onSeeAll={() => router.push('/discover')} />
          {isLoading ? (
            <View style={{ paddingLeft: 20, paddingVertical: 16 }}>
              <LoadingSpinner />
            </View>
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingLeft: 20, paddingRight: 8 }}
            >
              {(featured ?? MOCK_STORIES).map((s) => (
                <StoryCard
                  key={s.id}
                  story={s}
                  onPress={(id) => router.push(`/reader/${id}`)}
                  size="md"
                />
              ))}
            </ScrollView>
          )}
        </Animated.View>

        {/* Trending Today */}
        <Animated.View entering={FadeInDown.delay(400).duration(600)} style={{ marginTop: 24 }}>
          <SectionHeader title="🔥 Trending Today" onSeeAll={() => router.push('/discover')} />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingLeft: 20, paddingRight: 8 }}
          >
            {(trending ?? MOCK_STORIES).map((s) => (
              <StoryCard
                key={s.id}
                story={s}
                onPress={(id) => router.push(`/reader/${id}`)}
                size="sm"
              />
            ))}
          </ScrollView>
        </Animated.View>

        {/* Daily Pick */}
        <Animated.View entering={FadeInDown.delay(500).duration(600)} style={{ marginTop: 24, paddingHorizontal: 20 }}>
          <Text style={{ color: '#F1F0FF', fontSize: 18, fontWeight: '700', marginBottom: 12 }}>
            📖 Daily Pick
          </Text>
          {(featured ?? MOCK_STORIES).slice(0, 1).map((s) => (
            <StoryCard
              key={s.id}
              story={s}
              onPress={(id) => router.push(`/reader/${id}`)}
              size="lg"
            />
          ))}
        </Animated.View>

        {/* Categories Quick Access */}
        <Animated.View entering={FadeInDown.delay(600).duration(600)} style={{ marginTop: 24 }}>
          <SectionHeader title="🗂️ Browse Categories" onSeeAll={() => router.push('/(tabs)/categories')} />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingLeft: 20, paddingRight: 8 }}
          >
            {QUICK_CATEGORIES.map((c) => (
              <Pressable
                key={c.name}
                onPress={() => router.push(`/category/${encodeURIComponent(c.name)}`)}
                style={{ marginRight: 10 }}
              >
                <LinearGradient
                  colors={c.gradient as [string, string]}
                  style={{
                    paddingHorizontal: 16,
                    paddingVertical: 10,
                    borderRadius: 100,
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <Text style={{ fontSize: 16 }}>{c.emoji}</Text>
                  <Text style={{ color: '#fff', fontWeight: '600', fontSize: 13 }}>{c.name}</Text>
                </LinearGradient>
              </Pressable>
            ))}
          </ScrollView>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

function SectionHeader({ title, onSeeAll }: { title: string; onSeeAll: () => void }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, marginBottom: 12 }}>
      <Text style={{ color: '#F1F0FF', fontSize: 18, fontWeight: '700' }}>{title}</Text>
      <Pressable onPress={onSeeAll}>
        <Text style={{ color: '#7C3AED', fontSize: 13, fontWeight: '600' }}>See all →</Text>
      </Pressable>
    </View>
  );
}

function getTimeGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}

const MOCK_STORIES = [
  { id: '1', title: 'The Last Lighthouse Keeper', category: 'Drama', summary: 'A keeper of light discovers something ancient in the deep.', word_count: 3200, like_count: 1240, view_count: 8900, cover_url: null },
  { id: '2', title: 'Neon Ghosts of New Shanghai', category: 'Cyberpunk', summary: 'A detective with a ghost for a partner in 2094.', word_count: 4100, like_count: 980, view_count: 6700, cover_url: null },
  { id: '3', title: 'The Ember Court', category: 'Fantasy', summary: 'Where magic is minted like currency — and just as corrupt.', word_count: 5500, like_count: 2100, view_count: 12000, cover_url: null },
  { id: '4', title: 'When Stars Fall Sideways', category: 'Romance', summary: 'Two astronauts stranded with only one oxygen tank and too many feelings.', word_count: 2800, like_count: 3400, view_count: 15000, cover_url: null },
  { id: '5', title: 'The Cartographer of Lost Places', category: 'Magical Realism', summary: 'She maps places that no longer exist — and some that never did.', word_count: 3900, like_count: 1890, view_count: 9200, cover_url: null },
];

const QUICK_CATEGORIES = [
  { name: 'Fantasy', emoji: '🧙', gradient: ['#7C3AED', '#4F46E5'] },
  { name: 'Romance', emoji: '💕', gradient: ['#EC4899', '#F43F5E'] },
  { name: 'Thriller', emoji: '⚡', gradient: ['#DC2626', '#7C3AED'] },
  { name: 'Sci-Fi', emoji: '🚀', gradient: ['#06B6D4', '#3B82F6'] },
  { name: 'Horror', emoji: '👻', gradient: ['#1F2937', '#6B21A8'] },
  { name: 'Mystery', emoji: '🔍', gradient: ['#374151', '#6B7280'] },
];
