import test from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import { authenticateAdmin } from '../../src/middleware/auth.js';

process.env.JWT_SECRET = 'unit-test-secret';

function createResponse() {
    return {
        statusCode: null,
        body: null,
        status(code) {
            this.statusCode = code;
            return this;
        },
        json(value) {
            this.body = value;
            return this;
        },
    };
}

test('запрос без токена получает HTTP 401', () => {
    const req = { cookies: {} };
    const res = createResponse();
    let nextCalled = false;

    authenticateAdmin(req, res, () => { nextCalled = true; });

    assert.equal(res.statusCode, 401);
    assert.equal(nextCalled, false);
});

test('запрос с корректным токеном проходит middleware', () => {
    const token = jwt.sign({ id: 'admin-1', login: 'admin' }, process.env.JWT_SECRET);
    const req = { cookies: { admin_token: token } };
    const res = createResponse();
    let nextCalled = false;

    authenticateAdmin(req, res, () => { nextCalled = true; });

    assert.equal(nextCalled, true);
    assert.equal(req.admin.id, 'admin-1');
    assert.equal(req.admin.login, 'admin');
});

test('запрос с некорректным токеном получает HTTP 401', () => {
    const req = { cookies: { admin_token: 'not-a-valid-token' } };
    const res = createResponse();
    let nextCalled = false;

    authenticateAdmin(req, res, () => { nextCalled = true; });

    assert.equal(res.statusCode, 401);
    assert.equal(nextCalled, false);
});
