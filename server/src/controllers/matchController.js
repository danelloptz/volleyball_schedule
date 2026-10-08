import { PrismaClient } from '@prisma/client';
import { validateSetScore } from '../validators/setValidator.js';
import { calculateMatchResult } from '../services/scoringService.js';
import { calculateStandings } from '../services/standingsService.js';
import { broadcastMatchScore, broadcastMatchStatus, broadcastStandings } from '../services/realtimeService.js';

const prisma = new PrismaClient();

export async function getMatches(req, res, next) {
  try {
    const matches = await prisma.match.findMany({
      include: {
        teamA: true,
        teamB: true,
        sets: { orderBy: { setNumber: 'asc' } },
      },
      orderBy: { scheduledTime: 'asc' },
    });
    res.json(matches);
  } catch (err) {
    next(err);
  }
}

export async function getMatchById(req, res, next) {
  try {
    const { id } = req.params;
    const match = await prisma.match.findUnique({
      where: { id },
      include: {
        teamA: true,
        teamB: true,
        sets: { orderBy: { setNumber: 'asc' } },
      },
    });
    if (!match) return res.status(404).json({ error: 'Матч не найден' });
    res.json(match);
  } catch (err) {
    next(err);
  }
}

export async function createMatch(req, res, next) {
  try {
    const { teamAId, teamBId, scheduledTime } = req.body;

    if (!teamAId || !teamBId || !scheduledTime) {
      return res.status(400).json({ error: 'Заполните все обязательные поля' });
    }

    if (teamAId === teamBId) {
      return res.status(400).json({ error: 'Команда не может играть сама с собой' });
    }

    // Проверка формата времени HH:mm
    if (!/^\d{2}:\d{2}$/.test(scheduledTime)) {
      return res.status(400).json({ error: 'Время должно быть в формате HH:mm' });
    }

    // Предупреждение/ошибка: играет ли команда уже в это время
    const existingSameTime = await prisma.match.findFirst({
      where: {
        scheduledTime,
        OR: [{ teamAId }, { teamBId }, { teamAId: teamBId }, { teamBId: teamAId }],
      },
    });

    if (existingSameTime) {
      return res.status(400).json({ error: `Одна из команд уже имеет матч в ${scheduledTime}` });
    }

    const match = await prisma.match.create({
      data: {
        teamAId,
        teamBId,
        scheduledTime,
        status: 'SCHEDULED',
      },
      include: { teamA: true, teamB: true, sets: true },
    });

    res.status(201).json(match);
  } catch (err) {
    next(err);
  }
}

export async function startMatch(req, res, next) {
  try {
    const { id } = req.params;

    const liveMatch = await prisma.match.findFirst({ where: { status: 'LIVE' } });
    if (liveMatch && liveMatch.id !== id) {
      return res.status(400).json({ error: 'Сейчас уже идет другой LIVE матч. Завершите его сначала.' });
    }

    const match = await prisma.match.findUnique({
      where: { id },
      include: { sets: true },
    });

    if (!match) return res.status(404).json({ error: 'Матч не найден' });

    // Создание первого сета, если еще нет
    let updatedMatch = await prisma.$transaction(async (tx) => {
      let set1 = match.sets.find((s) => s.setNumber === 1);
      if (!set1) {
        await tx.set.create({
          data: {
            matchId: match.id,
            setNumber: 1,
            teamAScore: 0,
            teamBScore: 0,
            status: 'IN_PROGRESS',
          },
        });
      }

      return await tx.match.update({
        where: { id },
        data: {
          status: 'LIVE',
          currentSet: match.currentSet || 1,
          teamACurrentScore: match.teamACurrentScore || 0,
          teamBCurrentScore: match.teamBCurrentScore || 0,
        },
        include: { teamA: true, teamB: true, sets: { orderBy: { setNumber: 'asc' } } },
      });
    });

    broadcastMatchStatus(updatedMatch);
    res.json(updatedMatch);
  } catch (err) {
    next(err);
  }
}

export async function updateLiveScore(req, res, next) {
  try {
    const { id } = req.params;
    const { team, delta } = req.body; // team: 'A' | 'B', delta: 1 | -1

    if (!['A', 'B'].includes(team) || ![-1, 1].includes(delta)) {
      return res.status(400).json({ error: 'Некорректные параметры обновления счёта' });
    }

    const match = await prisma.match.findUnique({
      where: { id },
      include: { sets: true },
    });

    if (!match || match.status !== 'LIVE') {
      return res.status(400).json({ error: 'Матч не находится в статусе LIVE' });
    }

    let newScoreA = match.teamACurrentScore;
    let newScoreB = match.teamBCurrentScore;

    if (team === 'A') {
      newScoreA = Math.max(0, newScoreA + delta);
    } else {
      newScoreB = Math.max(0, newScoreB + delta);
    }

    const updatedMatch = await prisma.$transaction(async (tx) => {
      // Обновляем текущий инпрогресс сет
      await tx.set.updateMany({
        where: {
          matchId: match.id,
          setNumber: match.currentSet,
          status: 'IN_PROGRESS',
        },
        data: {
          teamAScore: newScoreA,
          teamBScore: newScoreB,
        },
      });

      return await tx.match.update({
        where: { id },
        data: {
          teamACurrentScore: newScoreA,
          teamBCurrentScore: newScoreB,
        },
        include: { teamA: true, teamB: true, sets: { orderBy: { setNumber: 'asc' } } },
      });
    });

    broadcastMatchScore(updatedMatch);
    res.json(updatedMatch);
  } catch (err) {
    next(err);
  }
}

export async function finishSet(req, res, next) {
  try {
    const { id } = req.params;

    const match = await prisma.match.findUnique({
      where: { id },
      include: { sets: { orderBy: { setNumber: 'asc' } }, teamA: true, teamB: true },
    });

    if (!match || match.status !== 'LIVE') {
      return res.status(400).json({ error: 'Матч не активен' });
    }

    const scoreA = match.teamACurrentScore;
    const scoreB = match.teamBCurrentScore;

    const validation = validateSetScore(scoreA, scoreB);
    if (!validation.valid) {
      return res.status(400).json({ error: validation.error });
    }

    const winnerSetId = validation.winner === 'A' ? match.teamAId : match.teamBId;

    await prisma.$transaction(async (tx) => {
      // Завершаем текущий сет
      await tx.set.update({
        where: {
          matchId_setNumber: { matchId: match.id, setNumber: match.currentSet },
        },
        data: {
          teamAScore: scoreA,
          teamBScore: scoreB,
          winnerId: winnerSetId,
          status: 'FINISHED',
        },
      });

      // Получаем все завершенные сеты
      const allSets = await tx.set.findMany({
        where: { matchId: match.id, status: 'FINISHED' },
        orderBy: { setNumber: 'asc' },
      });

      const result = calculateMatchResult(allSets, match.teamAId, match.teamBId);

      if (result.isFinished) {
        // Матч окончен
        const finishedMatch = await tx.match.update({
          where: { id: match.id },
          data: {
            status: 'FINISHED',
            winnerId: result.winnerId,
          },
          include: { teamA: true, teamB: true, sets: { orderBy: { setNumber: 'asc' } } },
        });

        broadcastMatchStatus(finishedMatch);
      } else {
        // Создаем следующий сет
        const nextSetNum = match.currentSet + 1;
        await tx.set.create({
          data: {
            matchId: match.id,
            setNumber: nextSetNum,
            teamAScore: 0,
            teamBScore: 0,
            status: 'IN_PROGRESS',
          },
        });

        const liveMatch = await tx.match.update({
          where: { id: match.id },
          data: {
            currentSet: nextSetNum,
            teamACurrentScore: 0,
            teamBCurrentScore: 0,
          },
          include: { teamA: true, teamB: true, sets: { orderBy: { setNumber: 'asc' } } },
        });

        broadcastMatchScore(liveMatch);
      }
    });

    const finalMatch = await prisma.match.findUnique({
      where: { id },
      include: { teamA: true, teamB: true, sets: { orderBy: { setNumber: 'asc' } } },
    });

    if (finalMatch.status === 'FINISHED') {
      const newStandings = await calculateStandings();
      broadcastStandings(newStandings);
    }

    res.json(finalMatch);
  } catch (err) {
    next(err);
  }
}

export async function editMatchResult(req, res, next) {
  try {
    const { id } = req.params;
    const { sets } = req.body; // [{ teamAScore, teamBScore }]

    if (!Array.isArray(sets) || sets.length === 0 || sets.length > 3) {
      return res.status(400).json({ error: 'Передайте от 1 до 3 сетов' });
    }

    const match = await prisma.match.findUnique({ where: { id } });
    if (!match) return res.status(404).json({ error: 'Матч не найден' });

    // Валидация всей структуры матча
    const result = calculateMatchResult(sets, match.teamAId, match.teamBId);
    if (!result.isFinished) {
      return res.status(400).json({ error: 'Указанные сеты не приводят к завершению матча (ни одна команда не набрала 2 победы)' });
    }

    await prisma.$transaction(async (tx) => {
      await tx.set.deleteMany({ where: { matchId: id } });

      for (let i = 0; i < sets.length; i++) {
        const s = sets[i];
        const val = validateSetScore(s.teamAScore, s.teamBScore);
        const setWinnerId = val.winner === 'A' ? match.teamAId : match.teamBId;

        await tx.set.create({
          data: {
            matchId: id,
            setNumber: i + 1,
            teamAScore: s.teamAScore,
            teamBScore: s.teamBScore,
            winnerId: setWinnerId,
            status: 'FINISHED',
          },
        });
      }

      await tx.match.update({
        where: { id },
        data: {
          status: 'FINISHED',
          winnerId: result.winnerId,
          currentSet: sets.length,
          teamACurrentScore: sets[sets.length - 1].teamAScore,
          teamBCurrentScore: sets[sets.length - 1].teamBScore,
        },
      });
    });

    const updatedMatch = await prisma.match.findUnique({
      where: { id },
      include: { teamA: true, teamB: true, sets: { orderBy: { setNumber: 'asc' } } },
    });

    const standings = await calculateStandings();
    broadcastStandings(standings);
    broadcastMatchStatus(updatedMatch);

    res.json(updatedMatch);
  } catch (err) {
    next(err);
  }
}

export async function deleteMatch(req, res, next) {
  try {
    const { id } = req.params;
    await prisma.match.delete({ where: { id } });

    const standings = await calculateStandings();
    broadcastStandings(standings);

    res.json({ success: true });
  } catch (err) {
    next(err);
  }
}