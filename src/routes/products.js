
const express = require('express');
const router = express.Router();
const db = require('../models/database');

// GET: View all products
router.get('/', (req, res) => {
    const products = db.prepare(
        'SELECT * FROM products ORDER BY id DESC'
    ).all();

    res.json(products);
});

// POST: Add a new product
router.post('/', (req, res) => {
    const { name, category, quantity, price } = req.body;

    if (
        typeof name !== 'string' || !name.trim() ||
        typeof category !== 'string' || !category.trim() ||
        !Number.isInteger(quantity) || quantity < 0 ||
        typeof price !== 'number' || !Number.isFinite(price) || price < 0
    ) {
        return res.status(400).json({
            message: 'Please provide valid product details.'
        });
    }

    const result = db.prepare(`
        INSERT INTO products (name, category, quantity, price)
        VALUES (?, ?, ?, ?)
    `).run(name.trim(), category.trim(), quantity, price);

    res.status(201).json({
        message: 'Product added successfully',
        id: result.lastInsertRowid
    });
});

// PUT: Update a product
router.put('/:id', (req, res) => {
    const id = Number(req.params.id);
    const { name, category, quantity, price } = req.body;

    if (
        !Number.isInteger(id) || id <= 0 ||
        typeof name !== 'string' || !name.trim() ||
        typeof category !== 'string' || !category.trim() ||
        !Number.isInteger(quantity) || quantity < 0 ||
        typeof price !== 'number' || !Number.isFinite(price) || price < 0
    ) {
        return res.status(400).json({
            message: 'Please provide valid product details.'
        });
    }

    const result = db.prepare(`
        UPDATE products
        SET name = ?, category = ?, quantity = ?, price = ?
        WHERE id = ?
    `).run(name.trim(), category.trim(), quantity, price, id);

    if (result.changes === 0) {
        return res.status(404).json({ message: 'Product not found' });
    }

    res.json({ message: 'Product updated successfully' });
});

// DELETE: Remove a product
router.delete('/:id', (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ message: 'Invalid product ID' });
    }

    const result = db.prepare(
        'DELETE FROM products WHERE id = ?'
    ).run(id);

    if (result.changes === 0) {
        return res.status(404).json({ message: 'Product not found' });
    }

    res.json({ message: 'Product deleted successfully' });
});

module.exports = router;
