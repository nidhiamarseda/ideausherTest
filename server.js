require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");

const postRoutes = require("./routes/posts");
const tagRoutes = require("./routes/tags");
const Post = require("./models/post");

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// routes
app.use("/api/posts", postRoutes);
app.use("/api/tags", tagRoutes);

// Syncing all the index
Post.syncIndexes();
console.log("Indexes synced");

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("Connected to MongoDB");
    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("DB connection error:", err);
  });

module.exports = app;
