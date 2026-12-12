
import mongoose from 'mongoose';

const doctorSchema = new mongoose.Schema({

    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true
    },

    department: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Department',
        required: true
    },

    qualification: {
        type: String,
        required: true,
        trim: true
    },

    specialization: {
        type: String,
        required: true,
        trim: true
    },

    experience: {
        type: Number,
        required: true,
        min: 0
    },

    consultationFee: {
        type: Number,
        required: true,
        min: 0
    },

    photo: {
        type: String,
        default: ''
    },

    availableDays: {
        type: [String],
        default: []
    },

    status: {
        type: String,
        enum: ['Active', 'Inactive'],
        default: 'Active'
    }

}, {
    timestamps: true,
    collection: 'doctors'
});

const Doctor = mongoose.model('Doctor', doctorSchema);

export default Doctor;
