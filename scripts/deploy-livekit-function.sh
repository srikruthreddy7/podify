#!/bin/bash

# Script to deploy the LiveKit token Edge Function

set -e

echo "🚀 Deploying LiveKit Token Edge Function"
echo "=========================================="
echo ""

# Check if logged in to Supabase
echo "✓ Checking Supabase authentication..."
if ! supabase projects list &>/dev/null; then
    echo "❌ Not logged in to Supabase. Please run: supabase login"
    exit 1
fi

# Check if LiveKit secrets are set
echo "✓ Checking LiveKit environment variables..."
echo ""
echo "⚠️  Make sure you have set the following secrets:"
echo "   supabase secrets set LIVEKIT_API_KEY=your_livekit_api_key"
echo "   supabase secrets set LIVEKIT_API_SECRET=your_livekit_api_secret"
echo ""
read -p "Have you set the LiveKit secrets? (y/n) " -n 1 -r
echo ""

if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "Please set the secrets first and then rerun this script."
    exit 1
fi

# Deploy the function
echo ""
echo "📦 Deploying livekit-token-pod function..."
cd "$(dirname "$0")/.."
supabase functions deploy livekit-token-pod --no-verify-jwt

echo ""
echo "✅ Deployment complete!"
echo ""
echo "To test the function, visit your episode page and try starting a voice assistant session."


