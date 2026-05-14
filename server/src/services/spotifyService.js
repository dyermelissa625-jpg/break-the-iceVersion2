const axios = require('axios');

let cachedToken = null;
let tokenExpiresAt = 0;

async function getSpotifyToken() {
  const now = Date.now();

  // Reuse token if still valid
  if (cachedToken && now < tokenExpiresAt) {
    return cachedToken;
  }

  const response = await axios.post(
    "https://accounts.spotify.com/api/token",
    "grant_type=client_credentials",
    {
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      auth: {
        username: process.env.SPOTIFY_CLIENT_ID,
        password: process.env.SPOTIFY_CLIENT_SECRET,
      },
      timeout: 5000,
    }
  );
  cachedToken = response.data.access_token;

  // expires_in usually 3600 seconds
  tokenExpiresAt = now + (response.data.expires_in - 60) * 1000;

  return cachedToken;
}
async function searchSpotifySong(songTitle, artistName) {
  const token = await getSpotifyToken();

  const query = `track:${songTitle} artist:${artistName}`;

  const response = await axios.get(
    "https://api.spotify.com/v1/search",
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      params: {
        q: query,
        type: "track",
        limit: 1,
      },
      timeout: 5000,
    }
  );

  const track = response.data.tracks.items[0];
  if (!track) {
    return null;
  }

  return {
    songTitle: track.name,
    artistName: track.artists[0]?.name,
    previewUrl: track.preview_url,
    albumArt: track.album.images[0]?.url,
  };
}

async function searchSpotifyTracks(query) {
  const token = await getSpotifyToken();

  const response = await axios.get(
    "https://api.spotify.com/v1/search",
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      params: {
        q: query,
        type: "track",
        limit: 8,
      },
      timeout: 5000,
    }
  );

  return response.data.tracks.items.map(track => ({
    id: track.id,
    songTitle: track.name,
    artistName: track.artists
      .map(a => a.name)
      .join(", "),

    albumArt:
      track.album.images?.[0]?.url || null,

    previewUrl: track.preview_url,
  }));
}

module.exports = {
  searchSpotifySong,
  searchSpotifyTracks,
};