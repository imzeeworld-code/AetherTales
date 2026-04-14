import React, { useState } from 'react';
import {
  View, Text, ScrollView, Pressable, TextInput,
  KeyboardAvoidingView, Platform, Alert, StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { CATEGORIES } from '@/lib/categories';
import { generateStory, type StoryLength, type StoryTone } from '@/lib/ai';
import { useStoryStore } from '@/store/storyStore';
import { useAuthStore } from '@/store/authStore';
import { supabase } from '@/lib/supabase';
import { AnimatedButton } from '@/components/ui/AnimatedButton';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

const LENGTH_OPTIONS: { value: StoryLength; label: string; desc: string; emoji: string }[] = [
  { value: 'short_story', label: 'Short Story', desc: '~2,500 words · 10–15 min read', emoji: '📄' },
  { value: 'chapter',     label: 'Novel Chapter', desc: '~4,000 words · 20 min read', emoji: '📑' },
  { value: 'novella',     label: 'Novella',     desc: '~6,000 words · 30 min read', emoji: '📗' },
  { value: 'series_starter', label: 'Series Starter', desc: '~5,000 words + hooks', emoji: '📚' },
];

const TONE_OPTIONS: { value: StoryTone; label: string; emoji: string }[] = [
  { value: 'dramatic',     label: 'Dramatic',      emoji: '🎭' },
  { value: 'romantic',     label: 'Romantic',      emoji: '💕' },
  { value: 'dark',         label: 'Dark',           emoji: '🌑' },
  { value: 'lighthearted', label: 'Lighthearted',  emoji: '☀️' },
  { value: 'suspenseful',  label: 'Suspenseful',   emoji: '⚡' },
  { value: 'whimsical',    label: 'Whimsical',     emoji: '✨' },
  { value: 'literary',     label: 'Literary',      emoji: '🖊️' },
  { value: 'action-packed',label: 'Action-packed', emoji: '💥' },
];

export default function GenerateScreen() {
  const [step, setStep] = useState(1);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [selectedLength, setSelectedLength] = useState<StoryLength>('short_story');
  const [selectedTone, setSelectedTone] = useState<StoryTone>('dramatic');
  const [prompt, setPrompt] = useState('');
  const [protagonist, setProtagonist] = useState('');
  const [generatedStory, setGeneratedStory] = useState<any>(null);

  const { isGenerating, progress, startGeneration, setProgress, setResult, setError } = useStoryStore();
  const { user } = useAuthStore();

  const handleGenerate = async () => {
    if (!selectedCategory) { Alert.alert('Choose a category first'); return; }

    startGeneration({ category: selectedCategory, length: selectedLength, tone: selectedTone, prompt, protagonist });

    // Simulate progress
    const progressInterval = setInterval(() => {
      setProgress(Math.min(progress + 8, 85));
    }, 1200);

    try {
      const story = await generateStory({
        category: selectedCategory,
        length: selectedLength,
        tone: selectedTone,
        prompt: prompt || undefined,
        protagonist: protagonist || undefined,
      });

      clearInterval(progressInterval);
      setResult(story);
      setGeneratedStory(story);
      setStep(3);
    } catch (e: any) {
      clearInterval(progressInterval);
      setError(e.message);
      Alert.alert('Generation failed', e.message);
    }
  };

  const handleSave = async () => {
    if (!generatedStory || !user) return;
    const { error } = await supabase.from('stories').insert({
      user_id: user.id,
      title: generatedStory.title,
      content: generatedStory.content,
      summary: generatedStory.summary,
      category: selectedCategory,
      tags: generatedStory.tags,
      length_type: selectedLength,
      tone: selectedTone,
      prompt_used: prompt || null,
      word_count: generatedStory.wordCount,
      is_public: false,
      is_featured: false,
    });
    if (error) { Alert.alert('Save failed', error.message); return; }
    Alert.alert('Saved! ✨', 'Your story has been added to your library.', [
      { text: 'View Library', onPress: () => router.replace('/(tabs)/library') },
      { text: 'Generate Another', onPress: () => { setStep(1); setGeneratedStory(null); } },
    ]);
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#0A0A0F' }}>
      <StatusBar barStyle="light-content" />

      {/* Header */}
      <LinearGradient
        colors={['#1A0A2E', '#0A0A0F']}
        style={{ paddingTop: 60, paddingHorizontal: 20, paddingBottom: 16 }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View>
            <Text style={{ color: 'rgba(241,240,255,0.5)', fontSize: 12, fontWeight: '600', letterSpacing: 1 }}>
              STEP {Math.min(step, 2)} OF 2
            </Text>
            <Text style={{ color: '#F1F0FF', fontSize: 24, fontWeight: '800', marginTop: 2, letterSpacing: -0.5 }}>
              {step === 1 ? 'Craft Your Story' : step === 2 ? 'Generating...' : '✨ Your Story'}
            </Text>
          </View>
          <Pressable onPress={() => router.back()}>
            <View style={{ backgroundColor: '#1A1A28', width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ color: '#fff', fontSize: 16 }}>✕</Text>
            </View>
          </Pressable>
        </View>

        {/* Progress bar */}
        <View style={{ height: 3, backgroundColor: '#1A1A28', borderRadius: 2, marginTop: 16 }}>
          <Animated.View
            style={{
              height: 3,
              width: step === 3 ? '100%' : `${(step / 2) * 100}%`,
              backgroundColor: '#7C3AED',
              borderRadius: 2,
            }}
          />
        </View>
      </LinearGradient>

      {step === 1 && (
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
            {/* Category */}
            <Animated.View entering={FadeInDown.duration(500)}>
              <SectionLabel label="Choose Genre *" />
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 4 }}>
                {CATEGORIES.map((c) => (
                  <Pressable
                    key={c.id}
                    onPress={() => setSelectedCategory(c.name)}
                    style={{ marginRight: 8 }}
                  >
                    <LinearGradient
                      colors={selectedCategory === c.name ? c.gradient : ['#1A1A28', '#1A1A28']}
                      style={{
                        paddingHorizontal: 14, paddingVertical: 9, borderRadius: 100,
                        borderWidth: 1,
                        borderColor: selectedCategory === c.name ? 'transparent' : 'rgba(255,255,255,0.10)',
                        flexDirection: 'row', alignItems: 'center', gap: 6,
                      }}
                    >
                      <Text style={{ fontSize: 14 }}>{c.emoji}</Text>
                      <Text style={{ color: '#fff', fontSize: 13, fontWeight: '600' }}>{c.name}</Text>
                    </LinearGradient>
                  </Pressable>
                ))}
              </ScrollView>
            </Animated.View>

            {/* Length */}
            <Animated.View entering={FadeInDown.delay(100).duration(500)} style={{ marginTop: 24 }}>
              <SectionLabel label="Story Length" />
              <View style={{ gap: 8 }}>
                {LENGTH_OPTIONS.map((l) => (
                  <Pressable
                    key={l.value}
                    onPress={() => setSelectedLength(l.value)}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      backgroundColor: selectedLength === l.value ? 'rgba(124,58,237,0.2)' : '#1A1A28',
                      borderRadius: 14,
                      padding: 14,
                      borderWidth: 1,
                      borderColor: selectedLength === l.value ? '#7C3AED' : 'rgba(255,255,255,0.08)',
                      gap: 12,
                    }}
                  >
                    <Text style={{ fontSize: 22 }}>{l.emoji}</Text>
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: '#F1F0FF', fontWeight: '700', fontSize: 14 }}>{l.label}</Text>
                      <Text style={{ color: 'rgba(255,255,255,0.4)', fontSize: 12, marginTop: 2 }}>{l.desc}</Text>
                    </View>
                    {selectedLength === l.value && (
                      <View style={{ width: 20, height: 20, borderRadius: 10, backgroundColor: '#7C3AED', alignItems: 'center', justifyContent: 'center' }}>
                        <Text style={{ color: '#fff', fontSize: 12 }}>✓</Text>
                      </View>
                    )}
                  </Pressable>
                ))}
              </View>
            </Animated.View>

            {/* Tone */}
            <Animated.View entering={FadeInDown.delay(200).duration(500)} style={{ marginTop: 24 }}>
              <SectionLabel label="Tone & Mood" />
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {TONE_OPTIONS.map((t) => (
                  <Pressable
                    key={t.value}
                    onPress={() => setSelectedTone(t.value)}
                    style={{
                      paddingHorizontal: 14, paddingVertical: 9, borderRadius: 100,
                      backgroundColor: selectedTone === t.value ? '#7C3AED' : '#1A1A28',
                      borderWidth: 1,
                      borderColor: selectedTone === t.value ? '#7C3AED' : 'rgba(255,255,255,0.10)',
                      flexDirection: 'row', alignItems: 'center', gap: 6,
                    }}
                  >
                    <Text style={{ fontSize: 14 }}>{t.emoji}</Text>
                    <Text style={{ color: '#fff', fontSize: 13, fontWeight: '600' }}>{t.label}</Text>
                  </Pressable>
                ))}
              </View>
            </Animated.View>

            {/* Prompt */}
            <Animated.View entering={FadeInDown.delay(300).duration(500)} style={{ marginTop: 24 }}>
              <SectionLabel label="Story Premise (optional)" />
              <TextInput
                value={prompt}
                onChangeText={setPrompt}
                placeholder="e.g. A marine biologist discovers an intelligent deep-sea creature that may be older than civilization..."
                placeholderTextColor="rgba(255,255,255,0.25)"
                multiline
                numberOfLines={4}
                textAlignVertical="top"
                style={{
                  backgroundColor: '#1A1A28',
                  borderRadius: 14,
                  padding: 16,
                  color: '#F1F0FF',
                  fontSize: 14,
                  lineHeight: 22,
                  minHeight: 100,
                  borderWidth: 1,
                  borderColor: 'rgba(255,255,255,0.10)',
                }}
              />
            </Animated.View>

            {/* Protagonist */}
            <Animated.View entering={FadeInDown.delay(400).duration(500)} style={{ marginTop: 16 }}>
              <SectionLabel label="Protagonist (optional)" />
              <TextInput
                value={protagonist}
                onChangeText={setProtagonist}
                placeholder="e.g. Elena Voss, 34, cynical marine biologist haunted by her father's disappearance at sea..."
                placeholderTextColor="rgba(255,255,255,0.25)"
                multiline
                numberOfLines={2}
                textAlignVertical="top"
                style={{
                  backgroundColor: '#1A1A28',
                  borderRadius: 14,
                  padding: 16,
                  color: '#F1F0FF',
                  fontSize: 14,
                  lineHeight: 22,
                  minHeight: 70,
                  borderWidth: 1,
                  borderColor: 'rgba(255,255,255,0.10)',
                }}
              />
            </Animated.View>
          </ScrollView>

          <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: 20, backgroundColor: '#0A0A0F' }}>
            <AnimatedButton
              label={isGenerating ? 'Generating...' : '✨ Generate Story'}
              onPress={handleGenerate}
              gradient={['#7C3AED', '#06B6D4']}
              size="lg"
              disabled={isGenerating || !selectedCategory}
            />
          </View>
        </KeyboardAvoidingView>
      )}

      {/* Generating state */}
      {isGenerating && (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40 }}>
          <LoadingSpinner size={60} colors={['#7C3AED', '#06B6D4']} />
          <Text style={{ color: '#F1F0FF', fontSize: 22, fontWeight: '800', marginTop: 28, textAlign: 'center' }}>
            Crafting your story...
          </Text>
          <Text style={{ color: 'rgba(255,255,255,0.5)', fontSize: 14, marginTop: 10, textAlign: 'center', lineHeight: 22 }}>
            Our AI is weaving characters, plot, and prose into something extraordinary
          </Text>
          <View style={{ width: '100%', height: 4, backgroundColor: '#1A1A28', borderRadius: 2, marginTop: 32 }}>
            <View style={{ height: 4, width: `${progress}%`, backgroundColor: '#7C3AED', borderRadius: 2 }} />
          </View>
        </View>
      )}

      {/* Result */}
      {step === 3 && generatedStory && !isGenerating && (
        <View style={{ flex: 1 }}>
          <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 120 }}>
            <LinearGradient
              colors={['#7C3AED', '#4F46E5']}
              style={{ borderRadius: 20, padding: 24, marginBottom: 20 }}
            >
              <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 12, fontWeight: '600', letterSpacing: 1 }}>
                {selectedCategory.toUpperCase()} · {generatedStory.wordCount.toLocaleString()} WORDS
              </Text>
              <Text style={{ color: '#fff', fontSize: 24, fontWeight: '800', marginTop: 8, lineHeight: 32 }}>
                {generatedStory.title}
              </Text>
              <Text style={{ color: 'rgba(255,255,255,0.75)', fontSize: 14, marginTop: 10, lineHeight: 22 }}>
                {generatedStory.summary}
              </Text>
            </LinearGradient>

            <Text style={{ color: '#F1F0FF', fontSize: 15, lineHeight: 26, fontFamily: 'serif' }}>
              {generatedStory.content.slice(0, 800)}...
            </Text>

            <Text style={{ color: 'rgba(255,255,255,0.4)', fontSize: 13, marginTop: 16, textAlign: 'center' }}>
              Full story saved to your library
            </Text>
          </ScrollView>

          <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: 20, gap: 10, backgroundColor: '#0A0A0F' }}>
            <AnimatedButton
              label="💾 Save to Library"
              onPress={handleSave}
              gradient={['#7C3AED', '#4F46E5']}
              size="lg"
            />
            <Pressable
              onPress={() => { setStep(1); setGeneratedStory(null); }}
              style={{ padding: 16, alignItems: 'center' }}
            >
              <Text style={{ color: 'rgba(255,255,255,0.5)', fontSize: 14 }}>Generate Another</Text>
            </Pressable>
          </View>
        </View>
      )}
    </View>
  );
}

function SectionLabel({ label }: { label: string }) {
  return (
    <Text style={{ color: 'rgba(255,255,255,0.6)', fontSize: 12, fontWeight: '700', letterSpacing: 1, marginBottom: 10 }}>
      {label.toUpperCase()}
    </Text>
  );
}
