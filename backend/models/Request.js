import mongoose from 'mongoose';

const requestSchema = new mongoose.Schema({
    customer: { type: String, required: true },
    department: {
        type: String,
        enum: ['KYC', 'Priority Banking', 'Corporate'],
        default: 'KYC'
    },
    priority: {
        type: String,
        enum: ['critical', 'high', 'medium', 'low'],
        default: 'medium'
    },
    status: {
        type: String,
        enum: ['Review', 'Pending Docs', 'Awaiting RM'],
        default: 'Review'
    },
    description: String,
    branch: String,
    updated: { type: String, default: 'Just now' },
    createdAt: { type: Date, default: Date.now }
}, {
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

requestSchema.virtual('id').get(function () {
    return this._id.toHexString().substring(0, 8).toUpperCase();
});

const Request = mongoose.model('Request', requestSchema);
export default Request;
