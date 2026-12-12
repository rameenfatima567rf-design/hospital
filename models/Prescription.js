
import mongoose from 'mongoose';

// ======================================
// PRESCRIPTION MEDICINE SCHEMA
// ======================================

const prescriptionMedicineSchema = new mongoose.Schema({

    medicine: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Medicine',
        required: true
    },

    dosage: {
        type: String,
        required: true,
        trim: true
    },

    frequency: {
        type: String,
        required: true,
        trim: true
    },

    duration: {
        type: String,
        required: true,
        trim: true
    },

    quantity: {
        type: Number,
        required: true,
        min: 1
    },

    instructions: {
        type: String,
        default: ''
    }

});


// ======================================
// BILL ITEM SNAPSHOT SCHEMA
// ======================================

const billItemSchema = new mongoose.Schema({

    medicineName: {
        type: String,
        required: true
    },

    quantity: {
        type: Number,
        required: true
    },

    unitPrice: {
        type: Number,
        required: true
    },

    lineTotal: {
        type: Number,
        required: true
    }

}, { _id: false });


// ======================================
// PRESCRIPTION SCHEMA
// ======================================

const prescriptionSchema = new mongoose.Schema({

    patient: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Patient',
        required: true
    },

    doctor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Doctor',
        required: true
    },

    opd: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'OPD',
        default: null
    },

    complaints: {
        type: String,
        default: ''
    },

    diagnosis: {
        type: String,
        required: true,
        trim: true
    },

    medicines: {
        type: [prescriptionMedicineSchema],
        required: true,
        validate: {
            validator: value => value.length > 0,
            message: 'At least one medicine is required'
        }
    },

    notes: {
        type: String,
        default: ''
    },

    prescriptionDate: {
        type: Date,
        default: Date.now
    },

    status: {
        type: String,
        enum: ['Active', 'Completed', 'Cancelled'],
        default: 'Active'
    },

    // Pharmacy Dispensing Status
    dispenseStatus: {
        type: String,
        enum: ['Pending', 'Dispensed'],
        default: 'Pending'
    },

    dispensedAt: {
        type: Date,
        default: null
    },

    // ======================================
    // BILL INFORMATION
    // ======================================

    billNumber: {
        type: String,
        default: ''
    },

    billItems: {
        type: [billItemSchema],
        default: []
    },

    billTotal: {
        type: Number,
        default: 0
    },

    billedAt: {
        type: Date,
        default: null
    }

}, {
    timestamps: true,
    collection: 'prescriptions'
});


// ======================================
// EXPORT MODEL
// ======================================

const Prescription = mongoose.model(
    'Prescription',
    prescriptionSchema
);

export default Prescription;
