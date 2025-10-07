const Post = require("../models/post");
const Tag = require("../models/tag");

// Get all posts
exports.getAllPosts = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      sortBy = "createdAt",
      order = "desc",
    } = req.query;

    let query = {};

    // filtering by title
    if (req.query.title) {
      query.title = new RegExp(req.query.title, "i");
    }
    if (req.query.desc) {
      query.desc = new RegExp(req.query.desc, "i");
    }

    const sortOrder = order === "asc" ? 1 : -1;
    const skip = (page - 1) * limit;

    const posts = await Post.find(query)
      .populate("tags")
      .sort({ [sortBy]: sortOrder })
      .limit(parseInt(limit))
      .skip(skip);

    const total = await Post.countDocuments(query);

    res.json({
      posts,
      currentPage: parseInt(page),
      totalPages: Math.ceil(total / limit),
      totalPosts: total,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Create a post
exports.createPost = async (req, res) => {
  try {
    const { title, desc, tagIds } = req.body;
    console.log("tags==", tagIds);

    // Formatting tag Ids
    let tags = [];
    if (tagIds) {
      if (typeof tagIds === "string") {
        try {
          tags = JSON.parse(tagIds);
        } catch (e) {
          tags = tagIds.split(",").map((id) => id.trim());
        }
      } else {
        tags = tagIds;
      }
    }

    const postData = {
      title,
      desc,
      tags: tags,
    };

    if (req.file) {
      postData.image = req.file.location;
    }

    const post = new Post(postData);
    await post.save();

    await post.populate("tags");

    res.status(201).json(post);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Search Posts
exports.searchPosts = async (req, res) => {
  try {
    const { keyword, page = 1, limit = 10 } = req.query;

    if (!keyword) {
      return res.status(400).json({ error: "keyword is required" });
    }

    const skip = (page - 1) * limit;

    const posts = await Post.find(
      { $text: { $search: keyword } },
      { score: { $meta: "textScore" } }
    )
      .populate("tags")
      .sort({ score: { $meta: "textScore" } })
      .limit(parseInt(limit))
      .skip(skip);

    const total = await Post.countDocuments({ $text: { $search: keyword } });

    res.json({
      posts,
      currentPage: parseInt(page),
      totalPages: Math.ceil(total / limit),
      totalPosts: total,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Filtering by tags
exports.filterByTags = async (req, res) => {
  try {
    const { tagIds, page = 1, limit = 10 } = req.query;

    if (!tagIds) {
      return res.status(400).json({ error: "tagIds required" });
    }

    const tagArray = tagIds.split(",");
    const skip = (page - 1) * limit;

    // find posts that have any of these tags
    const posts = await Post.find({
      tags: { $in: tagArray },
    })
      .populate("tags")
      .limit(parseInt(limit))
      .skip(skip);

    const total = await Post.countDocuments({ tags: { $in: tagArray } });

    res.json({
      posts,
      currentPage: parseInt(page),
      totalPages: Math.ceil(total / limit),
      totalPosts: total,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get single post
exports.getPostById = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id).populate("tags");
    if (!post) {
      return res.status(404).json({ error: "Post not found" });
    }
    res.json(post);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
