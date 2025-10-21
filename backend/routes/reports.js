const express = require('express');
const { auth, authorize } = require('../middleware/auth');
const Loan = require('../models/Loan');
const Payment = require('../models/Payment');
const Borrower = require('../models/Borrower');

const router = express.Router();

// Get all reports (placeholder for now)
router.get('/', auth, async (req, res) => {
  try {
    // This is a placeholder - in a real implementation, you'd have report models
    const reports = [
      {
        id: 1,
        title: 'Monthly Performance Report',
        type: 'performance',
        generatedAt: new Date(),
        status: 'available'
      },
      {
        id: 2,
        title: 'Payment Collection Report',
        type: 'payments',
        generatedAt: new Date(),
        status: 'available'
      }
    ];
    res.json(reports);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Generate a report
router.post('/generate', auth, async (req, res) => {
  try {
    const { type, startDate, endDate, paymentId } = req.body;

    let data = {};

    switch (type) {
      case 'performance':
        data = await generatePerformanceReport(startDate, endDate);
        break;
      case 'payments':
        data = await generatePaymentReport(startDate, endDate);
        break;
      case 'borrowers':
        data = await generateBorrowerReport();
        break;
      case 'receipt':
        data = await generatePaymentReceipt(paymentId);
        // For receipts, return JSON data instead of PDF for now
        return res.json(data);
      default:
        return res.status(400).json({ message: 'Invalid report type' });
    }

    // In a real implementation, you'd generate a PDF or Excel file
    // For now, just return the data
    res.json(data);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

async function generatePerformanceReport(startDate, endDate) {
  const loans = await Loan.find({
    createdAt: {
      $gte: new Date(startDate || '2024-01-01'),
      $lte: new Date(endDate || new Date())
    }
  }).populate('borrower');

  const payments = await Payment.find({
    paymentDate: {
      $gte: new Date(startDate || '2024-01-01'),
      $lte: new Date(endDate || new Date())
    }
  });

  return {
    totalLoans: loans.length,
    totalLoanAmount: loans.reduce((sum, loan) => sum + loan.amount, 0),
    totalPayments: payments.length,
    totalPaymentAmount: payments.reduce((sum, payment) => sum + payment.amount, 0),
    loansByStatus: loans.reduce((acc, loan) => {
      acc[loan.status] = (acc[loan.status] || 0) + 1;
      return acc;
    }, {})
  };
}

async function generatePaymentReport(startDate, endDate) {
  const payments = await Payment.find({
    paymentDate: {
      $gte: new Date(startDate || '2024-01-01'),
      $lte: new Date(endDate || new Date())
    }
  }).populate('borrower').populate('loan');

  return {
    totalPayments: payments.length,
    totalAmount: payments.reduce((sum, payment) => sum + payment.amount, 0),
    paymentsByMethod: payments.reduce((acc, payment) => {
      acc[payment.paymentMethod] = (acc[payment.paymentMethod] || 0) + 1;
      return acc;
    }, {}),
    paymentsByStatus: payments.reduce((acc, payment) => {
      acc[payment.status] = (acc[payment.status] || 0) + 1;
      return acc;
    }, {}),
    recentPayments: payments.slice(0, 10)
  };
}

async function generateBorrowerReport() {
  const borrowers = await Borrower.find().populate('loans');
  const loans = await Loan.find();

  return {
    totalBorrowers: borrowers.length,
    activeBorrowers: borrowers.filter(b => b.loans && b.loans.length > 0).length,
    totalLoans: loans.length,
    loansByStatus: loans.reduce((acc, loan) => {
      acc[loan.status] = (acc[loan.status] || 0) + 1;
      return acc;
    }, {})
  };
}

async function generatePaymentReceipt(paymentId) {
  const payment = await Payment.findById(paymentId)
    .populate({
      path: 'loan',
      select: 'loanId amount interestRate term monthlyPayment',
      populate: {
        path: 'borrower',
        select: 'firstName lastName email phone'
      }
    })
    .populate('borrower', 'firstName lastName');

  if (!payment) {
    throw new Error('Payment not found');
  }

  // Calculate total loan amount with interest
  const principal = payment.loan.amount;
  const totalWithInterest = parseFloat((payment.loan.monthlyPayment * payment.loan.term).toFixed(2));

  // Calculate remaining balance by subtracting all completed payments from total with interest
  const allPayments = await Payment.find({ loan: payment.loan._id, status: 'completed' });
  const totalPaid = allPayments.reduce((sum, p) => sum + p.amount, 0);
  const remainingBalance = parseFloat((totalWithInterest - totalPaid).toFixed(2));

  return {
    receiptNumber: payment.paymentId,
    paymentDate: payment.paymentDate,
    amount: payment.amount,
    paymentMethod: payment.paymentMethod,
    borrower: {
      name: `${payment.loan.borrower.firstName} ${payment.loan.borrower.lastName}`,
      email: payment.loan.borrower.email,
      phone: payment.loan.borrower.phone
    },
    loan: {
      loanId: payment.loan.loanId,
      principalAmount: principal,
      totalAmountWithInterest: totalWithInterest,
      interestRate: payment.loan.interestRate,
      remainingBalance: remainingBalance,
      remainingBalanceWithInterest: remainingBalance, // This is already the balance with interest
      monthlyPayment: payment.loan.monthlyPayment
    },
    notes: payment.notes,
    status: payment.status
  };
}

module.exports = router;
