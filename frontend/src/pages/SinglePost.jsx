import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { handleSuccess, handleError } from '../utils/utils';
import Navbar from '../components/Navbar';
import './SinglePost.css';

const SinglePost = () => {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [summarizing, setSummarizing] = useState(false);
  const [summary, setSummary] = useState('');

  // Mock data for demonstration
  useEffect(() => {
    const mockPost = {
      id: parseInt(id),
      title: "Getting Started with React Hooks",
      content: `React Hooks revolutionized how we write functional components. Let's explore the basics of this powerful feature.

## What are React Hooks?

React Hooks are functions that let you use state and other React features in functional components. They were introduced in React 16.8 and have become the standard way to write React components.

## Key Benefits

1. **Simplified Logic**: Hooks allow you to extract stateful logic from components, making it reusable.
2. **Better Testing**: Components using hooks are easier to test in isolation.
3. **Reduced Boilerplate**: Less code compared to class components.

## Common Hooks

### useState
The most basic hook for managing local state:

\`\`\`javascript
const [count, setCount] = useState(0);
\`\`\`

### useEffect
For side effects like data fetching, subscriptions, or manually changing the DOM:

\`\`\`javascript
useEffect(() => {
  document.title = \`Count: \${count}\`;
}, [count]);
\`\`\`

### useContext
For consuming context values:

\`\`\`javascript
const theme = useContext(ThemeContext);
\`\`\`

## Best Practices

1. Only call hooks at the top level of your function
2. Don't call hooks inside loops, conditions, or nested functions
3. Use multiple useState calls for different pieces of state
4. Use useEffect with proper dependency arrays

## Conclusion

React Hooks provide a more intuitive way to work with React's features. They make functional components more powerful and easier to understand. Start with useState and useEffect, then gradually explore other hooks as needed.`,
      author: "John Doe",
      authorAvatar: "👨‍💻",
      tags: ["React", "JavaScript", "Frontend", "Hooks"],
      votes: 42,
      comments: 8,
      createdAt: "2 hours ago"
    };

    const mockComments = [
      {
        id: 1,
        author: "Jane Smith",
        authorAvatar: "👩‍💻",
        content: "Great explanation! I've been using hooks for a while but learned some new best practices here.",
        createdAt: "1 hour ago",
        votes: 5
      },
      {
        id: 2,
        author: "Mike Johnson",
        authorAvatar: "👨‍🎨",
        content: "The useEffect dependency array is something I always struggle with. Thanks for the clear examples!",
        createdAt: "45 minutes ago",
        votes: 3
      },
      {
        id: 3,
        author: "Sarah Wilson",
        authorAvatar: "👩‍🔬",
        content: "Would love to see more examples of custom hooks. They're incredibly powerful for code reuse.",
        createdAt: "30 minutes ago",
        votes: 7
      }
    ];

    setTimeout(() => {
      setPost(mockPost);
      setComments(mockComments);
      setLoading(false);
    }, 1000);
  }, [id]);

  const handleVote = (type) => {
    setPost(prevPost => ({
      ...prevPost,
      votes: type === 'up' ? prevPost.votes + 1 : prevPost.votes - 1
    }));
    handleSuccess(type === 'up' ? 'Upvoted!' : 'Downvoted!');
  };

  const handleCommentSubmit = (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    const comment = {
      id: comments.length + 1,
      author: localStorage.getItem('loggedInUser') || 'Anonymous',
      authorAvatar: '👤',
      content: newComment,
      createdAt: 'Just now',
      votes: 0
    };

    setComments(prev => [comment, ...prev]);
    setNewComment('');
    handleSuccess('Comment added!');
  };

  const handleCommentVote = (commentId, voteType) => {
    setComments(prevComments => 
      prevComments.map(comment => 
        comment.id === commentId 
          ? { ...comment, votes: voteType === 'up' ? comment.votes + 1 : comment.votes - 1 }
          : comment
      )
    );
  };

  const handleSummarize = async () => {
    setSummarizing(true);
    // Simulate AI summarization
    setTimeout(() => {
      setSummary("This post provides a comprehensive introduction to React Hooks, covering their benefits, common usage patterns, and best practices. It explains key hooks like useState, useEffect, and useContext with practical examples, and concludes with important guidelines for effective hook usage in React applications.");
      setSummarizing(false);
      handleSuccess('Post summarized successfully!');
    }, 2000);
  };

  if (loading) {
    return (
      <div className="single-post-container">
        <Navbar />
        <div className="loading">
          <div className="loading-spinner"></div>
          <p>Loading post...</p>
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="single-post-container">
        <Navbar />
        <div className="error">
          <h2>Post not found</h2>
          <Link to="/feed">← Back to Feed</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="single-post-container">
      <Navbar />
      <div className="single-post-content">
        <div className="post-container">
          <div className="post-votes">
            <button 
              className="vote-btn upvote"
              onClick={() => handleVote('up')}
              title="Upvote"
            >
              ▲
            </button>
            <span className="vote-count">{post.votes}</span>
            <button 
              className="vote-btn downvote"
              onClick={() => handleVote('down')}
              title="Downvote"
            >
              ▼
            </button>
          </div>

          <div className="post-main">
            <div className="post-header">
              <h1 className="post-title">{post.title}</h1>
              <div className="post-meta">
                <div className="author-info">
                  <span className="author-avatar">{post.authorAvatar}</span>
                  <span className="author-name">{post.author}</span>
                </div>
                <span className="post-time">{post.createdAt}</span>
              </div>
            </div>

            <div className="post-tags">
              {post.tags.map((tag, index) => (
                <span key={index} className="tag">#{tag}</span>
              ))}
            </div>

            <div className="post-body">
              <div className="post-content" dangerouslySetInnerHTML={{ __html: post.content.replace(/\n/g, '<br>') }} />
            </div>

            <div className="post-actions">
              <button className="action-btn">
                🔗 Share
              </button>
              <button className="action-btn">
                📌 Save
              </button>
              <button 
                className="action-btn ai-btn"
                onClick={handleSummarize}
                disabled={summarizing}
              >
                {summarizing ? '🤖 Summarizing...' : '🤖 Summarize with AI'}
              </button>
            </div>

            {summary && (
              <div className="ai-summary">
                <h3>🤖 AI Summary</h3>
                <p>{summary}</p>
              </div>
            )}
          </div>
        </div>

        <div className="comments-section">
          <h2>Comments ({comments.length})</h2>
          
          <form onSubmit={handleCommentSubmit} className="comment-form">
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Add a comment..."
              rows="4"
              required
            />
            <button type="submit" className="submit-comment-btn">
              Add Comment
            </button>
          </form>

          <div className="comments-list">
            {comments.map(comment => (
              <div key={comment.id} className="comment">
                <div className="comment-votes">
                  <button 
                    className="vote-btn upvote"
                    onClick={() => handleCommentVote(comment.id, 'up')}
                    title="Upvote"
                  >
                    ▲
                  </button>
                  <span className="vote-count">{comment.votes}</span>
                  <button 
                    className="vote-btn downvote"
                    onClick={() => handleCommentVote(comment.id, 'down')}
                    title="Downvote"
                  >
                    ▼
                  </button>
                </div>
                
                <div className="comment-content">
                  <div className="comment-header">
                    <div className="comment-author">
                      <span className="author-avatar">{comment.authorAvatar}</span>
                      <span className="author-name">{comment.author}</span>
                    </div>
                    <span className="comment-time">{comment.createdAt}</span>
                  </div>
                  <div className="comment-text">{comment.content}</div>
                  <div className="comment-actions">
                    <button className="comment-reply-btn">Reply</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SinglePost;
