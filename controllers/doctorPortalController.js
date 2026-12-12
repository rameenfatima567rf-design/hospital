
import bcrypt from 'bcrypt';

import User from '../models/User.js';
import Doctor from '../models/Doctor.js';
import OPD from '../models/OPD.js';
import Medicine from '../models/Medicine.js';
import Prescription from '../models/Prescription.js';

// ======================================
// COMMON DOCTOR PORTAL CREDENTIALS
// ======================================

const DOCTOR_PORTAL_EMAIL = 'doctorportal@medicare.com';
const DOCTOR_PORTAL_PASSWORD = 'Doctor@123';


// ======================================
// COMMON PORTAL LOGIN PAGE
// ======================================

export const DoctorPortalLoginPage = (req, res) => {

    if (req.session.doctorPortal) {
        return res.redirect('/doctor/doctors');
    }

    res.render('public/doctor/portal-login', {
        error: ''
    });
};


// ======================================
// COMMON PORTAL LOGIN
// ======================================

export const DoctorPortalLogin = (req, res) => {

    const { email, password } = req.body;

    if (
        email?.toLowerCase().trim() !== DOCTOR_PORTAL_EMAIL ||
        password !== DOCTOR_PORTAL_PASSWORD
    ) {
        return res.render('public/doctor/portal-login', {
            error: 'Invalid Doctor Portal email or password'
        });
    }

    req.session.doctorPortal = {
        email: DOCTOR_PORTAL_EMAIL,
        role: 'doctorPortal'
    };

    res.redirect('/doctor/doctors');
};


// ======================================
// COMMON PORTAL LOGOUT
// ======================================

export const DoctorPortalLogout = (req, res) => {

    delete req.session.doctorPortal;
    delete req.session.doctor;

    req.session.save(() => {
        res.redirect('/doctor');
    });
};


// ======================================
// DOCTOR DIRECTORY
// ======================================

export const DoctorDirectory = async (req, res) => {

    try {

        const doctors = await Doctor.find({
            status: 'Active'
        })
        .populate({
            path: 'user',
            match: {
                status: 'Active',
                role: 'doctor'
            }
        })
        .populate('department')
        .sort({ createdAt: -1 })
        .limit(6);

        res.render('public/doctor/doctors', {
            doctors: doctors.filter(doctor => doctor.user)
        });

    } catch (error) {

        console.log('Doctor Directory Error:', error);

        res.status(500).send(
            'Unable to load doctors directory'
        );
    }
};


// ======================================
// INDIVIDUAL DOCTOR LOGIN PAGE
// ======================================

export const DoctorLoginPage = async (req, res) => {

    try {

        const doctor = await Doctor.findOne({
            _id: req.params.id,
            status: 'Active'
        })
        .populate({
            path: 'user',
            match: {
                status: 'Active',
                role: 'doctor'
            }
        })
        .populate('department');

        if (!doctor || !doctor.user) {
            return res.redirect('/doctor/doctors');
        }

        if (
            req.session.doctor &&
            req.session.doctor.id.toString() === doctor._id.toString()
        ) {
            return res.redirect('/doctor/dashboard');
        }

        res.render('public/doctor/login', {
            doctor,
            error: ''
        });

    } catch (error) {

        console.log('Doctor Login Page Error:', error);

        res.redirect('/doctor/doctors');
    }
};


// ======================================
// INDIVIDUAL DOCTOR LOGIN
// ======================================

export const DoctorLogin = async (req, res) => {

    try {

        const { email, password } = req.body;

        const doctor = await Doctor.findOne({
            _id: req.params.id,
            status: 'Active'
        })
        .populate({
            path: 'user',
            match: {
                status: 'Active',
                role: 'doctor'
            }
        })
        .populate('department');

        if (!doctor || !doctor.user || !email || !password) {
            return res.redirect('/doctor/login/' + req.params.id);
        }

        const user = await User.findOne({
            _id: doctor.user._id,
            email: email.toLowerCase().trim(),
            role: 'doctor',
            status: 'Active'
        }).select('+password');

        if (
            !user ||
            !(await bcrypt.compare(password, user.password))
        ) {
            return res.render('public/doctor/login', {
                doctor,
                error: 'Invalid email or password'
            });
        }

        req.session.doctor = {
            id: doctor._id,
            userId: user._id,
            name: user.name,
            email: user.email,
            department: doctor.department?.name || '',
            specialization: doctor.specialization,
            photo: doctor.photo || ''
        };

        res.redirect('/doctor/dashboard');

    } catch (error) {

        console.log('Individual Doctor Login Error:', error);

        res.status(500).send('Unable to login doctor');
    }
};


// ======================================
// DOCTOR DASHBOARD + OPD TOKENS
// ======================================

export const DoctorDashboard = async (req, res) => {

    try {

        const doctorId = req.session.doctor.id;

        const startOfDay = new Date();
        startOfDay.setHours(0, 0, 0, 0);

        const endOfDay = new Date(startOfDay);
        endOfDay.setDate(endOfDay.getDate() + 1);

        const todayFilter = {
            doctor: doctorId,
            tokenDate: {
                $gte: startOfDay,
                $lt: endOfDay
            }
        };

        const [
            totalTokens,
            waitingTokens,
            completedTokens,
            recentTokens
        ] = await Promise.all([

            OPD.countDocuments(todayFilter),

            OPD.countDocuments({
                ...todayFilter,
                status: 'Waiting'
            }),

            OPD.countDocuments({
                ...todayFilter,
                status: 'Completed'
            }),

            OPD.find({
                doctor: doctorId
            })
            .populate('patient')
            .populate('department')
            .sort({
                tokenDate: -1,
                createdAt: -1
            })
            .limit(50)

        ]);

        res.render('public/doctor/dashboard', {
            doctor: req.session.doctor,
            totalTokens,
            waitingTokens,
            completedTokens,
            recentTokens
        });

    } catch (error) {

        console.log('Doctor Dashboard Error:', error);

        res.status(500).send(
            'Unable to load doctor dashboard'
        );
    }
};


// ======================================
// OPEN PATIENT CHECKUP
// ======================================

export const DoctorStartCheckup = async (req, res) => {

    try {

        const opd = await OPD.findOne({
            _id: req.params.id,
            doctor: req.session.doctor.id
        })
        .populate('patient')
        .populate('department');

        if (!opd) {
            return res.status(404).send(
                'OPD token not found for your account'
            );
        }

        if (opd.status === 'Cancelled') {
            return res.status(400).send(
                'This OPD token is cancelled'
            );
        }

        if (opd.status === 'Waiting') {
            opd.status = 'In Progress';
            await opd.save();
        }

        // Fetch medicines added from Admin Panel
        const medicines = await Medicine.find({
            status: 'Active',
            stock: { $gt: 0 }
        }).sort({
            name: 1
        });

        console.log(
            'Doctor Available Medicines:',
            medicines.length
        );

        res.render('public/doctor/checkup', {
            doctor: req.session.doctor,
            opd,
            medicines,
            error: ''
        });

    } catch (error) {

        console.log('Doctor Checkup Error:', error);

        res.status(500).send(
            'Unable to open patient checkup'
        );
    }
};


// ======================================
// SAVE DOCTOR PRESCRIPTION
// ======================================

export const DoctorSavePrescription = async (req, res) => {

    try {

        const {
            complaints,
            diagnosis,
            medicine,
            dosage,
            frequency,
            duration,
            quantity,
            instructions,
            notes
        } = req.body;

        const opd = await OPD.findOne({
            _id: req.params.id,
            doctor: req.session.doctor.id
        });

        if (!opd || opd.status === 'Cancelled') {
            return res.status(404).send(
                'Valid OPD token not found'
            );
        }

        // Convert form values into arrays
        const toArray = value => {

            if (Array.isArray(value)) {
                return value;
            }

            if (value === undefined || value === null) {
                return [];
            }

            return [value];
        };

        const medicineIds = toArray(medicine);
        const dosages = toArray(dosage);
        const frequencies = toArray(frequency);
        const durations = toArray(duration);
        const quantities = toArray(quantity);
        const medicineInstructions = toArray(instructions);

        if (!diagnosis?.trim() || medicineIds.length === 0) {

            return res.status(400).send(
                'Diagnosis and at least one medicine are required.'
            );
        }

        const prescribedMedicines = [];

        for (let i = 0; i < medicineIds.length; i++) {

            const qty = Number(quantities[i]);

            if (
                !medicineIds[i] ||
                !dosages[i]?.trim() ||
                !frequencies[i]?.trim() ||
                !durations[i]?.trim() ||
                !Number.isInteger(qty) ||
                qty < 1
            ) {

                return res.status(400).send(
                    'Please complete all medicine details correctly.'
                );
            }

            const selectedMedicine = await Medicine.findOne({
                _id: medicineIds[i],
                status: 'Active',
                stock: { $gte: qty }
            });

            if (!selectedMedicine) {

                return res.status(400).send(
                    'Medicine unavailable or insufficient stock: ' +
                    medicineIds[i]
                );
            }

            prescribedMedicines.push({
                medicine: selectedMedicine._id,
                dosage: dosages[i],
                frequency: frequencies[i],
                duration: durations[i],
                quantity: qty,
                instructions: medicineInstructions[i] || ''
            });
        }

        // Save prescription
        const prescription = await Prescription.create({

            patient: opd.patient,
            doctor: opd.doctor,
            opd: opd._id,

            complaints: complaints || '',

            diagnosis: diagnosis.trim(),

            medicines: prescribedMedicines,

            notes: notes || '',

            status: 'Active'
        });

        // Complete OPD token
        // Medicine stock is NOT deducted here

        opd.status = 'Completed';
        await opd.save();

        res.redirect(
            `/doctor/prescription/${prescription._id}/print`
        );

    } catch (error) {

        console.log(
            'Save Doctor Prescription Error:',
            error
        );

        res.status(500).send(
            'Unable to save prescription: ' + error.message
        );
    }
};


// ======================================
// PRINT DOCTOR PRESCRIPTION
// ======================================

export const DoctorPrintPrescription = async (req, res) => {

    try {

        const prescription = await Prescription.findOne({
            _id: req.params.id,
            doctor: req.session.doctor.id
        })
        .populate('patient')
        .populate({
            path: 'doctor',
            populate: {
                path: 'user',
                select: 'name'
            }
        })
        .populate('medicines.medicine')
        .populate('opd');

        if (!prescription) {
            return res.status(404).send(
                'Prescription not found'
            );
        }

        res.render('public/doctor/print-prescription', {
            doctor: req.session.doctor,
            prescription
        });

    } catch (error) {

        console.log('Print Prescription Error:', error);

        res.status(500).send(
            'Unable to print prescription'
        );
    }
};


// ======================================
// DOCTOR LOGOUT
// ======================================

export const DoctorLogout = (req, res) => {

    delete req.session.doctor;

    req.session.save(() => {
        res.redirect('/doctor/doctors');
    });
};
