/**
 * Search Service - Tavily API Integration
 * Handles real-time web search for grounding AI responses
 */
const axios = require('axios');
const config = require('../config');

/**
 * Search for CS topics using Tavily API
 * @param {string} query - The search query (CS topic)
 * @returns {Promise<Array>} - Array of search results with title, content, and URL
 */
const searchTopic = async (query) => {
    try {
        const response = await axios.post('https://api.tavily.com/search', {
            api_key: config.tavilyApiKey,
            query: `computer science ${query}`,
            search_depth: config.search.searchDepth,
            max_results: config.search.maxResults,
            include_answer: false,
            include_raw_content: false,
        });

        // Format search results for RAG context
        const results = response.data.results.map((result, index) => ({
            index: index + 1,
            title: result.title,
            content: result.content,
            url: result.url,
        }));

        console.log(`🔍 Found ${results.length} search results for: "${query}"`);
        return results;

    } catch (error) {
        console.error('❌ Tavily Search Error:', error.message);
        throw new Error(`Search failed: ${error.message}`);
    }
};

/**
 * Format search results into a context string for the AI
 * @param {Array} results - Array of search results
 * @returns {string} - Formatted context string
 */
const formatSearchContext = (results) => {
    if (!results || results.length === 0) {
        return 'No search results available.';
    }

    return results.map(result => 
        `[Source ${result.index}] ${result.title}\n${result.content}\nURL: ${result.url}`
    ).join('\n\n---\n\n');
};

module.exports = {
    searchTopic,
    formatSearchContext,
};
