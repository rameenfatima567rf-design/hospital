import bcrypt from 'bcrypt';
import Admin from '../models/Admin.js';

// SETTINGS PAGE
export const AdminSettings = async (req, res) => {
    try {
        const admin = await Admin.findById(req.session.admin.id);

        if (!admin) {
            return res.redirect('/admin/login');
        }

        res.render('admin/settings', {
            admin,
            error: null,
            success: null
        });

    } catch (error) {
        console.log('Settings Page Error:', error);
        res.status(500).send('Unable to load settings');
    }
};


// UPDATE ADMIN SETTINGS
export const UpdateAdminSettings = async (req, res) => {
    try {
        const { email, currentPassword, newPassword, confirmPassword } = req.body;

        const admin = await Admin.findById(req.session.admin.id);

        if (!admin) {
            return res.redirect('/admin/login');
        }

        if (!email || !email.trim()) {
            return res.status(400).render('admin/settings', {
                admin,
                error: 'Email is required.',
                success: null
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingAdmin = await Admin.findOne({
            email: normalizedEmail,
            _id: { $ne: admin._id }
        });

        if (existingAdmin) {
            return res.status(400).render('admin/settings', {
                admin,
                error: 'This email is already in use.',
                success: null
            });
        }

        // Password update is optional
        if (newPassword || confirmPassword || currentPassword) {

            if (!currentPassword || !newPassword || !confirmPassword) {
                return res.status(400).render('admin/settings', {
                    admin,
                    error: 'Fill all password fields to change your password.',
                    success: null
                });
            }

            const passwordMatch = await bcrypt.compare(
                currentPassword,
                admin.password
            );

            if (!passwordMatch) {
                return res.status(400).render('admin/settings', {
                    admin,
                    error: 'Current password is incorrect.',
                    success: null
                });
            }

            if (newPassword.length < 8) {
                return res.status(400).render('admin/settings', {
                    admin,
                    error: 'New password must be at least 8 characters.',
                    success: null
                });
            }

            if (newPassword !== confirmPassword) {
                return res.status(400).render('admin/settings', {
                    admin,
                    error: 'New password and confirm password do not match.',
                    success: null
                });
            }

            admin.password = await bcrypt.hash(newPassword, 10);
        }

        admin.email = normalizedEmail;

        await admin.save();

        req.session.admin.email = admin.email;

        res.render('admin/settings', {
            admin,
            error: null,
            success: 'Settings updated successfully.'
        });

    } catch (error) {
        console.log('Update Settings Error:', error);
        res.status(500).send('Unable to update settings');
    }
};