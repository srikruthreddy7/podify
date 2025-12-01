# Authentication Setup Guide

## ✅ What's Already Done

1. **Google OAuth** - You've already configured:
   - ✅ Google Client ID
   - ✅ Google Client Secret
   - ✅ Redirect URIs configured

2. **Code Updates** - Just completed:
   - ✅ Route protection enabled in middleware
   - ✅ Removed "Continue as guest" bypass
   - ✅ Protected all routes except `/auth/*`
   - ✅ Auto-redirect to `/library` after login
   - ✅ Auto-redirect to `/login` if not authenticated

## 🚨 Critical Step Required: Apply Database Migration

Your database currently has **no tables**. You MUST run this command:

```bash
# Navigate to the project directory
cd path/to/web-app

# Apply migrations
supabase db push
```

This will create:
- ✅ `profiles` table with RLS
- ✅ `user_subscriptions` table with RLS
- ✅ `bookmarks` table with RLS
- ✅ `listening_history` table with RLS
- ✅ `voice_sessions` table with RLS
- ✅ `voice_commands` table with RLS
- ✅ Automatic profile creation trigger
- ✅ All security policies (RLS)

## 🧪 Testing Authentication Flow

### Step 1: Start your dev server
```bash
npm run dev
```

### Step 2: Test the flow

1. **Open** `http://localhost:3000`
   - Should **automatically redirect** to `/auth/login` (not logged in)

2. **Click "Continue with Google"**
   - Should open Google OAuth consent screen
   - Select your Google account
   - Grant permissions

3. **After Google authentication**
   - Should redirect to `/auth/callback`
   - Then automatically redirect to `/library`
   - A profile should be **automatically created** in the database

4. **Try accessing any route**
   - Should work normally when authenticated
   - Try `/discover`, `/settings`, etc.

5. **Open incognito window**
   - Try `http://localhost:3000`
   - Should **block access** and redirect to `/auth/login`

### Step 3: Verify database

After logging in, check Supabase dashboard:
- Go to Table Editor → `profiles`
- You should see your user profile created automatically

## 🔒 Security Features Now Active

### Route Protection
- ✅ All routes require authentication except:
  - `/auth/login`
  - `/auth/callback`
  - `/api/proxy/*` (RSS proxy)
  - `/api/rss-proxy/*`

### Database Security (RLS)
- ✅ Users can only see their own data
- ✅ Users can only modify their own data
- ✅ Profile auto-creation on signup
- ✅ All queries filtered by `auth.uid()`

## 🔧 Environment Variables Check

Make sure these are set in your `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
NEXT_PUBLIC_LIVEKIT_WS_URL=wss://your-livekit-server.com
NEXT_PUBLIC_SERVER_URL=http://localhost:3000
```

## 🐛 Troubleshooting

### Issue: "Failed to sign in with Google"
**Fix:** Check that redirect URIs in Google Cloud Console include:
- `https://your-project-ref.supabase.co/auth/v1/callback`
- `http://localhost:54321/auth/v1/callback`

### Issue: "Cannot read profile after login"
**Fix:** Make sure you ran `supabase db push` to create tables

### Issue: Infinite redirect loop
**Fix:** Clear cookies and restart dev server

### Issue: Google OAuth shows "redirect_uri_mismatch"
**Fix:** Add the exact redirect URI shown in error to Google Cloud Console

## 📝 Quick Test Checklist

- [ ] Run `supabase db push`
- [ ] Start dev server: `npm run dev`
- [ ] Visit `http://localhost:3000` - redirects to `/auth/login`
- [ ] Click "Continue with Google" - Google OAuth opens
- [ ] Complete Google sign-in - redirects to `/library`
- [ ] Check Supabase dashboard - profile created
- [ ] Try accessing `/discover` - works (authenticated)
- [ ] Open incognito - redirects to `/auth/login`
- [ ] Try accessing protected routes in incognito - blocked

## 🎉 Success Indicators

When everything works correctly:
1. ✅ Cannot access app without signing in
2. ✅ Google OAuth completes successfully
3. ✅ Profile is created automatically in database
4. ✅ Can access all features after login
5. ✅ Incognito/logged-out users are blocked
6. ✅ Users can only see their own data
