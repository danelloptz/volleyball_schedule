import test from 'node:test';
import assert from 'node:assert/strict';
import {
    setIO,
    broadcastMatchScore,
    broadcastMatchStatus,
    broadcastStandings,
} from '../../src/services/realtimeService.js';

test('события обновления отправляются через Socket.IO', () => {
    const events = [];
    setIO({ emit: (name, payload) => events.push({ name, payload }) });

    const match = { id: 'match-1', teamACurrentScore: 10, teamBCurrentScore: 8 };
    const standings = [{ id: 'team-1', rank: 1 }];

    broadcastMatchScore(match);
    broadcastMatchStatus(match);
    broadcastStandings(standings);

    assert.deepEqual(events, [
        { name: 'match:score-updated', payload: match },
        { name: 'match:status-changed', payload: match },
        { name: 'standings:updated', payload: standings },
    ]);

    setIO(null);
});

test('без подключённого Socket.IO вызов рассылки не приводит к ошибке', () => {
    setIO(null);
    assert.doesNotThrow(() => broadcastMatchScore({ id: 'match-2' }));
    assert.doesNotThrow(() => broadcastMatchStatus({ id: 'match-2' }));
    assert.doesNotThrow(() => broadcastStandings([]));
});
