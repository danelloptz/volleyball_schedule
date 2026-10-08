import { validateSetScore } from '../validators/setValidator.js';

/**
 * Расчёт результата матча на основе массива сетов
 * Принимает: [{ teamAScore, teamBScore }, ...]
 */
export function calculateMatchResult(sets, teamAId, teamBId) {
  let teamASetsWon = 0;
  let teamBSetsWon = 0;

  for (let i = 0; i < sets.length; i++) {
    const s = sets[i];
    const validation = validateSetScore(s.teamAScore, s.teamBScore);
    if (!validation.valid) {
      throw new Error(`Сет ${i + 1} имеет недопустимый счёт: ${validation.error}`);
    }

    if (validation.winner === 'A') {
      teamASetsWon++;
    } else {
      teamBSetsWon++;
    }

    // В матче до 2 побед не может быть сыграно больше сетов после определения победителя
    if ((teamASetsWon === 2 || teamBSetsWon === 2) && i < sets.length - 1) {
      throw new Error('Матч завершается сразу после двух побед одной из команд. Лишние сеты недопустимы.');
    }
  }

  if (teamASetsWon < 2 && teamBSetsWon < 2) {
    return { isFinished: false, teamASetsWon, teamBSetsWon };
  }

  const winnerId = teamASetsWon === 2 ? teamAId : teamBId;
  const loserId = teamASetsWon === 2 ? teamBId : teamAId;

  // Расчёт турнирных очков: 2:0 -> 3 / 0; 2:1 -> 2 / 1
  let pointsA = 0;
  let pointsB = 0;

  if (teamASetsWon === 2 && teamBSetsWon === 0) {
    pointsA = 3;
    pointsB = 0;
  } else if (teamASetsWon === 2 && teamBSetsWon === 1) {
    pointsA = 2;
    pointsB = 1;
  } else if (teamBSetsWon === 2 && teamASetsWon === 0) {
    pointsA = 0;
    pointsB = 3;
  } else if (teamBSetsWon === 2 && teamASetsWon === 1) {
    pointsA = 1;
    pointsB = 2;
  }

  return {
    isFinished: true,
    winnerId,
    loserId,
    teamASetsWon,
    teamBSetsWon,
    pointsA,
    pointsB,
  };
}