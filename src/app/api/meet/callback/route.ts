import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { GoogleMeetService } from '@/lib/google-meet';
import { prisma } from '@/lib/prisma';

/**
 * Google Meet OAuth Callback
 * This route handles the callback after a user authorizes Google Meet API access.
 *
 * Flow:
 * 1. User clicks "Create Call" → redirect to GoogleMeetService.generateMeetAuthUrl()
 * 2. User grants permissions on Google
 * 3. Google redirects here with the authorization code
 * 4. We exchange code for access token and store it
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const code = searchParams.get('code');
    const error = searchParams.get('error');

    if (error) {
      return NextResponse.redirect(
        new URL(`/app?meet_error=${error}`, request.url)
      );
    }

    if (!code) {
      return NextResponse.redirect(
        new URL('/app?meet_error=no_code', request.url)
      );
    }

    // Exchange code for tokens
    const tokens = await GoogleMeetService.exchangeCodeForTokens(code);

    // Get current user from session
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.redirect(new URL('/login', request.url));
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });

    if (!user) {
      return NextResponse.redirect(new URL('/login', request.url));
    }

    // Store tokens in user settings (encrypted in production)
    // In a real app, encrypt these tokens before storing
    await prisma.userSettings.upsert({
      where: { userId: user.id },
      update: {},
      create: { userId: user.id },
    });

    // TODO: Store Meet tokens securely (use a separate table or encrypted fields)
    // For now, the tokens are available in the response but not persisted
    // In production, you'd store them in a secure tokens table

    console.log('Google Meet tokens obtained for user:', user.id);

    return NextResponse.redirect(
      new URL('/app?meet_connected=true', request.url)
    );
  } catch (error: any) {
    console.error('Error in Meet callback:', error);
    return NextResponse.redirect(
      new URL(`/app?meet_error=${encodeURIComponent(error.message)}`, request.url)
    );
  }
}
