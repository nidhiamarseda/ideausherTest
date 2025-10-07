const express = require("express");
const router = express.Router();
const postController = require("../controllers/postController.js");
const upload = require("../config/s3");

router.get("/", postController.getAllPosts);

router.post("/", upload.single("image"), postController.createPost);

router.get("/search", postController.searchPosts);

router.get("/filter-by-tags", postController.filterByTags);

router.get("/:id", postController.getPostById);

module.exports = router;
