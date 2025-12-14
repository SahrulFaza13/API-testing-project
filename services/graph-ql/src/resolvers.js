const db = require('./db');

const resolvers = {
  Query: {
    products: async (_, { page = 1, limit = 20 }) => {
      const offset = (page - 1) * limit;
      const [rows] = await db.query(
        'SELECT id, name, sku, price, stock, category_id, description FROM products ORDER BY id LIMIT ? OFFSET ?',
        [limit, offset]
      );
      return rows;
    },
    product: async (_, { id }) => {
      const [rows] = await db.query(
        'SELECT id, name, sku, price, stock, category_id, description FROM products WHERE id = ?',
        [id]
      );
      return rows[0] || null;
    }
  }
};

module.exports = resolvers;
