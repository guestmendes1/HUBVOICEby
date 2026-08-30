import { getServerSession } from 'next-auth';
import { NextResponse } from 'next/server';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      include: {
        profile: true,
        userSettings: true,
        Presence: true,
        groupMembers: {
          include: {
            group: {
              include: {
                members: {
                  include: {
                    user: { include: { profile: true } },
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json(user);
  } catch (error) {
    console.error('Error fetching user:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Update profile
    if (body.displayName || body.bio || body.status) {
      await prisma.profile.upsert({
        where: { userId: user.id },
        update: {
          ...(body.displayName && { displayName: body.displayName }),
          ...(body.bio !== undefined && { bio: body.bio }),
          ...(body.status && { status: body.status }),
        },
        create: {
          userId: user.id,
          displayName: body.displayName || user.name || user.email.split('@')[0],
          bio: body.bio || '',
          status: body.status || 'online',
        },
      });
    }

    // Update settings
    if (body.theme || body.notifications !== undefined || body.soundEnabled !== undefined) {
      await prisma.userSettings.upsert({
        where: { userId: user.id },
        update: {
          ...(body.theme && { theme: body.theme }),
          ...(body.notifications !== undefined && { notifications: body.notifications }),
          ...(body.soundEnabled !== undefined && { soundEnabled: body.soundEnabled }),
        },
        create: {
          userId: user.id,
          theme: body.theme || 'dark',
          notifications: body.notifications ?? true,
          soundEnabled: body.soundEnabled ?? true,
        },
      });
    }

    // Return updated user
    const updatedUser = await prisma.user.findUnique({
      where: { id: user.id },
      include: {
        profile: true,
        userSettings: true,
      },
    });

    return NextResponse.json(updatedUser);
  } catch (error) {
    console.error('Error updating user:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
