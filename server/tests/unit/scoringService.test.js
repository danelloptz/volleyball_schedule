import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateMatchResult } from '../../src/services/scoringService.js';

const teamA = 'team-a';
const teamB = 'team-b';

const setA = { teamAScore: 25, teamBScore: 20 };
const setB = { teamAScore: 20, teamBScore: 25 };

test('матч не завершён после одной победы команды A', () => {
    assert.deepEqual(calculateMatchResult([setA], teamA, teamB), {
        isFinished: false,
        teamASetsWon: 1,
        teamBSetsWon: 0,
    });
});

test('матч не завершён при счёте по сетам 1:1', () => {
    assert.deepEqual(calculateMatchResult([setA, setB], teamA, teamB), {
        isFinished: false,
        teamASetsWon: 1,
        teamBSetsWon: 1,
    });
});

test('победа команды A со счётом 2:0 даёт 3 турнирных очка', () => {
    assert.deepEqual(calculateMatchResult([setA, setA], teamA, teamB), {
        isFinished: true,
        winnerId: teamA,
        loserId: teamB,
        teamASetsWon: 2,
        teamBSetsWon: 0,
        pointsA: 3,
        pointsB: 0,
    });
});

test('победа команды A со счётом 2:1 даёт 2 и 1 очко', () => {
    assert.deepEqual(calculateMatchResult([setA, setB, setA], teamA, teamB), {
        isFinished: true,
        winnerId: teamA,
        loserId: teamB,
        teamASetsWon: 2,
        teamBSetsWon: 1,
        pointsA: 2,
        pointsB: 1,
    });
});

test('победа команды B со счётом 2:0 корректно определяет победителя', () => {
    const result = calculateMatchResult([setB, setB], teamA, teamB);
    assert.equal(result.winnerId, teamB);
    assert.equal(result.loserId, teamA);
    assert.equal(result.pointsA, 0);
    assert.equal(result.pointsB, 3);
});

test('победа команды B со счётом 2:1 даёт 1 и 2 очка', () => {
    const result = calculateMatchResult([setA, setB, setB], teamA, teamB);
    assert.equal(result.winnerId, teamB);
    assert.equal(result.pointsA, 1);
    assert.equal(result.pointsB, 2);
});

test('недопустимый счёт сета приводит к ошибке', () => {
    assert.throws(
        () => calculateMatchResult([{ teamAScore: 24, teamBScore: 20 }], teamA, teamB),
        /недопустимый счёт/
    );
});

test('сеты после второй победы одной команды запрещены', () => {
    assert.throws(
        () => calculateMatchResult([setA, setA, setB], teamA, teamB),
        /Лишние сеты недопустимы/
    );
});
