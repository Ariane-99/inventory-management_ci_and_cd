
const express = require('express');
const path = require('path');
const client = require('prom-client');
const productRoutes = require('./routes/products');

const app = express();
const PORT = process.env.PORT || 3000;

// Prometheus metrics registry
const register = new client.Registry();

client.collectDefaultMetrics({ register });

// Track HTTP request counts
const httpRequestsTotal = new client.Counter({
    name: 'http_requests_total',
    help: 'Total number of HTTP requests',
    labelNames: ['method', 'route', 'status']
});

// Track HTTP response duration
const httpRequestDuration = new client.Histogram({
    name: 'http_request_duration_seconds',
    help: 'HTTP request duration in seconds',
    labelNames: ['method', 'route', 'status'],
    buckets: [0.1, 0.3, 0.5, 1, 2, 5]
});

register.registerMetric(httpRequestsTotal);
register.registerMetric(httpRequestDuration);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Collect application request metrics
app.use((req, res, next) => {
    if (req.path === '/metrics') {
        return next();
    }

    const start = process.hrtime.bigint();

    res.on('finish', () => {
        const duration =
            Number(process.hrtime.bigint() - start) / 1e9;

        const route = req.route?.path || req.path;

        const labels = {
            method: req.method,
            route,
            status: String(res.statusCode)
        };

        httpRequestsTotal.inc(labels);
        httpRequestDuration.observe(labels, duration);
    });

    next();
});

app.use('/api/products', productRoutes);

// Application health endpoint
app.get('/api/health', (req, res) => {
    res.status(200).json({
        status: 'success',
        message: 'Inventory Management System is running',
        timestamp: new Date().toISOString()
    });
});

// Prometheus metrics endpoint
app.get('/metrics', async (req, res) => {
    res.set('Content-Type', register.contentType);
    res.end(await register.metrics());
});

app.use(express.static(path.join(__dirname, '../public')));

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/index.html'));
});

if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`Inventory Management System running on port ${PORT}`);
    });
}

module.exports = app;
