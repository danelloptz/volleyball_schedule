import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

export async function getTeams(req, res, next) {
  try {
    const teams = await prisma.team.findMany({
      orderBy: { name: 'asc' },
    });
    res.json(teams);
  } catch (err) {
    next(err);
  }
}

export async function getTeamById(req, res, next) {
  try {
    const { id } = req.params;
    const team = await prisma.team.findUnique({ where: { id } });
    if (!team) return res.status(404).json({ error: 'Команда не найдена' });

    const matches = await prisma.match.findMany({
      where: {
        OR: [{ teamAId: id }, { teamBId: id }],
      },
      include: {
        teamA: true,
        teamB: true,
        sets: { orderBy: { setNumber: 'asc' } },
      },
      orderBy: { scheduledTime: 'asc' },
    });

    res.json({ team, matches });
  } catch (err) {
    next(err);
  }
}

export async function createTeam(req, res, next) {
  try {
    const { name } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Название команды обязательно' });
    }

    const existing = await prisma.team.findUnique({ where: { name: name.trim() } });
    if (existing) {
      return res.status(400).json({ error: 'Команда с таким названием уже существует' });
    }

    const team = await prisma.team.create({
      data: { name: name.trim() },
    });
    res.status(201).json(team);
  } catch (err) {
    next(err);
  }
}

export async function updateTeam(req, res, next) {
  try {
    const { id } = req.params;
    const { name } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Название команды обязательно' });
    }

    const team = await prisma.team.update({
      where: { id },
      data: { name: name.trim() },
    });
    res.json(team);
  } catch (err) {
    next(err);
  }
}

export async function deleteTeam(req, res, next) {
  try {
    const { id } = req.params;

    const matchesCount = await prisma.match.count({
      where: {
        OR: [{ teamAId: id }, { teamBId: id }],
      },
    });

    if (matchesCount > 0) {
      return res.status(400).json({
        error: 'Нельзя удалить команду, у которой уже есть матчи. Сначала удалите связанные матчи.',
      });
    }

    await prisma.team.delete({ where: { id } });
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
}