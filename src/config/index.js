// /**
//  * Application Configuration
//  * Loads environment variables and exports configuration object
//  */
// require('dotenv').config();

// const config = {
//     // Server settings
//     port: process.env.PORT || 3000,
//     nodeEnv: process.env.NODE_ENV || 'development',

//     // API Keys
//     geminiApiKey: process.env.GEMINI_API_KEY,
//     tavilyApiKey: process.env.TAVILY_API_KEY,

//     // AI Model settings
//     ai: {
//         model: 'gemini-2.0-flash-lite', // Lighter model, better for free tier
//         temperature: 0.0, // Low temperature to prevent hallucinations
//         maxOutputTokens: 2048,
//     },

//     // Search settings
//     search: {
//         maxResults: 3, // Top 3 search results for RAG context
//         searchDepth: 'advanced',
//     }
// };

// // Validate required configuration
// const validateConfig = () => {
//     const required = ['geminiApiKey', 'tavilyApiKey'];
//     const missing = required.filter(key => !config[key] || config[key].includes('your_'));
    
//     if (missing.length > 0) {
//         console.warn(`⚠️  Warning: Missing or placeholder API keys: ${missing.join(', ')}`);
//         console.warn('   Please update your .env file with valid API keys.');
//     }
// };

// validateConfig();

// module.exports = config;


require('dotenv').config();

const config = {
    // Server settings
    port: process.env.PORT || 3000,

    // API Keys (Make sure .env has GEMINI_API_KEY and TAVILY_API_KEY)
    geminiApiKey: process.env.GEMINI_API_KEY,
    tavilyApiKey: process.env.TAVILY_API_KEY,

    // AI Settings
    ai: {
        // We picked this from your "node check_models.js" output
        model: 'gemini-2.5-flash', 
        temperature: 0.0, 
    },

    // Search Settings
    search: {
        maxResults: 3,
    }
};

module.exports = config;