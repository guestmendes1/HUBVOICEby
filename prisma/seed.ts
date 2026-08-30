import { PrismaClient } from '@prisma/client';
import { hash } from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create a demo user
  const demoUser = await prisma.user.upsert({
    where: { email: 'demo@hubbr.com' },
    update: {},
    create: {
      email: 'demo@hubbr.com',
      name: 'Demo User',
      image: null,
      provider: 'demo',
      profile: {
        create: {
          displayName: 'Demo',
          bio: 'Usuário de demonstração do HubBR',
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

  // Create a demo group
  const demoGroup = await prisma.group.create({
    data: {
      name: 'HubBR Comunidade',
      description: 'Grupo oficial de demonstração do HubBR',
      icon: '🚀',
      ownerId: demoUser.id,
    },
  });

  // Add demo user as owner of the group
  await prisma.groupMember.create({
    data: {
      userId: demoUser.id,
      groupId: demoGroup.id,
      role: 'owner',
    },
  });

  // Create default channels
  const textChannel = await prisma.channel.create({
    data: {
      groupId: demoGroup.id,
      name: 'geral',
      type: 'text',
      description: 'Canal de texto geral',
    },
  });

  const memesChannel = await prisma.channel.create({
    data: {
      groupId: demoGroup.id,
      name: 'memes',
      type: 'text',
      description: 'Canal de memes e diversão',
    },
  });

  const voiceChannel = await prisma.channel.create({
    data: {
      groupId: demoGroup.id,
      name: 'Sala Geral',
      type: 'voice',
      description: 'Sala de voz geral',
    },
  });

  const gamingVoice = await prisma.channel.create({
    data: {
      groupId: demoGroup.id,
      name: 'Sala Gaming',
      type: 'voice',
      description: 'Sala de voz para gaming',
    },
  });

  // Create some welcome messages
  const messages = [
    'Bem-vindo ao HubBR! 🚀',
    'Este é o canal geral. Sinta-se à vontade para conversar!',
    'Não esqueça de criar seus próprios canais e grupos.',
  ];

  for (const content of messages) {
    await prisma.message.create({
      data: {
        channelId: textChannel.id,
        userId: demoUser.id,
        content,
      },
    });
  }

  // Create presence
  await prisma.presence.create({
    data: {
      userId: demoUser.id,
      status: 'online',
    },
  });

  console.log('✅ Database seeded successfully!');
  console.log(`   - User: ${demoUser.email}`);
  console.log(`   - Group: ${demoGroup.name}`);
  console.log(`   - Channels: 4 created`);
  console.log(`   - Messages: ${messages.length} created`);
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
