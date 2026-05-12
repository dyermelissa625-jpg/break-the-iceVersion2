const { createClient } = require('redis');
require('dotenv').config({ override: false });

const client = createClient({
  url: process.env.REDIS_URL || 'redis://localhost:6379'
});

client.on('error', err => console.log('Redis Client Error', err));

const connectRedis = async () => {
  await client.connect();
};
connectRedis();

module.exports = client;