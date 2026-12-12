import express from 'express';

import {
    PharmacyLoginPage,
    PharmacyLogin,
    PharmacyLogout,
    PharmacyDashboard,
    PharmacyAllMedicines,
    PharmacyPendingPrescriptions,
    PharmacyPrescriptionDetails,
    DispensePrescription,
    PharmacyAllBills,
    PharmacyViewBill
} from '../controllers/pharmacyController.js';

import { isPharmacy } from '../middleware/pharmacyAuth.js';

const router = express.Router();

// Login
router.get('/login', PharmacyLoginPage);
router.post('/login', PharmacyLogin);

// Dashboard
router.get('/dashboard', isPharmacy, PharmacyDashboard);

// Medicines
router.get('/medicines', isPharmacy, PharmacyAllMedicines);

// Pending prescriptions
router.get('/prescriptions', isPharmacy, PharmacyPendingPrescriptions);

// View prescription / dispense page
router.get('/prescription/:id', isPharmacy, PharmacyPrescriptionDetails);

// Dispense medicines and generate bill
router.post('/prescription/dispense/:id', isPharmacy, DispensePrescription);

// All bills
router.get('/bills', isPharmacy, PharmacyAllBills);

// View / print individual bill
router.get('/bill/:id', isPharmacy, PharmacyViewBill);

// Logout
router.get('/logout', isPharmacy, PharmacyLogout);

export default router;