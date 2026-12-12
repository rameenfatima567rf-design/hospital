
import mongoose from 'mongoose';

const opdSchema = new mongoose.Schema({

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

    department: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Department',
        required: true
    },

    tokenNumber: {
        type: Number,
        required: true
    },

    tokenDate: {
        type: Date,
        default: Date.now,
        required: true
    },

    visitType: {
        type: String,
        enum: ['New', 'Follow-up'],
        default: 'New'
    },

    reason: {
        type: String,
        default: ''
    },

    status: {
        type: String,
        enum: ['Waiting', 'In Progress', 'Completed', 'Cancelled'],
        default: 'Waiting'
    }

}, { timestamps: true });

// Same day same token number duplicate nahi hoga
opdSchema.index(
    { tokenDate: 1, tokenNumber: 1 },
    { unique: true }
);

const OPD = mongoose.model('OPD', opdSchema);

export default OPD;
