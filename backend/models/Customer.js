import mongoose from 'mongoose';

const customerSchema = new mongoose.Schema({
    account_no: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    segment: {
        type: String,
        enum: ['Regular', 'VIP', 'HNW', 'Irritated'],
        default: 'Regular'
    },
    last_visit: { type: String, default: 'Never' },
    status: {
        type: String,
        enum: ['In Branch', 'Follow-up', 'Closed', 'Escalated'],
        default: 'In Branch'
    },
    branch: { type: String },
    phone: { type: String },
    email: { type: String },
    address: { type: String },
    notes: [{
        text: String,
        date: { type: Date, default: Date.now },
        addedBy: String
    }],
    createdAt: { type: Date, default: Date.now }
}, {
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

customerSchema.virtual('id').get(function () {
    return this._id.toHexString();
});

const Customer = mongoose.model('Customer', customerSchema);
export default Customer;
