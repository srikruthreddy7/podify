# 🔒 Authentication Testing Checklist

## ⚡ Quick Start

Run this single command to set up your database:

```bash
./scripts/apply-migration.sh
```

Or manually:

```bash
supabase login
supabase link --project-ref YOUR_PROJECT_REF
supabase db push
```

## 🧪 Authentication Tests

### Test 1: Unauthenticated Access (Should Block)
```bash
# Start the app
npm run dev

# Open in browser (or incognito)
open http://localhost:3000
```

**Expected Result:** ✅ Automatically redirects to `/auth/login`

---

### Test 2: Google OAuth Sign In
```bash
# Open login page
open http://localhost:3000/auth/login
```

**Steps:**
1. Click "Continue with Google"
2. Select Google account
3. Grant permissions

**Expected Result:** 
- ✅ Redirects to `/auth/callback`
- ✅ Then redirects to `/library`
- ✅ Profile created in database automatically

---

### Test 3: Authenticated Access (Should Allow)

After signing in, try accessing:
- http://localhost:3000/library
- http://localhost:3000/discover
- http://localhost:3000/settings

**Expected Result:** ✅ All routes accessible

---

### Test 4: Re-authentication Check

**Steps:**
1. Sign in with Google
2. Close browser
3. Open browser again
4. Go to http://localhost:3000

**Expected Result:** ✅ Still authenticated (cookies preserved)

---

### Test 5: Incognito Mode (Should Block)

**Steps:**
1. Open incognito/private window
2. Try to access http://localhost:3000/library

**Expected Result:** ✅ Redirects to `/auth/login`

---

### Test 6: Database Profile Creation

**Steps:**
1. Sign in with Google
2. Open Supabase Dashboard for your project
3. Go to "Table Editor" → "profiles"

**Expected Result:** ✅ Your profile exists with:
- ID (from auth.users)
- Email
- Full name
- Avatar URL

---

### Test 7: Row Level Security (RLS)

**Steps:**
1. Sign in as User A
2. Create a bookmark
3. Sign out
4. Sign in as User B
5. Try to view User A's bookmarks

**Expected Result:** ✅ User B cannot see User A's data

---

### Test 8: Logout Flow

**Steps:**
1. Sign in
2. Open browser console
3. Run:
```javascript
const supabase = createClient()
await supabase.auth.signOut()
window.location.href = '/'
```

**Expected Result:** ✅ Redirects to `/auth/login`

---

## 🔍 Debugging Commands

### Check if database tables exist:
```bash
supabase db dump --data-only
```

### View current user in browser console:
```javascript
const supabase = createClient()
const { data: { user } } = await supabase.auth.getUser()
console.log(user)
```

### Check RLS policies:
```bash
supabase db diff
```

### View auth logs:
Go to your Supabase Dashboard → Authentication → Users

---

## ✅ Success Criteria

All tests should pass:
- [x] Unauthenticated users blocked from app
- [x] Google OAuth sign-in works
- [x] Profile auto-created on first sign-in
- [x] Authenticated users can access all features
- [x] Cookies persist across browser sessions
- [x] Incognito mode blocks access
- [x] RLS policies enforce user isolation
- [x] Logout works correctly

---

## 🐛 Common Issues & Solutions

### Issue: "redirect_uri_mismatch"
**Solution:** Add these to Google Cloud Console OAuth settings:
- `https://your-project-ref.supabase.co/auth/v1/callback`
- `http://localhost:54321/auth/v1/callback`

### Issue: "relation profiles does not exist"
**Solution:** Run `./scripts/apply-migration.sh`

### Issue: Infinite redirect loop
**Solution:** Clear cookies and restart dev server

### Issue: Profile not created after sign-in
**Solution:** Check Supabase logs for trigger errors

### Issue: Can't access app after sign-in
**Solution:** Check middleware is not blocking authenticated users

---

## 📊 Expected Database Schema

After migration, you should have these tables:

1. **profiles** - User profiles
2. **user_subscriptions** - Podcast subscriptions  
3. **bookmarks** - Episode bookmarks
4. **listening_history** - Playback progress
5. **voice_sessions** - Voice assistant sessions
6. **voice_commands** - Individual voice commands

All with RLS enabled and proper policies.
