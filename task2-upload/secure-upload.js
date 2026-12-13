// secure-upload.js  -  Multer + validation
// Run:  node task2-upload/secure-upload.js     then open http://localhost:4001
const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

// 1) PRIVATE folder - outside "public", never served by express.static
const PRIVATE_DIR = path.join(__dirname, '..', 'uploads_private');
fs.mkdirSync(PRIVATE_DIR, { recursive: true });

// 2) Whitelist of allowed types  (MIME type -> safe extension we choose ourselves)
const ALLOWED_TYPES = { 'image/jpeg': '.jpg', 'image/png': '.png' };
const ALLOWED_EXT = ['.jpg', '.jpeg', '.png'];
const MAX_SIZE = 2 * 1024 * 1024; // 2 MB

// 3) Controlled, unique filename: random UUID + extension chosen by US (never the user's name)
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, PRIVATE_DIR),
  filename: (req, file, cb) => cb(null, crypto.randomUUID() + ALLOWED_TYPES[file.mimetype])
});

// 4) File filter: runs BEFORE the file is saved
function fileFilter(req, file, cb) {
  const ext = path.extname(file.originalname).toLowerCase();
  if (!ALLOWED_TYPES[file.mimetype] || !ALLOWED_EXT.includes(ext)) {
    return cb(new Error('INVALID_TYPE'));
  }
  cb(null, true);
}

// 5) Size limit + only one file per request
const upload = multer({ storage, fileFilter, limits: { fileSize: MAX_SIZE, files: 1 } });

// 6) Extra check: look at the real first bytes ("magic numbers") of the saved file
function hasRealImageSignature(filePath) {
  const buf = Buffer.alloc(8);
  const fd = fs.openSync(filePath, 'r');
  fs.readSync(fd, buf, 0, 8, 0);
  fs.closeSync(fd);
  const isPng = buf.equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  const isJpg = buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  return isPng || isJpg;
}

const app = express();
app.use(express.static(path.join(__dirname, 'public'))); // only upload.html lives here
app.get('/', (req, res) => res.redirect('/upload.html'));

app.post('/upload', upload.single('profilePicture'), (req, res) => {
  if (!req.file) return res.status(400).json({ success: false, message: 'No file received' });

  if (!hasRealImageSignature(req.file.path)) {
    fs.unlinkSync(req.file.path); // delete the fake image
    return res.status(400).json({ success: false, message: 'File content is not a real JPG/PNG image' });
  }
  console.log('[UPLOAD OK]', req.file.originalname, '->', req.file.filename, req.file.size, 'bytes');
  res.json({ success: true, message: 'Upload successful', savedAs: req.file.filename,
             size: req.file.size, url: '/profile-picture/' + req.file.filename });
});

// 7) Controlled access: files are served only through this route, with a strict filename pattern.
//    (In the full CampusConnect app, add a login check here so only the owner can view the file.)
app.get('/profile-picture/:name', (req, res) => {
  if (!/^[a-f0-9-]{36}\.(jpg|png)$/.test(req.params.name)) {
    return res.status(400).json({ success: false, message: 'Invalid file name' });
  }
  res.sendFile(req.params.name, { root: PRIVATE_DIR, headers: { 'X-Content-Type-Options': 'nosniff' } },
    (err) => { if (err && !res.headersSent) res.status(404).json({ success: false, message: 'Not found' }); });
});

// 8) Error handler: clean messages instead of stack traces
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE')
      return res.status(413).json({ success: false, message: 'File too large. Maximum allowed size is 2 MB' });
    return res.status(400).json({ success: false, message: 'Upload error: ' + err.code });
  }
  if (err.message === 'INVALID_TYPE')
    return res.status(415).json({ success: false, message: 'Only JPG and PNG images are allowed' });
  console.error(err);
  res.status(500).json({ success: false, message: 'Server error' });
});

app.listen(4001, () => console.log('SECURE upload running on http://localhost:4001'));
