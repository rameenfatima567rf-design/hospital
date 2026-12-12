
import bcrypt from 'bcrypt';
import User from '../models/User.js';
import Patient from '../models/Patient.js';

// Register Page
export const PatientRegisterPage = (req, res) => {
    res.render('public/patient/register', { error: null });
};

// Register Patient
export const PatientRegister = async (req, res) => {
    try {
        const {
            name, fatherName, email, password, confirmPassword,
            gender, dateOfBirth, phone, bloodGroup, address
        } = req.body;

        if (!name || !email || !password || !confirmPassword ||
            !gender || !dateOfBirth || !phone || !address) {
            return res.render('public/patient/register', {
                error: 'Please fill all required fields.'
            });
        }

        if (password.length < 8) {
            return res.render('public/patient/register', {
                error: 'Password must be at least 8 characters.'
            });
        }

        if (password !== confirmPassword) {
            return res.render('public/patient/register', {
                error: 'Passwords do not match.'
            });
        }

        const normalizedEmail = email.toLowerCase().trim();

        const existingUser = await User.findOne({ email: normalizedEmail });

        if (existingUser) {
            return res.render('public/patient/register', {
                error: 'Email already registered. Please login.'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            phone: phone.trim(),
            role: 'patient',
            status: 'Active'
        });

        const patientCode =
            'MC-' + Date.now().toString().slice(-8) +
            Math.floor(100 + Math.random() * 900);

        try {
            await Patient.create({
                user: newUser._id,
                patientCode,
                name: name.trim(),
                fatherName: fatherName?.trim() || '',
                gender,
                dateOfBirth,
                phone: phone.trim(),
                email: normalizedEmail,
                bloodGroup: bloodGroup || '',
                address: address.trim(),
                status: 'Active'
            });
        } catch (err) {
            await User.findByIdAndDelete(newUser._id);
            throw err;
        }

        return res.render('public/patient/registerSuccess', {
            patientCode
        });

    } catch (error) {
        console.log('Patient Registration Error:', error.message);

        res.render('public/patient/register', {
            error: 'Registration failed. Please try again.'
        });
    }
};

// Login Page
export const PatientLoginPage = (req, res) => {
    res.render('public/patient/login', { error: null });
};

// Login Patient
export const PatientLogin = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.render('public/patient/login', {
                error: 'Please enter email and password.'
            });
        }

        const user = await User.findOne({
            email: email.toLowerCase().trim(),
            role: 'patient'
        }).select('+password');

        if (!user) {
            return res.render('public/patient/login', {
                error: 'Invalid email or password.'
            });
        }

        if (user.status !== 'Active') {
            return res.render('public/patient/login', {
                error: 'Your account is inactive.'
            });
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.render('public/patient/login', {
                error: 'Invalid email or password.'
            });
        }

        const patient = await Patient.findOne({ user: user._id });

        if (!patient) {
            return res.render('public/patient/login', {
                error: 'Patient profile not found.'
            });
        }

        req.session.patient = {
            id: patient._id,
            userId: user._id,
            name: patient.name,
            patientCode: patient.patientCode,
            email: patient.email
        };

        res.redirect('/patient/dashboard');

    } catch (error) {
        console.log('Patient Login Error:', error.message);

        res.render('public/patient/login', {
            error: 'Login failed. Please try again.'
        });
    }
};

// Dashboard
export const PatientDashboard = async (req, res) => {
    try {
        const patient = await Patient.findById(req.session.patient.id);

        if (!patient) {
            delete req.session.patient;
            return res.redirect('/patient/login');
        }

        res.render('public/patient/dashboard', { patient });

    } catch (error) {
        console.log('Patient Dashboard Error:', error.message);
        res.redirect('/patient/login');
    }
};

// Logout (patient session only)
export const PatientLogout = (req, res) => {
    delete req.session.patient;

    req.session.save((error) => {
        if (error) {
            return res.redirect('/patient/dashboard');
        }
        res.redirect('/patient/login');
    });
};
