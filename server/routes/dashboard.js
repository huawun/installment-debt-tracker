const express = require('express');
const router = express.Router();
const Loan = require('../models/Loan');
const Card = require('../models/Card');

// Get dashboard summary
router.get('/summary', (req, res) => {
  try {
    const activeLoans = Loan.getActive();
    const allLoans = Loan.getAll();
    const cards = Card.getAll();

    // Calculate totals
    const totalOutstanding = activeLoans.reduce((sum, loan) => sum + loan.outstanding_amount, 0);
    
    // Calculate total monthly payment (only for loans with fixed payments)
    const totalMonthlyPayment = activeLoans
      .filter(loan => loan.monthly_payment && loan.monthly_payment > 0)
      .reduce((sum, loan) => sum + loan.monthly_payment, 0);
    
    const activeLoanCount = activeLoans.length;
    const totalLoanCount = allLoans.length;
    const cardCount = cards.length;

    res.json({
      total_outstanding: totalOutstanding,
      total_monthly_payment: totalMonthlyPayment,
      active_loan_count: activeLoanCount,
      total_loan_count: totalLoanCount,
      card_count: cardCount
    });
  } catch (error) {
    console.error('Error getting dashboard summary:', error);
    res.status(500).json({ error: 'Failed to get dashboard summary' });
  }
});

// Get payment timeline (only for loans with estimated completion dates)
router.get('/timeline', (req, res) => {
  try {
    const activeLoans = Loan.getActive();
    
    // Filter loans that have estimated completion dates
    const loansWithDates = activeLoans.filter(loan => 
      loan.estimated_completion_month && loan.estimated_completion_year
    );
    
    // Group loans by completion date
    const timeline = {};
    
    loansWithDates.forEach(loan => {
      const key = `${loan.estimated_completion_year}-${String(loan.estimated_completion_month).padStart(2, '0')}`;
      if (!timeline[key]) {
        timeline[key] = {
          year: loan.estimated_completion_year,
          month: loan.estimated_completion_month,
          loans: []
        };
      }
      timeline[key].loans.push({
        id: loan.id,
        loan_name: loan.loan_name,
        card_name: loan.card_name,
        outstanding_amount: loan.outstanding_amount,
        monthly_payment: loan.monthly_payment
      });
    });

    // Convert to sorted array
    const timelineArray = Object.values(timeline).sort((a, b) => {
      if (a.year !== b.year) return a.year - b.year;
      return a.month - b.month;
    });

    res.json(timelineArray);
  } catch (error) {
    console.error('Error getting timeline:', error);
    res.status(500).json({ error: 'Failed to get timeline' });
  }
});

// Get debt trend data
router.get('/trend', (req, res) => {
  try {
    const activeLoans = Loan.getActive();
    const currentDate = new Date();
    const currentMonth = currentDate.getMonth() + 1;
    const currentYear = currentDate.getFullYear();

    // Calculate trend data for next 24 months or until all loans with fixed payments are estimated to be paid
    const trendData = [];
    let maxMonths = 12;

    // Find the latest estimated completion date from loans with fixed payments
    const loansWithEstimates = activeLoans.filter(loan => 
      loan.estimated_completion_month && loan.estimated_completion_year
    );
    
    if (loansWithEstimates.length > 0) {
      const latestLoan = loansWithEstimates.reduce((latest, loan) => {
        const latestDate = new Date(latest.estimated_completion_year, latest.estimated_completion_month - 1);
        const loanDate = new Date(loan.estimated_completion_year, loan.estimated_completion_month - 1);
        return loanDate > latestDate ? loan : latest;
      });
      
      const monthsUntilComplete = (latestLoan.estimated_completion_year - currentYear) * 12 + 
                                  (latestLoan.estimated_completion_month - currentMonth);
      maxMonths = Math.min(Math.max(monthsUntilComplete + 1, 12), 36);
    }

    // Calculate outstanding for each month
    // For loans without fixed payments, we'll assume their outstanding stays constant
    for (let i = 0; i <= maxMonths; i++) {
      let month = currentMonth + i;
      let year = currentYear;
      
      while (month > 12) {
        month -= 12;
        year += 1;
      }

      let totalOutstanding = 0;
      
      activeLoans.forEach(loan => {
        if (loan.has_fixed_payment && loan.monthly_payment > 0) {
          // Calculate based on fixed payment schedule
          const monthsFromStart = (year - loan.start_year) * 12 + (month - loan.start_month);
          const totalPaid = loan.total_paid || 0;
          const additionalPayments = Math.max(0, i) * loan.monthly_payment;
          const projectedPaid = totalPaid + additionalPayments;
          const remaining = Math.max(0, loan.original_amount - projectedPaid);
          totalOutstanding += remaining;
          

        } else {
          // For variable payment loans, assume current outstanding stays the same
          totalOutstanding += loan.outstanding_amount;

        }
      });

      trendData.push({
        year,
        month,
        month_label: new Date(year, month - 1).toLocaleDateString('en-US', { 
          month: 'short', 
          year: 'numeric' 
        }),
        total_outstanding: totalOutstanding
      });
    }

    res.json(trendData);
  } catch (error) {
    console.error('Error getting trend data:', error);
    res.status(500).json({ error: 'Failed to get trend data' });
  }
});

// Get loans by card
router.get('/by-card', (req, res) => {
  try {
    const cards = Card.getAll();
    const allLoans = Loan.getAll();

    const cardData = cards.map(card => {
      const cardLoans = allLoans.filter(loan => loan.credit_card_id === card.id);
      const activeLoans = cardLoans.filter(loan => !loan.is_completed);
      const totalOutstanding = activeLoans.reduce((sum, loan) => sum + loan.outstanding_amount, 0);
      
      return {
        ...card,
        loans: cardLoans,
        active_loans: activeLoans,
        total_outstanding: totalOutstanding,
        loan_count: cardLoans.length,
        active_loan_count: activeLoans.length
      };
    });

    res.json(cardData);
  } catch (error) {
    console.error('Error getting loans by card:', error);
    res.status(500).json({ error: 'Failed to get loans by card' });
  }
});

module.exports = router;