
const express = require('express');
const path = require('path');
const productRoutes = require('./routes/products');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/api/products', productRoutes);

app.use(express.static(path.join(__dirname, '../public')));

app.get('/api/health', (req, res) => {
    res.status(200).json({
        status: 'success',
        message: 'Inventory Management System is running',
        timestamp: new Date().toISOString()
    });
});

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/index.html'));
});

if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`Inventory Management System running on port ${PORT}`);
    });
}

module.exports = app;
