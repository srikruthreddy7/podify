# Fixing LiveKit Voice Assistant Error

## Problem
The voice assistant is failing with a 404 error when trying to generate a LiveKit token. This is because the `livekit-token-pod` Edge Function is not deployed to Supabase.

## Root Cause
The Edge Function `livekit-token-pod` exists in the codebase (`supabase/functions/livekit-token-pod/`) but has not been deployed to the Supabase project yet.

## Solution

### Step 1: Login to Supabase (if not already logged in)
```bash
supabase login
```

### Step 2: Set LiveKit Environment Secrets
You need to provide your LiveKit API credentials as Supabase secrets:

```bash
supabase secrets set LIVEKIT_API_KEY=your_livekit_api_key_here
supabase secrets set LIVEKIT_API_SECRET=your_livekit_secret_key_here
```

**Where to get LiveKit credentials:**
1. Go to https://cloud.livekit.io
2. Sign in or create an account
3. Create a new project or select an existing one
4. Go to Settings → Keys
5. Copy your API Key and API Secret

### Step 3: Deploy the Edge Function
```bash
supabase functions deploy livekit-token-pod --no-verify-jwt
```

Or use the provided script:
```bash
./scripts/deploy-livekit-function.sh
```

### Step 4: Verify Deployment
After deployment, you should see the function listed:
```bash
supabase functions list
```

You should see `livekit-token-pod` with status `ACTIVE`.

## Testing
1. Navigate to any episode page in your app
2. Click the voice assistant button
3. The LiveKit token should now be generated successfully
4. You should be able to start a voice session

## Monitoring
To check Edge Function logs:
```bash
supabase functions logs livekit-token-pod
```

Or view them in the Supabase dashboard at:
https://supabase.com/dashboard/project/YOUR_PROJECT_ID/logs/edge-functions

## What the Edge Function Does
The `livekit-token-pod` function:
1. Accepts a room name and participant name
2. Creates a LiveKit JWT token with proper permissions
3. Configures room settings to dispatch a podcast agent
4. Returns the token to the client for connecting to LiveKit

## Additional Notes
- The function uses `--no-verify-jwt` flag because JWT verification is handled by the Next.js API route (`/api/voice/token`)
- The LiveKit secrets are stored securely in Supabase and only accessible to Edge Functions
- The token has a 2-hour TTL (time-to-live) before expiring


