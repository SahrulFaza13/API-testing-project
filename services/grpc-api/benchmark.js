require('dotenv').config();
const path = require('path');
const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');

const PROTO_PATH = path.join(__dirname, 'proto', 'catalog.proto');

// load proto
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


function listProductsOnce() {
  return new Promise((resolve, reject) => {
    client.ListProducts({ page: 1, limit: 1000 }, (err, response) => {
      if (err) return reject(err);
      resolve(response);
    });
  });
}

async function runBenchmark() {
  const ITERATIONS = 1000; //iteration count
  console.log(`Running gRPC ListProducts for ${ITERATIONS} iterations...`);

  const start = Date.now();

  for (let i = 0; i < ITERATIONS; i++) {
    await listProductsOnce();
  }

  const totalMs = Date.now() - start;
  const avgMs = totalMs / ITERATIONS;
  const throughput = ITERATIONS / (totalMs / 1000); 

  console.log('--- Benchmark Result ---');
  console.log('Total requests :', ITERATIONS);
  console.log('Total time     :', totalMs.toFixed(2), 'ms');
  console.log('Avg time/req   :', avgMs.toFixed(2), 'ms');
  console.log('Throughput     :', throughput.toFixed(2), 'req/s (single client)');
}

runBenchmark().catch(err => {
  console.error('Benchmark error:', err);
});
