import 'dotenv/config'
import express from 'express'
import { calculateAnalysis, validateAnalysisData } from './analysis.js'

const app = express()
const port = Number(process.env.PORT) || 5000
const defaultOrigins = ['http://localhost:5173', 'http://localhost:5174']
const allowedOrigins = (process.env.ALLOWED_ORIGINS || defaultOrigins.join(','))
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)

app.use((request, response, next) => {
    const origin = request.headers.origin

    if (origin && allowedOrigins.includes(origin)) {
        response.setHeader('Access-Control-Allow-Origin', origin)
        response.setHeader('Vary', 'Origin')
    }

    response.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
    response.setHeader('Access-Control-Allow-Headers', 'Content-Type')

    if (request.method === 'OPTIONS') return response.sendStatus(204)
    next()
})

app.use(express.json({ limit: '30kb' }))

app.get('/api/health', (request, response) => {
    response.json({ status: 'ok' })
})

app.post('/api/analyze', (request, response) => {
    const { errors, parsed } = validateAnalysisData(request.body)

    if (errors.length > 0) {
        return response.status(400).json({
            message: 'Please correct the highlighted fields and try again.',
            errors,
        })
    }

    try {
        const calculations = calculateAnalysis(request.body, parsed)
        return response.json({
            message: 'Analysis calculated successfully.',
            calculations,
        })
    } catch (error) {
        console.error('Analysis calculation failed:', error)
        return response.status(500).json({ message: 'Analysis could not be calculated.' })
    }
})

app.use((error, request, response, next) => {
    if (error?.type === 'entity.parse.failed') {
        return response.status(400).json({
            message: 'The request body must contain valid JSON.',
        })
    }

    if (error?.type === 'entity.too.large') {
        return response.status(413).json({
            message: 'The submitted analysis data is too large.',
        })
    }

    void next
    console.error('Unhandled API error:', error)
    return response.status(500).json({ message: 'The request could not be completed.' })
})

app.listen(port, () => {
    console.log(`Brewlytics backend running on port ${port}`)
})
