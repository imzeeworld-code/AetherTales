# 📖 AetherTales

> **Premium AI-powered novel reader & story generator — built with React Native + Expo + Supabase**

![AetherTales Banner](https://via.placeholder.com/800x200/7C3AED/FFFFFF?text=AetherTales+%7C+Stories+That+Move+Your+Soul)

---

## ✨ Features

- **50 Story Categories** — Fantasy, Romance, Thriller, Cyberpunk, Noir, and 45 more
- **AI Story Generator** — GPT-4o / Grok / Claude 3.5 Sonnet (easily switchable)
- **Immersive Reader** — 4 themes (Dark, Sepia, Light, AMOLED), custom fonts, text-to-speech
- **Beautiful Onboarding** — Animated 3-slide onboarding
- **Supabase Auth** — Email/password + Google/Apple Sign-In
- **Library & Progress Sync** — Save stories, track reading progress
- **Bookmarks** — Mark your place in any story
- **Offline-ready Architecture**
- **RevenueCat** subscription hooks (premium tier)
- **Share stories** via native share sheet
- **60fps animations** with Reanimated 3 + NativeWind glassmorphism UI

---

## 🛠 Tech Stack

| Layer | Tech |
|-------|------|
| Framework | React Native + Expo SDK 52 |
| Routing | Expo Router (file-based) |
| Styling | NativeWind (Tailwind for RN) |
| Animations | Reanimated 3 |
| State | Zustand |
| Data fetching | TanStack Query v5 |
| Backend | Supabase (Auth + Postgres + Storage) |
| AI | OpenAI GPT-4o / xAI Grok / Anthropic Claude |
| Subscriptions | RevenueCat |
| Build | EAS Build |

---

## 🚀 Quick Start

### 1. Prerequisites
```bash
node >= 18
npm >= 9
Expo CLI: npm install -g expo-cli eas-cli
```

### 2. Clone & install
```bash
git clone https://github.com/imzeeworld-code/AetherTales.git
cd AetherTales
npm install
```

### 3. Set up environment
```bash
cp .env.example .env
```
Edit `.env` and fill in:
- `EXPO_PUBLIC_SUPABASE_URL` — from your Supabase project settings
- `EXPO_PUBLIC_SUPABASE_ANON_KEY` — from your Supabase project settings
- `OPENAI_API_KEY` (or `GROK_API_KEY` or `ANTHROPIC_API_KEY`)
- `AI_PROVIDER` — `openai` | `grok` | `claude`

### 4. Set up Supabase
1. Create a project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** → run the contents of `supabase/schema.sql`
3. Enable **Email Auth** in Authentication → Providers
4. (Optional) Enable **Google** and **Apple** OAuth providers

### 5. Run locally
```bash
# Start Expo dev server
npm start

# iOS simulator
npm run ios

# Android emulator
npm run android
```

---

## 📱 Build for Production

### Configure EAS
```bash
eas login
eas build:configure
```

Update your `app.json`:
- `ios.bundleIdentifier` → your bundle ID
- `android.package` → your package name
- `extra.eas.projectId` → from `eas build:configure`

### Build
```bash
# iOS
eas build --platform ios --profile production

# Android
eas build --platform android --profile production

# Both
eas build --platform all --profile production
```

### Submit to stores
```bash
eas submit --platform ios
eas submit --platform android
```

---

## 🤖 AI Configuration

Switch AI provider in your `.env`:

```env
AI_PROVIDER=openai   # Uses GPT-4o
AI_PROVIDER=grok     # Uses xAI Grok-2
AI_PROVIDER=claude   # Uses Claude 3.5 Sonnet
```

Each provider is wired in `lib/ai.ts` — easy to extend with new models.

---

## 🗄 Database Schema

| Table | Purpose |
|-------|---------|
| `profiles` | User profiles, subscription tier, stats |
| `stories` | All stories (AI-generated + human-curated) |
| `library` | User's saved stories + reading progress |
| `bookmarks` | In-story bookmarks with notes |
| `story_likes` | Many-to-many likes |

---

## 📁 Project Structure

```
AetherTales/
├── app/                    # Expo Router screens
│   ├── _layout.tsx         # Root layout (fonts, providers)
│   ├── index.tsx           # Entry point (auth redirect)
│   ├── onboarding.tsx      # 3-slide onboarding
│   ├── generate.tsx        # AI story generator
│   ├── (auth)/             # Login / signup
│   ├── (tabs)/             # Main tab navigation
│   │   ├── index.tsx       # Home feed
│   │   ├── discover.tsx    # Discover + search
│   │   ├── categories.tsx  # All 50 categories
│   │   ├── library.tsx     # My library
│   │   └── profile.tsx     # Profile + settings
│   ├── reader/[id].tsx     # Immersive reader
│   └── category/[name].tsx # Category stories
├── components/
│   ├── cards/              # StoryCard, CategoryCard
│   └── ui/                 # GlassCard, AnimatedButton, etc.
├── hooks/                  # useStories, etc.
├── lib/
│   ├── supabase.ts         # Supabase client + types
│   ├── ai.ts               # AI service (OpenAI/Grok/Claude)
│   └── categories.ts       # All 50 categories
├── store/                  # Zustand stores
│   ├── authStore.ts
│   ├── readerStore.ts
│   └── storyStore.ts
├── supabase/
│   └── schema.sql          # Database schema
├── assets/images/          # App icon, splash, etc.
├── .env.example
├── app.json
├── eas.json
├── tailwind.config.js
└── babel.config.js
```

---

## 🌟 Future Features (Roadmap)

- **Voice Narration** — AI-generated voice audio for each story
- **Collaborative Writing** — Real-time co-authoring with friends
- **Story Series** — Multi-chapter saga management
- **AI Cover Art** — Generate story covers with DALL·E / Stable Diffusion
- **Social Feed** — Follow authors, comment on stories
- **Writing Challenges** — Weekly prompts with community voting
- **Translation** — AI-powered story translation in 40+ languages
- **Story Remix** — "Rewrite in a different genre" feature
- **Reading Goals** — Daily reading streaks and achievements
- **Author Monetization** — Tips and paid stories

---

## 📄 License

MIT © AetherTales

---

*Built with ❤️ using Base44 AI*
