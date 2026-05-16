const express = require('express');
const router = express.Router();
const Candidate = require('../models/Candidate');

// POST /api/candidates - Add Candidate
router.post('/', async (req, res) => {
    try {
        const { name, email, skills, experience, projectsBio } = req.body;
        
        const newCandidate = new Candidate({
            name,
            email,
            skills,
            experience,
            projectsBio
        });

        await newCandidate.save();
        res.status(201).json(newCandidate);
    } catch (err) {
        res.status(500).json({ error: 'Server error adding candidate', details: err.message });
    }
});

// GET /api/candidates - Get All Candidates
router.get('/', async (req, res) => {
    try {
        const candidates = await Candidate.find().sort({ createdAt: -1 });
        res.status(200).json(candidates);
    } catch (err) {
        res.status(500).json({ error: 'Server error fetching candidates', details: err.message });
    }
});

module.exports = router;
