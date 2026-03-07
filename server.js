const { createServer } = require('http')
const { parse } = require('url')
const next = require('next')
const express = require('express')
const cors = require('cors')
const path = require('path')

// Import API setup functions
const { setupAuthRoutes, authMiddleware } = require('./lib/api/auth')
const { setupProjectRoutes } = require('./lib/api/projects')
const { setupExperienceRoutes } = require('./lib/api/experiences')
const { setupContentRoutes } = require('./lib/api/content')
const { setupMessageRoutes } = require('./lib/api/messages')

const dev = process.env.NODE_ENV !== 'production'
const hostname = 'localhost'
const port = process.env.PORT || 3000

const app = next({ dev, hostname, port })
const handle = app.getRequestHandler()

app.prepare().then(() => {
    const expressApp = express()

    // Middleware
    expressApp.use(cors())
    expressApp.use(express.json())
    expressApp.use(express.urlencoded({ extended: true }))

    // Serve uploaded files
    expressApp.use('/uploads', express.static(path.join(__dirname, 'public', 'uploads')))

    // Setup API routes
    setupAuthRoutes(expressApp)
    setupProjectRoutes(expressApp, authMiddleware)
    setupExperienceRoutes(expressApp, authMiddleware)
    setupContentRoutes(expressApp, authMiddleware)
    setupMessageRoutes(expressApp, authMiddleware)

    // Handle all other routes with Next.js
    expressApp.use((req, res) => {
        const parsedUrl = parse(req.url, true)
        handle(req, res, parsedUrl)
    })

    createServer(expressApp)
        .once('error', (err) => {
            console.error(err)
            process.exit(1)
        })
        .listen(port, () => {
            console.log(`> Ready on http://${hostname}:${port}`)
        })
})
