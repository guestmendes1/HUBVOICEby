import { getServerSession } from 'next-auth';
import { NextResponse } from 'next/server';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// Start a new call in a voice channel
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const body = await request.json();
    const { channelId } = body;

    if (!channelId) {
      return NextResponse.json({ error: 'Channel ID required' }, { status: 400 });
    }

    // Verify channel is a voice channel
    const channel = await prisma.channel.findUnique({
      where: { id: channelId },
    });

    if (!channel || channel.type !== 'voice') {
      return NextResponse.json({ error: 'Invalid voice channel' }, { status: 400 });
    }

    // Check if user is member of the group
    const membership = await prisma.groupMember.findUnique({
      where: {
        userId_groupId: {
          userId: user.id,
          groupId: channel.groupId,
        },
      },
    });

    if (!membership) {
      return NextResponse.json({ error: 'Not a member of this group' }, { status: 403 });
    }

    // Check if there's already an active call
    const existingCall = await prisma.meetSpace.findFirst({
      where: {
        channelId,
        status: 'active',
      },
    });

    if (existingCall) {
      // Join existing call
      const existingParticipant = await prisma.callParticipant.findFirst({
        where: {
          meetSpaceId: existingCall.id,
          userId: user.id,
          leftAt: null,
        },
      });

      if (!existingParticipant) {
        await prisma.callParticipant.create({
          data: {
            meetSpaceId: existingCall.id,
            userId: user.id,
            channelId,
          },
        });
      }

      return NextResponse.json(existingCall);
    }

    // Create new call/meet space
    const meetSpace = await prisma.meetSpace.create({
      data: {
        channelId,
        createdBy: user.id,
        status: 'active',
        participants: {
          create: {
            userId: user.id,
            channelId,
          },
        },
      },
      include: {
        participants: {
          include: {
            user: {
              include: { profile: true },
            },
          },
        },
      },
    });

    return NextResponse.json(meetSpace, { status: 201 });
  } catch (error) {
    console.error('Error creating call:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// Get active calls for a channel
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const channelId = searchParams.get('channelId');

    if (!channelId) {
      return NextResponse.json({ error: 'Channel ID required' }, { status: 400 });
    }

    const meetSpace = await prisma.meetSpace.findFirst({
      where: {
        channelId,
        status: 'active',
      },
      include: {
        participants: {
          where: { leftAt: null },
          include: {
            user: {
              include: { profile: true },
            },
          },
        },
      },
    });

    return NextResponse.json(meetSpace || null);
  } catch (error) {
    console.error('Error fetching call:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
