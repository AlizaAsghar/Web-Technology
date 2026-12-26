// Assignment 4 part 3: custom middleware, only lets logged-in users pass
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'change-this-secret';

function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';   // "Bearer eyJhbGci..."
  const [type, token] = header.split(' ');

  if (type !== 'Bearer' || !token) {
    return res.status(401).json({ error: 'Please log in first' });
  }

  try {
    req.user = jwt.verify(token, JWT_SECRET);       // { userId, name }
    next();
  } catch (err) {
    res.status(401).json({ error: 'Your login has expired, please log in again' });
  }
}

module.exports = { requireAuth, JWT_SECRET };
