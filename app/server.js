const express = require('express');
const fs = require('fs');
const app = express();

app.use(express.urlencoded({ extended: true }));

// Load compromised passwords into memory
const commonPasswords = fs.readFileSync('top-1000.txt', 'utf8').split('\n').map(p => p.trim());

// OWASP C6 Level 1 Password Requirements
function validatePassword(pwd) {
    if (!pwd || pwd.length < 8) return "Password must be at least 8 characters.";
    if (commonPasswords.includes(pwd)) return "Password is in the top 1000 compromised list.";
    
    const hasUpper = /[A-Z]/.test(pwd);
    const hasLower = /[a-z]/.test(pwd);
    const hasNum = /[0-9]/.test(pwd);
    const hasSpecial = /[^A-Za-z0-9]/.test(pwd);
    
    if (!(hasUpper && hasLower && hasNum && hasSpecial)) {
        return "Password requires uppercase, lowercase, number, and a special character.";
    }
    return null;
}

app.get('/', (req, res) => {
    // Requirements 1 & 5: Home page with login form, remain on failure
    res.send(`
        <h2>Login</h2>
        <form method="POST" action="/login">
            <input type="password" name="password" required />
            <button type="submit">Login</button>
        </form>
        ${req.query.err ? `<p style="color:red">${req.query.err}</p>` : ''}
    `);
});

app.post('/login', (req, res) => {
    const pwd = req.body.password;
    const err = validatePassword(pwd);
    
    if (err) {
        return res.redirect('/?err=' + encodeURIComponent(err));
    }
    
    // Requirement 6: Welcome page displaying password and logout
    res.send(`
        <h2>Welcome!</h2>
        <p>Your accepted password: ${pwd}</p>
        <form method="GET" action="/">
            <button type="submit">Logout</button>
        </form>
    `);
});

app.listen(3000, () => console.log('Server running on port 3000'));