const db = require('../database');

class Loan {
  // Get all loans with card information
  static getAll() {
    const stmt = db.prepare(`
      SELECT 
        l.*,
        c.card_name,
        c.card_last_four,
        c.bank_name,
        (SELECT COUNT(*) FROM payment_history WHERE loan_id = l.id) as payment_count,
        (SELECT SUM(payment_amount) FROM payment_history WHERE loan_id = l.id) as total_paid
      FROM installment_loans l
      JOIN credit_cards c ON l.credit_card_id = c.id
      ORDER BY l.status ASC, l.created_at DESC
    `);
    return stmt.all().map(loan => this.enrichLoanData(loan));
  }

  // Get a single loan by ID
  static getById(id) {
    const stmt = db.prepare(`
      SELECT 
        l.*,
        c.card_name,
        c.card_last_four,
        c.bank_name,
        (SELECT COUNT(*) FROM payment_history WHERE loan_id = l.id) as payment_count,
        (SELECT SUM(payment_amount) FROM payment_history WHERE loan_id = l.id) as total_paid
      FROM installment_loans l
      JOIN credit_cards c ON l.credit_card_id = c.id
      WHERE l.id = ?
    `);
    const loan = stmt.get(id);
    return loan ? this.enrichLoanData(loan) : null;
  }

  // Get loans by card ID
  static getByCardId(cardId) {
    const stmt = db.prepare(`
      SELECT 
        l.*,
        c.card_name,
        c.card_last_four,
        c.bank_name,
        (SELECT COUNT(*) FROM payment_history WHERE loan_id = l.id) as payment_count,
        (SELECT SUM(payment_amount) FROM payment_history WHERE loan_id = l.id) as total_paid
      FROM installment_loans l
      JOIN credit_cards c ON l.credit_card_id = c.id
      WHERE l.credit_card_id = ?
      ORDER BY l.status ASC, l.created_at DESC
    `);
    return stmt.all(cardId).map(loan => this.enrichLoanData(loan));
  }

  // Create a new loan
  static create(loanData) {
    const {
      credit_card_id,
      loan_name,
      original_amount,
      monthly_payment,
      number_of_months,
      start_month,
      start_year
    } = loanData;

    const stmt = db.prepare(`
      INSERT INTO installment_loans (
        credit_card_id, loan_name, original_amount, current_outstanding,
        monthly_payment, number_of_months, start_month, start_year
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    const result = stmt.run(
      credit_card_id,
      loan_name,
      original_amount,
      original_amount, // current_outstanding starts as original_amount
      monthly_payment != null ? monthly_payment : null,
      number_of_months != null ? number_of_months : null,
      start_month,
      start_year
    );
    
    return this.getById(result.lastInsertRowid);
  }

  // Update a loan
  static update(id, loanData) {
    const {
      loan_name,
      original_amount,
      current_outstanding,
      monthly_payment,
      number_of_months,
      start_month,
      start_year
    } = loanData;

    const stmt = db.prepare(`
      UPDATE installment_loans 
      SET loan_name = ?,
          original_amount = ?,
          current_outstanding = ?,
          monthly_payment = ?,
          number_of_months = ?,
          start_month = ?,
          start_year = ?,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `);
    
    stmt.run(
      loan_name,
      original_amount,
      current_outstanding,
      monthly_payment != null ? monthly_payment : null,
      number_of_months != null ? number_of_months : null,
      start_month,
      start_year,
      id
    );
    
    return this.getById(id);
  }

  // Record a payment (with flexible amount)
  static recordPayment(id, paymentAmount, paymentDate = null, notes = null) {
    const loan = this.getById(id);
    if (!loan) return null;

    const date = paymentDate || new Date().toISOString().split('T')[0];
    const amount = parseFloat(paymentAmount);

    // Insert payment history
    const historyStmt = db.prepare(`
      INSERT INTO payment_history (loan_id, payment_amount, payment_date, notes)
      VALUES (?, ?, ?, ?)
    `);
    historyStmt.run(id, amount, date, notes);

    // Update current outstanding
    const newOutstanding = Math.max(0, loan.current_outstanding - amount);
    const newStatus = newOutstanding === 0 ? 'completed' : 'active';

    const updateStmt = db.prepare(`
      UPDATE installment_loans 
      SET current_outstanding = ?,
          status = ?,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `);
    
    updateStmt.run(newOutstanding, newStatus, id);
    return this.getById(id);
  }

  // Get payment history for a loan
  static getPaymentHistory(loanId) {
    const stmt = db.prepare(`
      SELECT * FROM payment_history 
      WHERE loan_id = ? 
      ORDER BY payment_date DESC, created_at DESC
    `);
    return stmt.all(loanId);
  }

  // Delete a payment
  static deletePayment(paymentId) {
    // Get payment details first
    const payment = db.prepare('SELECT * FROM payment_history WHERE id = ?').get(paymentId);
    if (!payment) return null;

    // Delete the payment
    db.prepare('DELETE FROM payment_history WHERE id = ?').run(paymentId);

    // Recalculate outstanding for the loan
    const loan = db.prepare('SELECT * FROM installment_loans WHERE id = ?').get(payment.loan_id);
    if (loan) {
      const totalPaid = db.prepare(
        'SELECT COALESCE(SUM(payment_amount), 0) as total FROM payment_history WHERE loan_id = ?'
      ).get(payment.loan_id).total;

      const newOutstanding = loan.original_amount - totalPaid;
      const newStatus = newOutstanding === 0 ? 'completed' : 'active';

      db.prepare(`
        UPDATE installment_loans 
        SET current_outstanding = ?, status = ?, updated_at = CURRENT_TIMESTAMP 
        WHERE id = ?
      `).run(newOutstanding, newStatus, payment.loan_id);
    }

    return true;
  }

  // Delete a loan
  static delete(id) {
    const stmt = db.prepare('DELETE FROM installment_loans WHERE id = ?');
    const result = stmt.run(id);
    return result.changes > 0;
  }

  // Enrich loan data with calculated fields
  static enrichLoanData(loan) {
    const totalPaid = loan.total_paid || 0;
    const outstanding = loan.current_outstanding || 0;
    const progressPercentage = loan.original_amount > 0 
      ? ((totalPaid / loan.original_amount) * 100)
      : 0;
    
    // Calculate estimated completion date if monthly payment is set
    let estimatedCompletionMonth = null;
    let estimatedCompletionYear = null;
    let estimatedMonthsRemaining = null;

    if (outstanding > 0) {
      // Use number_of_months if provided, otherwise calculate from monthly payment
      if (loan.number_of_months && loan.number_of_months > 0) {
        estimatedMonthsRemaining = loan.number_of_months;
      } else if (loan.monthly_payment && loan.monthly_payment > 0) {
        estimatedMonthsRemaining = Math.ceil(outstanding / loan.monthly_payment);
      }
      
      if (estimatedMonthsRemaining) {
        const now = new Date();
        const completionDate = new Date(now.getFullYear(), now.getMonth() + estimatedMonthsRemaining, 1);
        estimatedCompletionYear = completionDate.getFullYear();
        estimatedCompletionMonth = completionDate.getMonth() + 1;
      }
    }

    return {
      ...loan,
      total_paid: totalPaid,
      outstanding_amount: outstanding,
      progress_percentage: Math.round(progressPercentage),
      estimated_months_remaining: estimatedMonthsRemaining,
      estimated_completion_month: estimatedCompletionMonth,
      estimated_completion_year: estimatedCompletionYear,
      is_completed: loan.status === 'completed' || outstanding === 0,
      has_fixed_payment: loan.monthly_payment != null && loan.monthly_payment > 0,
      has_known_duration: loan.number_of_months != null && loan.number_of_months > 0
    };
  }

  // Get active loans only
  static getActive() {
    const stmt = db.prepare(`
      SELECT 
        l.*,
        c.card_name,
        c.card_last_four,
        c.bank_name,
        (SELECT COUNT(*) FROM payment_history WHERE loan_id = l.id) as payment_count,
        (SELECT SUM(payment_amount) FROM payment_history WHERE loan_id = l.id) as total_paid
      FROM installment_loans l
      JOIN credit_cards c ON l.credit_card_id = c.id
      WHERE l.status = 'active' AND l.current_outstanding > 0
      ORDER BY l.created_at DESC
    `);
    return stmt.all().map(loan => this.enrichLoanData(loan));
  }
}

module.exports = Loan;