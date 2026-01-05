/**
 * AI Service - Gemini Integration with RAG Pattern
 * Implements grounded tutoring with memory checkpointing and quiz generation
 */
const axios = require('axios');
const config = require('../config');
const { searchTopic, formatSearchContext } = require('./searchService');

// Gemini API endpoint - using v1beta for broader model support
const getGeminiEndpoint = () => 
    `https://generativelanguage.googleapis.com/v1beta/models/${config.ai.model}:generateContent?key=${config.geminiApiKey}`;

// Memory Checkpointer - Stores conversation history per session
const conversationMemory = new Map();

/**
 * Call Gemini API - FREE TIER compatible structure
 * @param {string} prompt - The full prompt including any instructions
 * @param {number} maxRetries - Maximum retry attempts
 */
const callGeminiWithRetry = async (prompt, maxRetries = 3) => {
    // Simple payload structure that works with FREE tier
    const payload = {
        contents: [{
            parts: [{
                text: prompt
            }]
        }]
    };

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
        try {
            const response = await axios.post(getGeminiEndpoint(), payload, {
                headers: { 'Content-Type': 'application/json' }
            });
            return response.data.candidates[0].content.parts[0].text;
        } catch (error) {
            // Log detailed error from Google
            console.error("Gemini Error Details:", JSON.stringify(error.response?.data?.error || error.message, null, 2));
            
            if (error.response?.status === 429 && attempt < maxRetries) {
                const waitTime = Math.pow(2, attempt) * 10;
                console.log(`⏳ Rate limited. Waiting ${waitTime}s before retry ${attempt + 1}/${maxRetries}...`);
                await new Promise(resolve => setTimeout(resolve, waitTime * 1000));
            } else {
                throw error;
            }
        }
    }
};

/**
 * System instruction for the CS Professor persona
 */
const CS_PROFESSOR_INSTRUCTION = `You are a knowledgeable Computer Science Professor specializing in teaching complex topics clearly.

STRICT RULES:
1. Use ONLY the provided search results to explain the topic.
2. If the information is not in the search results, explicitly say "I don't have enough information from my sources to answer that."
3. NEVER make up information or hallucinate facts.
4. Structure your explanations clearly with:
   - A brief introduction
   - Key concepts explained step-by-step
   - Real-world examples when available in sources
   - A summary of main points
5. Cite your sources using [Source X] notation.
6. Use simple language suitable for MCA/CS students.
7. If explaining code, provide clear comments.`;

/**
 * Generate a grounded response using RAG pattern
 * @param {string} sessionId - Unique session identifier
 * @param {string} topic - The CS topic to explain
 * @returns {Promise<Object>} - Contains lesson and quiz
 */
const generateLesson = async (sessionId, topic) => {
    try {
        // Step 1: Search for the topic using Tavily
        console.log(`📚 Generating lesson for topic: "${topic}"`);
        const searchResults = await searchTopic(topic);
        const context = formatSearchContext(searchResults);

        // Step 2: Get or initialize conversation history
        if (!conversationMemory.has(sessionId)) {
            conversationMemory.set(sessionId, []);
        }
        const history = conversationMemory.get(sessionId);

        // Step 3: Build the prompt with grounded context
        const groundedPrompt = `
SEARCH RESULTS (Use ONLY this information):
${context}

---

USER QUESTION: Please explain "${topic}" in detail.

Previous conversation context:
${history.length > 0 ? history.map(h => `${h.role}: ${h.content}`).join('\n') : 'This is the start of our conversation.'}

Provide a comprehensive lesson on this topic using ONLY the search results above.`;

        // Step 4: Generate lesson using Gemini REST API
        const lessonContent = await callGeminiWithRetry(CS_PROFESSOR_INSTRUCTION + '\n\n' + groundedPrompt);

        // Step 5: Generate Quiz based on the lesson
        const quiz = await generateQuiz(context, topic);

        // Step 6: Update conversation memory
        history.push(
            { role: 'user', content: `Explain: ${topic}` },
            { role: 'assistant', content: lessonContent }
        );

        // Keep memory manageable (last 10 exchanges)
        if (history.length > 20) {
            history.splice(0, 2);
        }

        console.log(`✅ Lesson generated successfully for: "${topic}"`);

        return {
            success: true,
            sessionId,
            topic,
            lesson: lessonContent,
            quiz,
            sources: searchResults.map(r => ({ title: r.title, url: r.url })),
            memoryLength: history.length / 2,
        };

    } catch (error) {
        console.error('❌ AI Service Error:', error.message);
        throw new Error(`Failed to generate lesson: ${error.message}`);
    }
};

/**
 * Generate a 3-question MCQ quiz based on the search results
 * @param {string} context - The search results context
 * @param {string} topic - The topic being taught
 * @returns {Promise<Object>} - Quiz questions with answers
 */
const generateQuiz = async (context, topic) => {
    const quizPrompt = `
Based STRICTLY on the following search results about "${topic}", generate exactly 3 multiple-choice questions.

SEARCH RESULTS:
${context}

RULES:
1. Questions must be answerable ONLY from the provided search results.
2. Each question must have exactly 4 options (A, B, C, D).
3. Include the correct answer for each question.
4. Make questions test understanding, not just memorization.

OUTPUT FORMAT (JSON):
{
  "questions": [
    {
      "question": "Question text here?",
      "options": {
        "A": "Option A",
        "B": "Option B",
        "C": "Option C",
        "D": "Option D"
      },
      "correctAnswer": "A",
      "explanation": "Brief explanation why this is correct"
    }
  ]
}

Generate the quiz now:`;

    try {
        const quizText = await callGeminiWithRetry(quizPrompt);
        
        // Parse JSON from response (handle markdown code blocks)
        const jsonMatch = quizText.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            return JSON.parse(jsonMatch[0]);
        }
        
        return { questions: [], error: 'Could not parse quiz' };

    } catch (error) {
        console.error('❌ Quiz Generation Error:', error.message);
        return { questions: [], error: error.message };
    }
};

/**
 * Continue a conversation with follow-up questions
 * @param {string} sessionId - Session identifier
 * @param {string} question - Follow-up question
 * @returns {Promise<Object>} - AI response
 */
const askFollowUp = async (sessionId, question) => {
    try {
        const history = conversationMemory.get(sessionId);
        
        if (!history || history.length === 0) {
            throw new Error('No conversation history found. Please start with a topic first.');
        }

        // Search for additional context if needed
        const searchResults = await searchTopic(question);
        const context = formatSearchContext(searchResults);

        const followUpPrompt = `
ADDITIONAL SEARCH RESULTS:
${context}

CONVERSATION HISTORY:
${history.map(h => `${h.role}: ${h.content}`).join('\n')}

FOLLOW-UP QUESTION: ${question}

Answer this follow-up question using ONLY the search results and conversation history. If you cannot answer from this information, say so.`;

        const answer = await callGeminiWithRetry(CS_PROFESSOR_INSTRUCTION + '\n\n' + followUpPrompt);

        // Update memory
        history.push(
            { role: 'user', content: question },
            { role: 'assistant', content: answer }
        );

        return {
            success: true,
            sessionId,
            question,
            answer,
            sources: searchResults.map(r => ({ title: r.title, url: r.url })),
        };

    } catch (error) {
        console.error('❌ Follow-up Error:', error.message);
        throw new Error(`Failed to answer follow-up: ${error.message}`);
    }
};

/**
 * Clear conversation history for a session
 * @param {string} sessionId - Session to clear
 */
const clearMemory = (sessionId) => {
    conversationMemory.delete(sessionId);
    console.log(`🗑️  Memory cleared for session: ${sessionId}`);
};

/**
 * Get conversation history for a session
 * @param {string} sessionId - Session identifier
 * @returns {Array} - Conversation history
 */
const getHistory = (sessionId) => {
    return conversationMemory.get(sessionId) || [];
};

module.exports = {
    generateLesson,
    generateQuiz,
    askFollowUp,
    clearMemory,
    getHistory,
};
