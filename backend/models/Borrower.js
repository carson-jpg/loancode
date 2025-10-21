const mongoose = require('mongoose');

const borrowerSchema = new mongoose.Schema({
  firstName: {
    type: String,
    required: true,
  },
  lastName: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  phone: {
    type: String,
    required: true,
  },
  address: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
  },
  dateOfBirth: Date,
  employment: {
    employer: String,
    position: String,
    monthlyIncome: Number,
  },
  documents: [{
    type: {
      type: String,
      enum: ['id', 'income_proof', 'address_proof', 'other'],
    },
    filename: String,
    path: String,
    uploadedAt: {
      type: Date,
      default: Date.now,
    },
  }],
  creditScore: Number,
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// Update the updatedAt field before saving
borrowerSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Borrower', borrowerSchema);
