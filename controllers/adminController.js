
import bcrypt from 'bcrypt';
import Admin from '../models/Admin.js';
import Doctor from '../models/Doctor.js';
import Department from '../models/Department.js';
import Patient from '../models/Patient.js';
import OPD from '../models/OPD.js';

// ======================================
// ADMIN LOGIN PAGE
// ======================================

export const AdminLoginPage = (req, res) => {

    if (req.session.admin) {
        return res.redirect('/admin/dashboard');
    }

    res.render('admin/auth/login', {
        error: null
    });
};

// ======================================
// ADMIN LOGIN
// ======================================

export const AdminLogin = async (req, res) => {

    try {

        const { email, password } = req.body;

        if (!email || !password) {
            return res.render('admin/auth/login', {
                error: 'Please enter email and password'
            });
        }

        const admin = await Admin.findOne({
            email: email.toLowerCase().trim()
        });

        if (!admin) {
            return res.render('admin/auth/login', {
                error: 'Invalid email or password'
            });
        }

        const passwordMatch = await bcrypt.compare(
            password,
            admin.password
        );

        if (!passwordMatch) {
            return res.render('admin/auth/login', {
                error: 'Invalid email or password'
            });
        }

        req.session.admin = {
            id: admin._id,
            email: admin.email,
            role: 'admin'
        };

        res.redirect('/admin/dashboard');

    } catch (error) {

        console.log('Admin Login Error:', error);

        res.status(500).render('admin/auth/login', {
            error: 'Something went wrong. Please try again.'
        });

    }
};

// ======================================
// ADMIN DASHBOARD
// ======================================

export const AdminDashboard = async (req, res) => {

    try {

        const [
            totalDoctors,
            totalDepartments,
            totalPatients,
            totalOPDTokens
        ] = await Promise.all([

            Doctor.countDocuments(),

            Department.countDocuments(),

            Patient.countDocuments(),

            OPD.countDocuments()

        ]);

        res.render('admin/dashboard', {

            admin: req.session.admin,

            totalDoctors,
            totalDepartments,
            totalPatients,
            totalOPDTokens

        });

    } catch (error) {

        console.log('Dashboard Error:', error);

        res.status(500).send('Unable to load dashboard');

    }
};

// ======================================
// ADMIN LOGOUT
// ======================================

export const AdminLogout = (req, res) => {

    req.session.destroy((error) => {

        if (error) {
            console.log('Logout Error:', error);
            return res.redirect('/admin/dashboard');
        }

        res.clearCookie('connect.sid');

        res.redirect('/admin/login');

    });

};
