import express from 'express';
import  { celebrate, Joi, Segments } from 'celebrate';
const router = express.Router();

import  studentController from '../controllers/studentController.js';


let protectStudent;
try {
  const authModule = await import('../../middleware/authMiddleware.js');
  const auth = authModule.default || authModule;
  protectStudent = auth.protectStudent || auth.protect;
  if (!protectStudent) {
    throw new Error('protectStudent/protect not exported');
  }
} catch (e) {
  protectStudent = (req, res, next) => {
    return res.status(500).json({
      success: false,
      message:
        'Authentication middleware not found. Please provide ../../middleware/authMiddleware.js with protectStudent or protect exported. This route is protected.',
    });
  };
}

// Validation schemas
const createStudentSchema = {
  [Segments.BODY]: Joi.object({
    rollNumber: Joi.string().required().messages({
      'string.empty': 'Roll Number is required',
      'any.required': 'Roll Number is required',
    }),
    name: Joi.string().required().messages({
      'string.empty': 'Name is required',
      'any.required': 'Name is required',
    }),
    grade: Joi.string().required().messages({
      'string.empty': 'Grade is required',
      'any.required': 'Grade is required',
    }),
    phone: Joi.string().allow('').optional().pattern(/^\d{10}$/).messages({
      'string.pattern.base': 'Phone must be 10 digits',
    }),
    email: Joi.string().required().email().messages({
      'string.empty': 'Email is required',
      'string.email': 'Please enter a valid email address',
      'any.required': 'Email is required',
    }),
    password: Joi.string().required().min(6).messages({
      'string.empty': 'Password is required',
      'string.min': 'Password must be at least 6 characters',
      'any.required': 'Password is required',
    }),
  }),
};

const loginSchema = {
  [Segments.BODY]: Joi.object({
    rollNumber: Joi.string().required().messages({
      'string.empty': 'Roll Number is required',
      'any.required': 'Roll Number is required',
    }),
    password: Joi.string().required().messages({
      'string.empty': 'Password is required',
      'any.required': 'Password is required',
    }),
  }),
};

const changePasswordSchema = {
  [Segments.BODY]: Joi.object({
    currentPassword: Joi.string().required().messages({
      'string.empty': 'Current password is required',
      'any.required': 'Current password is required',
    }),
    newPassword: Joi.string().required().messages({
      'string.empty': 'New password is required',
      'any.required': 'New password is required',
    }),
  }),
};

// Routes
router.post('/', celebrate(createStudentSchema), studentController.addStudent);
router.get('/', studentController.getAllStudents);
router.post('/login', celebrate(loginSchema), studentController.loginStudent);

// Protected profile & password change
router.get('/profile', protectStudent, studentController.getStudentProfile);
router.put('/change-password', protectStudent, celebrate(changePasswordSchema), studentController.changeStudentPassword);

export default router;