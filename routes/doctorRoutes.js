
import express from 'express';
import multer from 'multer';
import path from 'path';

import {
    AllDoctors,
    AddDoctor,
    EditDoctor,
    UpdateDoctor,
    DeleteDoctor
} from '../controllers/doctorController.js';

import { isAdmin } from '../middleware/adminAuth.js';

const router = express.Router();

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'public/uploads/');
    },
    filename: (req, file, cb) => {
        const uniqueName =
            Date.now() + '-' + Math.round(Math.random() * 1E9) +
            path.extname(file.originalname);

        cb(null, uniqueName);
    }
});

const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 }
});

router.get('/admin/doctors', isAdmin, AllDoctors);

router.post(
    '/admin/doctors/add',
    isAdmin,
    upload.single('photo'),
    AddDoctor
);

router.get('/admin/doctors/edit/:id', isAdmin, EditDoctor);

router.post(
    '/admin/doctors/update/:id',
    isAdmin,
    upload.single('photo'),
    UpdateDoctor
);

router.post('/admin/doctors/delete/:id', isAdmin, DeleteDoctor);

export default router;
