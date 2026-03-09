const jwt = require('jsonwebtoken');
require('dotenv').config();

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(403).json({ error: 'Invalid or expired token' });
  }
};

const authenticateParent = (req, res, next) => {
  authenticateToken(req, res, () => {
    if (req.user.role !== 'parent') {
      return res.status(403).json({ error: 'Parent access required' });
    }
    next();
  });
};

module.exports = { authenticateToken, authenticateParent };
