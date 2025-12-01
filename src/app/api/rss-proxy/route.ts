import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const feedUrl = request.nextUrl.searchParams.get('url');

  if (!feedUrl) {
    return NextResponse.json(
      { error: 'Feed URL is required' },
      { status: 400 }
    );
  }

  try {
    // Validate URL
    new URL(feedUrl);
  } catch {
    return NextResponse.json(
      { error: 'Invalid feed URL' },
      { status: 400 }
    );
  }

  try {
    const headers: HeadersInit = {
      'User-Agent': 'PodcastAssist/1.0',
    };

    // Forward conditional request headers if provided
    const etag = request.nextUrl.searchParams.get('etag');
    const lastModified = request.nextUrl.searchParams.get('lastModified');

    if (etag) headers['If-None-Match'] = etag;
    if (lastModified) headers['If-Modified-Since'] = lastModified;

    const response = await fetch(feedUrl, {
      headers,
      // Set a timeout to prevent hanging
      signal: AbortSignal.timeout(15000),
    });

    // Handle 304 Not Modified
    if (response.status === 304) {
      return new NextResponse(null, { status: 304 });
    }

    if (!response.ok) {
      return NextResponse.json(
        { error: `Failed to fetch feed: ${response.statusText}` },
        { status: response.status }
      );
    }

    const xmlText = await response.text();

    // Return the RSS feed with CORS headers
    return new NextResponse(xmlText, {
      status: 200,
      headers: {
        'Content-Type': 'application/xml',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
        // Forward caching headers
        'ETag': response.headers.get('etag') || '',
        'Last-Modified': response.headers.get('last-modified') || '',
        'Cache-Control': 'public, max-age=300', // Cache for 5 minutes
      },
    });
  } catch (error) {
    console.error('RSS proxy error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch RSS feed' },
      { status: 500 }
    );
  }
}

// Handle OPTIONS request for CORS preflight
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}
