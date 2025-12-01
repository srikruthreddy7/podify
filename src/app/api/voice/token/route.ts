import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import { config } from '@/lib/config';

export async function POST(request: Request) {
  try {
    // Get the current user
    const supabase = await createClient();
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Parse request body
    const body = await request.json();
    const { episodeId, showId } = body;

    if (!episodeId || !showId) {
      return NextResponse.json(
        { error: 'Missing required parameters: episodeId, showId' },
        { status: 400 }
      );
    }

    // Generate unique room name
    const roomName = `episode-${episodeId}-${user.id}-${Date.now()}`;

    // Get the authorization header from the request
    const authHeader = request.headers.get('Authorization');

    // Call Supabase Edge Function to generate LiveKit token
    const supabaseUrl = config.supabase.url;
    const edgeFunctionUrl = `${supabaseUrl}/functions/v1/livekit-token-pod`;

    const response = await fetch(edgeFunctionUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: authHeader || '',
        'apikey': config.supabase.anonKey,
      },
      body: JSON.stringify({
        roomName,
        participantName: user.email || user.user_metadata?.full_name || 'User',
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to generate LiveKit token');
    }

    const tokenData = await response.json();

    return NextResponse.json(tokenData);
  } catch (error: any) {
    console.error('Error generating LiveKit token:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
