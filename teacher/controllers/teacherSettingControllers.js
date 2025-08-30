import Teacher from '../../admin/models/Teacher.js'; 
import bcrypt from 'bcrypt';

// @desc    Get teacher profile
// @route   GET /api/teachers/profile
// @access  Private (Teacher)
export const getTeacherProfile = async (req, res) => {
    try {
        const teacher = await Teacher.findById(req.user._id).select('-password');

        if (teacher) {
            res.json({
                success: true,
                fullName: teacher.fullName,
                email: teacher.email
            });
        } else {
            res.status(404).json({ message: 'Teacher not found' });
        }
    } catch (error) {
        console.error('Error fetching teacher profile:', error);
        res.status(500).json({ message: 'Server error while fetching teacher profile' });
    }
};

// @desc    Change teacher password
// @route   PUT /api/teachers/change-password
// @access  Private (Teacher)
export const changeTeacherPassword = async (req, res) => {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
        return res.status(400).json({ message: 'Please provide current and new passwords' });
    }

    try {
        const teacher = await Teacher.findById(req.user._id);

        if (!teacher) {
            return res.status(404).json({ message: 'Teacher not found' });
        }

        const isMatch = await bcrypt.compare(currentPassword, teacher.password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid current password' });
        }

        
        teacher.password = await bcrypt.hash(newPassword, 10);
        await teacher.save();

        res.json({ success: true, message: 'Password changed successfully' });

    } catch (error) {
        console.error('Error changing teacher password:', error);
        res.status(500).json({ message: 'Server error while changing password' });
    }
};

// (Optional) @desc    Update teacher profile (if you enable name/email update on frontend)
// @route   PUT /api/teachers/profile
// @access  Private (Teacher)
export const updateTeacherProfile = async (req, res) => {
    const { fullName, email } = req.body; 

    try {
        const teacher = await Teacher.findById(req.user._id);

        if (!teacher) {
            return res.status(404).json({ message: 'Teacher not found' });
        }

        
        if (fullName) teacher.fullName = fullName;
        if (email) teacher.email = email; 

        await teacher.save();

        res.json({ success: true, message: 'Teacher profile updated successfully', data: teacher.toObject({ getters: true, virtuals: false }) });

    } catch (error) {
        console.error('Error updating teacher profile:', error);
        if (error.code === 11000) { // Duplicate key error for unique fields
            return res.status(400).json({ message: 'Email already exists.' });
        }
        res.status(500).json({ message: 'Server error while updating teacher profile' });
    }
};