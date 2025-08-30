// const jwt = require('jsonwebtoken');
// const Student = require('../models/studentModel');
// const bcrypt = require('bcrypt');
import jwt from 'jsonwebtoken';
import Student from '../models/studentModel.js';
import bcrypt from 'bcrypt';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1h';

// Create a new student
async function addStudent(req, res) {
  try {
    // Do not log password
    const { password, ...studentData } = req.body;

    // Pre-check for existing rollNumber or email
    const existing = await Student.findOne({
      $or: [{ rollNumber: studentData.rollNumber }, { email: studentData.email }],
    });

    if (existing) {
      const conflictField = existing.rollNumber === studentData.rollNumber ? 'Roll Number' : 'Email';
      return res.status(409).json({
        success: false,
        error: `${conflictField} already exists`,
        field: conflictField.toLowerCase().replace(' ', ''),
      });
    }

    // Pass raw password to the model; pre('save') hook will hash it exactly once
    const student = new Student(req.body);
    const saved = await student.save();

    return res.status(201).json({
      success: true,
      data: {
        _id: saved._id,
        rollNumber: saved.rollNumber,
        name: saved.name,
        email: saved.email,
        grade: saved.grade,
        phone: saved.phone,
      },
      message: 'Student created successfully',
    });
  } catch (error) {
    console.error('addStudent error:', error);

    if (error.name === 'ValidationError') {
      const details = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ success: false, error: 'Validation failed', details });
    }

    if (error.code === 11000 && error.keyValue) {
      const key = Object.keys(error.keyValue)[0];
      return res.status(409).json({
        success: false,
        error: `${key === 'rollNumber' ? 'Roll Number' : 'Email'} already exists`,
        field: key,
      });
    }

    return res.status(500).json({ success: false, error: 'Internal server error', message: 'Failed to add student' });
  }
}

// Get all students (password excluded)
async function getAllStudents(req, res) {
  try {
    const students = await Student.find().select('-password -__v');
    return res.json({ success: true, count: students.length, data: students });
  } catch (error) {
    console.error('getAllStudents error:', error);
    return res.status(500).json({ success: false, error: 'Internal server error', message: 'Failed to retrieve students' });
  }
}

// Student login
async function loginStudent(req, res) {
  try {
    const { rollNumber, password } = req.body;
    if (!rollNumber || !password) {
      return res.status(400).json({ success: false, error: 'Validation error', message: 'Roll Number and password are required' });
    }

    const student = await Student.findOne({ rollNumber }).select('+password');
    if (!student) {
      return res.status(401).json({ success: false, error: 'Authentication failed', message: 'Invalid credentials' });
    }

    const isValid = await student.matchPassword(password);
    if (!isValid) {
      return res.status(401).json({ success: false, error: 'Authentication failed', message: 'Invalid credentials' });
    }

    const token = jwt.sign({ studentId: student._id, rollNumber: student.rollNumber }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });

    return res.json({
      success: true,
      token,
      data: {
        rollNumber: student.rollNumber,
        name: student.name,
        email: student.email,
        grade: student.grade,
        phone: student.phone,
      },
      message: 'Login successful',
    });
  } catch (error) {
    console.error('loginStudent error:', error);
    return res.status(500).json({ success: false, error: 'Internal server error', message: 'Failed to process login' });
  }
}

// Get authenticated student's profile
async function getStudentProfile(req, res) {
  try {
    // expect protect middleware to have populated req.user or decoded token with studentId
    let student = req.user;
    if (!student && req.user && req.user._id) {
      student = await Student.findById(req.user._id).select('-password');
    }
    if (!student && req.params && req.params.id) {
      student = await Student.findById(req.params.id).select('-password');
    }

    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    return res.json({
      success: true,
      data: {
        _id: student._id,
        rollNumber: student.rollNumber,
        name: student.name,
        email: student.email,
        grade: student.grade,
        phone: student.phone,
      },
    });
  } catch (error) {
    console.error('getStudentProfile error:', error);
    return res.status(500).json({ success: false, message: 'Server error while fetching profile' });
  }
}

// Change authenticated student's password
async function changeStudentPassword(req, res) {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    return res.status(400).json({ success: false, message: 'Please provide current and new passwords' });
  }

  try {
    const student = await Student.findById(req.user._id).select('+password');
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    const isMatch = await bcrypt.compare(currentPassword, student.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid current password' });
    }

    // Basic password policy checks
    const validationErrors = [];
    if (newPassword.length < 8) validationErrors.push('Passwords must have at least 8 characters.');
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(newPassword)) validationErrors.push('Passwords must have at least one non alphanumeric character.');
    if (!/\d/.test(newPassword)) validationErrors.push('Passwords must have at least one digit (0-9).');
    if (!/[A-Z]/.test(newPassword)) validationErrors.push('Passwords must have at least one uppercase (A-Z).');

    if (validationErrors.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Password validation failed',
        errors: { password: validationErrors },
      });
    }

    // Set plain new password; pre('save') hook on model will hash it
    student.password = newPassword;
    await student.save();

    return res.json({ success: true, message: 'Password changed successfully' });
  } catch (error) {
    console.error('changeStudentPassword error:', error);
    if (error.name === 'ValidationError') {
      const details = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ success: false, message: 'Validation failed', details });
    }
    return res.status(500).json({ success: false, message: 'Server error while changing password' });
  }
}
export default {
  addStudent,
  getAllStudents,
  loginStudent,
  getStudentProfile,
  changeStudentPassword,
};