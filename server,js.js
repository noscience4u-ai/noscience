const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public')); // Serve frontend files

// Data files paths
const QUESTIONS_FILE = path.join(__dirname, 'data', 'questions.json');
const BLOCKED_NUMBERS_FILE = path.join(__dirname, 'data', 'blockedNumbers.json');
const RESULTS_FILE = path.join(__dirname, 'data', 'results.json');

// Ensure data directory exists
const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir);
}

// Helper functions to read/write data
function readJSONFile(filePath, defaultData = []) {
    try {
        if (fs.existsSync(filePath)) {
            return JSON.parse(fs.readFileSync(filePath, 'utf8'));
        }
    } catch (error) {
        console.error(`Error reading ${filePath}:`, error);
    }
    return defaultData;
}

function writeJSONFile(filePath, data) {
    try {
        fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
        return true;
    } catch (error) {
        console.error(`Error writing ${filePath}:`, error);
        return false;
    }
}

// API Routes

// Get all questions
app.get('/api/questions', (req, res) => {
    const questions = readJSONFile(QUESTIONS_FILE);
    res.json(questions);
});

// Add new question (admin only)
app.post('/api/questions', (req, res) => {
    const { text, options, correctAnswer, category } = req.body;
    
    if (!text || !options || correctAnswer === undefined) {
        return res.status(400).json({ error: 'Missing required fields' });
    }
    
    const questions = readJSONFile(QUESTIONS_FILE);
    const newQuestion = {
        id: questions.length > 0 ? Math.max(...questions.map(q => q.id)) + 1 : 1,
        text,
        options,
        correctAnswer,
        category: category || 'General'
    };
    
    questions.push(newQuestion);
    
    if (writeJSONFile(QUESTIONS_FILE, questions)) {
        res.json({ success: true, question: newQuestion });
    } else {
        res.status(500).json({ error: 'Failed to save question' });
    }
});

// Check if phone number is blocked
app.post('/api/check-phone', (req, res) => {
    const { phone } = req.body;
    
    if (!phone) {
        return res.status(400).json({ error: 'Phone number is required' });
    }
    
    const blockedNumbers = readJSONFile(BLOCKED_NUMBERS_FILE);
    const isBlocked = blockedNumbers.includes(phone);
    
    res.json({ blocked: isBlocked });
});

// Block a phone number (admin only)
app.post('/api/block-phone', (req, res) => {
    const { phone } = req.body;
    
    if (!phone) {
        return res.status(400).json({ error: 'Phone number is required' });
    }
    
    const blockedNumbers = readJSONFile(BLOCKED_NUMBERS_FILE);
    
    if (!blockedNumbers.includes(phone)) {
        blockedNumbers.push(phone);
        
        if (writeJSONFile(BLOCKED_NUMBERS_FILE, blockedNumbers)) {
            res.json({ success: true, message: `Phone number ${phone} blocked successfully` });
        } else {
            res.status(500).json({ error: 'Failed to block phone number' });
        }
    } else {
        res.json({ success: true, message: 'Phone number already blocked' });
    }
});

// Unblock a phone number (admin only)
app.post('/api/unblock-phone', (req, res) => {
    const { phone } = req.body;
    
    if (!phone) {
        return res.status(400).json({ error: 'Phone number is required' });
    }
    
    const blockedNumbers = readJSONFile(BLOCKED_NUMBERS_FILE);
    const index = blockedNumbers.indexOf(phone);
    
    if (index !== -1) {
        blockedNumbers.splice(index, 1);
        
        if (writeJSONFile(BLOCKED_NUMBERS_FILE, blockedNumbers)) {
            res.json({ success: true, message: `Phone number ${phone} unblocked successfully` });
        } else {
            res.status(500).json({ error: 'Failed to unblock phone number' });
        }
    } else {
        res.json({ success: true, message: 'Phone number not found in blocked list' });
    }
});

// Get all blocked numbers (admin only)
app.get('/api/blocked-numbers', (req, res) => {
    const blockedNumbers = readJSONFile(BLOCKED_NUMBERS_FILE);
    res.json(blockedNumbers);
});

// Submit test results
app.post('/api/submit-result', (req, res) => {
    const { phone, answers, score, totalQuestions, timeSpent } = req.body;
    
    if (!phone || !answers) {
        return res.status(400).json({ error: 'Phone and answers are required' });
    }
    
    const results = readJSONFile(RESULTS_FILE);
    const newResult = {
        id: results.length > 0 ? Math.max(...results.map(r => r.id)) + 1 : 1,
        phone,
        answers,
        score: score || 0,
        totalQuestions: totalQuestions || answers.length,
        timeSpent: timeSpent || 0,
        submittedAt: new Date().toISOString()
    };
    
    results.push(newResult);
    
    if (writeJSONFile(RESULTS_FILE, results)) {
        res.json({ success: true, result: newResult });
    } else {
        res.status(500).json({ error: 'Failed to save result' });
    }
});

// Get results for a phone number
app.get('/api/results/:phone', (req, res) => {
    const { phone } = req.params;
    const results = readJSONFile(RESULTS_FILE);
    const userResults = results.filter(result => result.phone === phone);
    
    res.json(userResults);
});

// Serve frontend for any other route
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});