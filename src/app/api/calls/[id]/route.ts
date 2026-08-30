import { getServerSession } from 'next-auth';
import { NextResponse } from 'next/server';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// End a call
export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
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

    const meetSpace = await prisma.meetSpace.findUnique({
      where: { id: params.id },
    });

    if (!meetSpace) {
      return NextResponse.json({ error: 'Call not found' }, { status: 404 });
    }

    // Mark all participants as left
    await prisma.callParticipant.updateMany({
      where: {
        meetSpaceId: params.id,
        leftAt: null,
      },
      data: {
        leftAt: new Date(),
      },
    });

    // End the call
    await prisma.meetSpace.update({
      where: { id: params.id },
      data: {
        status: 'ended',
        endedAt: new Date(),
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error ending call:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// Update participant state (mute, video, screen share)
export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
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
    const { isMuted, isVideoOn, isScreenSharing, action } = body;

    if (action === 'leave') {
      // Leave the call
      await prisma.callParticipant.updateMany({
        where: {
          meetSpaceId: params.id,
          userId: user.id,
          leftAt: null,
        },
        data: {
          leftAt: new Date(),
        },
      });

      // Check if any participants remain
      const remainingParticipants = await prisma.callParticipant.count({
        where: {
          meetSpaceId: params.id,
          leftAt: null,
        },
      });

      // If no one left, end the call
      if (remainingParticipants === 0) {
        await prisma.meetSpace.update({
          where: { id: params.id },
          data: {
            status: 'ended',
            endedAt: new Date(),
          },
        });
      }

      return NextResponse.json({ success: true });
    }

    // Update participant state
    const participant = await prisma.callParticipant.findFirst({
      where: {
        meetSpaceId: params.id,
        userId: user.id,
        leftAt: null,
      },
    });

    if (!participant) {
      return NextResponse.json({ error: 'Not in this call' }, { status: 404 });
    }

    const updatedParticipant = await prisma.callParticipant.update({
      where: { id: participant.id },
      data: {
        ...(isMuted !== undefined && { isMuted }),
        ...(isVideoOn !== undefined && { isVideoOn }),
        ...(isScreenSharing !== undefined && { isScreenSharing }),
      },
      include: {
        user: {
          include: { profile: true },
        },
      },
    });

    return NextResponse.json(updatedParticipant);
  } catch (error) {
    console.error('Error updating call:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
