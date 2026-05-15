const express = require("express");
const router = express.Router();

const auth = require("../middleware/auth");
const {
  verifySong,
  searchSongs,
} = require("../controllers/songAssociationController");

router.get(
  "/search-song",
  auth,
  searchSongs
);

router.post(
  "/verify-song",
  auth,
  verifySong
);

module.exports = router;