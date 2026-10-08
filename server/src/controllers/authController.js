import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

const prisma = new PrismaClient();

export async function login(req, res, next) {
  try {
    const { login, password } = req.body;
    if (!login || !password) {
      return res.status(400).json({ error: 'Укажите логин и пароль' });
    }

    const admin = await prisma.admin.findUnique({ where: { login } });
    if (!admin) {
      return res.status(401).json({ error: 'Неверные учётные данные' });
    }

    const validPass = await bcrypt.compare(password, admin.password);
    if (!validPass) {
      return res.status(401).json({ error: 'Неверные учётные данные' });
    }

    const token = jwt.sign(
      { id: admin.id, login: admin.login },
      process.env.JWT_SECRET || 'secret',
      { expiresIn: '12h' }
    );

    res.cookie('admin_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 12 * 3600 * 1000,
    });

    return res.json({ success: true, admin: { login: admin.login } });
  } catch (err) {
    next(err);
  }
}

export async function logout(req, res) {
  res.clearCookie('admin_token');
  return res.json({ success: true });
}

export async function checkAuth(req, res) {
  const token = req.cookies.admin_token;
  if (!token) return res.json({ authenticated: false });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    return res.json({ authenticated: true, admin: decoded });
  } catch (e) {
    return res.json({ authenticated: false });
  }
}