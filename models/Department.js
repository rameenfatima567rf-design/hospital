
import mongoose from 'mongoose';

const departmentSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true,
        trim: true,
        unique: true
    },

    description: {
        type: String,
        required: true,
        trim: true
    },

    image: {
        type: String,
        default: ''
    },

    status: {
        type: String,
        enum: ['Active', 'Inactive'],
        default: 'Active'
    }

}, {
    timestamps: true,
    collection: 'departments'
});

const Department = mongoose.model('Department', departmentSchema);

export default Department;
