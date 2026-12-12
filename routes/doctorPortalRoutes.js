
import express from 'express';

import {
    DoctorPortalLoginPage,
    DoctorPortalLogin,
    DoctorPortalLogout,
    DoctorDirectory,
    DoctorLoginPage,
    DoctorLogin,
    DoctorDashboard,
    DoctorStartCheckup,
    DoctorSavePrescription,
    DoctorPrintPrescription,
    DoctorLogout
} from '../controllers/doctorPortalController.js';

import {
    isDoctorPortal,
    isDoctor
} from '../middleware/doctorAuth.js';

const router = express.Router();

// Common Doctor Portal Login

router.get('/', DoctorPortalLoginPage);
router.get('/login', DoctorPortalLoginPage);

router.post('/login', DoctorPortalLogin);
router.post('/portal-login', DoctorPortalLogin);


// Doctor Directory

router.get(
    '/doctors',
    isDoctorPortal,
    DoctorDirectory
);


// Individual Doctor Login

router.get(
    '/login/:id',
    isDoctorPortal,
    DoctorLoginPage
);

router.post(
    '/login/:id',
    isDoctorPortal,
    DoctorLogin
);


// Doctor Dashboard

router.get(
    '/dashboard',
    isDoctorPortal,
    isDoctor,
    DoctorDashboard
);


// Patient Checkup

router.get(
    '/checkup/:id',
    isDoctorPortal,
    isDoctor,
    DoctorStartCheckup
);


// Save Prescription

router.post(
    '/prescription/save/:id',
    isDoctorPortal,
    isDoctor,
    DoctorSavePrescription
);


// Print Prescription

router.get(
    '/prescription/:id/print',
    isDoctorPortal,
    isDoctor,
    DoctorPrintPrescription
);


// Doctor Logout

router.get(
    '/logout',
    isDoctorPortal,
    isDoctor,
    DoctorLogout
);


// Common Portal Logout

router.get(
    '/portal-logout',
    isDoctorPortal,
    DoctorPortalLogout
);

export default router;
