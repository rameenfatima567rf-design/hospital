
import express from 'express';
import mongoose from 'mongoose';
import session from 'express-session';
import dotenv from 'dotenv';
import path from 'path';
import bcrypt from 'bcrypt';
import { fileURLToPath } from 'url';

// Models
import Admin from './models/Admin.js';

// Routes
import adminRoutes from './routes/adminRoutes.js';
import patientRoutes from './routes/patientRoutes.js';
import opdRoutes from './routes/opdRoutes.js';
import doctorPortalRoutes from './routes/doctorPortalRoutes.js';
import pharmacyRoutes from './routes/pharmacyRoutes.js';
dotenv.config();

const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ======================================
// MIDDLEWARE
// ======================================

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(express.static(path.join(__dirname, 'public')));

// ======================================
// SESSION
// ======================================

app.use(session({
    secret: process.env.SESSION_SECRET || 'medicare-secret-key',
    resave: false,
    saveUninitialized: false,
    cookie: {
        maxAge: 1000 * 60 * 60 * 24,
        httpOnly: true
    }
}));

// ======================================
// EJS SETUP
// ======================================

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// ======================================
// PUBLIC HOME PAGE
// ======================================

app.get('/', (req, res) => {
    res.render('public/home');
});

// ======================================
// ADMIN ROUTES
// ======================================

app.use('/admin', adminRoutes);

// ======================================
// PATIENT ROUTES
// ======================================

app.use('/patient', patientRoutes);

// ======================================
// OPD ROUTES
// ======================================

app.use('/opd', opdRoutes);

// ======================================
// DOCTOR PORTAL ROUTES
// ======================================

app.use('/doctor', doctorPortalRoutes);
app.use('/pharmacy', pharmacyRoutes);

// ======================================
// CREATE INITIAL ADMIN
// ======================================

const createAdmin = async () => {

    const email = process.env.ADMIN_EMAIL;
    const password = process.env.ADMIN_PASSWORD;

    if (!email || !password) {
        throw new Error('Admin credentials missing in .env');
    }

    const existingAdmin = await Admin.findOne({
        email: email.toLowerCase()
    });

    if (!existingAdmin) {

        const hashedPassword = await bcrypt.hash(password, 12);

        await Admin.create({
            email: email.toLowerCase(),
            password: hashedPassword,
            role: 'admin'
        });

        console.log('Initial Admin Created Successfully');

    } else {

        console.log('Admin Account Already Exists');

    }
};

// ======================================
// DATABASE AND SERVER
// ======================================

const startServer = async () => {

    try {

        await mongoose.connect(process.env.DB);

        console.log('MongoDB Connected Successfully');

        await createAdmin();

        app.listen(process.env.PORT || 4000, () => {
            console.log(
                `Server running at http://localhost:${process.env.PORT || 4000}`
            );
        });

    } catch (error) {

        console.log('Server Error:', error.message);

    }
};

startServer();
