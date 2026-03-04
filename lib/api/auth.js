const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const db = require('../db');

const JWT_SECRET = process.env.JWT_SECRET || 'portfolio-admin-secret-key-2024';

// Middleware to verify JWT token
function authMiddleware(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Unauthorized' });
    }

    try {
        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded;
        next();
    } catch (err) {
        return res.status(401).json({ error: 'Invalid token' });
    }
}

// Setup auth routes
function setupAuthRoutes(app) {
    // Login
    app.post('/api/admin/login', (req, res) => {
        try {
            const { username, password } = req.body;

            if (!username || !password) {
                return res.status(400).json({ error: 'Username and password are required' });
            }

            const user = db.prepare('SELECT * FROM admin_users WHERE username = ?').get(username);
            if (!user) {
                return res.status(401).json({ error: 'Invalid credentials' });
            }

            const validPassword = bcrypt.compareSync(password, user.password);
            if (!validPassword) {
                return res.status(401).json({ error: 'Invalid credentials' });
            }

            const token = jwt.sign(
                { id: user.id, username: user.username },
                JWT_SECRET,
                { expiresIn: '7d' }
            );

            res.json({ token, username: user.username });
        } catch (err) {
            console.error('Login error:', err);
            res.status(500).json({ error: 'Server error' });
        }
    });

    // Verify token
    app.get('/api/admin/verify', authMiddleware, (req, res) => {
        res.json({ valid: true, username: req.user.username });
    });

    // Change password
    app.put('/api/admin/change-password', authMiddleware, (req, res) => {
        try {
            const { currentPassword, newPassword } = req.body;
            const user = db.prepare('SELECT * FROM admin_users WHERE id = ?').get(req.user.id);

            if (!bcrypt.compareSync(currentPassword, user.password)) {
                return res.status(400).json({ error: 'Current password is incorrect' });
            }

            const hashedPassword = bcrypt.hashSync(newPassword, 10);
            db.prepare('UPDATE admin_users SET password = ? WHERE id = ?').run(hashedPassword, req.user.id);

            res.json({ message: 'Password updated successfully' });
        } catch (err) {
            console.error('Change password error:', err);
            res.status(500).json({ error: 'Server error' });
        }
    });
}

module.exports = { setupAuthRoutes, authMiddleware, JWT_SECRET };
