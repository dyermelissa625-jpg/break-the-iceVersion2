const { createClient } = require('redis');
require('dotenv').config({ override: false });

console.log('REDIS_URL:', process.env.REDIS_URL);

const client = createClient({
  url: 'redis://default:THpZXqhDTIlPHqxizKbHvPIxGpifXTtt@redis.railway.internal:6379'
});

client.on('error', err => console.log('Redis Client Error', err));

const connectRedis = async () => {
  await client.connect();
};
connectRedis();

module.exports = client;