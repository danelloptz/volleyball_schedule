import test from 'node:test';
import assert from 'node:assert/strict';
import { validateSetScore } from '../../src/validators/setValidator.js';

test('валидный сет: команда A выигрывает 25:0', () => {
    assert.deepEqual(validateSetScore(25, 0), { valid: true, winner: 'A' });
});

test('валидный сет: команда B выигрывает 20:25', () => {
    assert.deepEqual(validateSetScore(20, 25), { valid: true, winner: 'B' });
});

test('валидный сет с преимуществом в два очка: 26:24', () => {
    assert.deepEqual(validateSetScore(26, 24), { valid: true, winner: 'A' });
});

test('счёт меньше 25 очков не позволяет завершить сет', () => {
    const result = validateSetScore(24, 20);
    assert.equal(result.valid, false);
    assert.match(result.error, /минимум 25/);
});

test('разницы в одно очко недостаточно для победы', () => {
    const result = validateSetScore(25, 24);
    assert.equal(result.valid, false);
    assert.match(result.error, /преимуществе минимум в 2 очка/);
});

test('равный счёт 25:25 не завершает сет', () => {
    assert.equal(validateSetScore(25, 25).valid, false);
});

test('отрицательные значения отклоняются', () => {
    const result = validateSetScore(-1, 25);
    assert.equal(result.valid, false);
    assert.match(result.error, /не может быть отрицательным/);
});

test('строковые значения отклоняются', () => {
    const result = validateSetScore('25', 20);
    assert.equal(result.valid, false);
    assert.match(result.error, /должны быть числами/);
});

test('дробные значения отклоняются', () => {
    const result = validateSetScore(25.5, 20);
    assert.equal(result.valid, false);
    assert.match(result.error, /целыми числами/);
});

test('NaN и бесконечность отклоняются', () => {
    assert.equal(validateSetScore(Number.NaN, 20).valid, false);
    assert.equal(validateSetScore(Number.POSITIVE_INFINITY, 0).valid, false);
});
