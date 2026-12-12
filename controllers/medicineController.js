
import Medicine from '../models/Medicine.js';

export const AllMedicines = async (req, res) => {
    try {
        const medicines = await Medicine.find().sort({ createdAt: -1 });

        res.render('admin/medicines', {
            admin: req.session.admin,
            medicines,
            editMedicine: null
        });

    } catch (error) {
        console.log('All Medicines Error:', error);
        res.status(500).send('Unable to load medicines');
    }
};

export const AddMedicine = async (req, res) => {
    try {
        const {
            name,
            genericName,
            category,
            manufacturer,
            batchNumber,
            expiryDate,
            purchasePrice,
            sellingPrice,
            stock,
            unit,
            status
        } = req.body;

        if (Number(sellingPrice) < Number(purchasePrice)) {
            return res.status(400).send('Selling price cannot be less than purchase price');
        }

        await Medicine.create({
            name,
            genericName,
            category,
            manufacturer,
            batchNumber,
            expiryDate,
            purchasePrice: Number(purchasePrice),
            sellingPrice: Number(sellingPrice),
            stock: Number(stock),
            unit,
            status
        });

        res.redirect('/admin/medicines');

    } catch (error) {
        console.log('Add Medicine Error:', error);
        res.status(400).send('Unable to add medicine');
    }
};

export const EditMedicine = async (req, res) => {
    try {
        const [medicines, editMedicine] = await Promise.all([
            Medicine.find().sort({ createdAt: -1 }),
            Medicine.findById(req.params.id)
        ]);

        if (!editMedicine) {
            return res.redirect('/admin/medicines');
        }

        res.render('admin/medicines', {
            admin: req.session.admin,
            medicines,
            editMedicine
        });

    } catch (error) {
        console.log('Edit Medicine Error:', error);
        res.status(500).send('Unable to edit medicine');
    }
};

export const UpdateMedicine = async (req, res) => {
    try {
        const {
            name,
            genericName,
            category,
            manufacturer,
            batchNumber,
            expiryDate,
            purchasePrice,
            sellingPrice,
            stock,
            unit,
            status
        } = req.body;

        if (Number(sellingPrice) < Number(purchasePrice)) {
            return res.status(400).send('Selling price cannot be less than purchase price');
        }

        await Medicine.findByIdAndUpdate(req.params.id, {
            name,
            genericName,
            category,
            manufacturer,
            batchNumber,
            expiryDate,
            purchasePrice: Number(purchasePrice),
            sellingPrice: Number(sellingPrice),
            stock: Number(stock),
            unit,
            status
        }, {
            runValidators: true
        });

        res.redirect('/admin/medicines');

    } catch (error) {
        console.log('Update Medicine Error:', error);
        res.status(400).send('Unable to update medicine');
    }
};

export const DeleteMedicine = async (req, res) => {
    try {
        const usedInPrescription = await (await import('../models/Prescription.js'))
            .default.exists({ 'medicines.medicine': req.params.id });

        if (usedInPrescription) {
            return res.status(400).send('This medicine is used in a prescription and cannot be deleted.');
        }

        await Medicine.findByIdAndDelete(req.params.id);
        res.redirect('/admin/medicines');

    } catch (error) {
        console.log('Delete Medicine Error:', error);
        res.status(500).send('Unable to delete medicine');
    }
};
