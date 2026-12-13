// insecure-login.js  -  VULNERABLE to SQL Injection (for demonstration only!)
// Run:  node task1-login/insecure-login.js     then open http://localhost:3000
const express = require('express');
const path = require('path');
const db = require('./db');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.get('/', (req, res) => res.redirect('/login.html'));

app.post('/login', (req, res) => {
  const { username, password } = req.body;

  // ❌ VULNERABLE: user input is glued directly into the SQL text
  const query = `SELECT * FROM users WHERE username = '${username}' AND password = '${password}'`;
  console.log('[INSECURE] Query sent to database:', query);

  db.get(query, (err, row) => {
    if (err) return res.status(500).json({ success: false, error: err.message, query });
    if (!row) return res.status(401).json({ success: false, message: 'Invalid credentials', query });
    res.json({ success: true, message: `Welcome ${row.full_name}!`, loggedInAs: row.username, query });
  });
});

app.listen(3000, () => console.log('INSECURE login running on http://localhost:3000'));
