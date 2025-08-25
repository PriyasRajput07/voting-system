const express = require('express');
const Party = require('../models/Party');
const { auth, adminAuth } = require('../middleware/auth');
const router = express.Router();

// Get all parties
router.get('/', auth, async (req, res) => {
    try {
        const parties = await Party.find().sort({ name: 1 });
        res.json(parties);
    } catch (error) {
        console.error('Error fetching parties:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Add new party (admin only)
router.post('/', adminAuth, async (req, res) => {
    try {
        const { name, symbol, description } = req.body;

        const party = new Party({
            name,
            symbol,
            description
        });

        await party.save();
        res.status(201).json({ message: 'Party added successfully', party });
    } catch (error) {
        console.error('Error adding party:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Vote for a party
router.post('/:id/vote', auth, async (req, res) => {
    try {
        const party = await Party.findById(req.params.id);
        if (!party) {
            return res.status(404).json({ message: 'Party not found' });
        }

        party.votes += 1;
        await party.save();

        res.json({ message: 'Vote recorded successfully', party });
    } catch (error) {
        console.error('Error voting:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Get voting results
router.get('/results', auth, async (req, res) => {
    try {
        const parties = await Party.find().sort({ votes: -1 });
        res.json(parties);
    } catch (error) {
        console.error('Error fetching results:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
