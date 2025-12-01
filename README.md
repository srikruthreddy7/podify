# Podcast Assist Web

A beautiful, modern web application for discovering, listening to, and interacting with podcasts. Built with Next.js 15, featuring a Spotify-inspired design with stunning animations and responsive layouts.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Next.js](https://img.shields.io/badge/Next.js-15-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.6-blue)

## ✨ Features

- 🎧 **Audio Playback**: Full-featured audio player with seek controls and progress tracking
- 🔍 **Podcast Discovery**: Search via iTunes API or add podcasts directly via RSS feed
- 📚 **Library Management**: Organize and browse your podcast subscriptions
- 📝 **Transcripts**: View and interact with episode transcripts (when available)
- 🔖 **Bookmarks**: Save and manage your favorite moments
- 🎙️ **Voice Assistant**: AI-powered voice interactions with LiveKit integration
- ⚡ **Smooth Animations**: Delightful micro-interactions and page transitions with Framer Motion
- 💾 **Offline Storage**: Podcasts and playback state persisted to browser localStorage
- 🔐 **Secure Authentication**: Google OAuth via Supabase with Row Level Security

## 📸 Screenshots

<!-- Add screenshots here -->

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ and npm/yarn/pnpm
- [Supabase](https://supabase.com) account (free tier works)
- [Google Cloud](https://console.cloud.google.com) account (for OAuth)
- [LiveKit](https://livekit.io) account (optional, for voice assistant)

### Quick Start

1. **Clone the repository**:
   ```bash
   git clone https://github.com/srikruthreddy7/podify.git
   cd podify
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up environment variables**:
   ```bash
   cp .env.example .env.local
   ```
   
   Edit `.env.local` with your credentials:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   NEXT_PUBLIC_LIVEKIT_WS_URL=wss://your-livekit-server.livekit.cloud  # Optional
   NEXT_PUBLIC_SERVER_URL=http://localhost:3000
   ```

4. **Set up Supabase**:
   ```bash
   # Install Supabase CLI if needed
   brew install supabase/tap/supabase
   
   # Login and link your project
   supabase login
   supabase link --project-ref YOUR_PROJECT_REF
   
   # Apply database migrations
   supabase db push
   ```

5. **Run the development server**:
   ```bash
   npm run dev
   ```

6. **Open your browser**: [http://localhost:3000](http://localhost:3000)

### Build for Production

```bash
npm run build
npm run start
```

## 🔐 Authentication Setup

The app requires Google OAuth authentication. Follow these steps:

### 1. Configure Google OAuth

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Navigate to **APIs & Services** → **Credentials**
4. Click **Create Credentials** → **OAuth 2.0 Client ID**
5. Set Application type to **Web application**
6. Add authorized redirect URIs:
   - `https://YOUR_PROJECT_REF.supabase.co/auth/v1/callback`
   - `http://localhost:54321/auth/v1/callback` (for local development)
7. Copy the **Client ID** and **Client Secret**

### 2. Configure Supabase

1. Go to your [Supabase Dashboard](https://supabase.com/dashboard)
2. Navigate to **Authentication** → **Providers**
3. Enable **Google** provider
4. Paste your Client ID and Client Secret
5. Save

### 3. Apply Database Migration

```bash
./scripts/apply-migration.sh
```

This creates all required tables with Row Level Security (RLS):
- `profiles` - User profiles (auto-created on signup)
- `user_subscriptions` - Podcast subscriptions
- `bookmarks` - Episode bookmarks
- `listening_history` - Playback progress
- `voice_sessions` - Voice assistant sessions
- `voice_commands` - Individual voice commands

## 🎙️ Voice Assistant (Optional)

For AI-powered voice interactions, set up LiveKit:

1. **Get LiveKit credentials** from [LiveKit Cloud](https://cloud.livekit.io) or self-host

2. **Set Edge Function secrets**:
   ```bash
   supabase secrets set LIVEKIT_API_KEY=your_api_key
   supabase secrets set LIVEKIT_API_SECRET=your_api_secret
   ```

3. **Deploy Edge Functions**:
   ```bash
   supabase functions deploy livekit-token-pod
   supabase functions deploy podcast-index
   ```

4. **Update environment**:
   ```env
   NEXT_PUBLIC_LIVEKIT_WS_URL=wss://your-livekit-server.livekit.cloud
   ```

See `supabase/README.md` for detailed Edge Function documentation.

## 🏗️ Architecture

### Tech Stack

| Category | Technology |
|----------|------------|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS |
| State | Zustand + localStorage |
| Animations | Framer Motion |
| Auth | Supabase Auth |
| Voice | LiveKit |
| RSS Parsing | fast-xml-parser |

### Project Structure

```
├── src/
│   ├── app/                  # Next.js App Router pages
│   │   ├── auth/             # Login & OAuth callback
│   │   ├── api/              # API routes
│   │   ├── library/          # Podcast library
│   │   ├── discover/         # Search & discovery
│   │   ├── podcast/[id]/     # Podcast detail
│   │   └── settings/         # User settings
│   ├── components/           # React components
│   ├── store/                # Zustand state slices
│   ├── services/             # API services
│   ├── lib/                  # Utilities & config
│   └── types/                # TypeScript definitions
├── supabase/
│   ├── functions/            # Edge Functions
│   ├── migrations/           # Database migrations
│   └── config.toml           # Local dev config
├── scripts/                  # Utility scripts
└── docs/                     # Additional documentation
```

## 🎨 Design System

### Typography
- **Display**: Syne (700-800) - Headings
- **Body**: Outfit (300-600) - Content
- **Mono**: JetBrains Mono - Timestamps

### Color Palette
```css
/* Primary */
--primary: #7C3AED;      /* Purple */
--accent: #D946EF;       /* Fuchsia */

/* Backgrounds */
--background: #0a0a0a;
--surface: #1e1e1e;

/* Text */
--text-primary: #FFFFFF;
--text-secondary: #A1A1A1;
```

## 📱 Responsive Design

- **Mobile**: Bottom tab navigation, touch-optimized
- **Desktop**: Sidebar navigation, keyboard shortcuts
- **Breakpoints**: sm (640px), md (768px), lg (1024px)

## 🔧 Configuration

### Audio Player
Configurable in `src/lib/config.ts`:
- Seek interval: 15 seconds
- Transcript context: ±120 seconds

### Podcasts
- iTunes Search API for discovery (no API key required)
- Standard RSS 2.0 and Atom feeds
- Podcasting 2.0 namespace support

## 🚧 Roadmap

- [ ] Full-screen Now Playing with transcript
- [ ] Playback speed controls
- [ ] Chapter navigation
- [ ] Queue management
- [ ] Sleep timer
- [ ] OPML import/export
- [ ] PWA with offline playback
- [ ] Keyboard shortcuts
- [ ] Theme toggle (dark/light)

## 🤝 Contributing

We welcome contributions! Please see [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

### Quick Contribution Guide

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Make your changes
4. Run linting: `npm run lint`
5. Commit: `git commit -m 'feat: add amazing feature'`
6. Push: `git push origin feature/amazing-feature`
7. Open a Pull Request

### Development Guidelines

- Use TypeScript for type safety
- Follow the established design system
- Maintain responsive design principles
- Write meaningful commit messages ([Conventional Commits](https://conventionalcommits.org))

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Design inspired by [Spotify](https://spotify.com)
- Podcast data from [iTunes Search API](https://developer.apple.com/library/archive/documentation/AudioVideo/Conceptual/iTuneSearchAPI/)
- Fonts from [Google Fonts](https://fonts.google.com) (Syne, Outfit, JetBrains Mono)
- Authentication by [Supabase](https://supabase.com)
- Voice by [LiveKit](https://livekit.io)

---

<p align="center">
  Built with ❤️ using Next.js 15
</p>
