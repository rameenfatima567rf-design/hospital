
import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({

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
        minlength: 8,
        select: false
    },

    phone: {
        type: String,
        default: ''
    },

    role: {
        type: String,
        enum: ['admin', 'doctor', 'staff', 'patient'],
        default: 'patient',
        required: true
    },

    status: {
        type: String,
        enum: ['Active', 'Inactive'],
        default: 'Active'
    },

    profileImage: {
        type: String,
        default: ''
    }

}, {
    timestamps: true
});

const User = mongoose.model('User', userSchema);

export default User;
