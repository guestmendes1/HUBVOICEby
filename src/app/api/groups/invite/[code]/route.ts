import { getServerSession } from 'next-auth';
import { NextResponse } from 'next/server';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(
  request: Request,
  { params }: { params: { code: string } }
) {
  try {
    // Get invitation info (no auth required for viewing)
    const invitation = await prisma.invitation.findUnique({
      where: { code: params.code },
      include: {
        group: {
          include: {
            _count: {
              select: { members: true },
            },
          },
        },
      },
    });

    if (!invitation) {
      return NextResponse.json({ error: 'Invalid invitation code' }, { status: 404 });
    }

    // Check expiration
    if (invitation.expiresAt && new Date() > invitation.expiresAt) {
      return NextResponse.json({ error: 'Invitation has expired' }, { status: 410 });
    }

    // Check max uses
    if (invitation.maxUses && invitation.uses >= invitation.maxUses) {
      return NextResponse.json({ error: 'Invitation has reached maximum uses' }, { status: 410 });
    }

    return NextResponse.json({
      group: {
        id: invitation.group.id,
        name: invitation.group.name,
        description: invitation.group.description,
        icon: invitation.group.icon,
        memberCount: invitation.group._count.members,
      },
      invitation: {
        code: invitation.code,
        expiresAt: invitation.expiresAt,
      },
    });
  } catch (error) {
    console.error('Error fetching invitation:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(
  request: Request,
  { params }: { params: { code: string } }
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

    // Find invitation
    const invitation = await prisma.invitation.findUnique({
      where: { code: params.code },
    });

    if (!invitation) {
      return NextResponse.json({ error: 'Invalid invitation code' }, { status: 404 });
    }

    // Check expiration
    if (invitation.expiresAt && new Date() > invitation.expiresAt) {
      return NextResponse.json({ error: 'Invitation has expired' }, { status: 410 });
    }

    // Check max uses
    if (invitation.maxUses && invitation.uses >= invitation.maxUses) {
      return NextResponse.json({ error: 'Invitation has reached maximum uses' }, { status: 410 });
    }

    // Check if already a member
    const existingMember = await prisma.groupMember.findUnique({
      where: {
        userId_groupId: {
          userId: user.id,
          groupId: invitation.groupId,
        },
      },
    });

    if (existingMember) {
      return NextResponse.json({ message: 'Already a member' }, { status: 200 });
    }

    // Join group
    await prisma.groupMember.create({
      data: {
        userId: user.id,
        groupId: invitation.groupId,
        role: 'member',
      },
    });

    // Increment usage
    await prisma.invitation.update({
      where: { id: invitation.id },
      data: { uses: { increment: 1 } },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error joining group:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
