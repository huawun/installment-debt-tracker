const express = require('express');
const router = express.Router();
const Loan = require('../models/Loan');

// Get all loans
router.get('/', (req, res) => {
  try {
    const loans = Loan.getAll();
    res.json(loans);
  } catch (error) {
    console.error('Error getting loans:', error);
    res.status(500).json({ error: 'Failed to get loans' });
  }
});

// Get active loans only
router.get('/active', (req, res) => {
  try {
    const loans = Loan.getActive();
    res.json(loans);
  } catch (error) {
    console.error('Error getting active loans:', error);
    res.status(500).json({ error: 'Failed to get active loans' });
  }
});

// Get a single loan
router.get('/:id', (req, res) => {
  try {
    const loan = Loan.getById(req.params.id);
    if (!loan) {
      return res.status(404).json({ error: 'Loan not found' });
    }
    res.json(loan);
  } catch (error) {
    console.error('Error getting loan:', error);
    res.status(500).json({ error: 'Failed to get loan' });
  }
});

// Get payment history for a loan
router.get('/:id/payments', (req, res) => {
  try {
    const payments = Loan.getPaymentHistory(req.params.id);
    res.json(payments);
  } catch (error) {
    console.error('Error getting payment history:', error);
    res.status(500).json({ error: 'Failed to get payment history' });
  }
});

// Create a new loan
router.post('/', (req, res) => {
  try {
    const {
      credit_card_id,
      loan_name,
      original_amount,
      monthly_payment,
      number_of_months,
      start_month,
      start_year
    } = req.body;

    // Validate required fields
    if (!credit_card_id || !loan_name || !original_amount || !start_month || !start_year) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Validate numeric fields
    if (original_amount <= 0) {
      return res.status(400).json({ error: 'Amount must be positive' });
    }

    if (start_month < 1 || start_month > 12) {
      return res.status(400).json({ error: 'Month must be between 1 and 12' });
    }

    const loan = Loan.create({
      credit_card_id,
      loan_name,
      original_amount,
      monthly_payment: (monthly_payment !== undefined && monthly_payment !== null && monthly_payment !== '' && !isNaN(monthly_payment)) ? parseFloat(monthly_payment) : null,
      number_of_months: (number_of_months !== undefined && number_of_months !== null && number_of_months !== '' && !isNaN(number_of_months)) ? parseInt(number_of_months) : null,
      start_month,
      start_year
    });

    res.status(201).json(loan);
  } catch (error) {
    console.error('Error creating loan:', error);
    res.status(500).json({ error: 'Failed to create loan' });
  }
});

// Update a loan
router.put('/:id', (req, res) => {
  try {
    const {
      loan_name,
      original_amount,
      current_outstanding,
      monthly_payment,
      number_of_months,
      start_month,
      start_year
    } = req.body;

    // Validate required fields
    if (!loan_name || !original_amount || !start_month || !start_year) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Get existing loan to preserve current_outstanding if not provided
    const existingLoan = Loan.getById(req.params.id);
    if (!existingLoan) {
      return res.status(404).json({ error: 'Loan not found' });
    }

    const loan = Loan.update(req.params.id, {
      loan_name,
      original_amount,
      current_outstanding: current_outstanding !== undefined ? current_outstanding : existingLoan.current_outstanding,
      monthly_payment: (monthly_payment !== undefined && monthly_payment !== null && monthly_payment !== '' && !isNaN(monthly_payment)) ? parseFloat(monthly_payment) : null,
      number_of_months: (number_of_months !== undefined && number_of_months !== null && number_of_months !== '' && !isNaN(number_of_months)) ? parseInt(number_of_months) : null,
      start_month,
      start_year
    });

    if (!loan) {
      return res.status(404).json({ error: 'Loan not found' });
    }

    res.json(loan);
  } catch (error) {
    console.error('Error updating loan:', error);
    res.status(500).json({ error: 'Failed to update loan' });
  }
});

// Record a payment with flexible amount
router.post('/:id/pay', (req, res) => {
  try {
    const { amount, date, notes } = req.body;
    
    if (!amount || amount <= 0) {
      return res.status(400).json({ error: 'Payment amount is required and must be positive' });
    }

    const loan = Loan.recordPayment(req.params.id, amount, date, notes);
    if (!loan) {
      return res.status(404).json({ error: 'Loan not found' });
    }
    res.json(loan);
  } catch (error) {
    console.error('Error recording payment:', error);
    res.status(500).json({ error: 'Failed to record payment' });
  }
});

// Delete a specific payment
router.delete('/:id/payments/:paymentId', (req, res) => {
  try {
    const success = Loan.deletePayment(req.params.paymentId);
    if (!success) {
      return res.status(404).json({ error: 'Payment not found' });
    }
    res.json({ message: 'Payment deleted successfully' });
  } catch (error) {
    console.error('Error deleting payment:', error);
    res.status(500).json({ error: 'Failed to delete payment' });
  }
});

// Delete a loan
router.delete('/:id', (req, res) => {
  try {
    const success = Loan.delete(req.params.id);
    if (!success) {
      return res.status(404).json({ error: 'Loan not found' });
    }
    res.json({ message: 'Loan deleted successfully' });
  } catch (error) {
    console.error('Error deleting loan:', error);
    res.status(500).json({ error: 'Failed to delete loan' });
  }
});

module.exports = router;