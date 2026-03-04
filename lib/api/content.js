const db = require('../db');

function setupContentRoutes(app, authMiddleware) {
    // ==================== BANNER ====================
    app.get('/api/banner', (req, res) => {
        try {
            const banner = db.prepare('SELECT * FROM banner WHERE id = 1').get();
            if (banner) banner.titles = JSON.parse(banner.titles);
            res.json(banner || {});
        } catch (err) {
            console.error('Get banner error:', err);
            res.status(500).json({ error: 'Server error' });
        }
    });

    app.put('/api/admin/banner', authMiddleware, (req, res) => {
        try {
            const { name, titles, subtitle, heading, tagline, company, bio } = req.body;
            const titlesJson = Array.isArray(titles) ? JSON.stringify(titles) : titles;

            db.prepare(
                'UPDATE banner SET name = ?, titles = ?, subtitle = ?, heading = ?, tagline = ?, company = ?, bio = ? WHERE id = 1'
            ).run(name, titlesJson, subtitle, heading, tagline, company, bio);

            const banner = db.prepare('SELECT * FROM banner WHERE id = 1').get();
            banner.titles = JSON.parse(banner.titles);
            res.json(banner);
        } catch (err) {
            console.error('Update banner error:', err);
            res.status(500).json({ error: 'Server error' });
        }
    });

    // ==================== ABOUT ====================
    app.get('/api/about', (req, res) => {
        try {
            const about = db.prepare('SELECT * FROM about WHERE id = 1').get();
            res.json(about || {});
        } catch (err) {
            console.error('Get about error:', err);
            res.status(500).json({ error: 'Server error' });
        }
    });

    app.put('/api/admin/about', authMiddleware, (req, res) => {
        try {
            const { main_text, sub_text } = req.body;
            db.prepare('UPDATE about SET main_text = ?, sub_text = ? WHERE id = 1').run(main_text, sub_text);
            const about = db.prepare('SELECT * FROM about WHERE id = 1').get();
            res.json(about);
        } catch (err) {
            console.error('Update about error:', err);
            res.status(500).json({ error: 'Server error' });
        }
    });

    // ==================== PRICING ====================
    app.get('/api/pricing', (req, res) => {
        try {
            const pricing = db.prepare('SELECT * FROM pricing ORDER BY sort_order ASC').all();
            pricing.forEach(p => { p.features = JSON.parse(p.features); });
            res.json(pricing);
        } catch (err) {
            console.error('Get pricing error:', err);
            res.status(500).json({ error: 'Server error' });
        }
    });

    app.post('/api/admin/pricing', authMiddleware, (req, res) => {
        try {
            const { name, price, period, description, features, highlighted, badge, cta_text, sort_order } = req.body;
            const featuresJson = Array.isArray(features) ? JSON.stringify(features) : features;

            const result = db.prepare(
                'INSERT INTO pricing (name, price, period, description, features, highlighted, badge, cta_text, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
            ).run(name, price, period || 'per project', description, featuresJson, highlighted ? 1 : 0, badge || '', cta_text || 'Get Started', parseInt(sort_order) || 0);

            const plan = db.prepare('SELECT * FROM pricing WHERE id = ?').get(result.lastInsertRowid);
            plan.features = JSON.parse(plan.features);
            res.status(201).json(plan);
        } catch (err) {
            console.error('Create pricing error:', err);
            res.status(500).json({ error: 'Server error' });
        }
    });

    app.put('/api/admin/pricing/:id', authMiddleware, (req, res) => {
        try {
            const { id } = req.params;
            const { name, price, period, description, features, highlighted, badge, cta_text, sort_order } = req.body;

            const existing = db.prepare('SELECT * FROM pricing WHERE id = ?').get(id);
            if (!existing) return res.status(404).json({ error: 'Plan not found' });

            const featuresJson = Array.isArray(features) ? JSON.stringify(features) : (features || existing.features);

            db.prepare(
                'UPDATE pricing SET name = ?, price = ?, period = ?, description = ?, features = ?, highlighted = ?, badge = ?, cta_text = ?, sort_order = ? WHERE id = ?'
            ).run(
                name || existing.name, price || existing.price, period || existing.period,
                description || existing.description, featuresJson,
                highlighted !== undefined ? (highlighted ? 1 : 0) : existing.highlighted,
                badge !== undefined ? badge : existing.badge,
                cta_text || existing.cta_text, parseInt(sort_order) || existing.sort_order, id
            );

            const plan = db.prepare('SELECT * FROM pricing WHERE id = ?').get(id);
            plan.features = JSON.parse(plan.features);
            res.json(plan);
        } catch (err) {
            console.error('Update pricing error:', err);
            res.status(500).json({ error: 'Server error' });
        }
    });

    app.delete('/api/admin/pricing/:id', authMiddleware, (req, res) => {
        try {
            const { id } = req.params;
            const existing = db.prepare('SELECT * FROM pricing WHERE id = ?').get(id);
            if (!existing) return res.status(404).json({ error: 'Plan not found' });

            db.prepare('DELETE FROM pricing WHERE id = ?').run(id);
            res.json({ message: 'Plan deleted' });
        } catch (err) {
            console.error('Delete pricing error:', err);
            res.status(500).json({ error: 'Server error' });
        }
    });

    // ==================== CONTACT ====================
    app.get('/api/contact', (req, res) => {
        try {
            const contact = db.prepare('SELECT * FROM contact WHERE id = 1').get();
            res.json(contact || {});
        } catch (err) {
            console.error('Get contact error:', err);
            res.status(500).json({ error: 'Server error' });
        }
    });

    app.put('/api/admin/contact', authMiddleware, (req, res) => {
        try {
            const { email, location, availability } = req.body;
            db.prepare('UPDATE contact SET email = ?, location = ?, availability = ? WHERE id = 1').run(email, location, availability);
            const contact = db.prepare('SELECT * FROM contact WHERE id = 1').get();
            res.json(contact);
        } catch (err) {
            console.error('Update contact error:', err);
            res.status(500).json({ error: 'Server error' });
        }
    });

    // ==================== STATS (for dashboard) ====================
    app.get('/api/admin/stats', authMiddleware, (req, res) => {
        try {
            const projects = db.prepare('SELECT COUNT(*) as count FROM projects').get().count;
            const experiences = db.prepare('SELECT COUNT(*) as count FROM experiences').get().count;
            const pricing = db.prepare('SELECT COUNT(*) as count FROM pricing').get().count;
            res.json({ projects, experiences, pricing });
        } catch (err) {
            console.error('Get stats error:', err);
            res.status(500).json({ error: 'Server error' });
        }
    });
}

module.exports = { setupContentRoutes };
