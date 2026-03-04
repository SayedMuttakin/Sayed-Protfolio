const db = require('../db');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Setup multer for image uploads
const uploadsDir = path.join(__dirname, '..', '..', 'public', 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadsDir),
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'project-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
    fileFilter: (req, file, cb) => {
        const allowed = /jpeg|jpg|png|gif|webp|svg/;
        const ext = allowed.test(path.extname(file.originalname).toLowerCase());
        const mime = allowed.test(file.mimetype);
        if (ext && mime) return cb(null, true);
        cb(new Error('Only image files are allowed'));
    }
});

function setupProjectRoutes(app, authMiddleware) {
    // Public: Get all projects
    app.get('/api/projects', (req, res) => {
        try {
            const projects = db.prepare('SELECT * FROM projects ORDER BY sort_order ASC').all();
            res.json(projects);
        } catch (err) {
            console.error('Get projects error:', err);
            res.status(500).json({ error: 'Server error' });
        }
    });

    // Admin: Create project
    app.post('/api/admin/projects', authMiddleware, upload.single('image'), (req, res) => {
        try {
            const { title, description, link, sort_order } = req.body;
            const image = req.file ? '/uploads/' + req.file.filename : '';

            const result = db.prepare(
                'INSERT INTO projects (title, description, image, link, sort_order) VALUES (?, ?, ?, ?, ?)'
            ).run(title, description, image, link || '#', parseInt(sort_order) || 0);

            const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(result.lastInsertRowid);
            res.status(201).json(project);
        } catch (err) {
            console.error('Create project error:', err);
            res.status(500).json({ error: 'Server error' });
        }
    });

    // Admin: Update project
    app.put('/api/admin/projects/:id', authMiddleware, upload.single('image'), (req, res) => {
        try {
            const { id } = req.params;
            const { title, description, link, sort_order } = req.body;

            const existing = db.prepare('SELECT * FROM projects WHERE id = ?').get(id);
            if (!existing) return res.status(404).json({ error: 'Project not found' });

            let image = existing.image;
            if (req.file) {
                image = '/uploads/' + req.file.filename;
                // Delete old uploaded image if it exists in uploads folder
                if (existing.image && existing.image.startsWith('/uploads/')) {
                    const oldPath = path.join(__dirname, '..', '..', 'public', existing.image);
                    if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
                }
            }

            db.prepare(
                'UPDATE projects SET title = ?, description = ?, image = ?, link = ?, sort_order = ? WHERE id = ?'
            ).run(title || existing.title, description || existing.description, image, link || existing.link, parseInt(sort_order) || existing.sort_order, id);

            const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(id);
            res.json(project);
        } catch (err) {
            console.error('Update project error:', err);
            res.status(500).json({ error: 'Server error' });
        }
    });

    // Admin: Delete project
    app.delete('/api/admin/projects/:id', authMiddleware, (req, res) => {
        try {
            const { id } = req.params;
            const existing = db.prepare('SELECT * FROM projects WHERE id = ?').get(id);
            if (!existing) return res.status(404).json({ error: 'Project not found' });

            // Delete uploaded image
            if (existing.image && existing.image.startsWith('/uploads/')) {
                const imgPath = path.join(__dirname, '..', '..', 'public', existing.image);
                if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
            }

            db.prepare('DELETE FROM projects WHERE id = ?').run(id);
            res.json({ message: 'Project deleted' });
        } catch (err) {
            console.error('Delete project error:', err);
            res.status(500).json({ error: 'Server error' });
        }
    });
}

module.exports = { setupProjectRoutes };
