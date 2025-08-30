import express from 'express';
const router = express.Router();

import { protect } from '../../admin/middleware/authMiddleware.js';
import * as settingController from '../controllers/teacherSettingControllers.js';

router.get('/profile', protect, settingController.getTeacherProfile);
router.put('/change-password', protect, settingController.changeTeacherPassword);
router.put('/profile', protect, settingController.updateTeacherProfile);


export default router;
