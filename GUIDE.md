# CampusConnect Assignment 2 (CLO-2): Complete Beginner Guide

This guide takes you from an empty computer to a finished GitHub submission. Follow the steps in order. The project code is already written and sits in the folder next to this guide.

> **Important:** the assignment says answers must be in **your own words**. The sample answers for Part A are there to help you understand. Read them, then rewrite them in your own style before submitting.

---

## What you must submit (checklist)

| # | Item | Where it comes from |
|---|------|---------------------|
| 1 | GitHub repository link | Step 8 |
| 2 | Part A answers (Q1, Q2) | Step 2 |
| 3 | Task 1: insecure code, secure code, screenshots, explanation | Steps 4–5 |
| 4 | Task 2: code, 3 screenshots (valid, wrong type, too large), explanation | Steps 6–7 |
| 5 | Source code in the repo | the project folder |

---

## STEP 0: Install the tools (one time)

1. **Node.js (LTS version)**: download from https://nodejs.org and install with the default options.
2. **VS Code** (editor): https://code.visualstudio.com
3. **Git**: https://git-scm.com
4. A **GitHub account**: https://github.com

Check the install. Open a terminal (in VS Code: *Terminal → New Terminal*) and type:

```
node -v
npm -v
git --version
```
Each should print a version number.

## STEP 1: Set up the project

1. Unzip `campusconnect.zip` and open the `campusconnect` folder in VS Code (*File → Open Folder*).
2. In the terminal, install the libraries:
   ```
   npm install
   ```
   This reads `package.json` and installs three libraries:
   - **express**: the web server
   - **multer**: handles file uploads
   - **sqlite3**: the small database

Your folder looks like this:

```
campusconnect/
├── package.json
├── task1-login/
│   ├── db.js                 (creates the database + test users)
│   ├── insecure-login.js     (VULNERABLE, port 3000)
│   ├── secure-login.js       (FIXED, port 3001)
│   └── public/login.html     (login page)
└── task2-upload/
    ├── insecure-upload.js    (VULNERABLE, port 4000)
    ├── secure-upload.js      (FIXED, port 4001)
    └── public/upload.html    (upload page)
```

Test users created automatically: `student1 / Pass@123` and `admin / Adm!n#2024`.

---

## STEP 2: Part A: written answers (4 marks)

Put these in a Word/PDF file (or `ANSWERS.md` in the repo). Rewrite them in your own words.

### Q1. Two security measures/tools (2 marks)

**Measure 1: Parameterized (prepared) queries**
- **Purpose:** keep user input separate from SQL code, so the database treats input only as data.
- **Protects against:** SQL Injection (attacker logs in without a password, or reads or changes data).
- **Where in CampusConnect:** the login route, and every other query that uses user input (profile update, course registration, student search).

**Measure 2: Multer with upload validation (file-type whitelist, size limit, safe filenames)**
- **Purpose:** control what files users may upload and how they are stored.
- **Protects against:** malicious file upload (uploading `.html`, `.js` or `.exe` files, or disguised scripts), denial of service by huge files, path traversal and file overwrite through bad filenames.
- **Where in CampusConnect:** the profile-picture upload route.

*(Other valid choices if you prefer: Helmet for security headers, express-rate-limit for brute-force protection, bcrypt for password hashing.)*

### Q2. Applying controls to login and file upload (2 marks)

**a) Login system:** parameterized queries.
- Write the SQL once with `?` placeholders: `SELECT ... WHERE username = ? AND password = ?`.
- Pass the user's values as a separate array: `db.get(query, [username, password], callback)`.
- Also check that the inputs are non-empty strings. *(Optional extras: express-rate-limit to stop brute-force guessing, bcrypt to hash passwords.)*

**b) File upload:** use Multer, configured as follows:
| Control | How it is configured |
|---|---|
| Allow only JPG/PNG | `fileFilter` checks the MIME type **and** the extension against a whitelist |
| Size limit | `limits: { fileSize: 2 * 1024 * 1024 }` (2 MB) |
| Safe unique names | `diskStorage` with `crypto.randomUUID() + ".jpg/.png"`, so the user's filename is never used |
| Private storage | Save to `uploads_private/`, which is **outside** `public/` and not served by `express.static` |
| Real-content check | Read the first bytes of the saved file (JPG starts with `FF D8 FF`, PNG with `89 50 4E 47`) and delete it if they don't match |
| Safe error messages | An error handler returns clean JSON messages, never stack traces |

---

## STEP 3: Make a screenshot folder

Create a folder `screenshots/` inside the project. Use *Windows + Shift + S* (Windows) or *Cmd + Shift + 4* (Mac) to capture. **Make each screenshot show the browser address bar and the page result, and where possible the terminal too.**

Name them clearly, for example `01-insecure-normal-login.png`.

---

## STEP 4: Task 1: SQL Injection, insecure version (part of 3 marks)

1. Start the insecure server:
   ```
   npm run insecure-login
   ```
   You should see `INSECURE login running on http://localhost:3000`.
2. Open **http://localhost:3000** in your browser.
3. **Normal login:** Username `student1`, Password `Pass@123`. It works.
   📸 **Screenshot 1:** normal login on the insecure app.
4. **Attack A (bypass with a comment):** Username `admin' --` and Password `anything`.
   Result: you are logged in as admin **without knowing the password**.
   📸 **Screenshot 2:** the success message and the injected `query` shown in the result box.
5. **Attack B (always-true condition):** Username `x` and Password `' OR '1'='1`.
   Result: login succeeds.
   📸 **Screenshot 3:** result plus the terminal showing the `[INSECURE] Query sent to database` line.

**Why it works:** the code builds the query by gluing strings together:
```js
const query = `SELECT * FROM users WHERE username = '${username}' AND password = '${password}'`;
```
With `admin' --` the query becomes `... WHERE username = 'admin' --' AND password = 'anything'`. The `--` turns the rest of the line (the password check) into a comment. With `' OR '1'='1` the condition `'1'='1'` is always true.

Stop the server with **Ctrl + C**.

## STEP 5: Task 1: apply the fix and test (secure version)

The fix is in `secure-login.js`:
```js
const query = 'SELECT id, username, full_name FROM users WHERE username = ? AND password = ?';
db.get(query, [username, password], (err, row) => { ... });
```

1. Start it:
   ```
   npm run secure-login
   ```
   It runs on **http://localhost:3001**.
2. **Normal login** (`student1` / `Pass@123`) still works. This proves the app continues to work.
   📸 **Screenshot 4:** success on the secure app.
3. **Repeat Attack A** (`admin' --` / `anything`): **"Invalid credentials"**.
   📸 **Screenshot 5.**
4. **Repeat Attack B** (`x` / `' OR '1'='1`): **"Invalid credentials"**.
   📸 **Screenshot 6**, with the terminal showing the `[SECURE] Query:` line with `?` placeholders.

**Short explanation to write (in your own words):** *With parameterized queries the SQL statement is compiled first with `?` placeholders, and the user's values are sent separately. The database never reads the input as SQL code, so quote characters and `OR`/`--` are treated as ordinary text. The attack strings simply fail to match any user, but normal logins work as before.*

> I checked the SQL behaviour of both versions with a test database. The normal login works in both versions. `admin' --` and `' OR '1'='1` log in on the insecure query but return nothing on the parameterized one.

---

## STEP 6: Task 2: file upload, insecure version (for comparison)

1. Start it:
   ```
   npm run insecure-upload
   ```
   Open **http://localhost:4000**.
2. Create a fake bad file on your Desktop, e.g. `test.html` containing `<h1>hacked</h1>`, and upload it. It is accepted and kept under its original name, and is reachable at `http://localhost:4000/uploads/test.html`.
   📸 **Screenshot 7 (optional but impressive):** shows the dangerous file accepted.
3. Stop with Ctrl + C.

## STEP 7: Task 2: secure version and the 3 required tests

Prepare **three test files** first:

| File | How to get it |
|---|---|
| `valid.png` (or `.jpg`) | Any small image under 2 MB |
| `notes.txt` (or `script.html`) | Make any text file |
| `big.png` | An image **larger than 2 MB** (a phone photo works). Or create a fake one: in the terminal run `node -e "require('fs').writeFileSync('big.png', Buffer.alloc(3*1024*1024))"` |

Start the secure app:
```
npm run secure-upload
```
Open **http://localhost:4001**.

| Test | What to do | Expected result | Screenshot |
|---|---|---|---|
| **Valid upload** | Upload `valid.png` | `HTTP 200`, "Upload successful", the image appears, and the saved name is a random UUID | 📸 8 |
| **Wrong type** | Upload `notes.txt` | `HTTP 415`, "Only JPG and PNG images are allowed" | 📸 9 |
| **Oversized** | Upload `big.png` (3 MB) | `HTTP 413`, "File too large. Maximum allowed size is 2 MB" | 📸 10 |

**Evidence of controls (extra screenshots, worth marks):**
- 📸 **11:** VS Code showing the `uploads_private/` folder with the UUID-named file (proof of controlled names and private storage).
- 📸 **12:** try `http://localhost:4001/uploads/<filename>` in the browser. You get "Cannot GET", which proves the folder is not public.
- Optional: rename `notes.txt` to `fake.png` and upload it. The server rejects it with "File content is not a real JPG/PNG image" (magic-byte check).

**Short explanation to write (in your own words):** *The whitelist blocks scripts and executables. The size limit prevents huge files filling the disk. Random filenames stop attackers overwriting files or using names like `../../x`. Files sit outside `public/` and are served only through a route that accepts nothing but a strict filename pattern, so uploaded content can't be executed from the web root. The magic-byte check catches files whose extension has been faked.*

> Note: I could not run the Express and Multer servers in my workspace (no internet to install packages), so I checked the code syntax and the SQL logic only. Run the steps above on your computer. If anything fails, copy the exact terminal error and ask me.

---

## STEP 8: Upload to GitHub

1. On github.com click **New repository**. Name it `campusconnect-security`, keep it Public, do **not** tick "Add README", then **Create**.
2. In your VS Code terminal, inside the project folder:
   ```
   git init
   git add .
   git commit -m "CampusConnect security assignment"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/campusconnect-security.git
   git push -u origin main
   ```
   (Replace `YOUR-USERNAME`. GitHub may ask you to log in.)
3. Make sure these are in the repo: all code, `screenshots/`, your Part A answers, and a short `README.md` explaining how to run it. A `.gitignore` is included so `node_modules` and the database are not uploaded.
4. Copy the repository URL and submit it.

---

## STEP 9: Viva preparation (you must explain your work)

Practise answering these:

1. **What is SQL Injection?** Attacker input changes the meaning of an SQL query.
2. **Why do `?` placeholders stop it?** The query structure is fixed before the data arrives, so the data can never become code.
3. **Is checking the extension enough for uploads?** No. Extensions and MIME types can be faked, which is why I also check the file's first bytes.
4. **Why a random filename?** It prevents overwriting, path traversal, and attackers guessing file URLs.
5. **Why store files outside `public/`?** Anything in a public folder can be requested directly (and possibly executed or abused). Private storage with a controlled route gives me a place to add login and ownership checks.
6. **What is still missing from a real system?** Password hashing (bcrypt), sessions/authentication on the picture route, rate limiting on login, HTTPS, Helmet headers. *Mentioning this honestly shows understanding.*
7. **Which line of code is the actual fix?** `db.get(query, [username, password], ...)` with `?` in the query.

Be ready to open any file and explain it line by line. Read the comments in each `.js` file once or twice.

---

## Common problems

| Problem | Fix |
|---|---|
| `npm: command not found` | Reinstall Node.js, then reopen VS Code |
| `EADDRINUSE` (port in use) | The old server is still running. Press Ctrl + C in its terminal |
| `Cannot find module 'express'` | Run `npm install` in the project folder |
| `sqlite3` fails to install | Use Node LTS (v20 or v22) and run `npm install` again |
| Page doesn't update after code change | Stop (Ctrl + C) and start the server again |
