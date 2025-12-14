require('dotenv').config();
const path = require('path');
const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const db = require('./db');
const { json, buffer } = require('stream/consumers');

const PROTO_PATH = path.join(__dirname, '..', 'proto', 'catalog.proto');

const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true
});
const catalogProto = grpc.loadPackageDefinition(packageDefinition).catalog;

async function listProducts(call, callback) {
  try {
    const page = call.request.page || 1;
    const limit = call.request.limit || 1000;
    const offset = (page - 1) * limit;

    const [rows] = await db.query(
      'SELECT id, category_id, name, sku, price, stock, description FROM products ORDER BY id LIMIT ? OFFSET ?',
      [limit, offset]
    );

    const response = { products: rows};

    const PayloadStr= JSON.stringify(response);
    const PayloadSizeBytes = Buffer.byteLength(PayloadStr);
    console.log(`gRPC ListProducts response size:, ${PayloadSizeBytes} bytes`);

    callback(null, { products: rows });
  } 
  catch (err) {
    console.error('ListProducts error:', err);
    callback(err);
  }
}

async function getProduct(call, callback) {
  try {
    const id = call.request.id;

    const [rows] = await db.query(
      'SELECT id, category_id, name, sku, price, stock, description FROM products WHERE id = ?',
      [id]
    );

    if (rows.length === 0) {
      return callback({
        code: grpc.status.NOT_FOUND,
        message: 'Product not found'
      });
    }

    callback(null, rows[0]);
  } catch (err) {
    console.error('GetProduct error:', err);
    callback(err);
  }
}

function main() {
  const server = new grpc.Server();
  server.addService(catalogProto.ProductService.service, {
    ListProducts: listProducts,
    GetProduct: getProduct
  });

  const port = process.env.GRPC_PORT || 50051;
  server.bindAsync(
    `0.0.0.0:${port}`,
    grpc.ServerCredentials.createInsecure(),
    () => {
      server.start();
      console.log(`gRPC API running on 0.0.0.0:${port}`);
    }
  );
}

main();
