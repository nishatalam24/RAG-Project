/**
 * Routes Index
 * Export all routes from a single entry point
 */
const tutorRoutes = require('./tutorRoutes');
const healthRoutes = require('./healthRoutes');
const curriculumRoutes = require('./curriculumRoutes');
const chatRoutes = require('./chatRoutes');

module.exports = {
    tutorRoutes,
    healthRoutes,
    curriculumRoutes,
    chatRoutes,
};
