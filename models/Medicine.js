
import mongoose from 'mongoose';

const medicineSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true,
        trim: true
    },

    genericName: {
        type: String,
        default: '',
        trim: true
    },

    category: {
        type: String,
        required: true,
        trim: true
    },

    manufacturer: {
        type: String,
        default: ''
    },

    batchNumber: {
        type: String,
        default: ''
    },

    expiryDate: {
        type: Date,
        required: true
    },

    purchasePrice: {
        type: Number,
        required: true,
        min: 0
    },

    sellingPrice: {
        type: Number,
        required: true,
        min: 0
    },

    stock: {
        type: Number,
        required: true,
        min: 0,
        default: 0
    },

    unit: {
        type: String,
        default: 'Tablet'
    },

    status: {
        type: String,
        enum: ['Active', 'Inactive'],
        default: 'Active'
    }

}, {
    timestamps: true,
    collection: 'medicines'
});

const Medicine = mongoose.model('Medicine', medicineSchema);

export default Medicine;
