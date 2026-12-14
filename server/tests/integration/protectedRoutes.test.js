import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import cookieParser from 'cookie-parser';
import teamRoutes from '../../src/routes/teamRoutes.js';
import matchRoutes from '../../src/routes/matchRoutes.js';

async function withTestServer(run) {
    const app = express();
    app.use(express.json());
    app.use(cookieParser());
    app.use('/api/teams', teamRoutes);
    app.use('/api/matches', matchRoutes);

    const server = app.listen(0);
    await new Promise((resolve) => server.once('listening', resolve));

    try {
        const { port } = server.address();
        await run(`http://127.0.0.1:${port}`);
    } finally {
        await new Promise((resolve, reject) => {
            server.close((error) => error ? reject(error) : resolve());
        });
    }
}

test('POST /api/teams без авторизации возвращает 401', async () => {
    await withTestServer(async (baseUrl) => {
        const response = await fetch(`${baseUrl}/api/teams`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: 'Тестовая команда' }),
        });

        assert.equal(response.status, 401);
        const body = await response.json();
        assert.match(body.error, /авторизация администратора/i);
    });
});

test('POST /api/matches без авторизации возвращает 401', async () => {
    await withTestServer(async (baseUrl) => {
        const response = await fetch(`${baseUrl}/api/matches`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({}),
        });

        assert.equal(response.status, 401);
        const body = await response.json();
        assert.match(body.error, /авторизация администратора/i);
    });
});
