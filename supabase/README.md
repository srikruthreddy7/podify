# Supabase Setup Guide

This guide will help you set up Supabase for the Podcast Assist web app, including database migrations, edge functions, and Google OAuth authentication.

## Prerequisites

- [Supabase CLI](https://supabase.com/docs/guides/cli) installed
- A Supabase project (create one at [supabase.com](https://supabase.com))
- Google OAuth credentials (for Sign in with Google)
- LiveKit server credentials (for voice assistant)

## 1. Initial Setup

### Link your Supabase project

```bash
# Login to Supabase
supabase login

# Link to your project
supabase link --project-ref your-project-ref
```

## 2. Database Setup

### Run migrations

```bash
# Run all migrations
supabase db push

# Or apply migrations manually
supabase migration up
```

This will create:
- `profiles` table (user profiles)
- `user_subscriptions` table (podcast subscriptions)
- `bookmarks` table (episode bookmarks)
- `listening_history` table (playback progress)
- `voice_sessions` table (voice assistant sessions)
- `voice_commands` table (individual voice commands)

### Verify tables

```bash
supabase db diff
```

## 3. Set up Google OAuth

### Get Google OAuth credentials

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable Google+ API
4. Go to "Credentials" → "Create Credentials" → "OAuth 2.0 Client ID"
5. Application type: Web application
6. Add authorized redirect URIs:
   - `https://your-project-ref.supabase.co/auth/v1/callback`
   - `http://localhost:54321/auth/v1/callback` (for local development)
7. Copy Client ID and Client Secret

### Configure in Supabase

1. Go to your Supabase project dashboard
2. Navigate to "Authentication" → "Providers"
3. Enable "Google" provider
4. Paste your Client ID and Client Secret
5. Save

### Set environment variables

Create `.env.local` in your Supabase project:

```bash
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
```

## 4. Deploy Edge Functions

### Set up Edge Function secrets

```bash
# Set LiveKit credentials
supabase secrets set LIVEKIT_API_KEY=your_livekit_api_key
supabase secrets set LIVEKIT_API_SECRET=your_livekit_api_secret

# Set Podcast Index API credentials (optional, for podcast-index function)
supabase secrets set PODCAST_INDEX_API_KEY=your_podcast_index_api_key
supabase secrets set PODCAST_INDEX_API_SECRET=your_podcast_index_api_secret
```

### Deploy the functions

```bash
# Deploy livekit-token-pod function (LiveKit token generation for podcasts)
supabase functions deploy livekit-token-pod

# Deploy podcast-index function (Podcast Index API proxy)
supabase functions deploy podcast-index

# Test the functions locally
supabase functions serve
```

### Test the livekit-token-pod function

```bash
curl -X POST 'http://localhost:54321/functions/v1/livekit-token-pod' \
  -H 'Authorization: Bearer YOUR_SUPABASE_ANON_KEY' \
  -H 'Content-Type: application/json' \
  -d '{
    "roomName": "test-room-123",
    "participantName": "Test User",
    "podcastRssUrl": "https://example.com/feed.xml",
    "episodeUrl": "https://example.com/episode.mp3",
    "currentTimestamp": 123.45
  }'
```

### Test the podcast-index function

```bash
curl -X POST 'http://localhost:54321/functions/v1/podcast-index' \
  -H 'Content-Type: application/json' \
  -d '{
    "action": "trending",
    "params": {
      "max": 10
    }
  }'
```

## 5. Environment Variables for Web App

Update your web app's `.env.local`:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# LiveKit
NEXT_PUBLIC_LIVEKIT_WS_URL=wss://your-livekit-server.com

# Server URL (for edge functions)
NEXT_PUBLIC_SERVER_URL=https://your-project-ref.supabase.co/functions/v1
```

## 6. LiveKit Setup

### Option A: Use LiveKit Cloud

1. Sign up at [livekit.io](https://livekit.io/)
2. Create a new project
3. Get your API Key, API Secret, and WebSocket URL
4. Add to Supabase secrets (see step 4 above)

### Option B: Self-host LiveKit

Follow [LiveKit's self-hosting guide](https://docs.livekit.io/deploy/)

## 7. Testing

### Test authentication

1. Run your web app: `npm run dev`
2. Navigate to `/auth/login`
3. Click "Sign in with Google"
4. Verify user is created in Supabase Auth
5. Check that profile is created in `profiles` table

### Test voice assistant

1. Login to the app
2. Play an episode
3. Click the voice assistant button
4. Verify LiveKit token is generated
5. Check `voice_sessions` table for new session

## 8. Row Level Security (RLS)

All tables have RLS enabled with the following policies:

- **Profiles**: Users can only view/update their own profile
- **Subscriptions**: Users can only see their own subscriptions
- **Bookmarks**: Users can only manage their own bookmarks
- **Listening History**: Users can only see their own playback history
- **Voice Sessions**: Users can only see their own voice sessions
- **Voice Commands**: Users can only see their own commands

## 9. Backup and Restore

### Create a backup

```bash
supabase db dump -f backup.sql
```

### Restore from backup

```bash
supabase db reset --db-url your-database-url
psql -h your-db-host -p 5432 -U postgres -d postgres -f backup.sql
```

## 10. Monitoring

Monitor your edge functions in the Supabase dashboard:

1. Go to "Edge Functions" in your project
2. View logs and invocations
3. Set up alerts for errors

## Troubleshooting

### Edge function fails with "Missing LiveKit configuration"

Make sure you've set all required secrets:

```bash
supabase secrets list
```

Should show:
- LIVEKIT_API_KEY
- LIVEKIT_API_SECRET
- LIVEKIT_WS_URL

### Google OAuth fails

1. Check redirect URIs in Google Cloud Console
2. Verify Client ID and Secret in Supabase
3. Make sure Google+ API is enabled

### RLS blocking queries

If you're getting permission errors:

1. Make sure user is authenticated (`auth.uid()` returns a value)
2. Check RLS policies in Supabase dashboard
3. Test policies:

```sql
SELECT auth.uid(); -- Should return user ID when authenticated
```

## Additional Resources

- [Supabase Documentation](https://supabase.com/docs)
- [LiveKit Documentation](https://docs.livekit.io)
- [Google OAuth Setup](https://developers.google.com/identity/protocols/oauth2)
