/**
 * CS Curriculum - Structured Learning Path
 * Defines chapters, topics, and learning progression
 */

const CS_CURRICULUM = {
    name: "Computer Science Fundamentals",
    description: "A complete CS course from basics to advanced",
    chapters: [
        {
            id: 1,
            title: "Introduction to Computer Science",
            topics: ["What is Computer Science", "History of Computing", "Applications of CS"],
            duration: "1 hour",
            objectives: ["Understand what CS is", "Know the history", "Identify CS applications"]
        },
        {
            id: 2,
            title: "Number Systems & Binary",
            topics: ["Binary Numbers", "Decimal to Binary", "Hexadecimal", "Octal"],
            duration: "2 hours",
            objectives: ["Convert between number systems", "Understand binary arithmetic"]
        },
        {
            id: 3,
            title: "Data Representation",
            topics: ["ASCII", "Unicode", "Images", "Sound", "Video representation"],
            duration: "2 hours",
            objectives: ["Understand how data is stored", "Know encoding schemes"]
        },
        {
            id: 4,
            title: "Boolean Logic & Gates",
            topics: ["AND", "OR", "NOT", "XOR", "Logic Gates", "Truth Tables"],
            duration: "2 hours",
            objectives: ["Understand Boolean algebra", "Create truth tables"]
        },
        {
            id: 5,
            title: "Computer Architecture",
            topics: ["CPU", "Memory", "Input/Output", "Von Neumann Architecture", "Fetch-Decode-Execute"],
            duration: "3 hours",
            objectives: ["Understand how computers work", "Know CPU components"]
        },
        {
            id: 6,
            title: "Programming Fundamentals",
            topics: ["Variables", "Data Types", "Operators", "Input/Output"],
            duration: "3 hours",
            objectives: ["Write basic programs", "Understand variables and types"]
        },
        {
            id: 7,
            title: "Control Structures",
            topics: ["If-Else", "Switch", "Loops - For", "While", "Do-While"],
            duration: "3 hours",
            objectives: ["Use conditional statements", "Implement loops"]
        },
        {
            id: 8,
            title: "Functions & Procedures",
            topics: ["Functions", "Parameters", "Return Values", "Scope", "Recursion"],
            duration: "3 hours",
            objectives: ["Create reusable functions", "Understand recursion"]
        },
        {
            id: 9,
            title: "Arrays & Strings",
            topics: ["Arrays", "1D Arrays", "2D Arrays", "Strings", "String Operations"],
            duration: "3 hours",
            objectives: ["Work with arrays", "Manipulate strings"]
        },
        {
            id: 10,
            title: "Data Structures - Linear",
            topics: ["Stack", "Queue", "Linked List", "Operations", "Applications"],
            duration: "4 hours",
            objectives: ["Implement stacks and queues", "Understand linked lists"]
        },
        {
            id: 11,
            title: "Data Structures - Non-Linear",
            topics: ["Trees", "Binary Trees", "BST", "Graphs", "Graph Representations"],
            duration: "4 hours",
            objectives: ["Understand tree structures", "Work with graphs"]
        },
        {
            id: 12,
            title: "Searching Algorithms",
            topics: ["Linear Search", "Binary Search", "Time Complexity", "Comparison"],
            duration: "2 hours",
            objectives: ["Implement search algorithms", "Analyze efficiency"]
        },
        {
            id: 13,
            title: "Sorting Algorithms",
            topics: ["Bubble Sort", "Selection Sort", "Insertion Sort", "Merge Sort", "Quick Sort"],
            duration: "4 hours",
            objectives: ["Implement sorting algorithms", "Compare complexities"]
        },
        {
            id: 14,
            title: "Algorithm Complexity",
            topics: ["Big O Notation", "Time Complexity", "Space Complexity", "Best/Worst/Average Case"],
            duration: "3 hours",
            objectives: ["Analyze algorithm efficiency", "Use Big O notation"]
        },
        {
            id: 15,
            title: "Object-Oriented Programming",
            topics: ["Classes", "Objects", "Encapsulation", "Inheritance", "Polymorphism", "Abstraction"],
            duration: "5 hours",
            objectives: ["Design OOP solutions", "Apply OOP principles"]
        },
        {
            id: 16,
            title: "Database Fundamentals",
            topics: ["DBMS", "Relational Databases", "SQL Basics", "Normalization", "ER Diagrams"],
            duration: "4 hours",
            objectives: ["Design databases", "Write SQL queries"]
        },
        {
            id: 17,
            title: "Operating Systems",
            topics: ["OS Functions", "Process Management", "Memory Management", "File Systems"],
            duration: "4 hours",
            objectives: ["Understand OS concepts", "Know process scheduling"]
        },
        {
            id: 18,
            title: "Computer Networks",
            topics: ["Network Types", "OSI Model", "TCP/IP", "Protocols", "IP Addressing"],
            duration: "4 hours",
            objectives: ["Understand networking", "Know protocols"]
        },
        {
            id: 19,
            title: "Cybersecurity Basics",
            topics: ["Threats", "Encryption", "Authentication", "Firewalls", "Best Practices"],
            duration: "3 hours",
            objectives: ["Understand security concepts", "Apply security measures"]
        },
        {
            id: 20,
            title: "Software Engineering",
            topics: ["SDLC", "Agile", "Testing", "Version Control", "Documentation"],
            duration: "4 hours",
            objectives: ["Understand software development", "Apply SE principles"]
        }
    ]
};

/**
 * Get total chapters count
 */
const getTotalChapters = () => CS_CURRICULUM.chapters.length;

/**
 * Get chapter by ID
 */
const getChapter = (chapterId) => {
    return CS_CURRICULUM.chapters.find(ch => ch.id === chapterId);
};

/**
 * Get next chapter
 */
const getNextChapter = (currentChapterId) => {
    const nextId = currentChapterId + 1;
    if (nextId <= getTotalChapters()) {
        return getChapter(nextId);
    }
    return null; // Course completed
};

/**
 * Get previous chapter
 */
const getPreviousChapter = (currentChapterId) => {
    const prevId = currentChapterId - 1;
    if (prevId >= 1) {
        return getChapter(prevId);
    }
    return null;
};

/**
 * Get curriculum overview
 */
const getCurriculumOverview = () => {
    return {
        name: CS_CURRICULUM.name,
        description: CS_CURRICULUM.description,
        totalChapters: getTotalChapters(),
        chapters: CS_CURRICULUM.chapters.map(ch => ({
            id: ch.id,
            title: ch.title,
            duration: ch.duration
        }))
    };
};

/**
 * Format chapter for display
 */
const formatChapterInfo = (chapter) => {
    if (!chapter) return null;
    return `
📖 Chapter ${chapter.id}: ${chapter.title}
⏱️ Duration: ${chapter.duration}
📚 Topics: ${chapter.topics.join(', ')}
🎯 Objectives: 
${chapter.objectives.map(obj => `   • ${obj}`).join('\n')}
`;
};

module.exports = {
    CS_CURRICULUM,
    getTotalChapters,
    getChapter,
    getNextChapter,
    getPreviousChapter,
    getCurriculumOverview,
    formatChapterInfo
};
