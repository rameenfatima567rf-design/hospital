
import Medicine from '../models/Medicine.js';
import Prescription from '../models/Prescription.js';

const PHARMACY_EMAIL = 'pharmacy@medicare.com';
const PHARMACY_PASSWORD = 'Pharmacy@123';

// ======================================
// PHARMACY LOGIN PAGE
// ======================================

export const PharmacyLoginPage = (req, res) => {
    res.render('pharmacy/login', {
        error: ''
    });
};


// ======================================
// PHARMACY LOGIN
// ======================================

export const PharmacyLogin = (req, res) => {

    const { email, password } = req.body;

    if (
        email?.toLowerCase().trim() !== PHARMACY_EMAIL ||
        password !== PHARMACY_PASSWORD
    ) {
        return res.render('pharmacy/login', {
            error: 'Invalid email or password'
        });
    }

    req.session.pharmacy = {
        email: PHARMACY_EMAIL,
        name: 'Pharmacy',
        role: 'pharmacy'
    };

    req.session.save((error) => {

        if (error) {
            console.log('Pharmacy Session Error:', error);
            return res.status(500).send('Unable to login');
        }

        res.redirect('/pharmacy/dashboard');
    });
};


// ======================================
// PHARMACY LOGOUT
// ======================================

export const PharmacyLogout = (req, res) => {

    delete req.session.pharmacy;

    req.session.save((error) => {

        if (error) {
            console.log('Pharmacy Logout Error:', error);
            return res.status(500).send('Unable to logout');
        }

        res.redirect('/pharmacy/login');
    });
};


// ======================================
// PHARMACY DASHBOARD
// ======================================

export const PharmacyDashboard = async (req, res) => {

    try {

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        const [
            totalMedicines,
            activeMedicines,
            lowStock,
            outOfStock,
            expiredMedicines,
            pendingPrescriptions,
            todayPrescriptions
        ] = await Promise.all([

            Medicine.countDocuments(),

            Medicine.countDocuments({
                status: 'Active',
                stock: { $gt: 0 }
            }),

            Medicine.countDocuments({
                status: 'Active',
                stock: { $gt: 0, $lte: 10 }
            }),

            Medicine.countDocuments({
                stock: { $lte: 0 }
            }),

            Medicine.countDocuments({
                expiryDate: { $lt: today }
            }),

            Prescription.countDocuments({
                status: 'Active',
                dispenseStatus: { $ne: 'Dispensed' }
            }),

            Prescription.countDocuments({
                createdAt: {
                    $gte: today,
                    $lt: tomorrow
                }
            })

        ]);

        res.render('pharmacy/dashboard', {

            pharmacy: req.session.pharmacy,
            totalMedicines,
            activeMedicines,
            lowStock,
            outOfStock,
            expiredMedicines,
            pendingPrescriptions,
            todayPrescriptions

        });

    } catch (error) {

        console.log('Pharmacy Dashboard Error:', error);

        res.status(500).send(
            'Unable to load pharmacy dashboard'
        );
    }
};


// ======================================
// ALL MEDICINES / PHARMACY STOCK
// ======================================

export const PharmacyAllMedicines = async (req, res) => {

    try {

        const medicines = await Medicine.find()
            .sort({ name: 1 });

        res.render('pharmacy/medicines', {

            pharmacy: req.session.pharmacy,
            medicines

        });

    } catch (error) {

        console.log('Pharmacy Medicines Error:', error);

        res.status(500).send(
            'Unable to load pharmacy medicines'
        );
    }
};


// ======================================
// PENDING PRESCRIPTIONS
// ======================================

export const PharmacyPendingPrescriptions = async (req, res) => {

    try {

        const prescriptions = await Prescription.find({
            status: 'Active',
            dispenseStatus: { $ne: 'Dispensed' }
        })
            .populate('patient')
            .populate('doctor')
            .sort({ createdAt: -1 });

        res.render('pharmacy/prescriptions', {
            pharmacy: req.session.pharmacy,
            prescriptions
        });

    } catch (error) {

        console.log('Pending Prescriptions Error:', error);

        res.status(500).send(
            'Unable to load prescriptions'
        );
    }
};

import mongoose from 'mongoose';

// ======================================
// VIEW PRESCRIPTION DETAILS
// ======================================

export const PharmacyPrescriptionDetails = async (req, res) => {
    try {
        const prescription = await Prescription.findById(req.params.id)
            .populate('patient')
            .populate('doctor')
            .populate('medicines.medicine');

        if (!prescription) {
            return res.status(404).send('Prescription not found');
        }

        if (prescription.dispenseStatus === 'Dispensed') {
            return res.redirect('/pharmacy/bill/' + prescription._id);
        }

        res.render('pharmacy/prescriptionDetails', {
            pharmacy: req.session.pharmacy,
            prescription
        });

    } catch (error) {
        console.log('Prescription Details Error:', error);
        res.status(500).send('Unable to load prescription');
    }
};


// ======================================
// DISPENSE PRESCRIPTION + GENERATE BILL
// ======================================

export const DispensePrescription = async (req, res) => {
    try {
        const prescription = await Prescription.findById(req.params.id)
            .populate('medicines.medicine');

        if (!prescription) {
            return res.status(404).send('Prescription not found');
        }

        if (prescription.dispenseStatus === 'Dispensed') {
            return res.redirect('/pharmacy/bill/' + prescription._id);
        }

        const billItems = [];
        let billTotal = 0;

        // Validate stock before deducting
        for (const item of prescription.medicines) {
            const medicine = item.medicine;

            if (!medicine) {
                return res.status(400).send('A prescribed medicine no longer exists');
            }

            if (medicine.status !== 'Active') {
                return res.status(400).send(`${medicine.name} is inactive`);
            }

          if (medicine.expiryDate) {
    const expiry = new Date(medicine.expiryDate);
    expiry.setHours(23, 59, 59, 999);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (expiry < today) {
        return res.status(400).send(`${medicine.name} has expired`);
    }
}
            if (medicine.stock < item.quantity) {
                return res.status(400).send(
                    `Insufficient stock for ${medicine.name}. Available: ${medicine.stock}`
                );
            }

            const unitPrice = Number(medicine.sellingPrice) || 0;
            const lineTotal = unitPrice * item.quantity;

            billItems.push({
                medicineName: medicine.name,
                quantity: item.quantity,
                unitPrice,
                lineTotal
            });

            billTotal += lineTotal;
        }

        // Deduct stock
        for (const item of prescription.medicines) {
            const medicine = item.medicine;

            const updated = await Medicine.updateOne(
                {
                    _id: medicine._id,
                    stock: { $gte: item.quantity },
                    status: 'Active'
                },
                {
                    $inc: { stock: -item.quantity }
                }
            );

            if (updated.modifiedCount !== 1) {
                return res.status(409).send(
                    `Stock changed while dispensing ${medicine.name}. Please try again.`
                );
            }
        }

        // Save bill snapshot
        prescription.billItems = billItems;
        prescription.billTotal = billTotal;
        prescription.billNumber = 'MC-' + Date.now();
        prescription.billedAt = new Date();
        prescription.dispenseStatus = 'Dispensed';
        prescription.dispensedAt = new Date();

        await prescription.save();

        res.redirect('/pharmacy/bill/' + prescription._id);

    } catch (error) {
        console.log('Dispense Error:', error);
        res.status(500).send('Unable to dispense prescription');
    }
};


// ======================================
// ALL BILLS
// ======================================

export const PharmacyAllBills = async (req, res) => {
    try {
        const bills = await Prescription.find({
            dispenseStatus: 'Dispensed',
            billNumber: { $ne: '' }
        })
            .populate('patient')
            .populate('doctor')
            .sort({ billedAt: -1 });

        res.render('pharmacy/bills', {
            pharmacy: req.session.pharmacy,
            bills
        });

    } catch (error) {
        console.log('All Bills Error:', error);
        res.status(500).send('Unable to load bills');
    }
};


// ======================================
// VIEW INDIVIDUAL BILL
// ======================================

export const PharmacyViewBill = async (req, res) => {
    try {
        const bill = await Prescription.findOne({
            _id: req.params.id,
            dispenseStatus: 'Dispensed'
        })
            .populate('patient')
            .populate('doctor');

        if (!bill) {
            return res.status(404).send('Bill not found');
        }

        res.render('pharmacy/billDetails', {
            pharmacy: req.session.pharmacy,
            bill
        });

    } catch (error) {
        console.log('View Bill Error:', error);
        res.status(500).send('Unable to load bill');
    }
};
