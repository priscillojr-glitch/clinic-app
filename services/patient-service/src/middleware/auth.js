const axios = require('axios');
const jwt = require('jsonwebtoken');

const verifyToken = async (token) => {
  try {
    const response = await axios.post(`${process.env.AUTH_SERVICE_URL}/verify`, { token });
    return response.data.decoded;
  } catch (error) {
    throw new Error('Invalid token');
  }
};

const auth = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ message: 'No token provided' });
    }

    verifyToken(token).then((decoded) => {
      req.user = decoded;
      next();
    }).catch((error) => {
      res.status(401).json({ message: error.message });
    });
  } catch (error) {
    res.status(401).json({ message: 'Authentication failed' });
  }
};

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Forbidden: Insufficient permissions' });
    }
    
    next();
  };
};

module.exports = { auth, authorize };
