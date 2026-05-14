const { searchSpotifySong, searchSpotifyTracks } = require("../services/spotifyService");
const { getSongLyrics } = require("../services/lyricsService");
const {
  containsWholeWord,
  titlesMatch,
} = require("../utils/text");

async function verifySong(req, res) {
  try {
    const {
      word,
      songTitle,
      artistName,
    } = req.body;
// Validation
    if (!word || !songTitle || !artistName) {
      return res.status(400).json({
        error: "Missing required fields",
      });
    }

    // Search Spotify first (source of truth)
    const spotifySong = await searchSpotifySong(
      songTitle,
      artistName
    );

    if (!spotifySong) {
      return res.status(404).json({
        valid: false,
        score: 0,
        reason: "song not found on Spotify",
      });
    }

    // Ensure titles are reasonably close
    if (
      !titlesMatch(songTitle, spotifySong.songTitle)
    ) {
      return res.status(400).json({
        valid: false,
        score: 0,
        reason: "song title mismatch",
      });
    }
if (!spotifySong) {
      return res.status(404).json({
        valid: false,
        score: 0,
        reason: "song not found on Spotify",
      });
    }

    // Ensure titles are reasonably close
    if (
      !titlesMatch(songTitle, spotifySong.songTitle)
    ) {
      return res.status(400).json({
        valid: false,
        score: 0,
        reason: "song title mismatch",
      });
    }
    // Fast path — title match
    if (
      containsWholeWord(
        spotifySong.songTitle,
        word
      )
    ) {
      return res.json({
        valid: true,
        score: 10,
        previewUrl: spotifySong.previewUrl,
        albumArt: spotifySong.albumArt,
        songTitle: spotifySong.songTitle,
        artistName: spotifySong.artistName,
        reason: "word found in title",
      });
    }
    // Lyrics check
    const lyrics = await getSongLyrics(
      spotifySong.songTitle,
      spotifySong.artistName
    );

    const foundInLyrics = containsWholeWord(
      lyrics,
      word
    );
    return res.json({
      valid: foundInLyrics,
      score: foundInLyrics ? 10 : 0,
      previewUrl: spotifySong.previewUrl,
      albumArt: spotifySong.albumArt,
      songTitle: spotifySong.songTitle,
      artistName: spotifySong.artistName,
      reason: foundInLyrics
        ? "word found in lyrics"
        : "word not found",
    });
  } catch (error) {
    console.error(
    "[gamesController] verifySong error:",
    error.response?.data || error.message || error
    );
    // Do not punish player for API failures
    return res.status(200).json({
      valid: true,
      score: 10,
      reason: "verification skipped (API error)",
    });
  }
}

async function searchSongs(req, res) {
  try {
    const { q } = req.query;

    if (!q || q.trim().length < 2) {
      return res.json([]);
    }

    const results =
      await searchSpotifyTracks(q);

    return res.json(results);

  } catch (error) {
    console.error(
      "[searchSongs]",
      error.message
    );

    return res.status(500).json({
      error: "Failed to search songs",
    });
  }
}

module.exports = {
  verifySong,
  searchSongs,
};