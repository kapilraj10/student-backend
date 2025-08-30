import jwt from 'jsonwebtoken';
import Admin from '../models/adminModel.js';

const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1];

      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      req.admin = await Admin.findById(decoded.adminId).select('password');

      if (!req.admin) {
        return res.status(401).json({ 
          success: false,
          message: 'Not authorized, admin not found' 
        });
      }

      next();
    } catch (error) {
      console.error('Error in auth middleware:', error);
      res.status(401).json({ 
        success: false,
        message: 'Not authorized',
        error: error.message 
      });
    }
  } else {
    res.status(401).json({ 
      success: false,
      message: 'Not authorized, no token provided' 
    });
  }
};


export { protect };
