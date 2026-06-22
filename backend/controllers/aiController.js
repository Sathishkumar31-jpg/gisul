// ===================================
// CONTROLLERS/AICONTROLLER.JS - AI Controller
// ===================================

const axios = require('axios');
const Question = require('../models/Question');

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:5001';

// ===================================
// ANALYZE QUESTION
// ===================================

const analyzeQuestion = async (req, res) => {
    try {
        const { question } = req.body;

        if (!question) {
            return res.status(400).json({
                success: false,
                message: 'Question text is required'
            });
        }

        const response = await axios.post(`${AI_SERVICE_URL}/analyze`, {
            question
        });

        res.json({
            success: true,
            data: response.data
        });
    } catch (error) {
        console.error('AI analysis error:', error.message);
        res.status(500).json({
            success: false,
            message: 'Error analyzing question',
            error: error.message
        });
    }
};

// ===================================
// FIND SIMILAR QUESTIONS
// ===================================

const findSimilarQuestions = async (req, res) => {
    try {
        const { question, threshold = 0.7, maxResults = 10 } = req.body;

        if (!question) {
            return res.status(400).json({
                success: false,
                message: 'Question text is required'
            });
        }

        // Fetch questions from database to compare against
        // In a large production app, we would use vector search or limit by subject/tags
        const existingQuestions = await Question.find({ isActive: true }).lean();

        const response = await axios.post(`${AI_SERVICE_URL}/similarity`, {
            question,
            threshold,
            maxResults,
            questions: existingQuestions.map(q => ({
                _id: q._id.toString(),
                questionText: q.questionText,
                subject: q.subject,
                difficulty: q.difficulty,
                options: q.options
            }))
        });

        res.json({
            success: true,
            data: response.data
        });
    } catch (error) {
        console.error('Similarity search error:', error.message);
        res.status(500).json({
            success: false,
            message: 'Error finding similar questions',
            error: error.message
        });
    }
};

// ===================================
// PREDICT DIFFICULTY
// ===================================

const predictDifficulty = async (req, res) => {
    try {
        const { question } = req.body;

        if (!question) {
            return res.status(400).json({
                success: false,
                message: 'Question text is required'
            });
        }

        const response = await axios.post(`${AI_SERVICE_URL}/difficulty`, {
            question
        });

        res.json({
            success: true,
            data: response.data
        });
    } catch (error) {
        console.error('Difficulty prediction error:', error.message);
        res.status(500).json({
            success: false,
            message: 'Error predicting difficulty',
            error: error.message
        });
    }
};

// ===================================
// PREDICT SUBJECT
// ===================================

const predictSubject = async (req, res) => {
    try {
        const { question } = req.body;

        if (!question) {
            return res.status(400).json({
                success: false,
                message: 'Question text is required'
            });
        }

        const response = await axios.post(`${AI_SERVICE_URL}/subject`, {
            question
        });

        res.json({
            success: true,
            data: response.data
        });
    } catch (error) {
        console.error('Subject prediction error:', error.message);
        res.status(500).json({
            success: false,
            message: 'Error predicting subject',
            error: error.message
        });
    }
};

// ===================================
// PREDICT BLOOM LEVEL
// ===================================

const predictBloom = async (req, res) => {
    try {
        const { question } = req.body;

        if (!question) {
            return res.status(400).json({
                success: false,
                message: 'Question text is required'
            });
        }

        const response = await axios.post(`${AI_SERVICE_URL}/bloom`, {
            question
        });

        res.json({
            success: true,
            data: response.data
        });
    } catch (error) {
        console.error('Bloom prediction error:', error.message);
        res.status(500).json({
            success: false,
            message: 'Error predicting Bloom level',
            error: error.message
        });
    }
};

// ===================================
// AUTO-TAG QUESTIONS
// ===================================

const autoTag = async (req, res) => {
    try {
        const { questions } = req.body;

        if (!questions || !Array.isArray(questions)) {
            return res.status(400).json({
                success: false,
                message: 'Questions array is required'
            });
        }

        const response = await axios.post(`${AI_SERVICE_URL}/autotag/batch`, {
            questions
        });

        res.json({
            success: true,
            data: response.data
        });
    } catch (error) {
        console.error('Auto-tagging error:', error.message);
        res.status(500).json({
            success: false,
            message: 'Error auto-tagging questions',
            error: error.message
        });
    }
};

// ===================================
// FIND DUPLICATES
// ===================================

const findDuplicates = async (req, res) => {
    try {
        const { threshold = 0.8 } = req.body;

        const response = await axios.post(`${AI_SERVICE_URL}/duplicates`, {
            threshold
        });

        res.json({
            success: true,
            data: response.data
        });
    } catch (error) {
        console.error('Duplicate detection error:', error.message);
        res.status(500).json({
            success: false,
            message: 'Error detecting duplicates',
            error: error.message
        });
    }
};

module.exports = {
    analyzeQuestion,
    findSimilarQuestions,
    predictDifficulty,
    predictSubject,
    predictBloom,
    autoTag,
    findDuplicates
};
