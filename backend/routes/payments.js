const express = require('express');
const { body, validationResult } = require('express-validator');
const Payment = require('../models/Payment');
const Loan = require('../models/Loan');
const Borrower = require('../models/Borrower');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// Get all payments
router.get('/', auth, async (req, res) => {
  try {
    const payments = await Payment.find()
      .populate({
        path: 'loan',
        select: 'loanId borrower',
        populate: {
          path: 'borrower',
          select: 'firstName lastName'
        }
      })
      .populate('borrower', 'firstName lastName')
      .sort({ paymentDate: -1 });
    res.json(payments);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get payments for a specific loan
router.get('/:loanId', auth, async (req, res) => {
  try {
    const payments = await Payment.find({ loan: req.params.loanId })
      .populate('borrower', 'firstName lastName')
      .sort({ paymentDate: -1 });
    res.json(payments);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Record a new payment
router.post('/', [
  auth,
  authorize('admin', 'officer'),
  body('loan').isMongoId().withMessage('Valid loan ID is required'),
  body('amount').isFloat({ min: 0.01 }).withMessage('Amount must be greater than 0'),
  body('paymentDate').isISO8601().withMessage('Valid payment date is required'),
  body('paymentMethod').isIn(['cash', 'bank_transfer', 'check', 'credit_card', 'debit_card'])
    .withMessage('Valid payment method is required'),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { loan, amount, paymentDate, paymentMethod, transactionId, notes } = req.body;

    // Verify loan exists
    const loanExists = await Loan.findById(loan).populate('borrower');
    if (!loanExists) {
      return res.status(404).json({ message: 'Loan not found' });
    }

    // Create payment
    const payment = new Payment({
      loan,
      borrower: loanExists.borrower._id,
      amount,
      paymentDate,
      paymentMethod,
      transactionId,
      notes,
      status: 'completed', // Assuming payment is completed when recorded
    });

    await payment.save();

    // Calculate total loan amount with interest
    const totalWithInterest = parseFloat((loanExists.monthlyPayment * loanExists.term).toFixed(2));

    // Calculate remaining balance by subtracting all completed payments from total with interest
    const allPayments = await Payment.find({ loan: loan, status: 'completed' });
    const totalPaid = allPayments.reduce((sum, p) => sum + p.amount, 0) + amount; // Include current payment
    const newBalance = parseFloat((totalWithInterest - totalPaid).toFixed(2));

    const updatedLoan = await Loan.findByIdAndUpdate(loan, {
      remainingBalance: Math.max(0, newBalance),
      status: newBalance <= 0 ? 'completed' : (loanExists.status === 'pending' ? 'active' : loanExists.status),
    }, { new: true }); // Return the updated document

    console.log('Payment processed:', {
      paymentAmount: amount,
      previousBalance: loanExists.remainingBalance,
      newBalance: newBalance,
      loanId: loan
    });

    const populatedPayment = await Payment.findById(payment._id)
      .populate({
        path: 'loan',
        select: 'loanId borrower remainingBalance amount',
        populate: {
          path: 'borrower',
          select: 'firstName lastName'
        }
      })
      .populate('borrower', 'firstName lastName');

    res.status(201).json({
      message: 'Payment recorded successfully',
      payment: populatedPayment,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Update payment status
router.put('/:id', [
  auth,
  authorize('admin', 'officer'),
  body('status').isIn(['pending', 'completed', 'failed', 'cancelled'])
    .withMessage('Valid status is required'),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const payment = await Payment.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    )
    .populate({
      path: 'loan',
      select: 'loanId borrower',
      populate: {
        path: 'borrower',
        select: 'firstName lastName'
      }
    })
    .populate('borrower', 'firstName lastName');

    if (!payment) {
      return res.status(404).json({ message: 'Payment not found' });
    }

    res.json({
      message: 'Payment updated successfully',
      payment,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Delete payment
router.delete('/:id', auth, authorize('admin'), async (req, res) => {
  try {
    const payment = await Payment.findByIdAndDelete(req.params.id);
    if (!payment) {
      return res.status(404).json({ message: 'Payment not found' });
    }

    // Revert loan balance if payment was completed
    if (payment.status === 'completed') {
      const loan = await Loan.findById(payment.loan);
      if (loan) {
        // Calculate total loan amount with interest
        const totalWithInterest = parseFloat((loan.monthlyPayment * loan.term).toFixed(2));

        // Calculate remaining balance by subtracting all remaining completed payments from total with interest
        const remainingPayments = await Payment.find({ loan: payment.loan, status: 'completed', _id: { $ne: payment._id } });
        const totalPaid = remainingPayments.reduce((sum, p) => sum + p.amount, 0);
        const newBalance = parseFloat((totalWithInterest - totalPaid).toFixed(2));

        await Loan.findByIdAndUpdate(payment.loan, {
          remainingBalance: Math.max(0, newBalance),
          status: newBalance > 0 ? 'active' : loan.status,
        });
      }
    }

    res.json({ message: 'Payment deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
