require('dotenv').config();
const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();
app.use(cors());
app.use(express.json());

// GET /api/products?page=1&limit=50
app.get('/api/products', async (req, res) => {
  try {
    const page = parseInt(req.query.page || '1', 10);
    const limit = parseInt(req.query.limit || '20', 10);
    const offset = (page - 1) * limit;

    const [rows] = await db.query(
      'SELECT id, name, sku, price, stock, category_id FROM products ORDER BY id LIMIT ? OFFSET ?',
      [limit, offset]
    );

    res.json({
      data: rows,
      meta: { page, limit }
    });
  } catch (err) {
    console.error('GET /api/products error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/products/:id
app.get('/api/products/:id', async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT id, name, sku, price, stock, category_id, description FROM products WHERE id = ?',
      [req.params.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.json(rows[0]);
  } catch (err) {
    console.error('GET /api/products/:id error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

const port = process.env.APP_PORT || 3000;
app.listen(port, () => {
  console.log(`REST API running on http://localhost:${port}`);
});
