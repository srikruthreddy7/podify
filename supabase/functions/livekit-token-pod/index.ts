// Follow this setup guide to integrate the Deno language server with your editor:
// https://deno.land/manual/getting_started/setup_your_environment
// This enables autocomplete, go to definition, etc.
// Setup type definitions for built-in Supabase Runtime APIs
// @ts-nocheck
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { AccessToken } from "livekit-server-sdk";
import { RoomAgentDispatch, RoomConfiguration } from "npm:@livekit/protocol";

const LIVEKIT_API_KEY = Deno.env.get('LIVEKIT_API_KEY');
const LIVEKIT_SECRET_KEY = Deno.env.get('LIVEKIT_API_SECRET');

// CORS headers for cross-origin requests
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS, PUT, DELETE'
};

console.log("Hello from LiveKit Token Generator!");

Deno.serve(async (req) => {
  console.log(`=== Function called: ${req.method} ${req.url} ===`);
  console.log('Request headers:', Object.fromEntries(req.headers.entries()));

  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    console.log('Handling CORS preflight request');
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    console.log('Processing request...');

    if (!LIVEKIT_API_KEY || !LIVEKIT_SECRET_KEY) {
      console.error('Missing LiveKit credentials');
      return new Response(
        JSON.stringify({ error: 'Server configuration error' }),
        {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    const requestBody = await req.text();
    console.log('Raw request body:', requestBody);

    let parsedBody;
    try {
      parsedBody = JSON.parse(requestBody);
      console.log('Parsed request body:', parsedBody);
    } catch (parseError) {
      console.error('Failed to parse request body:', parseError);
      return new Response(
        JSON.stringify({ error: 'Invalid JSON in request body' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    const { roomName, participantName, podcastRssUrl, episodeUrl, currentTimestamp } = parsedBody;

    if (!roomName || !participantName) {
      return new Response(
        JSON.stringify({ error: 'roomName and participantName are required' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    // Create access token
    const token = new AccessToken(
      LIVEKIT_API_KEY,
      LIVEKIT_SECRET_KEY,
      {
        identity: participantName,
        name: participantName,
        ttl: '2h'
      }
    );

    // Grant permissions for the room
    token.addGrant({
      room: roomName,
      roomJoin: true,
      canPublish: true,
      canSubscribe: true,
      canPublishData: true
    });

    // Prepare agent metadata for podcast context
    const agentMetadata = {
      "roomName": roomName,
      "participantName": participantName
    };

    // Include podcast context if provided
    if (podcastRssUrl && episodeUrl && currentTimestamp !== undefined) {
      agentMetadata.podcastContext = {
        rssUrl: podcastRssUrl,
        episodeUrl: episodeUrl,
        currentTimestamp: currentTimestamp
      };
      console.log(`Including podcast context in agent metadata:`, agentMetadata.podcastContext);
    }

    // Dispatch agent on participant join
    token.roomConfig = new RoomConfiguration({
      agents: [
        new RoomAgentDispatch({
          agentName: "podcast-agent",
          metadata: JSON.stringify(agentMetadata)
        })
      ]
    });

    // Generate JWT token
    const jwt = await token.toJwt();

    console.log(`Generated token for participant: ${participantName} in room: ${roomName}`);

    return new Response(
      JSON.stringify({ token: jwt }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );

  } catch (error) {
    console.error('Error generating LiveKit token:', error);
    return new Response(
      JSON.stringify({ error: 'Failed to generate token' }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});

/* To invoke locally:

  1. Run `supabase start` (see: https://supabase.com/docs/reference/cli/supabase-start)
  2. Make an HTTP request:

  curl -i --location --request POST 'http://127.0.0.1:54321/functions/v1/livekit-token-pod' \
    --header 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0' \
    --header 'Content-Type: application/json' \
    --data '{"roomName":"test-room","participantName":"Test User","podcastRssUrl":"https://example.com/feed.xml","episodeUrl":"https://example.com/episode.mp3","currentTimestamp":123.45}'

*/
