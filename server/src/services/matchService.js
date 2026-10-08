import Match from '../models/Match.js';
import { calculateMatchResult } from './scoringService.js';
import { validateMatchData } from '../validators/matchValidator.js';

/**
 * Получение списка всех матчей с опциональной фильтрацией по статусу
 */
export async function getAllMatches(filter = {}) {
  const query = {};
  if (filter.status) {
    query.status = filter.status;
  }
  return await Match.find(query).sort({ startTime: 1 });
}

/**
 * Получение матча по его ID
 */
export async function getMatchById(matchId) {
  const match = await Match.findById(matchId);
  if (!match) {
    throw new Error('Матч не найден');
  }
  return match;
}

/**
 * Создание нового матча
 */
export async function createMatch(data) {
  const validation = validateMatchData(data);
  if (!validation.valid) {
    throw new Error(`Ошибка при создании матча: ${validation.error}`);
  }

  const match = new Match({
    teamA: data.teamA,
    teamB: data.teamB,
    startTime: data.startTime,
    sport: data.sport || 'volleyball',
    status: 'SCHEDULED',
    sets: [],
    scoreA: 0,
    scoreB: 0,
    isFinished: false
  });

  return await match.save();
}

/**
 * Обновление счетов по сетам в матче и перерасчет результата
 * Принимает: matchId и массив сетов [{ teamAScore, teamBScore }, ...]
 */
export async function updateMatchSets(matchId, sets, io = null) {
  const match = await Match.findById(matchId);
  if (!match) {
    throw new Error('Матч не найден');
  }

  if (match.status === 'CANCELLED') {
    throw new Error('Нельзя обновлять счёт в отменённом матче');
  }

  if (!Array.isArray(sets)) {
    throw new Error('Сеты должны быть переданы в виде массива');
  }

  // Если сеты пустые, сбрасываем состояние матча в LIVE
  if (sets.length === 0) {
    match.sets = [];
    match.scoreA = 0;
    match.scoreB = 0;
    match.isFinished = false;
    match.status = 'LIVE';
    match.winnerId = null;
    match.loserId = null;

    const savedMatch = await match.save();
    if (io) io.emit('match:updated', savedMatch);
    return savedMatch;
  }

  // Расчёт результатов на основе scoringService (бросит ошибку, если счёт инвалиден)
  const result = calculateMatchResult(sets, match.teamA, match.teamB);

  match.sets = sets;
  match.scoreA = result.teamASetsWon;
  match.scoreB = result.teamBSetsWon;
  match.isFinished = result.isFinished;

  if (result.isFinished) {
    match.status = 'FINISHED';
    match.winnerId = result.winnerId;
    match.loserId = result.loserId;
    match.pointsA = result.pointsA;
    match.pointsB = result.pointsB;
  } else {
    match.status = 'LIVE';
    match.winnerId = null;
    match.loserId = null;
    match.pointsA = 0;
    match.pointsB = 0;
  }

  const updatedMatch = await match.save();

  // Отправляем WebSocket событие подключенным клиентам
  if (io) {
    io.emit('match:updated', updatedMatch);
  }

  return updatedMatch;
}

/**
 * Изменение статуса матча (например, на CANCELLED или LIVE)
 */
export async function updateMatchStatus(matchId, status) {
  const allowedStatuses = ['SCHEDULED', 'LIVE', 'FINISHED', 'CANCELLED'];
  if (!allowedStatuses.includes(status)) {
    throw new Error('Недопустимый статус матча');
  }

  const match = await Match.findById(matchId);
  if (!match) {
    throw new Error('Матч не найден');
  }

  match.status = status;
  return await match.save();
}

/**
 * Удаление матча
 */
export async function deleteMatch(matchId) {
  const match = await Match.findByIdAndDelete(matchId);
  if (!match) {
    throw new Error('Матч не найден');
  }
  return match;
}