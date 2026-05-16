const express = require('express');
const router = express.Router();
const Candidate = require('../models/Candidate');
const axios = require('axios');

// POST /api/chat - AI Assistant Chat
router.post('/', async (req, res) => {
    try {
        const { messages } = req.body;
        
        if (!messages || !Array.isArray(messages)) {
            return res.status(400).json({ error: 'messages array is required' });
        }

        // Fetch all candidates to provide context to the AI
        const candidates = await Candidate.find();
        const candidateContext = candidates.map(c => 
            `- ${c.name}: ${c.experience} years exp, Skills: ${c.skills.join(', ')}`
        ).join('\n');

        const systemMessage = {
            role: "system",
            content: `You are a helpful and expert AI Recruitment Assistant. You have access to the current candidate database:
${candidateContext}
When asked about candidates, use this data to give precise answers.`
        };

        const apiMessages = [systemMessage, ...messages];

        const response = await axios.post("https://openrouter.ai/api/v1/chat/completions", {
            model: "openai/gpt-3.5-turbo",
            messages: apiMessages
        }, {
            headers: {
                "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
                "Content-Type": "application/json"
            }
        });

        res.status(200).json({
            reply: response.data.choices[0].message.content
        });
    } catch (err) {
        console.error("Chat API Error:", err?.response?.data || err.message);
        res.status(500).json({ error: 'Failed to process chat', details: err.message });
    }
});

module.exports = router;
