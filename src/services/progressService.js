/**
 * Progress Tracking Service
 * Tracks user progress through the curriculum
 */

// In-memory storage (use Redis/MongoDB in production)
const userProgress = new Map();

/**
 * Initialize or get user progress
 */
const getUserProgress = (sessionId) => {
    if (!userProgress.has(sessionId)) {
        userProgress.set(sessionId, {
            sessionId,
            currentChapter: 1,
            completedChapters: [],
            quizScores: {},
            startedAt: new Date().toISOString(),
            lastActivityAt: new Date().toISOString()
        });
    }
    return userProgress.get(sessionId);
};

/**
 * Mark chapter as completed
 */
const completeChapter = (sessionId, chapterId, quizScore = null) => {
    const progress = getUserProgress(sessionId);
    
    if (!progress.completedChapters.includes(chapterId)) {
        progress.completedChapters.push(chapterId);
    }
    
    if (quizScore !== null) {
        progress.quizScores[chapterId] = quizScore;
    }
    
    // Auto-advance to next chapter
    if (chapterId >= progress.currentChapter) {
        progress.currentChapter = chapterId + 1;
    }
    
    progress.lastActivityAt = new Date().toISOString();
    return progress;
};

/**
 * Get current chapter for user
 */
const getCurrentChapter = (sessionId) => {
    const progress = getUserProgress(sessionId);
    return progress.currentChapter;
};

/**
 * Set current chapter (for jumping/skipping)
 */
const setCurrentChapter = (sessionId, chapterId) => {
    const progress = getUserProgress(sessionId);
    progress.currentChapter = chapterId;
    progress.lastActivityAt = new Date().toISOString();
    return progress;
};

/**
 * Get completion percentage
 */
const getCompletionPercentage = (sessionId, totalChapters) => {
    const progress = getUserProgress(sessionId);
    return Math.round((progress.completedChapters.length / totalChapters) * 100);
};

/**
 * Get progress summary
 */
const getProgressSummary = (sessionId, totalChapters) => {
    const progress = getUserProgress(sessionId);
    const percentage = getCompletionPercentage(sessionId, totalChapters);
    
    return {
        sessionId,
        currentChapter: progress.currentChapter,
        completedChapters: progress.completedChapters.length,
        totalChapters,
        completionPercentage: percentage,
        quizScores: progress.quizScores,
        startedAt: progress.startedAt,
        lastActivityAt: progress.lastActivityAt
    };
};

/**
 * Reset progress for a user
 */
const resetProgress = (sessionId) => {
    userProgress.delete(sessionId);
    return getUserProgress(sessionId);
};

/**
 * Check if chapter is completed
 */
const isChapterCompleted = (sessionId, chapterId) => {
    const progress = getUserProgress(sessionId);
    return progress.completedChapters.includes(chapterId);
};

module.exports = {
    getUserProgress,
    completeChapter,
    getCurrentChapter,
    setCurrentChapter,
    getCompletionPercentage,
    getProgressSummary,
    resetProgress,
    isChapterCompleted
};
