require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { ApolloServer } = require('apollo-server-express');
const typeDefs = require('./schema');
const resolvers = require('./resolvers');

async function startServer() {
  const app = express();
  app.use(cors());

  const server = new ApolloServer({
    typeDefs,
    resolvers
  });

  await server.start();
  server.applyMiddleware({ app, path: '/graphql' });

  const port = process.env.GRAPHQL_PORT || 4000;
  app.listen(port, () => {
    console.log(`GraphQL API running on http://localhost:${port}/graphql`);
  });
}

startServer();
