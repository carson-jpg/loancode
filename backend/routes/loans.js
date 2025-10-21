const express = require('express');
const { body, validationResult } = require('express-validator');
const Loan = require('../models/Loan');
const Borrower = require('../models/Borrower');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// Get all loans
router.get('/', auth, async (req, res) => {
  try {
    const loans = await Loan.find()
      .populate('borrower', 'firstName lastName email')
      .populate('guarantors', 'firstName lastName')
      .sort({ createdAt: -1 });
    res.json(loans);
  } catch (error) {
    console.error('Error fetching loans:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get loan by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const loan = await Loan.findById(req.params.id)
      .populate('borrower')
      .populate({
        path: 'guarantors',
        model: 'Guarantor',
        select: 'firstName lastName email phone address relationship status'
      });
    if (!loan) {
      return res.status(404).json({ message: 'Loan not found' });
    }
    res.json(loan);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Create new loan
router.post('/', [
  auth,
  authorize('admin', 'officer'),
  body('borrower').isMongoId().withMessage('Valid borrower ID is required'),
  body('amount').isFloat({ min: 0.01 }).withMessage('Amount must be greater than 0'),
  body('interestRate').isFloat({ min: 0 }).withMessage('Interest rate must be non-negative'),
  body('term').isInt({ min: 1 }).withMessage('Term must be at least 1 month'),
  body('startDate').isISO8601().withMessage('Valid start date is required'),
], async (req, res) => {
  try {
    console.log('Received loan creation request:', req.body);
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log('Validation errors:', errors.array());
      return res.status(400).json({ errors: errors.array() });
    }

    const { borrower, amount, interestRate, term, startDate, guarantors, purpose } = req.body;
    console.log('Parsed data:', { borrower, amount, interestRate, term, startDate, guarantors, purpose });

    // Verify borrower exists
    const borrowerExists = await Borrower.findById(borrower);
    if (!borrowerExists) {
      console.log('Borrower not found:', borrower);
      return res.status(404).json({ message: 'Borrower not found' });
    }
    console.log('Borrower exists:', borrowerExists.firstName, borrowerExists.lastName);

    // Validate guarantors if provided
    let validGuarantors = [];
    if (guarantors && Array.isArray(guarantors) && guarantors.length > 0) {
      for (const guarantorId of guarantors) {
        if (guarantorId && guarantorId.trim()) {
          const guarantorExists = await Borrower.findById(guarantorId.trim());
          if (guarantorExists) {
            validGuarantors.push(guarantorId.trim());
          } else {
            console.log('Invalid guarantor ID:', guarantorId);
          }
        }
      }
    }
    console.log('Valid guarantors:', validGuarantors);

    // Calculate end date
    const start = new Date(startDate);
    const endDate = new Date(start);
    endDate.setMonth(start.getMonth() + term);
    console.log('Calculated dates:', { startDate, endDate: endDate.toISOString() });

    // Calculate monthly payment (simple interest calculation)
    let monthlyPayment;
    if (interestRate === 0) {
      monthlyPayment = amount / term;
    } else {
      const monthlyRate = interestRate / 100 / 12;
      monthlyPayment = (amount * monthlyRate * Math.pow(1 + monthlyRate, term)) /
                        (Math.pow(1 + monthlyRate, term) - 1);
    }
    console.log('Calculated monthly payment:', monthlyPayment);

    // Calculate total amount with interest properly
    const totalAmountWithInterest = parseFloat((monthlyPayment * term).toFixed(2));

    const loan = new Loan({
      borrower,
      amount,
      interestRate,
      term,
      startDate,
      endDate,
      remainingBalance: totalAmountWithInterest,
      monthlyPayment: parseFloat(monthlyPayment.toFixed(2)),
      guarantors: validGuarantors,
      purpose,
    });

    console.log('Saving loan:', loan);
    await loan.save();
    console.log('Loan saved successfully');

    console.log('Populating loan for response');

    const populatedLoan = await Loan.findById(loan._id)
      .populate('borrower', 'firstName lastName email')
      .populate('guarantors', 'firstName lastName');

    console.log('Populated loan:', populatedLoan);
    console.log('Sending response');

    res.status(201).json({
      message: 'Loan created successfully',
      loan: populatedLoan,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Update loan
router.put('/:id', [
  auth,
  authorize('admin', 'officer'),
  body('status').optional().isIn(['pending', 'approved', 'active', 'completed', 'defaulted'])
    .withMessage('Invalid status'),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const loan = await Loan.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    )
    .populate('borrower', 'firstName lastName email')
    .populate('guarantors', 'firstName lastName');

    if (!loan) {
      return res.status(404).json({ message: 'Loan not found' });
    }

    res.json({
      message: 'Loan updated successfully',
      loan,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Delete loan
router.delete('/:id', auth, authorize('admin'), async (req, res) => {
  try {
    const loan = await Loan.findByIdAndDelete(req.params.id);
    if (!loan) {
      return res.status(404).json({ message: 'Loan not found' });
    }
    res.json({ message: 'Loan deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
