import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

/**
 * Вычисление турнирной таблицы
 * Источник истины: команды и завершённые матчи
 */
export async function calculateStandings() {
  const teams = await prisma.team.findMany();
  const finishedMatches = await prisma.match.findMany({
    where: { status: 'FINISHED' },
    include: { sets: true },
  });

  // Карта статистики для каждой команды
  const statsMap = {};
  for (const team of teams) {
    statsMap[team.id] = {
      id: team.id,
      name: team.name,
      played: 0,
      won: 0,
      lost: 0,
      points: 0,
      setsWon: 0,
      setsLost: 0,
      pointsScored: 0,
      pointsConceded: 0,
      h2h: {}, // очные встречи с другими командами
    };
  }

  for (const match of finishedMatches) {
    const { teamAId, teamBId, winnerId, sets } = match;
    if (!statsMap[teamAId] || !statsMap[teamBId]) continue;

    statsMap[teamAId].played += 1;
    statsMap[teamBId].played += 1;

    let setsA = 0;
    let setsB = 0;
    for (const set of sets) {
      if (set.status === 'FINISHED') {
        statsMap[teamAId].pointsScored += set.teamAScore;
        statsMap[teamAId].pointsConceded += set.teamBScore;
        statsMap[teamBId].pointsScored += set.teamBScore;
        statsMap[teamBId].pointsConceded += set.teamAScore;

        if (set.teamAScore > set.teamBScore) {
          setsA++;
        } else {
          setsB++;
        }
      }
    }

    statsMap[teamAId].setsWon += setsA;
    statsMap[teamAId].setsLost += setsB;
    statsMap[teamBId].setsWon += setsB;
    statsMap[teamBId].setsLost += setsA;

    if (winnerId === teamAId) {
      statsMap[teamAId].won += 1;
      statsMap[teamBId].lost += 1;
      const pts = setsA === 2 && setsB === 0 ? 3 : 2;
      const loserPts = setsB === 1 ? 1 : 0;
      statsMap[teamAId].points += pts;
      statsMap[teamBId].points += loserPts;
      statsMap[teamAId].h2h[teamBId] = 'WON';
      statsMap[teamBId].h2h[teamAId] = 'LOST';
    } else if (winnerId === teamBId) {
      statsMap[teamBId].won += 1;
      statsMap[teamAId].lost += 1;
      const pts = setsB === 2 && setsA === 0 ? 3 : 2;
      const loserPts = setsA === 1 ? 1 : 0;
      statsMap[teamBId].points += pts;
      statsMap[teamAId].points += loserPts;
      statsMap[teamBId].h2h[teamAId] = 'WON';
      statsMap[teamAId].h2h[teamBId] = 'LOST';
    }
  }

  const standingsList = Object.values(statsMap);

  // Сортировка: 1. Очки; 2. Личные встречи; 3. Разница сетов; 4. Разница мячей
  standingsList.sort((a, b) => {
    if (b.points !== a.points) {
      return b.points - a.points;
    }

    // Проверка личных встреч при равных очках
    if (a.h2h[b.id] === 'WON') return -1;
    if (a.h2h[b.id] === 'LOST') return 1;

    // Групповой tie-break: соотношение сетов
    const ratioA = a.setsLost === 0 ? a.setsWon : a.setsWon / a.setsLost;
    const ratioB = b.setsLost === 0 ? b.setsWon : b.setsWon / b.setsLost;
    if (ratioB !== ratioA) return ratioB - ratioA;

    // Соотношение мячей
    const ballDiffA = a.pointsScored - a.pointsConceded;
    const ballDiffB = b.pointsScored - b.pointsConceded;
    return ballDiffB - ballDiffA;
  });

  return standingsList.map((item, index) => ({
    rank: index + 1,
    ...item,
  }));
}