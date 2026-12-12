
import express from 'express';

import {
    OPDLoginPage,
    OPDLogin,
    OPDLogout,
    OPDDashboard,
    OPDRegisterPage,
    SearchPatients,
    GenerateToken,
    AllTokens,
    PrintToken
} from '../controllers/opdController.js';

import { isOPD } from '../middleware/opdAuth.js';

const router = express.Router();

// ======================================
// LOGIN
// ======================================

router.get('/login', OPDLoginPage);
router.post('/login', OPDLogin);

// ======================================
// OPD DASHBOARD
// ======================================

router.get('/dashboard', isOPD, OPDDashboard);

// ======================================
// PATIENT REGISTRATION / TOKEN PAGE
// ======================================

router.get('/register', isOPD, OPDRegisterPage);

// ======================================
// PATIENT SEARCH
// ======================================

router.get('/search-patients', isOPD, SearchPatients);

// ======================================
// GENERATE OPD TOKEN
// ======================================

router.post('/generate-token', isOPD, GenerateToken);

// ======================================
// ALL TOKENS
// ======================================

router.get('/alltokens', isOPD, AllTokens);

// ======================================
// PRINT TOKEN
// ======================================

router.get('/token/:id', isOPD, PrintToken);

// ======================================
// LOGOUT
// ======================================

router.get('/logout', isOPD, OPDLogout);

export default router;
