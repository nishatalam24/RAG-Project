/**
 * CS Learning Hub - Main Server Entry Point
 * A RAG-based Computer Science tutoring backend
 * 
 * @author MCA Student Project
 * @version 1.0.0
 */

// Load environment variables first
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const config = require('./src/config');
const { tutorRoutes, healthRoutes, curriculumRoutes, chatRoutes } = require('./src/routes');

// Initialize Express app
const app = express();

// ============================================
// Middleware Configuration
// ============================================

// Enable CORS for all origins (configure for production)
app.use(cors({
    origin: '*',
    methods: ['GET', 'POST', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Parse JSON request bodies
app.use(express.json({ limit: '10mb' }));

// Parse URL-encoded bodies
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] ${req.method} ${req.path}`);
    next();
});

// ============================================
// API Routes
// ============================================

// Health check endpoints
app.use('/api/health', healthRoutes);

// Tutor API endpoints (free-form topics)
app.use('/api/tutor', tutorRoutes);

// Curriculum API endpoints (structured learning)
app.use('/api/curriculum', curriculumRoutes);

// Chat API endpoint (unified - new/continue)
app.use('/api/chat', chatRoutes);

// Root endpoint
app.get('/', (req, res) => {
    res.json({
        name: 'CS Learning Hub API',
        version: '2.0.0',
        description: 'RAG-based Computer Science tutoring with structured curriculum',
        modes: {
            freeform: '/api/tutor - Learn any CS topic freely',
            structured: '/api/curriculum - Follow 20-chapter CS course'
        },
        endpoints: {
            // Health
            health: 'GET /api/health',
            
            // Free-form Tutor
            lesson: 'POST /api/tutor/lesson',
            ask: 'POST /api/tutor/ask',
            
            // Structured Curriculum (NEW!)
            viewCurriculum: 'GET /api/curriculum',
            startCourse: 'POST /api/curriculum/start',
            learnChapter: 'POST /api/curriculum/learn',
            nextChapter: 'POST /api/curriculum/next',
            completeChapter: 'POST /api/curriculum/complete',
            viewProgress: 'GET /api/curriculum/progress/:sessionId',
            resetProgress: 'POST /api/curriculum/reset'
        },
        quickStart: {
            step1: 'GET /api/curriculum - View all 20 chapters',
            step2: 'POST /api/curriculum/start - Begin learning (returns Chapter 1)',
            step3: 'POST /api/curriculum/next - Move to next chapter',
            step4: 'GET /api/curriculum/progress/:sessionId - Check your progress'
        }
    });
});

// ============================================
// Error Handling
// ============================================

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        error: 'Endpoint not found',
        path: req.path,
        availableEndpoints: ['/', '/api/health', '/api/tutor/lesson', '/api/tutor/ask'],
    });
});

// Global error handler
app.use((err, req, res, next) => {
    console.error('❌ Unhandled Error:', err);
    res.status(500).json({
        success: false,
        error: 'Internal server error',
        message: config.nodeEnv === 'development' ? err.message : 'Something went wrong',
    });
});

// ============================================
// Start Server
// ============================================

const PORT = config.port;

app.listen(PORT, () => {
    console.log('\n🎓 ====================================');
    console.log('   CS Learning Hub API');
    console.log('   RAG-based Computer Science Tutor');
    console.log('======================================\n');
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📚 Environment: ${config.nodeEnv}`);
    console.log(`🤖 AI Model: ${config.ai.model}`);
    console.log('\n📖 API Documentation: http://localhost:' + PORT);
    console.log('💊 Health Check: http://localhost:' + PORT + '/api/health');
    console.log('\n✨ Ready to teach Computer Science!\n');
});

// Graceful shutdown
process.on('SIGTERM', () => {
    console.log('\n👋 Shutting down gracefully...');
    process.exit(0);
});

process.on('SIGINT', () => {
    console.log('\n👋 Shutting down gracefully...');
    process.exit(0);
});

module.exports = app;
