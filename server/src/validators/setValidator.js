/**
 * Проверка правильности счёта завершённого сета
 * - Счёт не отрицательный
 * - Победитель >= 25 очков
 * - Разница очков >= 2
 */
export function validateSetScore(teamAScore, teamBScore) {
  if (typeof teamAScore !== 'number' || typeof teamBScore !== 'number') {
    return { valid: false, error: 'Очки должны быть числами' };
  }

  if (!Number.isFinite(teamAScore) || !Number.isFinite(teamBScore) ||
      !Number.isInteger(teamAScore) || !Number.isInteger(teamBScore)) {
    return { valid: false, error: 'Очки должны быть конечными целыми числами' };
  }

  if (teamAScore < 0 || teamBScore < 0) {
    return { valid: false, error: 'Счёт не может быть отрицательным' };
  }

  const maxScore = Math.max(teamAScore, teamBScore);
  const diff = Math.abs(teamAScore - teamBScore);

  if (maxScore < 25) {
    return { valid: false, error: 'Для победы в сете необходимо набрать минимум 25 очков' };
  }

  if (diff < 2) {
    return { valid: false, error: 'Победа возможна только при преимуществе минимум в 2 очка' };
  }

  const winner = teamAScore > teamBScore ? 'A' : 'B';
  return { valid: true, winner };
}