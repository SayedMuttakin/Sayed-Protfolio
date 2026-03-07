const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');

// Ensure data directory exists
const dataDir = path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
}

const db = new Database(path.join(dataDir, 'portfolio.db'));

// Enable WAL mode for better performance
db.pragma('journal_mode = WAL');

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS admin_users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS projects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    image TEXT DEFAULT '',
    link TEXT DEFAULT '#',
    sort_order INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS experiences (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    icon TEXT DEFAULT '',
    link TEXT DEFAULT '#',
    sort_order INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS banner (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT DEFAULT 'Muttakin Rahman',
    titles TEXT DEFAULT '["Full Stack MERN Developer","Backend Architect","Frontend Specialist"]',
    subtitle TEXT DEFAULT 'A Developer who',
    heading TEXT DEFAULT 'Builds Scalable Web Apps...',
    tagline TEXT DEFAULT 'Because performance and scalability define the future.',
    company TEXT DEFAULT 'Self-Employed',
    bio TEXT DEFAULT 'A self-taught Full Stack MERN Developer, functioning in the industry for 2+ years now. I make meaningful and delightful digital products that create an equilibrium between user needs and business goals.'
  );

  CREATE TABLE IF NOT EXISTS about (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    main_text TEXT DEFAULT 'I''m currently looking to join a dynamic tech team',
    sub_text TEXT DEFAULT 'focused on building scalable solutions and solving complex engineering challenges'
  );

  CREATE TABLE IF NOT EXISTS pricing (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    price TEXT NOT NULL,
    period TEXT DEFAULT 'per project',
    description TEXT DEFAULT '',
    features TEXT DEFAULT '[]',
    highlighted INTEGER DEFAULT 0,
    badge TEXT DEFAULT '',
    cta_text TEXT DEFAULT 'Get Started',
    sort_order INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS contact (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT DEFAULT 'sayedhossen366@gmail.com',
    location TEXT DEFAULT 'Bangladesh',
    availability TEXT DEFAULT 'Open for Work'
  );

  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    subject TEXT DEFAULT '',
    message TEXT NOT NULL,
    is_read INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS pricing_inquiries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT DEFAULT '',
    plan_name TEXT NOT NULL,
    message TEXT DEFAULT '',
    is_read INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

// Seed default admin user if none exists
const adminExists = db.prepare('SELECT COUNT(*) as count FROM admin_users').get();
if (adminExists.count === 0) {
    const hashedPassword = bcrypt.hashSync('admin123', 10);
    db.prepare('INSERT INTO admin_users (username, password) VALUES (?, ?)').run('admin', hashedPassword);
}

// Seed default projects if none exist
const projectsExist = db.prepare('SELECT COUNT(*) as count FROM projects').get();
if (projectsExist.count === 0) {
    const defaultProjects = [
        {
            title: 'Voizet – AI Text to Speech Web Application',
            description: 'Voizet is a modern AI-powered Text-to-Speech (TTS) web application developed to convert written text into natural-sounding speech. Built with advanced NLP models and a sleek React frontend.',
            image: '/projects/voizet-ai.png',
            link: '#',
            sort_order: 1
        },
        {
            title: 'NGO Management System',
            description: 'A full-featured NGO Management System developed using the MERN stack (MongoDB, Express.js, React, Node.js). It streamlines admin operations, donor management, and tracking of community impact with a robust backend and real-time dashboard.',
            image: '/projects/ngo-mgmt.png',
            link: 'https://satrong-sajghor.top/',
            sort_order: 2
        },
        {
            title: 'CashRocket – Task & Referral Based Earning Platform',
            description: 'CashRocket is a scalable task-based earning web application designed to provide users with multiple income features including referrals and goal-oriented tasks. Built for high traffic and secure transactions.',
            image: '/projects/cashrocket.png',
            link: '#',
            sort_order: 3
        },
        {
            title: 'Restaurant Website with Online Ordering & Delivery',
            description: 'A fully functional restaurant website with an integrated online ordering system. It features menu management, secure checkout, and a real-time tracking system for delivery.',
            image: '/projects/restaurant.png',
            link: 'https://food-del-app-ten-sigma.vercel.app/',
            sort_order: 4
        }
    ];

    const insertProject = db.prepare('INSERT INTO projects (title, description, image, link, sort_order) VALUES (?, ?, ?, ?, ?)');
    for (const p of defaultProjects) {
        insertProject.run(p.title, p.description, p.image, p.link, p.sort_order);
    }
}

// Seed default experiences if none exist
const experiencesExist = db.prepare('SELECT COUNT(*) as count FROM experiences').get();
if (experiencesExist.count === 0) {
    const defaultExperiences = [
        {
            title: 'Car Rental Web Application',
            description: 'Developed a responsive and dynamic Car Rental web application using modern web technologies, featuring seamless booking flows and fleet management.',
            icon: '/cards/card-1.png',
            link: 'https://car-rental-khaki-nu.vercel.app/#',
            sort_order: 1
        },
        {
            title: 'Travel Booking Web Application',
            description: 'Designed and developed a fully responsive Travel Booking application allowing users to explore destinations and book tour packages with ease.',
            icon: '/cards/card-2.png',
            link: '#',
            sort_order: 2
        },
        {
            title: 'AI-Powered Telegram Earning Bot',
            description: 'Automated user earning processes using an AI-powered Telegram bot developed with PHP and MySQL, handling high concurrency and secure data.',
            icon: '/cards/card-3.png',
            link: 'https://t.me/BdEaarning247_bot',
            sort_order: 3
        },
        {
            title: 'Accounts & SMS Activation System',
            description: 'A complete SMS & SIM Activation System for telecom-related services, focusing on automation and reliability in message processing.',
            icon: '/cards/card-4.png',
            link: 'https://rajkumar.vip/',
            sort_order: 4
        }
    ];

    const insertExp = db.prepare('INSERT INTO experiences (title, description, icon, link, sort_order) VALUES (?, ?, ?, ?, ?)');
    for (const e of defaultExperiences) {
        insertExp.run(e.title, e.description, e.icon, e.link, e.sort_order);
    }
}

// Seed default banner if none exists
const bannerExists = db.prepare('SELECT COUNT(*) as count FROM banner').get();
if (bannerExists.count === 0) {
    db.prepare('INSERT INTO banner (name) VALUES (?)').run('Muttakin Rahman');
}

// Seed default about if none exists
const aboutExists = db.prepare('SELECT COUNT(*) as count FROM about').get();
if (aboutExists.count === 0) {
    db.prepare('INSERT INTO about (main_text) VALUES (?)').run("I'm currently looking to join a dynamic tech team");
}

// Seed default pricing if none exists
const pricingExists = db.prepare('SELECT COUNT(*) as count FROM pricing').get();
if (pricingExists.count === 0) {
    const defaultPricing = [
        {
            name: 'Starter',
            price: '$299',
            period: 'per project',
            description: 'Perfect for small businesses & startups looking for a solid online presence.',
            features: JSON.stringify(['Single Page Website', 'Responsive Design', '3 Revisions', 'Basic SEO Setup', 'Contact Form Integration', '1 Month Support']),
            highlighted: 0,
            badge: '',
            cta_text: 'Get Started',
            sort_order: 1
        },
        {
            name: 'Professional',
            price: '$799',
            period: 'per project',
            description: 'Full-stack solution for businesses that need performance & scalability.',
            features: JSON.stringify(['Multi-Page Web Application', 'Custom UI/UX Design', 'Full MERN Stack Development', 'API Integration', 'Admin Dashboard', 'Database Architecture', 'Unlimited Revisions', '3 Months Support']),
            highlighted: 1,
            badge: 'Most Popular',
            cta_text: 'Choose Plan',
            sort_order: 2
        },
        {
            name: 'Enterprise',
            price: '$1499',
            period: 'per project',
            description: 'End-to-end development for complex, scalable enterprise solutions.',
            features: JSON.stringify(['Everything in Professional', 'Microservices Architecture', 'Real-time Features (WebSocket)', 'CI/CD Pipeline Setup', 'Cloud Deployment (AWS/Vercel)', 'Performance Optimization', 'Security Hardening', 'Payment Gateway Integration', '6 Months Priority Support']),
            highlighted: 0,
            badge: '',
            cta_text: 'Contact Me',
            sort_order: 3
        }
    ];

    const insertPricing = db.prepare('INSERT INTO pricing (name, price, period, description, features, highlighted, badge, cta_text, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)');
    for (const p of defaultPricing) {
        insertPricing.run(p.name, p.price, p.period, p.description, p.features, p.highlighted, p.badge, p.cta_text, p.sort_order);
    }
}

// Seed default contact if none exists
const contactExists = db.prepare('SELECT COUNT(*) as count FROM contact').get();
if (contactExists.count === 0) {
    db.prepare('INSERT INTO contact (email) VALUES (?)').run('sayedhossen366@gmail.com');
}

module.exports = db;
