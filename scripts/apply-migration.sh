#!/bin/bash

echo "🚀 Applying Supabase Database Migration..."
echo ""

# Check if supabase CLI is installed
if ! command -v supabase &> /dev/null; then
    echo "❌ Supabase CLI not found. Installing..."
    brew install supabase/tap/supabase
fi

# Check if logged in
echo "📝 Checking Supabase authentication..."
if ! supabase projects list &> /dev/null; then
    echo "🔐 Please login to Supabase..."
    supabase login
fi

# Link to project if not already linked
if [ ! -f ".supabase/config.toml" ]; then
    echo "🔗 Linking to Supabase project..."
    echo ""
    echo "Enter your Supabase project reference (found in project settings):"
    read -p "Project ref: " PROJECT_REF
    supabase link --project-ref "$PROJECT_REF"
fi

# Apply migrations
echo ""
echo "📊 Applying database migrations..."
supabase db push

# Check status
if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Migration applied successfully!"
    echo ""
    echo "📋 Verifying tables..."
    supabase db diff
    echo ""
    echo "🎉 Your database is ready!"
    echo ""
    echo "Next steps:"
    echo "1. Run: npm run dev"
    echo "2. Open: http://localhost:3000"
    echo "3. Test: Sign in with Google"
else
    echo ""
    echo "❌ Migration failed. Please check the error above."
    exit 1
fi
