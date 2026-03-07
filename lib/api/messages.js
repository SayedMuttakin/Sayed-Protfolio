const nodemailer = require('nodemailer');
const db = require('../db');

// Create reusable transporter
function getTransporter() {
    return nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.GMAIL_USER || 'sayedhossen366@gmail.com',
            pass: process.env.GMAIL_APP_PASSWORD || '',
        },
    });
}

function setupMessageRoutes(app, authMiddleware) {

    // ==================== PUBLIC ROUTES ====================

    // POST /api/contact/send - Send contact form message
    app.post('/api/contact/send', async (req, res) => {
        try {
            const { name, email, subject, message } = req.body;

            if (!name || !email || !message) {
                return res.status(400).json({ error: 'Name, email, and message are required' });
            }

            // Save to database
            const stmt = db.prepare('INSERT INTO messages (name, email, subject, message) VALUES (?, ?, ?, ?)');
            stmt.run(name, email, subject || 'Portfolio Inquiry', message);

            // Get admin email from contact table
            const contactInfo = db.prepare('SELECT email FROM contact LIMIT 1').get();
            const adminEmail = contactInfo?.email || 'sayedhossen366@gmail.com';

            // Send email
            const transporter = getTransporter();
            const gmailUser = process.env.GMAIL_USER || adminEmail;

            if (process.env.GMAIL_APP_PASSWORD) {
                await transporter.sendMail({
                    from: `"Portfolio Contact" <${gmailUser}>`,
                    to: adminEmail,
                    replyTo: email,
                    subject: `📩 New Message: ${subject || 'Portfolio Inquiry'}`,
                    html: `
                        <div style="font-family: 'Segoe UI', sans-serif; max-width: 600px; margin: 0 auto; background: #1a0b2e; border-radius: 16px; overflow: hidden; border: 1px solid #7c3aed33;">
                            <div style="background: linear-gradient(135deg, #7c3aed, #a855f7); padding: 24px 32px;">
                                <h1 style="color: white; margin: 0; font-size: 22px;">📩 New Contact Message</h1>
                            </div>
                            <div style="padding: 32px; color: #e2e8f0;">
                                <div style="background: #ffffff08; border-radius: 12px; padding: 20px; margin-bottom: 20px; border: 1px solid #ffffff10;">
                                    <p style="margin: 8px 0;"><strong style="color: #a78bfa;">Name:</strong> ${name}</p>
                                    <p style="margin: 8px 0;"><strong style="color: #a78bfa;">Email:</strong> <a href="mailto:${email}" style="color: #818cf8;">${email}</a></p>
                                    <p style="margin: 8px 0;"><strong style="color: #a78bfa;">Subject:</strong> ${subject || 'N/A'}</p>
                                </div>
                                <div style="background: #ffffff08; border-radius: 12px; padding: 20px; border: 1px solid #ffffff10;">
                                    <p style="color: #a78bfa; font-weight: bold; margin-top: 0;">Message:</p>
                                    <p style="line-height: 1.7; white-space: pre-wrap;">${message}</p>
                                </div>
                                <div style="text-align: center; margin-top: 24px;">
                                    <a href="mailto:${email}" style="display: inline-block; background: linear-gradient(135deg, #7c3aed, #a855f7); color: white; text-decoration: none; padding: 12px 32px; border-radius: 8px; font-weight: bold;">Reply to ${name}</a>
                                </div>
                            </div>
                        </div>
                    `,
                });
            }

            res.json({ success: true, message: 'Message sent successfully!' });
        } catch (error) {
            console.error('Contact send error:', error);
            // Still save to DB even if email fails
            res.json({ success: true, message: 'Message received! We will get back to you soon.' });
        }
    });

    // POST /api/pricing/inquiry - Submit pricing plan inquiry
    app.post('/api/pricing/inquiry', async (req, res) => {
        try {
            const { name, email, phone, plan_name, message } = req.body;

            if (!name || !email || !plan_name) {
                return res.status(400).json({ error: 'Name, email, and plan are required' });
            }

            // Save to database
            const stmt = db.prepare('INSERT INTO pricing_inquiries (name, email, phone, plan_name, message) VALUES (?, ?, ?, ?, ?)');
            stmt.run(name, email, phone || '', plan_name, message || '');

            // Get admin email
            const contactInfo = db.prepare('SELECT email FROM contact LIMIT 1').get();
            const adminEmail = contactInfo?.email || 'sayedhossen366@gmail.com';

            // Send email notification
            const transporter = getTransporter();
            const gmailUser = process.env.GMAIL_USER || adminEmail;

            if (process.env.GMAIL_APP_PASSWORD) {
                await transporter.sendMail({
                    from: `"Portfolio Pricing" <${gmailUser}>`,
                    to: adminEmail,
                    replyTo: email,
                    subject: `🎯 New Pricing Inquiry: ${plan_name} Plan`,
                    html: `
                        <div style="font-family: 'Segoe UI', sans-serif; max-width: 600px; margin: 0 auto; background: #1a0b2e; border-radius: 16px; overflow: hidden; border: 1px solid #7c3aed33;">
                            <div style="background: linear-gradient(135deg, #7c3aed, #a855f7); padding: 24px 32px;">
                                <h1 style="color: white; margin: 0; font-size: 22px;">🎯 New Pricing Inquiry</h1>
                                <p style="color: #e9d5ff; margin: 8px 0 0 0; font-size: 16px;">${plan_name} Plan Selected</p>
                            </div>
                            <div style="padding: 32px; color: #e2e8f0;">
                                <div style="background: #ffffff08; border-radius: 12px; padding: 20px; margin-bottom: 20px; border: 1px solid #ffffff10;">
                                    <p style="margin: 8px 0;"><strong style="color: #a78bfa;">Name:</strong> ${name}</p>
                                    <p style="margin: 8px 0;"><strong style="color: #a78bfa;">Email:</strong> <a href="mailto:${email}" style="color: #818cf8;">${email}</a></p>
                                    <p style="margin: 8px 0;"><strong style="color: #a78bfa;">Phone:</strong> ${phone || 'Not provided'}</p>
                                    <p style="margin: 8px 0;"><strong style="color: #a78bfa;">Plan:</strong> <span style="background: #7c3aed; color: white; padding: 2px 12px; border-radius: 20px; font-size: 14px;">${plan_name}</span></p>
                                </div>
                                ${message ? `
                                <div style="background: #ffffff08; border-radius: 12px; padding: 20px; border: 1px solid #ffffff10;">
                                    <p style="color: #a78bfa; font-weight: bold; margin-top: 0;">Additional Message:</p>
                                    <p style="line-height: 1.7; white-space: pre-wrap;">${message}</p>
                                </div>` : ''}
                                <div style="text-align: center; margin-top: 24px;">
                                    <a href="mailto:${email}" style="display: inline-block; background: linear-gradient(135deg, #7c3aed, #a855f7); color: white; text-decoration: none; padding: 12px 32px; border-radius: 8px; font-weight: bold;">Reply to ${name}</a>
                                </div>
                            </div>
                        </div>
                    `,
                });
            }

            res.json({ success: true, message: 'Inquiry submitted successfully!' });
        } catch (error) {
            console.error('Pricing inquiry error:', error);
            res.json({ success: true, message: 'Inquiry received! We will contact you soon.' });
        }
    });

    // ==================== ADMIN ROUTES ====================

    // GET /api/admin/messages - Get all messages
    app.get('/api/admin/messages', authMiddleware, (req, res) => {
        const messages = db.prepare('SELECT * FROM messages ORDER BY created_at DESC').all();
        res.json(messages);
    });

    // GET /api/admin/inquiries - Get all pricing inquiries
    app.get('/api/admin/inquiries', authMiddleware, (req, res) => {
        const inquiries = db.prepare('SELECT * FROM pricing_inquiries ORDER BY created_at DESC').all();
        res.json(inquiries);
    });

    // PUT /api/admin/messages/:id/read - Mark message as read
    app.put('/api/admin/messages/:id/read', authMiddleware, (req, res) => {
        db.prepare('UPDATE messages SET is_read = 1 WHERE id = ?').run(req.params.id);
        res.json({ success: true });
    });

    // PUT /api/admin/inquiries/:id/read - Mark inquiry as read
    app.put('/api/admin/inquiries/:id/read', authMiddleware, (req, res) => {
        db.prepare('UPDATE pricing_inquiries SET is_read = 1 WHERE id = ?').run(req.params.id);
        res.json({ success: true });
    });

    // DELETE /api/admin/messages/:id
    app.delete('/api/admin/messages/:id', authMiddleware, (req, res) => {
        db.prepare('DELETE FROM messages WHERE id = ?').run(req.params.id);
        res.json({ success: true });
    });

    // DELETE /api/admin/inquiries/:id
    app.delete('/api/admin/inquiries/:id', authMiddleware, (req, res) => {
        db.prepare('DELETE FROM pricing_inquiries WHERE id = ?').run(req.params.id);
        res.json({ success: true });
    });

    // GET /api/admin/stats (updated to include message counts)
    app.get('/api/admin/message-stats', authMiddleware, (req, res) => {
        const unreadMessages = db.prepare('SELECT COUNT(*) as count FROM messages WHERE is_read = 0').get();
        const unreadInquiries = db.prepare('SELECT COUNT(*) as count FROM pricing_inquiries WHERE is_read = 0').get();
        res.json({
            unread_messages: unreadMessages.count,
            unread_inquiries: unreadInquiries.count,
            total: unreadMessages.count + unreadInquiries.count,
        });
    });
}

module.exports = { setupMessageRoutes };
