
const request = require('supertest');
const app = require('../src/app');
const db = require('../src/models/database');

describe('Inventory Management System API', () => {

    test('Health endpoint should return success', async () => {
        const response = await request(app).get('/api/health');

        expect(response.statusCode).toBe(200);
        expect(response.body.status).toBe('success');
    });

    test('Should create, retrieve, update and delete a product', async () => {
        // Create product
        const createResponse = await request(app)
            .post('/api/products')
            .send({
                name: 'Test Keyboard',
                category: 'Electronics',
                quantity: 10,
                price: 25000
            });

        expect(createResponse.statusCode).toBe(201);

        const productId = createResponse.body.id;

        // Retrieve product
        const getResponse = await request(app)
            .get('/api/products');

        expect(getResponse.statusCode).toBe(200);
        expect(getResponse.body.some(
            product => product.id === productId
        )).toBe(true);

        // Update product
        const updateResponse = await request(app)
            .put(`/api/products/${productId}`)
            .send({
                name: 'Updated Keyboard',
                category: 'Electronics',
                quantity: 20,
                price: 30000
            });

        expect(updateResponse.statusCode).toBe(200);

        // Verify update
        const updatedProduct = db.prepare(
            'SELECT * FROM products WHERE id = ?'
        ).get(productId);

        expect(updatedProduct.name).toBe('Updated Keyboard');
        expect(updatedProduct.quantity).toBe(20);

        // Delete product
        const deleteResponse = await request(app)
            .delete(`/api/products/${productId}`);

        expect(deleteResponse.statusCode).toBe(200);

        // Verify deletion
        const deletedProduct = db.prepare(
            'SELECT * FROM products WHERE id = ?'
        ).get(productId);

        expect(deletedProduct).toBeUndefined();
    });

});

afterAll(() => {
    db.close();
});
