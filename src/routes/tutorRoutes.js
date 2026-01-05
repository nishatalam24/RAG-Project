/**
 * Tutor Routes - CS Learning Hub API Endpoints
 * Handles lesson generation, follow-ups, and quiz endpoints
 */
const express = require('express');
const router = express.Router();
const { aiService } = require('../services');

/**
 * POST /api/tutor/lesson
 * Generate a new lesson on a CS topic
 * Body: { topic: string, sessionId?: string }
 */
router.post('/lesson', async (req, res) => {
    try {
        const { topic, sessionId } = req.body;

        if (!topic || typeof topic !== 'string' || topic.trim().length === 0) {
            return res.status(400).json({
                success: false,
                error: 'Topic is required and must be a non-empty string',
            });
        }

        // Generate or use existing session ID
        const session = sessionId || generateSessionId();

        const result = await aiService.generateLesson(session, topic.trim());

        res.json(result);

    } catch (error) {
        console.error('Lesson endpoint error:', error);
        res.status(500).json({
            success: false,
            error: error.message,
        });
    }
});

/**
 * POST /api/tutor/ask
 * Ask a follow-up question in an existing session
 * Body: { sessionId: string, question: string }
 */
router.post('/ask', async (req, res) => {
    try {
        const { sessionId, question } = req.body;

        if (!sessionId) {
            return res.status(400).json({
                success: false,
                error: 'sessionId is required. Start a lesson first.',
            });
        }

        if (!question || typeof question !== 'string' || question.trim().length === 0) {
            return res.status(400).json({
                success: false,
                error: 'Question is required and must be a non-empty string',
            });
        }

        const result = await aiService.askFollowUp(sessionId, question.trim());

        res.json(result);

    } catch (error) {
        console.error('Ask endpoint error:', error);
        res.status(500).json({
            success: false,
            error: error.message,
        });
    }
});

/**
 * GET /api/tutor/history/:sessionId
 * Get conversation history for a session
 */
router.get('/history/:sessionId', (req, res) => {
    try {
        const { sessionId } = req.params;
        const history = aiService.getHistory(sessionId);

        res.json({
            success: true,
            sessionId,
            history,
            messageCount: history.length,
        });

    } catch (error) {
        console.error('History endpoint error:', error);
        res.status(500).json({
            success: false,
            error: error.message,
        });
    }
});

/**
 * DELETE /api/tutor/session/:sessionId
 * Clear conversation memory for a session
 */
router.delete('/session/:sessionId', (req, res) => {
    try {
        const { sessionId } = req.params;
        aiService.clearMemory(sessionId);

        res.json({
            success: true,
            message: `Session ${sessionId} cleared successfully`,
        });

    } catch (error) {
        console.error('Clear session error:', error);
        res.status(500).json({
            success: false,
            error: error.message,
        });
    }
});

/**
 * POST /api/tutor/new-session
 * Create a new session ID
 */
router.post('/new-session', (req, res) => {
    const sessionId = generateSessionId();
    res.json({
        success: true,
        sessionId,
        message: 'New session created. Use this sessionId for your lessons.',
    });
});

/**
 * Generate a unique session ID
 */
function generateSessionId() {
    // Simple session ID generator (can use uuid package for production)
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

module.exports = router;
