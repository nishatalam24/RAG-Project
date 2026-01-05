/**
 * Chat Routes - Unified Learning Endpoint
 * Single endpoint with PROMPT-BASED navigation
 */
const express = require('express');
const router = express.Router();
const { aiService } = require('../services');
const { 
    getChapter, 
    getNextChapter, 
    getCurriculumOverview,
    getTotalChapters
} = require('../services/curriculumService');
const {
    getUserProgress,
    completeChapter,
    getCurrentChapter,
    setCurrentChapter,
    getProgressSummary
} = require('../services/progressService');

/**
 * POST /api/chat
 * 
 * Body: { sessionId?: string, prompt: string }
 * 
 * PROMPTS:
 *   No sessionId → New chat, Chapter 1
 *   "next" → Move to next chapter
 *   "quiz" → Quiz for current chapter  
 *   "repeat" → Repeat current lesson
 *   "status" → Show progress
 *   Any other text → Answer question about current chapter
 */
router.post('/', async (req, res) => {
    try {
        let { sessionId, prompt } = req.body;
        
        // Normalize prompt
        const userPrompt = (prompt || '').trim();
        const lowerPrompt = userPrompt.toLowerCase();
        
        // ========================================
        // CASE 1: New Chat (No sessionId)
        // ========================================
        if (!sessionId) {
            sessionId = `chat_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
            
            getUserProgress(sessionId);
            const chapter = getChapter(1);
            
            console.log(`🆕 New chat: ${sessionId}`);
            
            const result = await aiService.generateLesson(
                sessionId,
                `${chapter.title}: ${chapter.topics.join(', ')}`
            );
            
            return res.json({
                success: true,
                sessionId,
                isNewChat: true,
                chapter: {
                    number: chapter.id,
                    title: chapter.title,
                    topics: chapter.topics,
                    objectives: chapter.objectives
                },
                lesson: result.lesson,
                quiz: result.quiz,
                sources: result.sources,
                progress: { current: 1, total: getTotalChapters(), percentage: "5%" },
                commands: {
                    "next": "Go to next chapter",
                    "quiz": "Take quiz",
                    "repeat": "Repeat lesson",
                    "status": "Check progress",
                    "<question>": "Ask about current topic"
                }
            });
        }
        
        // ========================================
        // CASE 2: Existing Session - Need PROMPT
        // ========================================
        const currentChapterId = getCurrentChapter(sessionId);
        const currentChapter = getChapter(currentChapterId);
        
        if (!currentChapter) {
            return res.status(400).json({ success: false, error: "Invalid session" });
        }
        
        // No prompt → Tell user what to do
        if (!userPrompt) {
            return res.json({
                success: true,
                sessionId,
                action: "waiting_for_prompt",
                currentChapter: {
                    number: currentChapter.id,
                    title: currentChapter.title,
                    topics: currentChapter.topics
                },
                message: `📖 You are on Chapter ${currentChapter.id}: ${currentChapter.title}. What would you like to do?`,
                commands: {
                    "next": "Go to next chapter",
                    "quiz": "Take quiz on this chapter",
                    "repeat": "Repeat this lesson",
                    "status": "Check your progress",
                    "<your question>": "Ask anything about " + currentChapter.title
                }
            });
        }
        
        // ----------------------------------------
        // PROMPT: "next" → Next Chapter
        // ----------------------------------------
        if (lowerPrompt === 'next' || lowerPrompt === 'continue' || lowerPrompt === 'done') {
            completeChapter(sessionId, currentChapterId);
            const nextChapter = getNextChapter(currentChapterId);
            
            if (!nextChapter) {
                return res.json({
                    success: true,
                    sessionId,
                    completed: true,
                    message: "🎉 Congratulations! You completed all 20 chapters!",
                    progress: getProgressSummary(sessionId, getTotalChapters())
                });
            }
            
            setCurrentChapter(sessionId, nextChapter.id);
            
            const result = await aiService.generateLesson(
                sessionId,
                `${nextChapter.title}: ${nextChapter.topics.join(', ')}`
            );
            
            console.log(`📚 ${sessionId} → Chapter ${nextChapter.id}`);
            
            return res.json({
                success: true,
                sessionId,
                action: "next_chapter",
                chapter: {
                    number: nextChapter.id,
                    title: nextChapter.title,
                    topics: nextChapter.topics,
                    objectives: nextChapter.objectives
                },
                lesson: result.lesson,
                quiz: result.quiz,
                sources: result.sources,
                progress: getProgressSummary(sessionId, getTotalChapters()),
                commands: { "next": "Continue", "quiz": "Test yourself", "<question>": "Ask anything" }
            });
        }
        
        // ----------------------------------------
        // PROMPT: "quiz" → Quiz Current Chapter
        // ----------------------------------------
        if (lowerPrompt === 'quiz' || lowerPrompt === 'test' || lowerPrompt === 'test me') {
            const quiz = await aiService.generateQuiz(
                sessionId,
                `${currentChapter.title}: ${currentChapter.topics.join(', ')}`
            );
            
            return res.json({
                success: true,
                sessionId,
                action: "quiz",
                chapter: { number: currentChapter.id, title: currentChapter.title },
                quiz: quiz,
                hint: "Answer the quiz, then say 'next' to continue!"
            });
        }
        
        // ----------------------------------------
        // PROMPT: "repeat" → Repeat Lesson
        // ----------------------------------------
        if (lowerPrompt === 'repeat' || lowerPrompt === 'again') {
            const result = await aiService.generateLesson(
                sessionId,
                `${currentChapter.title}: ${currentChapter.topics.join(', ')}`
            );
            
            return res.json({
                success: true,
                sessionId,
                action: "repeat",
                chapter: {
                    number: currentChapter.id,
                    title: currentChapter.title,
                    topics: currentChapter.topics
                },
                lesson: result.lesson,
                quiz: result.quiz,
                sources: result.sources,
                hint: "Say 'next' when ready to continue!"
            });
        }
        
        // ----------------------------------------
        // PROMPT: "status" → Progress
        // ----------------------------------------
        if (lowerPrompt === 'status' || lowerPrompt === 'progress') {
            return res.json({
                success: true,
                sessionId,
                action: "status",
                currentChapter: { number: currentChapter.id, title: currentChapter.title },
                progress: getProgressSummary(sessionId, getTotalChapters()),
                hint: "Say 'next' to continue learning!"
            });
        }
        
        // ----------------------------------------
        // PROMPT: Any Question → Follow-up Answer
        // ----------------------------------------
        console.log(`❓ Question: "${userPrompt}" (Chapter ${currentChapter.id})`);
        
        const answer = await aiService.askFollowUp(
            sessionId,
            userPrompt,
            `${currentChapter.title}: ${currentChapter.topics.join(', ')}`
        );
        
        return res.json({
            success: true,
            sessionId,
            action: "answer",
            question: userPrompt,
            currentChapter: { number: currentChapter.id, title: currentChapter.title },
            answer: answer.answer,
            sources: answer.sources,
            hint: "Ask more questions, 'quiz' to test, or 'next' to continue!"
        });

    } catch (error) {
        console.error('❌ Error:', error.message);
        res.status(500).json({ success: false, error: error.message });
    }
});

// GET /api/chat/chapters - List all chapters
router.get('/chapters', (req, res) => {
    res.json({ success: true, ...getCurriculumOverview() });
});

// GET /api/chat/progress/:sessionId - Check progress
router.get('/progress/:sessionId', (req, res) => {
    const { sessionId } = req.params;
    const progress = getProgressSummary(sessionId, getTotalChapters());
    const chapter = getChapter(progress.currentChapter);
    res.json({
        success: true,
        sessionId,
        progress,
        currentChapter: chapter ? { number: chapter.id, title: chapter.title } : null
    });
});

module.exports = router;
