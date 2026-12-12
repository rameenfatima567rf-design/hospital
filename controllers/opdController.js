import bcrypt from 'bcrypt';

import OPDStaff from '../models/OPDStaff.js';
import OPD from '../models/OPD.js';
import Patient from '../models/Patient.js';
import Doctor from '../models/Doctor.js';
import Department from '../models/Department.js';

// ======================================
// DEFAULT OPD STAFF ACCOUNT
// ======================================

const ensureDefaultOPDStaff = async () => {

    const email = 'opd@medicare.com';

    const existingStaff = await OPDStaff.findOne({ email });

    if (!existingStaff) {

        const hashedPassword = await bcrypt.hash('OPD@123456', 10);

        await OPDStaff.create({
            name: 'OPD Reception',
            email,
            password: hashedPassword,
            status: 'Active'
        });

    }

};

// ======================================
// OPD LOGIN PAGE
// ======================================

export const OPDLoginPage = (req, res) => {

    if (req.session.opd) {
        return res.redirect('/opd/dashboard');
    }

    res.render('opd/login', {
        error: null
    });

};

// ======================================
// OPD LOGIN
// ======================================

export const OPDLogin = async (req, res) => {

    try {

        await ensureDefaultOPDStaff();

        const { email, password } = req.body;

        if (!email || !password) {
            return res.render('opd/login', {
                error: 'Please enter email and password'
            });
        }

        const staff = await OPDStaff.findOne({
            email: email.toLowerCase().trim()
        }).select('+password');

        if (!staff) {
            return res.render('opd/login', {
                error: 'Invalid email or password'
            });
        }

        if (staff.status !== 'Active') {
            return res.render('opd/login', {
                error: 'Your OPD account is inactive'
            });
        }

        const passwordMatch = await bcrypt.compare(
            password,
            staff.password
        );

        if (!passwordMatch) {
            return res.render('opd/login', {
                error: 'Invalid email or password'
            });
        }

        req.session.opd = {
            id: staff._id,
            name: staff.name,
            email: staff.email,
            role: 'opd'
        };

        res.redirect('/opd/dashboard');

    } catch (error) {

        console.log('OPD Login Error:', error);

        res.status(500).render('opd/login', {
            error: 'Unable to login. Please try again.'
        });

    }

};

// ======================================
// OPD DASHBOARD
// ======================================

export const OPDDashboard = async (req, res) => {

    try {

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        const [
            totalTokens,
            waitingTokens,
            completedTokens,
            totalPatients,
            recentTokens
        ] = await Promise.all([

            OPD.countDocuments({
                tokenDate: today
            }),

            OPD.countDocuments({
                tokenDate: today,
                status: 'Waiting'
            }),

            OPD.countDocuments({
                tokenDate: today,
                status: 'Completed'
            }),

            Patient.countDocuments(),

            OPD.find({
                tokenDate: today
            })
            .populate('patient')
            .populate('doctor')
            .populate('department')
            .sort({ tokenNumber: -1 })
            .limit(10)

        ]);

        res.render('opd/dashboard', {

            staff: req.session.opd,

            totalTokens,
            waitingTokens,
            completedTokens,
            totalPatients,
            recentTokens

        });

    } catch (error) {

        console.log('OPD Dashboard Error:', error);

        res.status(500).send('Unable to load OPD dashboard');

    }

};

// ======================================
// OPD TOKEN REGISTRATION PAGE
// ======================================

export const OPDRegisterPage = async (req, res) => {

    try {

        const [departments, doctors] = await Promise.all([

            Department.find({ status: 'Active' }).sort({ name: 1 }),

            Doctor.find({ status: 'Active' })
                .populate('department')
                .sort({ name: 1 })

        ]);

        res.render('opd/register', {
            staff: req.session.opd,
            departments,
            doctors
        });

    } catch (error) {

        console.log('OPD Register Page Error:', error);

        res.status(500).send('Unable to open token registration');

    }

};

// ======================================
// SEARCH REGISTERED PATIENTS
// ======================================

export const SearchPatients = async (req, res) => {

    try {

        const search = (req.query.search || '').trim();

        if (!search) {
            return res.json([]);
        }

        const patients = await Patient.find({

            status: 'Active',

            $or: [
                { patientCode: { $regex: search, $options: 'i' } },
                { name: { $regex: search, $options: 'i' } },
                { phone: { $regex: search, $options: 'i' } }
            ]

        })
        .limit(10)
        .select('patientCode name phone gender bloodGroup');

        res.json(patients);

    } catch (error) {

        console.log('Patient Search Error:', error);

        res.status(500).json({
            message: 'Unable to search patients'
        });

    }

};

// ======================================
// GENERATE OPD TOKEN
// ======================================

export const GenerateToken = async (req, res) => {

    try {

        const {
            patientId,
            doctorId,
            departmentId,
            visitType,
            reason
        } = req.body;

        if (!patientId || !doctorId || !departmentId) {
            return res.status(400).send('Please select patient, department and doctor');
        }

        const [patient, doctor, department] = await Promise.all([

            Patient.findById(patientId),

            Doctor.findById(doctorId),

            Department.findById(departmentId)

        ]);

        if (!patient || !doctor || !department) {
            return res.status(404).send('Patient, doctor or department not found');
        }

        // Token date is stored at midnight for daily token uniqueness
        const tokenDate = new Date();
        tokenDate.setHours(0, 0, 0, 0);

        // Find the last token for today
        const lastToken = await OPD.findOne({
            tokenDate
        }).sort({
            tokenNumber: -1
        });

        const tokenNumber = lastToken
            ? lastToken.tokenNumber + 1
            : 1;

        const newToken = await OPD.create({

            patient: patient._id,
            doctor: doctor._id,
            department: department._id,

            tokenNumber,
            tokenDate,

            visitType: visitType === 'Follow-up'
                ? 'Follow-up'
                : 'New',

            reason: reason || '',

            status: 'Waiting'

        });

        res.redirect(`/opd/token/${newToken._id}`);

    } catch (error) {

        console.log('Generate Token Error:', error);

        res.status(500).send('Unable to generate OPD token');

    }

};

// ======================================
// ALL OPD TOKENS
// ======================================

export const AllTokens = async (req, res) => {

    try {

        const tokens = await OPD.find()
            .populate('patient')
            .populate('doctor')
            .populate('department')
            .sort({ createdAt: -1 });

        res.render('opd/alltokens', {
            staff: req.session.opd,
            tokens
        });

    } catch (error) {

        console.log('All OPD Tokens Error:', error);

        res.status(500).send('Unable to load OPD tokens');

    }

};

// ======================================
// PRINT OPD TOKEN
// ======================================

export const PrintToken = async (req, res) => {

    try {

        const token = await OPD.findById(req.params.id)
            .populate('patient')
            .populate('doctor')
            .populate('department');

        if (!token) {
            return res.status(404).send('OPD token not found');
        }

        res.render('opd/printtoken', {
            token
        });

    } catch (error) {

        console.log('Print OPD Token Error:', error);

        res.status(500).send('Unable to open token');

    }

};

// ======================================
// OPD LOGOUT
// ======================================

export const OPDLogout = (req, res) => {

    delete req.session.opd;

    req.session.save((error) => {

        if (error) {
            console.log('OPD Logout Error:', error);
        }

        res.redirect('/opd/login');

    });

};