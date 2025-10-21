const express = require('express');
const { body, validationResult } = require('express-validator');
const Guarantor = require('../models/Guarantor');
const Borrower = require('../models/Borrower');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// Get all guarantors
router.get('/', auth, async (req, res) => {
  try {
    const guarantors = await Guarantor.find()
      .populate('borrower', 'firstName lastName email')
      .sort({ createdAt: -1 });
    res.json(guarantors);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get guarantor by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const guarantor = await Guarantor.findById(req.params.id)
      .populate('borrower');
    if (!guarantor) {
      return res.status(404).json({ message: 'Guarantor not found' });
    }
    res.json(guarantor);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Create new guarantor
router.post('/', [
  auth,
  authorize('admin', 'officer'),
  body('firstName').notEmpty().withMessage('First name is required'),
  body('lastName').notEmpty().withMessage('Last name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('phone').notEmpty().withMessage('Phone number is required'),
  body('relationship').isIn(['family', 'friend', 'colleague', 'business_partner', 'other'])
    .withMessage('Valid relationship is required'),
  body('borrower').isMongoId().withMessage('Valid borrower ID is required'),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { borrower, ...guarantorData } = req.body;

    // Verify borrower exists
    const borrowerExists = await Borrower.findById(borrower);
    if (!borrowerExists) {
      return res.status(404).json({ message: 'Borrower not found' });
    }

    const guarantor = new Guarantor({
      ...guarantorData,
      borrower,
    });

    await guarantor.save();

    const populatedGuarantor = await Guarantor.findById(guarantor._id)
      .populate('borrower', 'firstName lastName email');

    res.status(201).json({
      message: 'Guarantor created successfully',
      guarantor: populatedGuarantor,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Email already exists' });
    }
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Update guarantor
router.put('/:id', [
  auth,
  authorize('admin', 'officer'),
  body('firstName').optional().notEmpty().withMessage('First name cannot be empty'),
  body('lastName').optional().notEmpty().withMessage('Last name cannot be empty'),
  body('email').optional().isEmail().withMessage('Valid email is required'),
  body('phone').optional().notEmpty().withMessage('Phone number cannot be empty'),
  body('relationship').optional().isIn(['family', 'friend', 'colleague', 'business_partner', 'other'])
    .withMessage('Valid relationship is required'),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const guarantor = await Guarantor.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    )
    .populate('borrower', 'firstName lastName email');

    if (!guarantor) {
      return res.status(404).json({ message: 'Guarantor not found' });
    }

    res.json({
      message: 'Guarantor updated successfully',
      guarantor,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Email already exists' });
    }
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Verify guarantor documents
router.put('/:id/verify', auth, authorize('admin', 'officer'), async (req, res) => {
  try {
    const guarantor = await Guarantor.findByIdAndUpdate(
      req.params.id,
      {
        status: 'verified',
        isVerified: true,
        verificationDate: new Date(),
      },
      { new: true }
    )
    .populate('borrower', 'firstName lastName email');

    if (!guarantor) {
      return res.status(404).json({ message: 'Guarantor not found' });
    }

    res.json({
      message: 'Guarantor verified successfully',
      guarantor,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Delete guarantor
router.delete('/:id', auth, authorize('admin'), async (req, res) => {
  try {
    const guarantor = await Guarantor.findByIdAndDelete(req.params.id);
    if (!guarantor) {
      return res.status(404).json({ message: 'Guarantor not found' });
    }
    res.json({ message: 'Guarantor deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
