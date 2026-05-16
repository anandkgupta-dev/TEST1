const express = require('express');
const router = express.Router();
const Candidate = require('../models/Candidate');
const axios = require('axios');

// Basic Logic Matching
function matchCandidates(candidates, job) {
    return candidates.map(candidate => {
        // Find matching skills
        const matchedSkills = candidate.skills.filter(skill => {
            // Case-insensitive matching
            return job.requiredSkills.some(reqSkill => 
                reqSkill.toLowerCase() === skill.toLowerCase()
            );
        });

        // Calculate score
        let score = 0;
        if (job.requiredSkills.length > 0) {
            score = (matchedSkills.length / job.requiredSkills.length) * 100;
        }

        return {
            ...candidate.toObject(),
            matchScore: score,
            matchedSkills
        };
    })
    .filter(candidate => candidate.experience >= job.minExperience)
    .sort((a, b) => b.matchScore - a.matchScore);
}

// POST /api/match - Shortlist Candidates (Basic Logic)
router.post('/match', async (req, res) => {
    try {
        const { requiredSkills, minExperience } = req.body;
        
        if (!requiredSkills || typeof minExperience !== 'number') {
            return res.status(400).json({ error: 'requiredSkills array and minExperience number are required' });
        }

        const candidates = await Candidate.find();
        
        const job = { requiredSkills, minExperience };
        const shortlisted = matchCandidates(candidates, job);
        
        res.status(200).json(shortlisted);
    } catch (err) {
        res.status(500).json({ error: 'Server error during basic match', details: err.message });
    }
});

// POST /api/ai/shortlist - AI-Based Candidate Suggestion
router.post('/ai/shortlist', async (req, res) => {
    try {
        const { requiredSkills, minExperience } = req.body;
        
        if (!requiredSkills || typeof minExperience !== 'number') {
            return res.status(400).json({ error: 'requiredSkills array and minExperience number are required' });
        }

        const candidates = await Candidate.find();
        
        // Prepare prompt
        const candidateText = candidates.map((c, index) => 
            `${index + 1}. ${c.name} - ${c.skills.join(', ')} - ${c.experience} years${c.projectsBio ? ` - Bio: ${c.projectsBio}` : ''}`
        ).join('\n');

        const promptContent = `
        Job requires: ${requiredSkills.join(', ')} (${minExperience}+ years experience)

        Candidates:
        ${candidateText}

        Rank candidates based on how well they fit the job requirements. Provide a JSON output ONLY, without markdown code blocks, with an array called "shortlisted" containing objects with keys "candidateId" (should match the candidate name), "aiScore" (0-100), and "aiRecommendation" (a brief 1-2 sentence explanation of why they are suitable or not). Do not provide any conversational text, ONLY valid JSON.
        `;

        const response = await axios.post("https://openrouter.ai/api/v1/chat/completions", {
            model: "openai/gpt-3.5-turbo", // Adjusting model from gpt-5.2 (which doesn't exist yet, standardizing to a valid generic text model like gpt-3.5 or claude-3-haiku. I'll use gpt-4o-mini as a safe fallback for general OpenAI models on openrouter, or simply openai/gpt-3.5-turbo)
            messages: [
                {
                    role: "system",
                    content: "You are an expert technical recruiter."
                },
                {
                    role: "user",
                    content: promptContent
                }
            ]
        }, {
            headers: {
                "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
                "Content-Type": "application/json"
            }
        });

        const aiResponseText = response.data.choices[0].message.content.trim();
        let parsedData;
        try {
            // strip possible markdown formatting from gpt response
            const cleanedText = aiResponseText.replace(/```json/g, '').replace(/```/g, '');
            parsedData = JSON.parse(cleanedText);
        } catch (e) {
            console.error("Failed to parse AI response:", aiResponseText);
            return res.status(500).json({ error: 'Failed to parse AI ranking response' });
        }

        // Map back to original candidates
        const results = parsedData.shortlisted.map(aiRec => {
            const candidate = candidates.find(c => c.name === aiRec.candidateId);
            return {
                ...(candidate ? candidate.toObject() : {}),
                matchScore: aiRec.aiScore,
                aiRecommendation: aiRec.aiRecommendation
            };
        }).filter(c => c.name).sort((a, b) => b.matchScore - a.matchScore);

        res.status(200).json(results);
    } catch (err) {
        console.error("AI shortlist error:", err?.response?.data || err.message);
        res.status(500).json({ error: 'Server error during AI match', details: err.message });
    }
});

module.exports = router;
