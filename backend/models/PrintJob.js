const mongoose = require('mongoose');

const printJobSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  userName: { type: String, default: '' },
  userEmail: { type: String, default: '' },
  userAvatar: { type: String, default: '' },
  shopId: { type: mongoose.Schema.Types.ObjectId, ref: 'Shop', required: true },
  fileName: { type: String, default: '' },
  fileUrl: { type: String, default: '' },
  copies: { type: Number, default: 1 },
  color: { type: String, enum: ['Color', 'B&W'], default: 'B&W' },
  pageRange: { type: String, default: 'All' },
  paperSize: { type: String, default: 'A4' },
  status: {
    type: String,
    enum: ['REQUESTED', 'ACCEPTED', 'UPLOADED', 'PAYMENT_DONE', 'CONFIRMED', 'PRINTED'],
    default: 'REQUESTED'
  },
  paymentMode: { type: String, enum: ['CASH', 'UPI'], default: 'CASH' },
  amount: { type: Number, default: 0 },
  otp: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('PrintJob', printJobSchema);
