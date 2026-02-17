const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = 3000;
const DB_FILE = 'database.json';
const QUOTES_FILE = 'quotes.txt';

app.use(express.json());
app.use(express.static(__dirname));
app.use(cors());

// --- LOAD DATABASE ---
let db = { users: [], settings: { adminPassword: 'mambapromax' } };
if (fs.existsSync(DB_FILE)) {
    db = JSON.parse(fs.readFileSync(DB_FILE));
} else {
    fs.writeFileSync(DB_FILE, JSON.stringify(db));
}

// --- LOAD QUOTES FROM TXT FILE ---
let quotesData = {
    themes: [],
    quotes: {},
    continuations: {},
    blends: {},
    authors: {}
};

function loadQuotesFromFile() {
    if (!fs.existsSync(QUOTES_FILE)) {
        console.log('quotes.txt not found, creating empty file...');
        fs.writeFileSync(QUOTES_FILE, '[THEMES]\n[QUOTES]\n[CONTINUATIONS]\n[BLENDS]\n[AUTHORS]');
        return;
    }

    let content = fs.readFileSync(QUOTES_FILE, 'utf8');
    
    // Fix common encoding issues
    content = content.replace(/­¤ī╣/g, '🌹')
                     .replace(/­¤ī¦’ĖÅ/g, '🌧️')
                     .replace(/­¤īæ/g, '🌑')
                     .replace(/Ō£©/g, '✨')
                     .replace(/­¤ŚĪ’ĖÅ/g, '🗡️')
                     .replace(/­¤”ü/g, '🦁')
                     .replace(/­¤Æö/g, '💔')
                     .replace(/­¤īś/g, '🌘')
                     .replace(/ŌØż’ĖÅŌĆŹ­¤®╣/g, '❤️‍🩹')
                     .replace(/­¤ĢŖ’ĖÅ/g, '🕊️')
                     .replace(/­¤ÖÅ/g, '🙏')
                     .replace(/­¤żŹ/g, '🤍')
                     .replace(/­¤Åö’ĖÅ/g, '🏔️')
                     .replace(/­¤öź/g, '🔥')
                     .replace(/­¤øĪ’ĖÅ/g, '🛡️')
                     .replace(/­¤Åå/g, '🏆')
                     .replace(/­¤ÆĪ/g, '💡')
                     .replace(/­¤Æ╝/g, '💼')
                     .replace(/ŌÜĪ/g, '⚡')
                     .replace(/­¤ÜĆ/g, '🚀')
                     .replace(/­¤”ē/g, '🦉')
                     .replace(/­¤ÆŁ/g, '💭')
                     .replace(/­¤ī▒/g, '🌱')
                     .replace(/­¤ī┐/g, '🌿')
                     .replace(/ŌÅ│/g, '⏳')
                     .replace(/Ōśü’ĖÅ/g, '☁️')
                     .replace(/ŌŁÉ/g, '⭐')
                     .replace(/­¤īĆ/g, '🌀')
                     .replace(/ŌÜ¢’ĖÅ/g, '⚖️')
                     .replace(/­¤īŠ/g, '🌾')
                     .replace(/Ōł×/g, '∞')
                     .replace(/­¤īī/g, '🌌')
                     .replace(/­¤”ŗ/g, '🦋')
                     .replace(/­¤ō£/g, '📜')
                     .replace(/­¤ĢŖ’ĖÅ/g, '🕊️')
                     .replace(/­¤īŖ/g, '🌊')
                     .replace(/­¤ī│/g, '🌳')
                     .replace(/­¤żØ/g, '🤝')
                     .replace(/­¤Ä©/g, '🎨')
                     .replace(/­¤öĢ/g, '🔕')
                     .replace(/­¤öÄ/g, '🔎')
                     .replace(/­¤ō¢/g, '📖')
                     .replace(/­¤öä/g, '🔄')
                     .replace(/­¤īż’ĖÅ/g, '🌤️')
                     .replace(/­¤Ģ»’ĖÅ/g, '🕯️')
                     .replace(/ŌĆ”/g, '…');

    const lines = content.split('\n');
    
    let currentSection = null;
    
    lines.forEach(line => {
        line = line.trim();
        if (!line || line.startsWith('---')) return;
        
        if (line.startsWith('[') && line.endsWith(']')) {
            currentSection = line.slice(1, -1);
            return;
        }
        
        try {
            if (currentSection === 'THEMES' && line.includes('|')) {
                const parts = line.split('|');
                if (parts.length >= 4) {
                    const [id, icon, label, category] = parts;
                    quotesData.themes.push({ id, icon, label, category });
                }
            }
            
            else if (currentSection === 'QUOTES' && line.includes('||')) {
                const [themeId, quote] = line.split('||');
                if (!quotesData.quotes[themeId]) quotesData.quotes[themeId] = [];
                quotesData.quotes[themeId].push(quote);
            }
            
            else if (currentSection === 'CONTINUATIONS' && line.includes('||')) {
                const [themeId, continuation] = line.split('||');
                if (!quotesData.continuations[themeId]) quotesData.continuations[themeId] = [];
                quotesData.continuations[themeId].push(continuation);
            }
            
            else if (currentSection === 'BLENDS' && line.includes('||')) {
                const [blendKey, quote] = line.split('||');
                if (!quotesData.blends[blendKey]) quotesData.blends[blendKey] = [];
                quotesData.blends[blendKey].push(quote);
            }
            
            else if (currentSection === 'AUTHORS' && line.includes('||')) {
                const [quoteText, author] = line.split('||');
                quotesData.authors[quoteText] = author;
            }
        } catch (e) {
            console.log('Error parsing line:', line);
        }
    });
    
    console.log(`Loaded ${Object.keys(quotesData.quotes).length} quote categories`);
    console.log(`Loaded ${Object.keys(quotesData.blends).length} blend categories`);
    console.log(`Loaded ${quotesData.themes.length} themes`);
}

// Load quotes on startup
loadQuotesFromFile();

// API endpoint to get quotes data
app.get('/api/quotes', (req, res) => {
    res.json(quotesData);
});

const saveDb = () => fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));

// --- API ROUTES ---
app.post('/api/register', (req, res) => {
    const { username, password } = req.body;
    if (db.users.find(u => u.username === username)) {
        return res.status(400).json({ error: "Username taken" });
    }
    
    const newUser = {
        username,
        password,
        joinedAt: Date.now(),
        generationCount: 0,
        lastActive: Date.now()
    };
    
    db.users.push(newUser);
    saveDb();
    io.emit('stats_update', getStats());
    res.json(newUser);
});

app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    const user = db.users.find(u => u.username === username && u.password === password);
    
    if (!user) return res.status(401).json({ error: "Invalid credentials" });
    
    user.lastActive = Date.now();
    saveDb();
    io.emit('stats_update', getStats());
    res.json(user);
});

app.post('/api/quote', (req, res) => {
    const { username } = req.body;
    const user = db.users.find(u => u.username === username);
    
    if (user) {
        user.generationCount = (user.generationCount || 0) + 1;
        user.lastActive = Date.now();
        saveDb();
        io.emit('stats_update', getStats());
        res.json(user);
    } else {
        res.status(404).json({ error: "User not found" });
    }
});

// NEW: Admin authentication endpoint
app.post('/api/admin/auth', (req, res) => {
    const { password } = req.body;
    const adminPassword = db.settings?.adminPassword || 'mambapromax';
    
    if (password === adminPassword) {
        res.json({ success: true });
    } else {
        res.status(401).json({ error: "Invalid admin password" });
    }
});

app.get('/api/admin', (req, res) => {
    // Return users without passwords for security
    const safeUsers = db.users.map(({ password, ...user }) => user);
    res.json({ users: safeUsers, stats: getStats() });
});

// --- REAL-TIME STATS ---
function getStats() {
    const totalQuotes = db.users.reduce((acc, u) => acc + (u.generationCount || 0), 0);
    const online = io.engine.clientsCount;
    return { online, totalQuotes, totalUsers: db.users.length };
}

io.on('connection', (socket) => {
    socket.emit('stats_update', getStats());
    socket.on('disconnect', () => {
        io.emit('stats_update', getStats());
    });
});

server.listen(PORT, () => {
    console.log(`EchoVerse running at http://localhost:${PORT}`);
});