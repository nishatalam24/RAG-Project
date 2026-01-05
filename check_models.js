// require('dotenv').config();
// const axios = require('axios');

// const API_KEY = process.env.GEMINI_API_KEY;

// async function checkAvailableModels() {
//     if (!API_KEY) {
//         console.error("❌ Error: GEMINI_API_KEY is missing in .env file");
//         return;
//     }

//     console.log(`🔑 Checking models with Key: ${API_KEY.substring(0, 10)}...`);

//     try {
//         // We check the v1beta endpoint because that's where the newest models live
//         const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${API_KEY}`;
//         const response = await axios.get(url);

//         console.log("\n✅ THESE MODELS WILL WORK FOR YOU:");
//         console.log("---------------------------------");
        
//         const validModels = response.data.models
//             .filter(m => m.supportedGenerationMethods.includes("generateContent"))
//             .map(m => m.name.replace('models/', ''));

//         validModels.forEach(model => console.log(`👉 "${model}"`));

//         console.log("\n❌ THESE WILL NOT WORK (Don't use them):");
//         console.log("   - gemini-2.0-flash-lite (Limit is often 0)");
//         console.log("   - gemini-ultras (Paid only)");

//     } catch (error) {
//         console.error("❌ Failed to list models:", error.response?.data?.error?.message || error.message);
//     }
// }

// checkAvailableModels();

const axios = require('axios');
const config = require('./src/config/index');

// Simple In-Memory History (Reset when server restarts)
const conversationMemory = new Map();

/**
 * 1. INTERNAL SEARCH FUNCTION (No extra file needed)
 * Uses Tavily API to find real CS info
 */
const searchTavily = async (query) => {
    try {
        console.log(`🔍 Searching Tavily for: "${query}"...`);
        const response = await axios.post('https://api.tavily.com/search', {
            api_key: config.tavilyApiKey,
            query: query,
            search_depth: "basic",
            max_results: config.search.maxResults,
            include_answer: false,
            include_raw_content: false
        });
        
        // Format results into a single string for Gemini
        return response.data.results
            .map(r => `[Source: ${r.title}](${r.url})\n"${r.content}"`)
            .join('\n\n');
    } catch (error) {
        console.error("⚠️ Search failed:", error.message);
        return "No search results available. Answer based on general knowledge.";
    }
};

/**
 * 2. GEMINI API CALL (Fixed for Free Tier & v1beta)
 */
const callGemini = async (systemInstruction, userPrompt) => {
    // ✅ FIX 1: Use v1beta for new models like 2.5-flash
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${config.ai.model}:generateContent`;

    const payload = {
        // ✅ FIX 2: Correct payload structure for System Instructions
        system_instruction: {
            parts: [{ text: systemInstruction }]
        },
        contents: [{
            role: "user",
            parts: [{ text: userPrompt }] // ✅ FIX 3: Nested parts array
        }],
        generationConfig: {
            temperature: config.ai.temperature
        }
    };

    try {
        const response = await axios.post(endpoint, payload, {
            headers: {
                'Content-Type': 'application/json',
                'x-goog-api-key': config.geminiApiKey // ✅ FIX 4: Key in header
            }
        });
        return response.data.candidates[0].content.parts[0].text;
    } catch (error) {
        // Log the REAL error message from Google
        const googleError = error.response?.data?.error;
        console.error("❌ Gemini Error:", JSON.stringify(googleError, null, 2));
        throw new Error(googleError?.message || "AI Request Failed");
    }
};

/**
 * 3. MAIN FUNCTION: Generate Lesson
 */
const generateLesson = async (sessionId, topic) => {
    // A. Get Search Context
    const context = await searchTavily(topic);

    // B. Build Prompt
    const prompt = `
    CONTEXT FROM WEB SEARCH:
    ${context}

    USER TOPIC: ${topic}

    TASK: Create a clear, beginner-friendly lesson about this topic using ONLY the context above.
    `;

    // C. Define Persona
    const instruction = "You are a helpful Computer Science Tutor. citations are required.";

    // D. Call AI
    const lesson = await callGemini(instruction, prompt);

    console.log(`✅ Lesson Generated for ${topic}`);
    return { topic, lesson };
};

module.exports = { generateLesson };


if (require.main === module) {
    (async () => {
        try {
            console.log("🚀 Starting Test Run...");
            const result = await generateLesson('test-session-1', 'Stack Data Structure');
            console.log("\n📝 FINAL OUTPUT:\n", result.lesson);
        } catch (error) {
            console.error("💥 Test Failed:", error.message);
        }
    })();
}