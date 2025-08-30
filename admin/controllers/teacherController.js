// const Teacher = require('../models/Teacher');
// const bcrypt = require('bcrypt');
// const jwt = require('jsonwebtoken');
import Teacher from '../models/Teacher.js';
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken';

const secretKey = process.env.JWT_SECRET || 'yourSecretKey'; // Use .env in production

// @desc Get all teachers
export const getAllTeachers = async (req, res) => {
    try {
        const teachers = await Teacher.find();
        res.json(teachers);
    } catch (err) {
        console.error('Error fetching teachers:', err);
        res.status(500).json({ message: 'Failed to fetch teachers' });
    }
};

// @desc Create a new teacher
export const createTeacher = async (req, res) => {
    const { name, subject, grade, email, password } = req.body;

    if (!password) {
        return res.status(400).json({ message: 'Password is required' });
    }

    try {
        const existingTeacher = await Teacher.findOne({ email });
        if (existingTeacher) {
            return res.status(400).json({ message: 'Email is already taken' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const newTeacher = new Teacher({ name, subject, grade, email, password: hashedPassword });

        const savedTeacher = await newTeacher.save();
        res.status(201).json(savedTeacher);
    } catch (err) {
        console.error('Error adding teacher:', err);
        res.status(500).json({ message: 'Failed to add teacher', error: err });
    }
};

// @desc Get teacher by ID
export const getTeacherById = async (req, res) => {
    try {
        const teacher = await Teacher.findById(req.params.id);
        if (!teacher) {
            return res.status(404).json({ message: 'Teacher not found' });
        }
        res.json(teacher);
    } catch (err) {
        console.error('Error fetching teacher:', err);
        res.status(500).json({ message: 'Failed to fetch teacher' });
    }
};

// @desc Update teacher by ID
export const updateTeacher = async (req, res) => {
    try {
        const updatedTeacher = await Teacher.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!updatedTeacher) {
            return res.status(404).json({ message: 'Teacher not found' });
        }
        res.json(updatedTeacher);
    } catch (err) {
        console.error('Error updating teacher:', err);
        res.status(500).json({ message: 'Failed to update teacher' });
    }
};

// @desc Delete teacher by ID
export const deleteTeacher = async (req, res) => {
    try {
        const teacherToDelete = await Teacher.findByIdAndDelete(req.params.id);
        if (!teacherToDelete) {
            return res.status(404).json({ message: 'Teacher not found' });
        }
        res.json({ message: 'Teacher deleted successfully' });
    } catch (err) {
        console.error('Error deleting teacher:', err);
        res.status(500).json({ message: 'Failed to delete teacher' });
    }
};

// @desc Teacher Login
export const teacherLogin = async (req, res) => {
    const { email, password } = req.body;

    try {
        const teacher = await Teacher.findOne({ email });
        if (!teacher) {
            return res.status(401).json({ message: 'Invalid credentials. Email not found.' });
        }

        const passwordMatch = await bcrypt.compare(password, teacher.password);
        if (!passwordMatch) {
            return res.status(401).json({ message: 'Invalid credentials. Password incorrect.' });
        }

        const token = jwt.sign(
            { id: teacher._id, email: teacher.email, name: teacher.name },
            secretKey,
            { expiresIn: '1h' }
        );

        res.json({
            message: 'Login successful!',
            token,
            email: teacher.email,
            name: teacher.name,
        });
    } catch (err) {
        console.error('Error during login:', err);
        res.status(500).json({ message: 'Login failed', error: err.message || 'Internal server error' });
    }
};
