import { google } from 'googleapis';

// Google Meet API Configuration
// This module is prepared for integration with Google Meet REST API
// When credentials are provided, it will use real API endpoints

const SCOPES = ['https://www.googleapis.com/auth/meetings.space.created'];
const MEET_API_BASE = 'https://meet.googleapis.com/v2';

/**
 * Create an OAuth2 client for Google Meet API
 */
export function createOAuth2Client(accessToken?: string) {
  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
  );

  if (accessToken) {
    oauth2Client.setCredentials({ access_token: accessToken });
  }

  return oauth2Client;
}

/**
 * Generate Google Meet OAuth URL for user authorization
 */
export function generateMeetAuthUrl(userId: string) {
  const oauth2Client = createOAuth2Client();

  const url = oauth2Client.generateAuthUrl({
    access_type: 'offline',
    scope: SCOPES,
    state: userId,
    prompt: 'consent',
  });

  return url;
}

/**
 * Exchange authorization code for tokens
 */
export async function exchangeCodeForTokens(code: string) {
  const oauth2Client = createOAuth2Client();
  const { tokens } = await oauth2Client.getToken(code);
  oauth2Client.setCredentials(tokens);

  return {
    accessToken: tokens.access_token,
    refreshToken: tokens.refresh_token,
    expiryDate: tokens.expiry_date,
  };
}

/**
 * Make authenticated request to Google Meet REST API
 */
async function meetApiRequest(
  accessToken: string,
  method: string,
  path: string,
  body?: object
) {
  const url = `${MEET_API_BASE}${path}`;
  const headers: Record<string, string> = {
    Authorization: `Bearer ${accessToken}`,
    'Content-Type': 'application/json',
  };

  const response = await fetch(url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(
      `Google Meet API error ${response.status}: ${JSON.stringify(errorData)}`
    );
  }

  return response.json();
}

/**
 * Create a Google Meet space
 * Endpoint: POST https://meet.googleapis.com/v2/spaces
 */
export async function createMeetSpace(accessToken: string, meetingName?: string) {
  try {
    const data = await meetApiRequest(accessToken, 'POST', '/spaces', {
      ...(meetingName ? { meetingName } : {}),
    });

    return {
      spaceId: (data.name || '').replace('spaces/', ''),
      meetingUri: data.meetingUri || '',
      meetingSpace: data,
    };
  } catch (error: any) {
    console.error('Error creating Meet space:', error);
    throw new Error(`Failed to create Meet space: ${error.message}`);
  }
}

/**
 * Get information about a Google Meet space
 * Endpoint: GET https://meet.googleapis.com/v2/spaces/{spaceId}
 */
export async function getMeetSpace(accessToken: string, spaceId: string) {
  try {
    const data = await meetApiRequest(accessToken, 'GET', `/spaces/${spaceId}`);
    return data;
  } catch (error: any) {
    console.error('Error getting Meet space:', error);
    throw new Error(`Failed to get Meet space: ${error.message}`);
  }
}

/**
 * Get participants of a Google Meet space
 * Endpoint: GET https://meet.googleapis.com/v2/spaces/{spaceId}/participants
 */
export async function getMeetParticipants(accessToken: string, spaceId: string) {
  try {
    const data = await meetApiRequest(
      accessToken,
      'GET',
      `/spaces/${spaceId}/participants`
    );
    return data.participants || [];
  } catch (error: any) {
    console.error('Error getting Meet participants:', error);
    return [];
  }
}

/**
 * Google Meet API Service
 *
 * Current capabilities:
 * - OAuth 2.0 authorization flow
 * - Create meeting spaces
 * - Get meeting information
 * - Get participants (when available)
 *
 * Requirements for production:
 * 1. Google Cloud project with Meet API enabled
 * 2. OAuth 2.0 credentials with meetings.space.created scope
 * 3. User consent for the scope
 *
 * Documentation: https://developers.google.com/meet/api
 */
export const GoogleMeetService = {
  createOAuth2Client,
  generateMeetAuthUrl,
  exchangeCodeForTokens,
  createMeetSpace,
  getMeetSpace,
  getMeetParticipants,
};

export default GoogleMeetService;
