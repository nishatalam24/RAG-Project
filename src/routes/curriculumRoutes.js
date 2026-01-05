/**
 * Curriculum Routes - Structured CS Learning API
 * Handles chapter-based learning with progress tracking
 */
const express = require('express');
const router = express.Router();
const { aiService } = require('../services');
const { 
    getChapter, 
    getNextChapter, 
    getPreviousChapter,
    getCurriculumOverview,
    formatChapterInfo,
    getTotalChapters
} = require('../services/curriculumService');
const {
    getUserProgress,
    completeChapter,
    getCurrentChapter,
    setCurrentChapter,
    getProgressSummary,
    resetProgress,
    isChapterCompleted
} = require('../services/progressService');

/**
 * GET /api/curriculum
 * Get full curriculum overview
 */
router.get('/', (req, res) => {
    const overview = getCurriculumOverview();
    res.json({
        success: true,
        curriculum: overview
    });
});

/**
 * GET /api/curriculum/chapter/:id
 * Get specific chapter details
 */
router.get('/chapter/:id', (req, res) => {
    const chapterId = parseInt(req.params.id);
    const chapter = getChapter(chapterId);
    
    if (!chapter) {
        return res.status(404).json({
            success: false,
            error: `Chapter ${chapterId} not found`
        });
    }
    
    const nextChapter = getNextChapter(chapterId);
    const prevChapter = getPreviousChapter(chapterId);
    
    res.json({
        success: true,
        chapter,
        navigation: {
            previous: prevChapter ? { id: prevChapter.id, title: prevChapter.title } : null,
            next: nextChapter ? { id: nextChapter.id, title: nextChapter.title } : null
        }
    });
});

/**
 * POST /api/curriculum/start
 * Start the curriculum for a user (returns chapter 1)
 */
router.post('/start', async (req, res) => {
    try {
        const sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        const progress = getUserProgress(sessionId);
        const chapter = getChapter(1);
        
        // Generate lesson for chapter 1
        const topicsToSearch = chapter.topics.join(' ');
        const result = await aiService.generateLesson(sessionId, `${chapter.title}: ${topicsToSearch}`);
        
        res.json({
            success: true,
            message: "Welcome to CS Fundamentals! Let's begin your journey.",
            sessionId,
            chapter: {
                id: chapter.id,
                title: chapter.title,
                topics: chapter.topics,
                objectives: chapter.objectives
            },
            lesson: result.lesson,
            quiz: result.quiz,
            sources: result.sources,
            progress: getProgressSummary(sessionId, getTotalChapters()),
            navigation: {
                next: getNextChapter(1)
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * POST /api/curriculum/learn
 * Learn current or specific chapter
 * Body: { sessionId, chapterId? }
 */
router.post('/learn', async (req, res) => {
    try {
        const { sessionId, chapterId } = req.body;
        
        if (!sessionId) {
            return res.status(400).json({
                success: false,
                error: 'sessionId is required. Call /api/curriculum/start first.'
            });
        }
        
        // Get chapter to learn (specified or current)
        const targetChapterId = chapterId || getCurrentChapter(sessionId);
        const chapter = getChapter(targetChapterId);
        
        if (!chapter) {
            const totalChapters = getTotalChapters();
            return res.json({
                success: true,
                message: "🎉 Congratulations! You've completed the entire curriculum!",
                completed: true,
                progress: getProgressSummary(sessionId, totalChapters)
            });
        }
        
        // Update current chapter if jumping
        if (chapterId) {
            setCurrentChapter(sessionId, chapterId);
        }
        
        // Generate lesson
        const topicsToSearch = chapter.topics.join(' ');
        const result = await aiService.generateLesson(
            sessionId, 
            `${chapter.title}: ${topicsToSearch}`
        );
        
        const nextChapter = getNextChapter(targetChapterId);
        const prevChapter = getPreviousChapter(targetChapterId);
        
        res.json({
            success: true,
            sessionId,
            chapter: {
                id: chapter.id,
                title: chapter.title,
                topics: chapter.topics,
                objectives: chapter.objectives,
                duration: chapter.duration
            },
            lesson: result.lesson,
            quiz: result.quiz,
            sources: result.sources,
            progress: getProgressSummary(sessionId, getTotalChapters()),
            navigation: {
                previous: prevChapter ? { id: prevChapter.id, title: prevChapter.title } : null,
                current: { id: chapter.id, title: chapter.title },
                next: nextChapter ? { id: nextChapter.id, title: nextChapter.title } : null
            },
            hint: nextChapter 
                ? `Complete the quiz to unlock Chapter ${nextChapter.id}: ${nextChapter.title}`
                : "This is the final chapter!"
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * POST /api/curriculum/complete
 * Mark chapter as completed and move to next
 * Body: { sessionId, chapterId, quizScore? }
 */
router.post('/complete', async (req, res) => {
    try {
        const { sessionId, chapterId, quizScore } = req.body;
        
        if (!sessionId || !chapterId) {
            return res.status(400).json({
                success: false,
                error: 'sessionId and chapterId are required'
            });
        }
        
        // Mark chapter as completed
        const progress = completeChapter(sessionId, chapterId, quizScore);
        const nextChapter = getNextChapter(chapterId);
        const completedChapter = getChapter(chapterId);
        
        if (!nextChapter) {
            return res.json({
                success: true,
                message: "🎉 Congratulations! You've completed the entire CS Fundamentals course!",
                completed: true,
                certificateReady: true,
                progress: getProgressSummary(sessionId, getTotalChapters())
            });
        }
        
        res.json({
            success: true,
            message: `✅ Chapter ${chapterId} completed! Moving to next chapter.`,
            completedChapter: {
                id: completedChapter.id,
                title: completedChapter.title,
                score: quizScore
            },
            nextChapter: {
                id: nextChapter.id,
                title: nextChapter.title,
                topics: nextChapter.topics
            },
            progress: getProgressSummary(sessionId, getTotalChapters()),
            hint: `Say "learn" or call /api/curriculum/learn to start Chapter ${nextChapter.id}`
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * POST /api/curriculum/next
 * Quick endpoint to go to next chapter
 * Body: { sessionId }
 */
router.post('/next', async (req, res) => {
    try {
        const { sessionId } = req.body;
        
        if (!sessionId) {
            return res.status(400).json({
                success: false,
                error: 'sessionId is required'
            });
        }
        
        const currentChapterId = getCurrentChapter(sessionId);
        const nextChapter = getNextChapter(currentChapterId);
        
        if (!nextChapter) {
            return res.json({
                success: true,
                message: "You've reached the end of the curriculum!",
                completed: true,
                progress: getProgressSummary(sessionId, getTotalChapters())
            });
        }
        
        // Auto-complete current chapter and move to next
        completeChapter(sessionId, currentChapterId);
        
        // Generate next chapter lesson
        const topicsToSearch = nextChapter.topics.join(' ');
        const result = await aiService.generateLesson(
            sessionId,
            `${nextChapter.title}: ${topicsToSearch}`
        );
        
        res.json({
            success: true,
            sessionId,
            chapter: {
                id: nextChapter.id,
                title: nextChapter.title,
                topics: nextChapter.topics,
                objectives: nextChapter.objectives
            },
            lesson: result.lesson,
            quiz: result.quiz,
            sources: result.sources,
            progress: getProgressSummary(sessionId, getTotalChapters()),
            navigation: {
                previous: getChapter(currentChapterId),
                next: getNextChapter(nextChapter.id)
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * GET /api/curriculum/progress/:sessionId
 * Get user's progress
 */
router.get('/progress/:sessionId', (req, res) => {
    const { sessionId } = req.params;
    const progress = getProgressSummary(sessionId, getTotalChapters());
    const currentChapter = getChapter(progress.currentChapter);
    
    res.json({
        success: true,
        progress,
        currentChapter: currentChapter ? {
            id: currentChapter.id,
            title: currentChapter.title
        } : null,
        message: progress.completedChapters === getTotalChapters()
            ? "🎉 Course completed!"
            : `📚 Continue with Chapter ${progress.currentChapter}`
    });
});

/**
 * POST /api/curriculum/reset
 * Reset user's progress
 */
router.post('/reset', (req, res) => {
    const { sessionId } = req.body;
    
    if (!sessionId) {
        return res.status(400).json({
            success: false,
            error: 'sessionId is required'
        });
    }
    
    resetProgress(sessionId);
    
    res.json({
        success: true,
        message: 'Progress reset. Ready to start fresh!',
        progress: getProgressSummary(sessionId, getTotalChapters())
    });
});

module.exports = router;
