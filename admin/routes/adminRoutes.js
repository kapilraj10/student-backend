import express from 'express';
const router = express.Router();

import * as adminController from '../controllers/adminControllers.js';
import * as noticeController from '../controllers/noticeController.js';
import * as routineController from '../controllers/routineController.js';
import * as teacherController from '../controllers/teacherController.js';
import * as settingController from '../controllers/settingController.js';
import { protect } from '../middleware/authMiddleware.js'; 

// --- Admin auth ---
router.post('/signup', adminController.signupAdmin);
router.post('/login', adminController.loginAdmin);

// --- Notices ---
router.route('/notices')
  .get(noticeController.getAllNotices)
  .post(noticeController.createNotice);

router.route('/notices/:id')
  .get(noticeController.getNotice)
  .patch(noticeController.updateNotice)
  .delete(noticeController.deleteNotice);

// --- Routines ---
router.route('/routines')
  .get(routineController.getAllRoutines)
  .post(routineController.createRoutine);

router.route('/routines/:id')
  .put(routineController.updateRoutine)
  .delete(routineController.deleteRoutine);

// --- Admin profile/settings (protected) ---
router.get('/profile', protect, settingController.getAdminProfile);
router.put('/change-password', protect, settingController.changeAdminPassword);
router.put('/profile', protect, settingController.updateAdminProfile);

// --- Teachers CRUD & auth ---
router.post('/teachers/login', teacherController.teacherLogin);

router.route('/teachers')
  .get(teacherController.getAllTeachers)
  .post(teacherController.createTeacher);

router.route('/teachers/:id')
  .get(teacherController.getTeacherById)
  .put(teacherController.updateTeacher)
  .delete(teacherController.deleteTeacher);

export default router;
