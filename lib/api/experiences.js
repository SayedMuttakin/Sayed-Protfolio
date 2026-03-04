const db = require('../db');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Setup multer for icon uploads
const uploadsDir = path.join(__dirname, '..', '..', 'public', 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadsDir),
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'exp-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        const allowed = /jpeg|jpg|png|gif|webp|svg/;
        const ext = allowed.test(path.extname(file.originalname).toLowerCase());
        const mime = allowed.test(file.mimetype);
        if (ext && mime) return cb(null, true);
        cb(new Error('Only image files are allowed'));
    }
});

function setupExperienceRoutes(app, authMiddleware) {
    // Public: Get all experiences
    app.get('/api/experiences', (req, res) => {
        try {
            const experiences = db.prepare('SELECT * FROM experiences ORDER BY sort_order ASC').all();
            res.json(experiences);
        } catch (err) {
            console.error('Get experiences error:', err);
            res.status(500).json({ error: 'Server error' });
        }
    });

    // Admin: Create experience
    app.post('/api/admin/experiences', authMiddleware, upload.single('icon'), (req, res) => {
        try {
            const { title, description, link, sort_order } = req.body;
            const icon = req.file ? '/uploads/' + req.file.filename : '';

            const result = db.prepare(
                'INSERT INTO experiences (title, description, icon, link, sort_order) VALUES (?, ?, ?, ?, ?)'
            ).run(title, description, icon, link || '#', parseInt(sort_order) || 0);

            const experience = db.prepare('SELECT * FROM experiences WHERE id = ?').get(result.lastInsertRowid);
            res.status(201).json(experience);
        } catch (err) {
            console.error('Create experience error:', err);
            res.status(500).json({ error: 'Server error' });
        }
    });

    // Admin: Update experience
    app.put('/api/admin/experiences/:id', authMiddleware, upload.single('icon'), (req, res) => {
        try {
            const { id } = req.params;
            const { title, description, link, sort_order } = req.body;

            const existing = db.prepare('SELECT * FROM experiences WHERE id = ?').get(id);
            if (!existing) return res.status(404).json({ error: 'Experience not found' });

            let icon = existing.icon;
            if (req.file) {
                icon = '/uploads/' + req.file.filename;
                if (existing.icon && existing.icon.startsWith('/uploads/')) {
                    const oldPath = path.join(__dirname, '..', '..', 'public', existing.icon);
                    if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
                }
            }

            db.prepare(
                'UPDATE experiences SET title = ?, description = ?, icon = ?, link = ?, sort_order = ? WHERE id = ?'
            ).run(title || existing.title, description || existing.description, icon, link || existing.link, parseInt(sort_order) || existing.sort_order, id);

            const experience = db.prepare('SELECT * FROM experiences WHERE id = ?').get(id);
            res.json(experience);
        } catch (err) {
            console.error('Update experience error:', err);
            res.status(500).json({ error: 'Server error' });
        }
    });

    // Admin: Delete experience
    app.delete('/api/admin/experiences/:id', authMiddleware, (req, res) => {
        try {
            const { id } = req.params;
            const existing = db.prepare('SELECT * FROM experiences WHERE id = ?').get(id);
            if (!existing) return res.status(404).json({ error: 'Experience not found' });

            if (existing.icon && existing.icon.startsWith('/uploads/')) {
                const imgPath = path.join(__dirname, '..', '..', 'public', existing.icon);
                if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
            }

            db.prepare('DELETE FROM experiences WHERE id = ?').run(id);
            res.json({ message: 'Experience deleted' });
        } catch (err) {
            console.error('Delete experience error:', err);
            res.status(500).json({ error: 'Server error' });
        }
    });
}

module.exports = { setupExperienceRoutes };
