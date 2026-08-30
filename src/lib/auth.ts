import type { NextAuthOptions } from 'next-auth';
import GoogleProvider from 'next-auth/providers/google';
import { prisma } from '@/lib/prisma';

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      authorization: {
        params: {
          prompt: 'consent',
          access_type: 'offline',
          response_type: 'code',
          scope: [
            'openid',
            'email',
            'profile',
            'https://www.googleapis.com/auth/meetings.space.created',
          ].join(' '),
        },
      },
    }),
  ],
  callbacks: {
    async signIn({ user, account, profile }) {
      if (!user.email) return false;

      try {
        // Find or create user in database
        const dbUser = await prisma.user.upsert({
          where: { email: user.email },
          update: {
            name: user.name,
            image: user.image,
            provider: account?.provider || 'google',
            providerId: account?.providerAccountId || user.id,
          },
          create: {
            email: user.email,
            name: user.name,
            image: user.image,
            provider: account?.provider || 'google',
            providerId: account?.providerAccountId || user.id,
            profile: {
              create: {
                displayName: user.name || user.email.split('@')[0],
                bio: '',
                status: 'online',
              },
            },
            userSettings: {
              create: {
                theme: 'dark',
                notifications: true,
                soundEnabled: true,
                language: 'pt-BR',
              },
            },
          },
        });

        // Update presence
        await prisma.presence.upsert({
          where: { userId: dbUser.id },
          update: { status: 'online', lastSeen: new Date() },
          create: { userId: dbUser.id, status: 'online' },
        });

        // Store the user ID in the token
        (user as any).dbId = dbUser.id;

        return true;
      } catch (error) {
        console.error('Error during sign in:', error);
        return false;
      }
    },
    async jwt({ token, user, account }) {
      if (user) {
        (token as any).dbId = (user as any).dbId;
      }
      if (account) {
        token.accessToken = account.access_token;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user && token) {
        const dbUser = await prisma.user.findUnique({
          where: { email: session.user.email! },
          include: { profile: true },
        });

        if (dbUser) {
          (session as any).userId = dbUser.id;
          (session as any).userProfile = dbUser.profile;
        }
      }
      return session;
    },
    async redirect({ url, baseUrl }) {
      // Redirect to app after login
      if (url.startsWith('/')) return `${baseUrl}${url}`;
      if (new URL(url).origin === baseUrl) return url;
      return `${baseUrl}/app`;
    },
  },
  pages: {
    signIn: '/login',
    error: '/login',
  },
  session: {
    strategy: 'jwt',
  },
  secret: process.env.NEXTAUTH_SECRET,
};
