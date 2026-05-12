const { getLyrics } = require("genius-lyrics-api");
const redis = require("../config/redis");

const CACHE_TTL = 60 * 60 * 24 * 7;

function buildCacheKey(songTitle, artistName) {
  return `lyrics:${songTitle.toLowerCase()}:${artistName.toLowerCase()}`;
}

async function getSongLyrics(songTitle, artistName) {
  const cacheKey = buildCacheKey(songTitle, artistName);

  // 1. Try cache first
  const cachedLyrics = await redis.get(cacheKey);

  if (cachedLyrics) {
    return cachedLyrics;
  }
 // 2. Fetch from Genius
  const lyrics = await getLyrics({
    apiKey: process.env.GENIUS_ACCESS_TOKEN,
    title: songTitle,
    artist: artistName,
    optimizeQuery: true,
  });

  if (!lyrics) {
    return "";
  }
  // 3. Cache result
  await redis.set(cacheKey, lyrics, {
    EX: CACHE_TTL,
  });

  return lyrics;
}

module.exports = {
  getSongLyrics,
};