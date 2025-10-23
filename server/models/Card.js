const db = require('../database');

class Card {
  // Get all credit cards
  static getAll() {
    const stmt = db.prepare('SELECT * FROM credit_cards ORDER BY created_at DESC');
    return stmt.all();
  }

  // Get a single card by ID
  static getById(id) {
    const stmt = db.prepare('SELECT * FROM credit_cards WHERE id = ?');
    return stmt.get(id);
  }

  // Create a new card
  static create(cardData) {
    const { card_name, card_last_four, bank_name } = cardData;
    const stmt = db.prepare(`
      INSERT INTO credit_cards (card_name, card_last_four, bank_name)
      VALUES (?, ?, ?)
    `);
    const result = stmt.run(card_name, card_last_four || null, bank_name || null);
    return this.getById(result.lastInsertRowid);
  }

  // Update a card
  static update(id, cardData) {
    const { card_name, card_last_four, bank_name } = cardData;
    const stmt = db.prepare(`
      UPDATE credit_cards 
      SET card_name = ?, 
          card_last_four = ?, 
          bank_name = ?,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `);
    stmt.run(card_name, card_last_four || null, bank_name || null, id);
    return this.getById(id);
  }

  // Delete a card (will cascade delete associated loans)
  static delete(id) {
    const stmt = db.prepare('DELETE FROM credit_cards WHERE id = ?');
    const result = stmt.run(id);
    return result.changes > 0;
  }

  // Get card with loan count
  static getAllWithLoanCount() {
    const stmt = db.prepare(`
      SELECT 
        c.*,
        COUNT(l.id) as loan_count,
        COALESCE(SUM(CASE WHEN l.status = 'active' THEN 1 ELSE 0 END), 0) as active_loan_count
      FROM credit_cards c
      LEFT JOIN installment_loans l ON c.id = l.credit_card_id
      GROUP BY c.id
      ORDER BY c.created_at DESC
    `);
    return stmt.all();
  }
}

module.exports = Card;