// insecure-upload.js  -  NO security controls (for demonstration only!)
// Run:  node task2-upload/insecure-upload.js     then open http://localhost:4000
const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const PUBLIC_UPLOADS = path.join(__dirname, 'public', 'uploads');
fs.mkdirSync(PUBLIC_UPLOADS, { recursive: true });

// ❌ keeps the user's original filename, no type check, no size limit
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, PUBLIC_UPLOADS),
  filename: (req, file, cb) => cb(null, file.originalname)
});
const upload = multer({ storage });

const app = express();
app.use(express.static(path.join(__dirname, 'public'))); // ❌ uploads folder is publicly reachable
app.get('/', (req, res) => res.redirect('/upload.html'));

app.post('/upload', upload.single('profilePicture'), (req, res) => {
  if (!req.file) return res.status(400).json({ success: false, message: 'No file' });
  res.json({ success: true, savedAs: req.file.filename, size: req.file.size, url: '/uploads/' + req.file.filename });
});

app.listen(4000, () => console.log('INSECURE upload running on http://localhost:4000'));
