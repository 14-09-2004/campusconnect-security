// secure-login.js  -  protected with PARAMETERIZED (prepared) queries
// Run:  node task1-login/secure-login.js     then open http://localhost:3001
const express = require('express');
const path = require('path');
const db = require('./db');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.get('/', (req, res) => res.redirect('/login.html'));

app.post('/login', (req, res) => {
  const { username, password } = req.body;

  // Basic input validation: both must be non-empty strings
  if (typeof username !== 'string' || typeof password !== 'string' || !username || !password) {
    return res.status(400).json({ success: false, message: 'Username and password are required' });
  }

  // ✅ SECURE: the SQL text is fixed. The ? placeholders receive the values separately,
  // so the database always treats them as DATA, never as SQL code.
  const query = 'SELECT id, username, full_name FROM users WHERE username = ? AND password = ?';
  console.log('[SECURE] Query:', query, '| values:', [username, password]);

  db.get(query, [username, password], (err, row) => {
    if (err) return res.status(500).json({ success: false, message: 'Server error' });
    if (!row) return res.status(401).json({ success: false, message: 'Invalid credentials', query });
    res.json({ success: true, message: `Welcome ${row.full_name}!`, loggedInAs: row.username, query });
  });
});

app.listen(3001, () => console.log('SECURE login running on http://localhost:3001'));
