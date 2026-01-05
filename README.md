# 🎓 CS Learning Hub

A **RAG-based Computer Science tutoring backend** built with Node.js, Express, Gemini AI, and Tavily Search. This project demonstrates how to build an AI tutor that grounds its responses in real-time web search results to prevent hallucinations.

## 🏗️ Architecture

```
RAG/
├── server.js                 # Main entry point
├── .env                      # API keys (create from .env.example)
├── package.json
└── src/
    ├── config/
    │   └── index.js          # Configuration & environment
    ├── services/
    │   ├── index.js          # Services export
    │   ├── aiService.js      # Gemini AI + RAG logic + Quiz generation
    │   └── searchService.js  # Tavily search integration
    └── routes/
        ├── index.js          # Routes export
        ├── tutorRoutes.js    # Tutor API endpoints
        └── healthRoutes.js   # Health check endpoints
```

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure API Keys

Edit the `.env` file and add your API keys:

```env
GEMINI_API_KEY=your_gemini_api_key_here
TAVILY_API_KEY=your_tavily_api_key_here
```

**Get your keys:**
- **Gemini API Key**: [Google AI Studio](https://aistudio.google.com/apikey)
- **Tavily API Key**: [Tavily.com](https://tavily.com/)

### 3. Start the Server

```bash
npm start
```

Or with auto-reload during development:

```bash
npm run dev
```

## 📡 API Endpoints

### Health Check

```bash
# Check if server is running
curl http://localhost:3000/api/health

# Check if API keys are configured
curl http://localhost:3000/api/health/ready
```

### Generate a Lesson

```bash
curl -X POST http://localhost:3000/api/tutor/lesson \
  -H "Content-Type: application/json" \
  -d '{"topic": "Binary Search Trees"}'
```

**Response includes:**
- Detailed lesson content (grounded in search results)
- 3-question MCQ quiz
- Source citations
- Session ID for follow-up questions

### Ask Follow-up Questions

```bash
curl -X POST http://localhost:3000/api/tutor/ask \
  -H "Content-Type: application/json" \
  -d '{
    "sessionId": "your_session_id_here",
    "question": "Can you explain the time complexity in more detail?"
  }'
```

### View Conversation History

```bash
curl http://localhost:3000/api/tutor/history/your_session_id_here
```

### Clear Session

```bash
curl -X DELETE http://localhost:3000/api/tutor/session/your_session_id_here
```

## 🧪 Testing with curl

Here's a complete test workflow:

```bash
# 1. Check health
curl http://localhost:3000/api/health/ready

# 2. Generate a lesson on a CS topic
curl -X POST http://localhost:3000/api/tutor/lesson \
  -H "Content-Type: application/json" \
  -d '{"topic": "Hash Tables"}' | json_pp

# 3. Note the sessionId from the response, then ask a follow-up
curl -X POST http://localhost:3000/api/tutor/ask \
  -H "Content-Type: application/json" \
  -d '{
    "sessionId": "session_xxxxx",
    "question": "How do hash tables handle collisions?"
  }' | json_pp
```

## 🧠 Key Features

### 1. RAG (Retrieval-Augmented Generation)
- Uses Tavily API to search for real-time information
- Grounds AI responses in actual search results
- Prevents hallucinations with strict system instructions

### 2. Memory Checkpointing
- Maintains conversation history per session
- Allows contextual follow-up questions
- Auto-manages memory size (keeps last 10 exchanges)

### 3. Auto-Generated Quizzes
- Creates 3 MCQ questions after each lesson
- Questions based strictly on search results
- Includes correct answers and explanations

### 4. CS Professor Persona
- Structured explanations with key concepts
- Real-world examples when available
- Source citations for transparency

## 📚 CS Topics to Try

- "Quick Sort algorithm"
- "TCP vs UDP protocols"
- "Object-Oriented Programming principles"
- "Database normalization"
- "Recursion in programming"
- "Big O notation"
- "REST API design"
- "Machine Learning basics"

## 🔧 Configuration

Edit `src/config/index.js` to customize:

```javascript
ai: {
    model: 'gemini-2.0-flash',  // Gemini model to use
    temperature: 0.0,           // 0 for deterministic output
    maxOutputTokens: 2048,      // Response length limit
},
search: {
    maxResults: 3,              // Top N search results
    searchDepth: 'advanced',    // Tavily search depth
}
```

## 📝 Project Structure Explained

| Directory | Purpose |
|-----------|---------|
| `/src/config` | Environment configuration and API keys |
| `/src/services` | Business logic (AI, Search) |
| `/src/routes` | HTTP endpoint handlers |

This **layered architecture** separates concerns and makes the codebase scalable and maintainable.

## 🎯 Learning Outcomes

By building this project, you learn:

1. **RAG Pattern**: How to ground LLMs with external data
2. **Node.js Best Practices**: Layered architecture, async/await
3. **API Design**: RESTful endpoints with Express
4. **AI Integration**: Working with Gemini 2.0 API
5. **Search APIs**: Integrating Tavily for real-time search

## 📄 License

MIT License - Feel free to use for your MCA projects!
# RAG-Project
