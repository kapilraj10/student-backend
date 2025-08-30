import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import { connectDB } from './config/db.js';
import adminRoutes from './admin/routes/adminRoutes.js';
import teacherRoutes from './teacher/routes/teacherRoutes.js';
import studentRoutes from './student/routes/studentRoutes.js';
import { errors as celebrateErrors } from 'celebrate';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// --- Middlewares ---
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json()); 

// --- Connect to DB ---
connectDB();
// --- Mount routes ---
// Admin routes
app.use('/api/v1/admin', adminRoutes);
app.use('/api/v1/teacher', teacherRoutes);
app.use('/api/v1/student', studentRoutes);



// Health check
app.get('/', (req, res) => res.json({ success: true, message: 'API is running' }));


app.use(celebrateErrors());

// Generic error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  const status = err.status || 500;
  const payload = {
    success: false,
    error: err.name || 'InternalServerError',
    message: err.message || 'Something went wrong',
  };
  return res.status(status).json(payload);
});

// 404 fallback
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Not found',
    message: 'The requested resource was not found',
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});