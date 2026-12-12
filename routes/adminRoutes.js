
import express from 'express';
import multer from 'multer';

// ADMIN CONTROLLER
import {
    AdminLoginPage,
    AdminLogin,
    AdminLogout,
    AdminDashboard
} from '../controllers/adminController.js';

// DEPARTMENT CONTROLLER
import {
    AllDepartments,
    AddDepartment,
    EditDepartment,
    UpdateDepartment,
    DeleteDepartment
} from '../controllers/adminManagementController.js';

// DOCTOR CONTROLLER
import {
    AllDoctors,
    AddDoctor,
    EditDoctor,
    UpdateDoctor,
    DeleteDoctor
} from '../controllers/doctorController.js';

// PATIENT CONTROLLER
import {
    AllPatients,
    EditPatient,
    UpdatePatient,
    DeletePatient
} from '../controllers/adminPatientController.js';

// OPD CONTROLLER
import {
    AllOPD
} from '../controllers/adminOPDController.js';

// PRESCRIPTION CONTROLLER
import {
    AllPrescriptions,
    DeletePrescription
} from '../controllers/prescriptionController.js';

// MEDICINE CONTROLLER
import {
    AllMedicines,
    AddMedicine,
    EditMedicine,
    UpdateMedicine,
    DeleteMedicine
} from '../controllers/medicineController.js';

// SETTINGS CONTROLLER
import {
    AdminSettings,
    UpdateAdminSettings
} from '../controllers/settingsController.js';

// AUTH MIDDLEWARE
import { isAdmin } from '../middleware/adminAuth.js';


const router = express.Router();


// ======================================
// MULTER CONFIGURATION
// ======================================

const storage = multer.diskStorage({

    destination: (req, file, cb) => {
        cb(null, 'public/uploads/');
    },

    filename: (req, file, cb) => {
        const uniqueName =
            Date.now() + '-' + file.originalname.replace(/\s+/g, '-');

        cb(null, uniqueName);
    }

});

const upload = multer({ storage });


// ======================================
// ADMIN AUTHENTICATION
// ======================================

router.get('/login', AdminLoginPage);
router.post('/login', AdminLogin);


// ======================================
// ADMIN DASHBOARD
// ======================================

router.get('/dashboard', isAdmin, AdminDashboard);


// ======================================
// DEPARTMENTS MANAGEMENT
// ======================================

router.get('/departments', isAdmin, AllDepartments);

router.post('/departments/add', isAdmin, AddDepartment);

router.get('/departments/edit/:id', isAdmin, EditDepartment);

router.post('/departments/update/:id', isAdmin, UpdateDepartment);

router.post('/departments/delete/:id', isAdmin, DeleteDepartment);


// ======================================
// DOCTORS MANAGEMENT
// ======================================

router.get('/doctors', isAdmin, AllDoctors);

router.post(
    '/doctors/add',
    isAdmin,
    upload.single('photo'),
    AddDoctor
);

router.get('/doctors/edit/:id', isAdmin, EditDoctor);

router.post(
    '/doctors/update/:id',
    isAdmin,
    upload.single('photo'),
    UpdateDoctor
);

router.post('/doctors/delete/:id', isAdmin, DeleteDoctor);


// ======================================
// PATIENTS MANAGEMENT
// ======================================

router.get('/patients', isAdmin, AllPatients);

router.get('/patients/edit/:id', isAdmin, EditPatient);

router.post('/patients/update/:id', isAdmin, UpdatePatient);

router.post('/patients/delete/:id', isAdmin, DeletePatient);


// ======================================
// OPD MANAGEMENT
// ======================================

router.get('/opd', isAdmin, AllOPD);


// ======================================
// PRESCRIPTIONS MANAGEMENT
// ======================================

router.get('/prescriptions', isAdmin, AllPrescriptions);

router.post(
    '/prescriptions/delete/:id',
    isAdmin,
    DeletePrescription
);


// ======================================
// MEDICINES MANAGEMENT
// ======================================

router.get('/medicines', isAdmin, AllMedicines);

router.post('/medicines/add', isAdmin, AddMedicine);

router.get('/medicines/edit/:id', isAdmin, EditMedicine);

router.post('/medicines/update/:id', isAdmin, UpdateMedicine);

router.post('/medicines/delete/:id', isAdmin, DeleteMedicine);


// ======================================
// ADMIN SETTINGS
// ======================================

router.get('/settings', isAdmin, AdminSettings);

router.post(
    '/settings/update',
    isAdmin,
    UpdateAdminSettings
);


// ======================================
// ADMIN LOGOUT
// ======================================

router.get('/logout', isAdmin, AdminLogout);


export default router;
