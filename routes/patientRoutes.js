
import express from 'express';

import {
    PatientRegisterPage,
    PatientRegister,
    PatientLoginPage,
    PatientLogin,
    PatientDashboard,
    PatientLogout
} from '../controllers/patientController.js';

import { isPatient } from '../middleware/patientAuth.js';

const router = express.Router();

router.get('/register', PatientRegisterPage);
router.post('/register', PatientRegister);

router.get('/login', PatientLoginPage);
router.post('/login', PatientLogin);

router.get('/dashboard', isPatient, PatientDashboard);
router.get('/logout', isPatient, PatientLogout);

export default router;
