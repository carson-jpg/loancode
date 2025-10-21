const mongoose = require('mongoose');

const loanSchema = new mongoose.Schema({
  loanId: {
    type: String,
    unique: true,
  },
  borrower: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Borrower',
    required: true,
  },
  amount: {
    type: Number,
    required: true,
  },
  interestRate: {
    type: Number,
    required: true,
  },
  term: {
    type: Number, // in months
    required: true,
  },
  startDate: {
    type: Date,
    required: true,
  },
  endDate: {
    type: Date,
    required: true,
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'active', 'completed', 'defaulted'],
    default: 'pending',
  },
  remainingBalance: {
    type: Number,
    required: true,
  },
  monthlyPayment: {
    type: Number,
    required: true,
  },
  guarantors: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Guarantor',
  }],
  purpose: String,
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
loanSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Generate loan ID before saving
loanSchema.pre('save', function(next) {
  if (this.isNew) {
    this.loanId = `LN-${Date.now()}`;
  }
  next();
});

module.exports = mongoose.model('Loan', loanSchema);
