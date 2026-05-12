const express = require("express");
const router = express.Router();

const auth = require("../middleware/auth");
const {
  verifySong,
} = require("../controllers/songAssociationController");

router.post(
  "/verify-song",
  auth,
  verifySong
);

module.exports = router;