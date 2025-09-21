const mongoose = require('mongoose');

const PostSchema = new mongoose.Schema({
  title: { type: String, required: true },
  content: { type: String, required: true },
  tags: { type: String }, // optional
  votes: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
  comments: [
    {
      user: { type: String, default: 'Anonymous' },
      text: { type: String, required: true },
      createdAt: { type: Date, default: Date.now }
    }
  ]
});

module.exports = mongoose.model('Post', PostSchema);