const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const authRoutes = require('./routes/auth');
const borrowerRoutes = require('./routes/borrowers');
const loanRoutes = require('./routes/loans');
const paymentRoutes = require('./routes/payments');
const guarantorRoutes = require('./routes/guarantors');
const reportRoutes = require('./routes/reports');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000; // Default port for Electron

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/loantrack')
.then(() => console.log('✅ MongoDB connected locally'))
.catch(err => console.log(err));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/borrowers', borrowerRoutes);
app.use('/api/loans', loanRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/guarantors', guarantorRoutes);
app.use('/api/reports', reportRoutes);

// Basic route
app.get('/', (req, res) => {
  res.json({ message: 'Loan Management System API' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
