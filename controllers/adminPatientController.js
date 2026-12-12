
import Patient from '../models/Patient.js';

// ALL PATIENTS
export const AllPatients = async (req, res) => {
    try {
        const patients = await Patient.find()
            .sort({ createdAt: -1 });

        res.render('admin/patients', {
            patients,
            editPatient: null,
            error: null
        });

    } catch (error) {
        console.log('All Patients Error:', error);
        res.status(500).send('Unable to load patients');
    }
};

// EDIT PATIENT PAGE
export const EditPatient = async (req, res) => {
    try {
        const patients = await Patient.find()
            .sort({ createdAt: -1 });

        const editPatient = await Patient.findById(req.params.id);

        if (!editPatient) {
            return res.redirect('/admin/patients');
        }

        res.render('admin/patients', {
            patients,
            editPatient,
            error: null
        });

    } catch (error) {
        console.log('Edit Patient Error:', error);
        res.redirect('/admin/patients');
    }
};

// UPDATE PATIENT
export const UpdatePatient = async (req, res) => {
    try {
        const {
            name,
            fatherName,
            gender,
            dateOfBirth,
            phone,
            email,
            bloodGroup,
            address,
            status
        } = req.body;

        await Patient.findByIdAndUpdate(
            req.params.id,
            {
                name,
                fatherName,
                gender,
                dateOfBirth,
                phone,
                email,
                bloodGroup,
                address,
                status
            },
            {
                runValidators: true
            }
        );

        res.redirect('/admin/patients');

    } catch (error) {
        console.log('Update Patient Error:', error);
        res.status(400).send('Unable to update patient');
    }
};

// DELETE PATIENT
export const DeletePatient = async (req, res) => {
    try {
        await Patient.findByIdAndDelete(req.params.id);

        res.redirect('/admin/patients');

    } catch (error) {
        console.log('Delete Patient Error:', error);
        res.redirect('/admin/patients');
    }
};
