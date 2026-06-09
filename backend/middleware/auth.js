const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'coi-jwt-secret-fallback';

const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  const token = authHeader.split(' ')[1];
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
};

const requireLegal = (req, res, next) => {
  if (req.user?.role !== 'LEGAL') {
    return res.status(403).json({ error: 'Legal/Compliance role required' });
  }
  next();
};

module.exports = { authenticate, requireLegal, JWT_SECRET };
