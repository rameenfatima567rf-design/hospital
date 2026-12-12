
import Prescription from '../models/Prescription.js';
import Patient from '../models/Patient.js';
import Doctor from '../models/Doctor.js';
import Medicine from '../models/Medicine.js';

export const AllPrescriptions = async (req, res) => {
    try {
        const prescriptions = await Prescription.find()
            .populate('patient')
            .populate({
                path: 'doctor',
                populate: {
                    path: 'user',
                    select: 'name'
                }
            })
            .populate('medicines.medicine')
            .sort({ createdAt: -1 });

        res.render('admin/prescriptions', {
            admin: req.session.admin,
            prescriptions
        });

    } catch (error) {
        console.log('Prescriptions Error:', error);
        res.status(500).send('Unable to load prescriptions');
    }
};

export const AddPrescriptionPage = async (req, res) => {
    try {
        const [patients, doctors, medicines] = await Promise.all([
            Patient.find({ status: 'Active' }).sort({ name: 1 }),
            Doctor.find({ status: 'Active' })
                .populate('user', 'name'),
            Medicine.find({ status: 'Active', stock: { $gt: 0 } })
                .sort({ name: 1 })
        ]);

        res.render('admin/addPrescription', {
            admin: req.session.admin,
            patients,
            doctors,
            medicines
        });

    } catch (error) {
        console.log('Add Prescription Page Error:', error);
        res.status(500).send('Unable to open prescription form');
    }
};

export const AddPrescription = async (req, res) => {
    try {
        const {
            patient,
            doctor,
            diagnosis,
            medicine,
            dosage,
            frequency,
            duration,
            quantity,
            instructions,
            notes
        } = req.body;

        const medicineIds = Array.isArray(medicine) ? medicine : [medicine];
        const dosages = Array.isArray(dosage) ? dosage : [dosage];
        const frequencies = Array.isArray(frequency) ? frequency : [frequency];
        const durations = Array.isArray(duration) ? duration : [duration];
        const quantities = Array.isArray(quantity) ? quantity : [quantity];
        const medicineInstructions = Array.isArray(instructions)
            ? instructions
            : [instructions];

        const medicines = medicineIds.map((id, index) => ({
            medicine: id,
            dosage: dosages[index],
            frequency: frequencies[index],
            duration: durations[index],
            quantity: Number(quantities[index]),
            instructions: medicineInstructions[index] || ''
        }));

        await Prescription.create({
            patient,
            doctor,
            diagnosis,
            medicines,
            notes
        });

        res.redirect('/admin/prescriptions');

    } catch (error) {
        console.log('Add Prescription Error:', error);
        res.status(400).send('Unable to save prescription. Please check the entered information.');
    }
};

export const DeletePrescription = async (req, res) => {
    try {
        await Prescription.findByIdAndDelete(req.params.id);
        res.redirect('/admin/prescriptions');

    } catch (error) {
        console.log('Delete Prescription Error:', error);
        res.status(500).send('Unable to delete prescription');
    }
};
