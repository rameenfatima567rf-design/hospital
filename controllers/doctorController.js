
import bcrypt from 'bcrypt';
import User from '../models/User.js';
import Doctor from '../models/Doctor.js';
import Department from '../models/Department.js';

// ALL DOCTORS
export const AllDoctors = async (req, res) => {
    try {
        const doctors = await Doctor.find()
            .populate('user')
            .populate('department')
            .sort({ createdAt: -1 });

        const departments = await Department.find({
            status: 'Active'
        }).sort({ name: 1 });

        res.render('admin/doctors', {
            doctors,
            departments,
            editDoctor: null,
            error: null
        });
    } catch (error) {
        console.log('All Doctors Error:', error);
        res.status(500).send('Unable to load doctors');
    }
};

// ADD DOCTOR
export const AddDoctor = async (req, res) => {
    let createdUser = null;

    try {
        const {
            name, email, password, phone,
            department, qualification, specialization,
            experience, consultationFee, availableDays, status
        } = req.body;

        if (!name || !email || !password || !department ||
            !qualification || !specialization ||
            experience === '' || consultationFee === '') {
            return res.redirect('/admin/doctors');
        }

        const existingUser = await User.findOne({
            email: email.toLowerCase().trim()
        });

        if (existingUser) {
            return res.status(400).send('This email is already registered');
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        createdUser = await User.create({
            name: name.trim(),
            email: email.toLowerCase().trim(),
            password: hashedPassword,
            phone,
            role: 'doctor',
            status: status || 'Active'
        });

        await Doctor.create({
            user: createdUser._id,
            department,
            photo: req.file ? req.file.filename : '',
            qualification,
            specialization,
            experience: Number(experience),
            consultationFee: Number(consultationFee),
            availableDays: availableDays || [],
            status: status || 'Active'
        });

        res.redirect('/admin/doctors');

    } catch (error) {
        console.log('Add Doctor Error:', error);

        if (createdUser) {
            await User.findByIdAndDelete(createdUser._id);
        }

        res.status(400).send(
            error.code === 11000
                ? 'Email already exists'
                : 'Unable to add doctor. Check the entered information.'
        );
    }
};

// EDIT DOCTOR
export const EditDoctor = async (req, res) => {
    try {
        const doctors = await Doctor.find()
            .populate('user')
            .populate('department')
            .sort({ createdAt: -1 });

        const departments = await Department.find({
            status: 'Active'
        });

        const editDoctor = await Doctor.findById(req.params.id)
            .populate('user')
            .populate('department');

        if (!editDoctor) {
            return res.redirect('/admin/doctors');
        }

        res.render('admin/doctors', {
            doctors,
            departments,
            editDoctor,
            error: null
        });
    } catch (error) {
        console.log('Edit Doctor Error:', error);
        res.redirect('/admin/doctors');
    }
};

// UPDATE DOCTOR
export const UpdateDoctor = async (req, res) => {
    try {
        const {
            name, email, password, phone,
            department, qualification, specialization,
            experience, consultationFee, availableDays, status
        } = req.body;

        const doctor = await Doctor.findById(req.params.id);

        if (!doctor) {
            return res.redirect('/admin/doctors');
        }

        const user = await User.findById(doctor.user);

        if (!user) {
            return res.redirect('/admin/doctors');
        }

        const duplicateEmail = await User.findOne({
            email: email.toLowerCase().trim(),
            _id: { $ne: user._id }
        });

        if (duplicateEmail) {
            return res.status(400).send('This email is already in use');
        }

        user.name = name.trim();
        user.email = email.toLowerCase().trim();
        user.phone = phone;
        user.status = status || 'Active';

        if (password && password.trim()) {
            user.password = await bcrypt.hash(password, 10);
        }

        await user.save();

        doctor.department = department;
        doctor.qualification = qualification;
        doctor.specialization = specialization;
        doctor.experience = Number(experience);
        doctor.consultationFee = Number(consultationFee);
        doctor.availableDays = availableDays || [];
        doctor.status = status || 'Active';

        if (req.file) {
            doctor.photo = req.file.filename;
        }

        await doctor.save();

        res.redirect('/admin/doctors');

    } catch (error) {
        console.log('Update Doctor Error:', error);
        res.status(400).send('Unable to update doctor');
    }
};

// DELETE DOCTOR
export const DeleteDoctor = async (req, res) => {
    try {
        const doctor = await Doctor.findById(req.params.id);

        if (!doctor) {
            return res.redirect('/admin/doctors');
        }

        await User.findByIdAndDelete(doctor.user);
        await Doctor.findByIdAndDelete(doctor._id);

        res.redirect('/admin/doctors');

    } catch (error) {
        console.log('Delete Doctor Error:', error);
        res.redirect('/admin/doctors');
    }
};
