import jwt from 'jsonwebtoken';

export function authenticateAdmin(req, res, next) {
  const token = req.cookies.admin_token;

  if (!token) {
    return res.status(401).json({ error: 'Необходима авторизация администратора' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    req.admin = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Сессия истекла или недействительна' });
  }
}