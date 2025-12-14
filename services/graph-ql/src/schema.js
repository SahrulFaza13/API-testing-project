const { gql } = require('apollo-server-express');

const typeDefs = gql`
  type Product {
    id: ID!
    name: String!
    sku: String!
    price: Float!
    stock: Int!
    category_id: Int!
    description: String
  }

  type Query {
    products(page: Int = 1, limit: Int = 20): [Product!]!
    product(id: ID!): Product
  }
`;

module.exports = typeDefs;
