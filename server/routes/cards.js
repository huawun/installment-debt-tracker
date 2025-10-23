const express = require('express');
const router = express.Router();
const Card = require('../models/Card');

// Get all cards
router.get('/', (req, res) => {
  try {
    const cards = Card.getAllWithLoanCount();
    res.json(cards);
  } catch (error) {
    console.error('Error getting cards:', error);
    res.status(500).json({ error: 'Failed to get cards' });
  }
});

// Get a single card
router.get('/:id', (req, res) => {
  try {
    const card = Card.getById(req.params.id);
    if (!card) {
      return res.status(404).json({ error: 'Card not found' });
    }
    res.json(card);
  } catch (error) {
    console.error('Error getting card:', error);
    res.status(500).json({ error: 'Failed to get card' });
  }
});

// Create a new card
router.post('/', (req, res) => {
  try {
    const { card_name, card_last_four, bank_name } = req.body;
    
    if (!card_name) {
      return res.status(400).json({ error: 'Card name is required' });
    }

    const card = Card.create({ card_name, card_last_four, bank_name });
    res.status(201).json(card);
  } catch (error) {
    console.error('Error creating card:', error);
    res.status(500).json({ error: 'Failed to create card' });
  }
});

// Update a card
router.put('/:id', (req, res) => {
  try {
    const { card_name, card_last_four, bank_name } = req.body;
    
    if (!card_name) {
      return res.status(400).json({ error: 'Card name is required' });
    }

    const card = Card.update(req.params.id, { card_name, card_last_four, bank_name });
    if (!card) {
      return res.status(404).json({ error: 'Card not found' });
    }
    res.json(card);
  } catch (error) {
    console.error('Error updating card:', error);
    res.status(500).json({ error: 'Failed to update card' });
  }
});

// Delete a card
router.delete('/:id', (req, res) => {
  try {
    const success = Card.delete(req.params.id);
    if (!success) {
      return res.status(404).json({ error: 'Card not found' });
    }
    res.json({ message: 'Card deleted successfully' });
  } catch (error) {
    console.error('Error deleting card:', error);
    res.status(500).json({ error: 'Failed to delete card' });
  }
});

module.exports = router;