const express = require('express');
const fs = require('fs');
const bodyParser = require('body-parser');
const app = express();

app.use(bodyParser.json());
app.use(express.static('./')); // Serves your HTML/CSS files

const DATA_FILE = 'users.txt';

// --- REGISTER LOGIC ---
app.post('/register', (req, res) => {
    const { username, password, role } = req.body;
    const users = fs.readFileSync(DATA_FILE, 'utf8').split('\n');

    if (users.some(line => line.split(',')[0] === username)) {
        return res.status(400).send('User already exists');
    }

    fs.appendFileSync(DATA_FILE, `\n${username},${password},${role}`);
    res.send('Registration successful');
});

// --- LOGIN LOGIC ---
app.post('/login', (req, res) => {
    const { username, password } = req.body;
    const users = fs.readFileSync(DATA_FILE, 'utf8').split('\n');

    const userMatch = users.find(line => {
        const [u, p, r] = line.split(',');
        return u === username && p === password;
    });

    if (userMatch) {
        const [u, p, r] = userMatch.split(',');
        res.json({ username: u, role: r });
    } else {
        res.status(401).send('Invalid credentials');
    }
});

app.listen(3000, () => console.log('Server running at http://localhost:3000'));