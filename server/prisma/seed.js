import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Начинаем заполнение базы данных (Seeding)...');

  // Очистка существующих данных
  await prisma.set.deleteMany();
  await prisma.match.deleteMany();
  await prisma.team.deleteMany();
  await prisma.admin.deleteMany();

  // Создание администратора
  const adminLogin = process.env.ADMIN_LOGIN || 'admin';
  const adminPass = process.env.ADMIN_PASSWORD || 'change-me';
  const hashedPassword = await bcrypt.hash(adminPass, 10);

  await prisma.admin.create({
    data: {
      login: adminLogin,
      password: hashedPassword,
    },
  });
  console.log(`👤 Администратор создан: ${adminLogin}`);

  // Создание 6 команд
  const teamsData = [
    { name: 'Команда Север' },
    { name: 'Команда Юг' },
    { name: 'Команда Восток' },
    { name: 'Команда Запад' },
    { name: 'Команда Центр' },
    { name: 'Команда Олимп' },
  ];

  const teams = [];
  for (const t of teamsData) {
    const created = await prisma.team.create({ data: t });
    teams.push(created);
  }
  console.log(`🏐 Создано ${teams.length} команд.`);

  // Создание демонстрационных матчей
  // Завершённый матч 1 (2:0 -> 3:0 очка)
  const m1 = await prisma.match.create({
    data: {
      teamAId: teams[0].id,
      teamBId: teams[1].id,
      scheduledTime: '09:00',
      status: 'FINISHED',
      currentSet: 2,
      teamACurrentScore: 25,
      teamBCurrentScore: 18,
      winnerId: teams[0].id,
      sets: {
        create: [
          { setNumber: 1, teamAScore: 25, teamBScore: 20, winnerId: teams[0].id, status: 'FINISHED' },
          { setNumber: 2, teamAScore: 25, teamBScore: 18, winnerId: teams[0].id, status: 'FINISHED' },
        ],
      },
    },
  });

  // Завершённый матч 2 (2:1 -> 2:1 очка)
  const m2 = await prisma.match.create({
    data: {
      teamAId: teams[2].id,
      teamBId: teams[3].id,
      scheduledTime: '10:00',
      status: 'FINISHED',
      currentSet: 3,
      teamACurrentScore: 25,
      teamBCurrentScore: 22,
      winnerId: teams[2].id,
      sets: {
        create: [
          { setNumber: 1, teamAScore: 25, teamBScore: 21, winnerId: teams[2].id, status: 'FINISHED' },
          { setNumber: 2, teamAScore: 20, teamBScore: 25, winnerId: teams[3].id, status: 'FINISHED' },
          { setNumber: 3, teamAScore: 25, teamBScore: 22, winnerId: teams[2].id, status: 'FINISHED' },
        ],
      },
    },
  });

  // LIVE матч
  const m3 = await prisma.match.create({
    data: {
      teamAId: teams[4].id,
      teamBId: teams[5].id,
      scheduledTime: '11:00',
      status: 'LIVE',
      currentSet: 2,
      teamACurrentScore: 18,
      teamBCurrentScore: 15,
      sets: {
        create: [
          { setNumber: 1, teamAScore: 25, teamBScore: 22, winnerId: teams[4].id, status: 'FINISHED' },
          { setNumber: 2, teamAScore: 18, teamBScore: 15, status: 'IN_PROGRESS' },
        ],
      },
    },
  });

  // Запланированные матчи
  await prisma.match.create({
    data: {
      teamAId: teams[0].id,
      teamBId: teams[2].id,
      scheduledTime: '12:00',
      status: 'SCHEDULED',
    },
  });

  await prisma.match.create({
    data: {
      teamAId: teams[1].id,
      teamBId: teams[3].id,
      scheduledTime: '13:00',
      status: 'SCHEDULED',
    },
  });

  console.log('✅ Демонстрационные данные успешно загружены!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });