const express = require('express');
const router = express.Router();
const Post = require('../Models/Post');

// Add a comment to a post
router.post('/:id/comments', async (req, res) => {
  try {
    const { user = 'Anonymous', text } = req.body;
    if (!text || !text.trim()) {
      return res.status(400).json({ success: false, message: 'Comment text required' });
    }
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }
    post.comments.push({ user, text });
    await post.save();
    res.status(201).json({ success: true, comments: post.comments });
  } catch (error) {
    console.error('Error adding comment:', error);
    res.status(500).json({ success: false, message: 'Server Error', error });
  }
});

// Get comments for a post
router.get('/:id/comments', async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }
    res.status(200).json({ success: true, comments: post.comments });
  } catch (error) {
    console.error('Error fetching comments:', error);
    res.status(500).json({ success: false, message: 'Server Error', error });
  }
});



// Delete a post
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Post.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }
    res.status(200).json({ success: true, message: 'Post deleted' });
  } catch (error) {
    console.error('Error deleting post:', error);
    res.status(500).json({ success: false, message: 'Server Error', error });
  }
});

// Edit a post
router.put('/:id', async (req, res) => {
  try {
    const { title, content, tags } = req.body;
    const updated = await Post.findByIdAndUpdate(
      req.params.id,
      { title, content, tags },
      { new: true }
    );
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }
    res.status(200).json({ success: true, post: updated });
  } catch (error) {
    console.error('Error editing post:', error);
    res.status(500).json({ success: false, message: 'Server Error', error });
  }
});

// Upvote a post
router.post('/:id/upvote', async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }
    post.votes = (post.votes || 0) + 1;
    await post.save();
    res.status(200).json({ success: true, votes: post.votes });
  } catch (error) {
    console.error('Error upvoting post:', error);
    res.status(500).json({ success: false, message: 'Server Error', error });
  }
});

// Downvote a post
router.post('/:id/downvote', async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }
    post.votes = (post.votes || 0) - 1;
    await post.save();
    res.status(200).json({ success: true, votes: post.votes });
  } catch (error) {
    console.error('Error downvoting post:', error);
    res.status(500).json({ success: false, message: 'Server Error', error });
  }
});

// Get all posts
router.get('/', async (req, res) => {
  try {
    const posts = await Post.find().sort({ createdAt: -1 });
    res.status(200).json(posts);
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server Error', error });
  }
});

router.post('/create', async (req, res) => {
  try {
    console.log('POST /api/posts/create body:', req.body);
    const { title, content, tags } = req.body;
    if (!title || !content) {
      console.log('Missing title or content');
      return res.status(400).json({ message: 'Title and content are required' });
    }
    const newPost = new Post({ title, content, tags });
    await newPost.save();
    console.log('Post saved:', newPost);
    res.status(201).json({ success: true, post: newPost });
  } catch (error) {
    console.error('Error in /api/posts/create:', error);
    res.status(500).json({ success: false, message: 'Server Error', error });
  }
});

module.exports = router;
