import { validateSetScore } from './setValidators.js';

/**
 * Проверка правильности счёта отдельного сета с учётом типа сета (обычный до 25 или тай-брейк до 15)
 */
function validateSetByRules(scoreA, scoreB, isDecidingSet = false) {
  if (typeof scoreA !== 'number' || typeof scoreB !== 'number') {
    return { valid: false, error: 'Очки должны быть числами' };
  }

  if (scoreA < 0 || scoreB < 0) {
    return { valid: false, error: 'Счёт не может быть отрицательным' };
  }

  const targetScore = isDecidingSet ? 15 : 25;
  const maxScore = Math.max(scoreA, scoreB);
  const diff = Math.abs(scoreA - scoreB);

  if (maxScore < targetScore) {
    return { 
      valid: false, 
      error: `Для победы в ${isDecidingSet ? 'решающем сете' : 'сете'} необходимо набрать минимум ${targetScore} очков` 
    };
  }

  if (diff < 2) {
    return { valid: false, error: 'Победа в сете возможна только при преимуществе минимум в 2 очка' };
  }

  return { valid: true, winner: scoreA > scoreB ? 'A' : 'B' };
}

/**
 * Проверка правильности данных для создания/редактирования карточки матча
 */
export function validateMatchData(data) {
  if (!data || typeof data !== 'object') {
    return { valid: false, error: 'Данные матча не переданы' };
  }

  const { teamA, teamB, startTime } = data;

  if (!teamA || typeof teamA !== 'string' || !teamA.trim()) {
    return { valid: false, error: 'Название первой команды обязательно' };
  }

  if (!teamB || typeof teamB !== 'string' || !teamB.trim()) {
    return { valid: false, error: 'Название второй команды обязательно' };
  }

  if (teamA.trim().toLowerCase() === teamB.trim().toLowerCase()) {
    return { valid: false, error: 'Команды не могут быть одинаковыми' };
  }

  if (!startTime || isNaN(new Date(startTime).getTime())) {
    return { valid: false, error: 'Некорректная дата и время начала матча' };
  }

  return { valid: true };
}

/**
 * Проверка правильности итогового счёта всего матча (по сетам)
 * Принимает массив сетов: [{ scoreA: 25, scoreB: 20 }, ...]
 * По умолчанию играется до 3 побед (максимум 5 сетов)
 */
export function validateMatchScore(sets, maxWins = 3) {
  if (!Array.isArray(sets)) {
    return { valid: false, error: 'Список сетов должен быть массивом' };
  }

  const maxPossibleSets = maxWins * 2 - 1;

  if (sets.length === 0) {
    return { valid: false, error: 'Матч должен содержать хотя бы один сет' };
  }

  if (sets.length > maxPossibleSets) {
    return { valid: false, error: `В матче не может быть больше ${maxPossibleSets} сетов` };
  }

  let winsA = 0;
  let winsB = 0;

  for (let i = 0; i < sets.length; i++) {
    const { scoreA, scoreB } = sets[i];
    const isDecidingSet = (i === maxPossibleSets - 1);

    // Валидация каждого сета
    const setValidation = validateSetByRules(scoreA, scoreB, isDecidingSet);
    if (!setValidation.valid) {
      return { 
        valid: false, 
        error: `Ошибка в сете ${i + 1}: ${setValidation.error}` 
      };
    }

    // Если матч уже завершён, но переданы лишние сеты
    if (winsA === maxWins || winsB === maxWins) {
      return { 
        valid: false, 
        error: `Матч уже завершился со счётом ${winsA}:${winsB}, лишние сеты недопустимы` 
      };
    }

    if (setValidation.winner === 'A') winsA++;
    if (setValidation.winner === 'B') winsB++;
  }

  // Проверяем, достигла ли одна из команд необходимого количества побед
  const isFinished = winsA === maxWins || winsB === maxWins;
  const winner = isFinished ? (winsA === maxWins ? 'A' : 'B') : null;

  return {
    valid: true,
    winsA,
    winsB,
    isFinished,
    winner
  };
}