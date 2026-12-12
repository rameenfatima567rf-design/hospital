
import mongoose from 'mongoose';

const opdStaffSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true,
        trim: true
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },

    password: {
        type: String,
        required: true,
        select: false
    },

    status: {
        type: String,
        enum: ['Active', 'Inactive'],
        default: 'Active'
    }

}, { timestamps: true });

const OPDStaff = mongoose.model('OPDStaff', opdStaffSchema);

export default OPDStaff;
