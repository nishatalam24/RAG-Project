/**
 * Health Check Routes
 * Basic endpoints for API health monitoring
 */
const express = require('express');
const router = express.Router();

/**
 * GET /api/health
 * Basic health check endpoint
 */
router.get('/', (req, res) => {
    res.json({
        success: true,
        status: 'healthy',
        service: 'CS Learning Hub API',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
    });
});

/**
 * GET /api/health/ready
 * Readiness check - verify all dependencies are available
 */
router.get('/ready', (req, res) => {
    const config = require('../config');
    
    const checks = {
        geminiApiKey: !!config.geminiApiKey && !config.geminiApiKey.includes('your_'),
        tavilyApiKey: !!config.tavilyApiKey && !config.tavilyApiKey.includes('your_'),
    };

    const allReady = Object.values(checks).every(v => v === true);

    res.status(allReady ? 200 : 503).json({
        success: allReady,
        status: allReady ? 'ready' : 'not_ready',
        checks,
        message: allReady 
            ? 'All services configured correctly' 
            : 'Missing API keys in .env file',
    });
});

module.exports = router;
