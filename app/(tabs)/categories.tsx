import React, { useState } from 'react';
import { View, Text, FlatList, TextInput, Pressable, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { CATEGORIES } from '@/lib/categories';
import { CategoryCard } from '@/components/cards/CategoryCard';
import type { Category } from '@/lib/categories';

export default function CategoriesScreen() {
  const [search, setSearch] = useState('');

  const filtered = CATEGORIES.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  const handleCategoryPress = (category: Category) => {
    router.push(`/category/${encodeURIComponent(category.name)}`);
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#0A0A0F' }}>
      <StatusBar barStyle="light-content" />

      {/* Header */}
      <LinearGradient
        colors={['#1A0A2E', '#0A0A0F']}
        style={{ paddingTop: 60, paddingHorizontal: 20, paddingBottom: 20 }}
      >
        <Animated.View entering={FadeInDown.duration(500)}>
          <Text style={{ color: 'rgba(241,240,255,0.5)', fontSize: 12, fontWeight: '600', letterSpacing: 1 }}>
            ALL GENRES
          </Text>
          <Text style={{ color: '#F1F0FF', fontSize: 28, fontWeight: '800', marginTop: 4, letterSpacing: -0.5 }}>
            50 Categories
          </Text>
          <Text style={{ color: 'rgba(241,240,255,0.5)', fontSize: 14, marginTop: 4 }}>
            Every story finds its home here
          </Text>
        </Animated.View>

        {/* Search */}
        <Animated.View entering={FadeInDown.delay(100).duration(500)} style={{ marginTop: 16 }}>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: '#1A1A28',
              borderRadius: 14,
              paddingHorizontal: 14,
              borderWidth: 1,
              borderColor: 'rgba(255,255,255,0.10)',
            }}
          >
            <Text style={{ fontSize: 18, marginRight: 8 }}>🔍</Text>
            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Search categories..."
              placeholderTextColor="rgba(255,255,255,0.3)"
              style={{ flex: 1, color: '#F1F0FF', fontSize: 15, paddingVertical: 14 }}
            />
            {search.length > 0 && (
              <Pressable onPress={() => setSearch('')}>
                <Text style={{ color: 'rgba(255,255,255,0.4)', fontSize: 18 }}>✕</Text>
              </Pressable>
            )}
          </View>
        </Animated.View>
      </LinearGradient>

      {/* Grid */}
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id.toString()}
        numColumns={2}
        columnWrapperStyle={{ justifyContent: 'space-between', paddingHorizontal: 16 }}
        contentContainerStyle={{ paddingTop: 8, paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
        renderItem={({ item, index }) => (
          <CategoryCard category={item} onPress={handleCategoryPress} index={index} />
        )}
        ListEmptyComponent={
          <View style={{ alignItems: 'center', marginTop: 60 }}>
            <Text style={{ fontSize: 48 }}>🔍</Text>
            <Text style={{ color: '#F1F0FF', fontSize: 18, fontWeight: '700', marginTop: 16 }}>No matches</Text>
            <Text style={{ color: 'rgba(255,255,255,0.4)', fontSize: 14, marginTop: 6 }}>
              Try a different search term
            </Text>
          </View>
        }
      />
    </View>
  );
}
