require('dotenv').config();
const path = require('path');
const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');

const PROTO_PATH = path.join(__dirname, 'proto', '..', 'proto', 'catalog.proto');

const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true
});

const catalogProto = grpc.loadPackageDefinition(packageDefinition).catalog;

const client = new catalogProto.ProductService(
  `localhost:${process.env.GRPC_PORT || 50051}`,
  grpc.credentials.createInsecure()
);

// Test ListProducts
client.ListProducts({ page: 1, limit: 50 }, (err, response) => {
  if (err) {
    console.error('ListProducts error:', err);
    return;
  }
  console.log('ListProducts response:', response.products);
});

// Test GetProduct
client.GetProduct({ id: 1 }, (err, product) => {
  if (err) {
    console.error('GetProduct error:', err);
    return;
  }
  console.log('GetProduct response:', product);
});
