import React, { useRef, useEffect, useState, useCallback } from 'react';
import {
  View, Text, ScrollView, Pressable, Dimensions,
  StatusBar, Share, Alert,
} from 'react-native';
import Animated, {
  useSharedValue, useAnimatedStyle, withTiming,
  interpolate, useAnimatedScrollHandler,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { router, useLocalSearchParams } from 'expo-router';
import * as Speech from 'expo-speech';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useStory, useSaveToLibrary, useUpdateProgress } from '@/hooks/useStories';
import { useReaderStore } from '@/store/readerStore';
import { useAuthStore } from '@/store/authStore';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

const { width, height } = Dimensions.get('window');
const AnimatedScrollView = Animated.createAnimatedComponent(ScrollView);

type ReaderTheme = 'dark' | 'sepia' | 'light' | 'amoled';

const THEME_STYLES: Record<ReaderTheme, { bg: string; text: string; muted: string }> = {
  dark:  { bg: '#0A0A0F', text: '#E8E8F0', muted: '#8B8BA0' },
  sepia: { bg: '#F5EDD6', text: '#3D2B1F', muted: '#8B6B4F' },
  light: { bg: '#FFFFFF', text: '#1A1A2E', muted: '#6B7280' },
  amoled:{ bg: '#000000', text: '#FFFFFF', muted: '#888888' },
};

export default function ReaderScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: story, isLoading } = useStory(id);
  const {
    theme, fontSize, lineHeight, fontFamily,
    isTTSActive, showControls,
    setTheme, setFontSize, setLineHeight,
    toggleTTS, toggleControls,
  } = useReaderStore();
  const { user } = useAuthStore();
  const { mutate: saveToLibrary } = useSaveToLibrary();
  const { mutate: updateProgress } = useUpdateProgress();
  const [showSettings, setShowSettings] = useState(false);

  const scrollY = useSharedValue(0);
  const headerOpacity = useSharedValue(1);
  const controlsOpacity = useSharedValue(0);

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollY.value = event.contentOffset.y;
      headerOpacity.value = interpolate(scrollY.value, [0, 100], [1, 0], 'clamp');
    },
    onMomentumEnd: (event) => {
      const totalHeight = event.contentSize.height - height;
      if (totalHeight > 0 && user && story) {
        const progress = Math.round((event.contentOffset.y / totalHeight) * 100);
        updateProgress({ userId: user.id, storyId: story.id, progress });
      }
    },
  });

  const headerStyle = useAnimatedStyle(() => ({
    opacity: withTiming(headerOpacity.value, { duration: 200 }),
  }));

  const themeStyles = THEME_STYLES[theme];

  const handleShare = async () => {
    if (!story) return;
    await Share.share({ title: story.title, message: `${story.title}\n\n${story.summary ?? ''}\n\nRead on AetherTales` });
  };

  const handleTTS = () => {
    if (isTTSActive) {
      Speech.stop();
    } else if (story) {
      Speech.speak(story.content, { language: 'en', rate: 0.9, pitch: 1.0 });
    }
    toggleTTS();
  };

  useEffect(() => {
    return () => { Speech.stop(); };
  }, []);

  useEffect(() => {
    if (story && user) {
      saveToLibrary({ userId: user.id, storyId: story.id });
    }
  }, [story, user]);

  if (isLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: '#0A0A0F', alignItems: 'center', justifyContent: 'center' }}>
        <LoadingSpinner />
      </View>
    );
  }

  if (!story) {
    return (
      <View style={{ flex: 1, backgroundColor: '#0A0A0F', alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ color: '#F1F0FF', fontSize: 18 }}>Story not found</Text>
        <Pressable onPress={() => router.back()} style={{ marginTop: 16 }}>
          <Text style={{ color: '#7C3AED' }}>← Go back</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: themeStyles.bg }}>
      <StatusBar barStyle={theme === 'light' || theme === 'sepia' ? 'dark-content' : 'light-content'} />

      {/* Top bar */}
      <Animated.View
        style={[
          headerStyle,
          {
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            zIndex: 10,
            paddingTop: 50,
          },
        ]}
      >
        <BlurView intensity={40} tint={theme === 'light' || theme === 'sepia' ? 'light' : 'dark'}>
          <View style={{ flexDirection: 'row', alignItems: 'center', padding: 16, gap: 12 }}>
            <Pressable onPress={() => router.back()}>
              <View style={{
                backgroundColor: 'rgba(255,255,255,0.12)',
                width: 36, height: 36, borderRadius: 18,
                alignItems: 'center', justifyContent: 'center',
              }}>
                <Text style={{ color: themeStyles.text, fontSize: 18 }}>←</Text>
              </View>
            </Pressable>
            <View style={{ flex: 1 }}>
              <Text style={{ color: themeStyles.text, fontWeight: '700', fontSize: 14 }} numberOfLines={1}>
                {story.title}
              </Text>
              <Text style={{ color: themeStyles.muted, fontSize: 11, marginTop: 2 }}>
                {story.category} · {story.word_count?.toLocaleString()} words
              </Text>
            </View>
            <Pressable onPress={handleShare}>
              <Text style={{ fontSize: 20 }}>🔗</Text>
            </Pressable>
            <Pressable onPress={handleTTS}>
              <Text style={{ fontSize: 20 }}>{isTTSActive ? '🔇' : '🔊'}</Text>
            </Pressable>
            <Pressable onPress={() => setShowSettings(true)}>
              <Text style={{ fontSize: 20 }}>⚙️</Text>
            </Pressable>
          </View>
        </BlurView>
      </Animated.View>

      {/* Content */}
      <AnimatedScrollView
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: 120, paddingBottom: 80, paddingHorizontal: 24 }}
      >
        {/* Title block */}
        <LinearGradient
          colors={['#7C3AED', '#4F46E5']}
          style={{ borderRadius: 20, padding: 24, marginBottom: 28 }}
        >
          <Text style={{ color: 'rgba(255,255,255,0.65)', fontSize: 11, fontWeight: '700', letterSpacing: 1 }}>
            {story.category.toUpperCase()}
          </Text>
          <Text style={{
            color: '#fff',
            fontSize: 26,
            fontWeight: '800',
            marginTop: 6,
            lineHeight: 34,
            fontFamily: fontFamily === 'serif' ? 'PlayfairDisplay_700Bold' : undefined,
          }}>
            {story.title}
          </Text>
          {story.summary && (
            <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 14, marginTop: 10, lineHeight: 22 }}>
              {story.summary}
            </Text>
          )}
        </LinearGradient>

        {/* Story body */}
        <Text
          style={{
            color: themeStyles.text,
            fontSize,
            lineHeight: fontSize * lineHeight,
            fontFamily: fontFamily === 'serif' ? 'PlayfairDisplay_400Regular' : 'Inter_400Regular',
            letterSpacing: 0.2,
          }}
        >
          {story.content}
        </Text>

        {/* End card */}
        <View style={{
          marginTop: 48, padding: 24, borderRadius: 20,
          backgroundColor: 'rgba(124,58,237,0.15)',
          borderWidth: 1, borderColor: 'rgba(124,58,237,0.3)',
          alignItems: 'center',
        }}>
          <Text style={{ fontSize: 32 }}>✨</Text>
          <Text style={{ color: '#F1F0FF', fontSize: 18, fontWeight: '800', marginTop: 12 }}>
            The End
          </Text>
          <Text style={{ color: 'rgba(255,255,255,0.5)', fontSize: 13, marginTop: 6, textAlign: 'center' }}>
            Enjoyed this story? Generate your own AI masterpiece.
          </Text>
          <Pressable onPress={() => router.push('/generate')} style={{ marginTop: 16 }}>
            <LinearGradient
              colors={['#7C3AED', '#4F46E5']}
              style={{ paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12 }}
            >
              <Text style={{ color: '#fff', fontWeight: '700' }}>✨ Create a Story</Text>
            </LinearGradient>
          </Pressable>
        </View>
      </AnimatedScrollView>

      {/* Settings panel */}
      {showSettings && (
        <Pressable
          style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 20 }}
          onPress={() => setShowSettings(false)}
        >
          <Pressable
            style={{ position: 'absolute', bottom: 0, left: 0, right: 0 }}
            onPress={(e) => e.stopPropagation()}
          >
            <BlurView intensity={60} tint="dark" style={{ borderTopLeftRadius: 24, borderTopRightRadius: 24, overflow: 'hidden' }}>
              <View style={{ padding: 24, paddingBottom: 40 }}>
                <View style={{ width: 40, height: 4, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 2, alignSelf: 'center', marginBottom: 20 }} />
                <Text style={{ color: '#F1F0FF', fontSize: 16, fontWeight: '700', marginBottom: 16 }}>Reading Settings</Text>

                {/* Font size */}
                <View style={{ marginBottom: 16 }}>
                  <Text style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12, marginBottom: 8, fontWeight: '600' }}>FONT SIZE</Text>
                  <View style={{ flexDirection: 'row', gap: 8 }}>
                    {[14, 16, 17, 19, 21].map((s) => (
                      <Pressable
                        key={s}
                        onPress={() => setFontSize(s)}
                        style={{
                          flex: 1, paddingVertical: 10, borderRadius: 10,
                          backgroundColor: fontSize === s ? '#7C3AED' : '#1A1A28',
                          alignItems: 'center',
                          borderWidth: 1, borderColor: fontSize === s ? '#7C3AED' : 'rgba(255,255,255,0.08)',
                        }}
                      >
                        <Text style={{ color: '#fff', fontSize: s < 17 ? 12 : s > 17 ? 16 : 14, fontWeight: '700' }}>A</Text>
                      </Pressable>
                    ))}
                  </View>
                </View>

                {/* Theme */}
                <View style={{ marginBottom: 16 }}>
                  <Text style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12, marginBottom: 8, fontWeight: '600' }}>THEME</Text>
                  <View style={{ flexDirection: 'row', gap: 8 }}>
                    {(['dark', 'sepia', 'light', 'amoled'] as ReaderTheme[]).map((t) => (
                      <Pressable
                        key={t}
                        onPress={() => setTheme(t)}
                        style={{
                          flex: 1, paddingVertical: 14, borderRadius: 12,
                          backgroundColor: THEME_STYLES[t].bg,
                          alignItems: 'center',
                          borderWidth: 2,
                          borderColor: theme === t ? '#7C3AED' : 'rgba(255,255,255,0.10)',
                        }}
                      >
                        <Text style={{ color: THEME_STYLES[t].text, fontSize: 12, fontWeight: '700' }}>
                          {t.charAt(0).toUpperCase() + t.slice(1)}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                </View>

                {/* Font family */}
                <View>
                  <Text style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12, marginBottom: 8, fontWeight: '600' }}>FONT</Text>
                  <View style={{ flexDirection: 'row', gap: 8 }}>
                    {(['serif', 'sans'] as const).map((f) => (
                      <Pressable
                        key={f}
                        onPress={() => useReaderStore.getState().setFontFamily(f)}
                        style={{
                          flex: 1, paddingVertical: 14, borderRadius: 12,
                          backgroundColor: fontFamily === f ? '#7C3AED' : '#1A1A28',
                          alignItems: 'center',
                          borderWidth: 1, borderColor: fontFamily === f ? '#7C3AED' : 'rgba(255,255,255,0.08)',
                        }}
                      >
                        <Text style={{
                          color: '#fff', fontSize: 14, fontWeight: '700',
                          fontFamily: f === 'serif' ? 'PlayfairDisplay_700Bold' : undefined,
                        }}>
                          {f === 'serif' ? 'Serif' : 'Sans'}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                </View>
              </View>
            </BlurView>
          </Pressable>
        </Pressable>
      )}
    </View>
  );
}
