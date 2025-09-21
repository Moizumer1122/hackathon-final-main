import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { handleSuccess, handleError } from '../utils/utils';
import Navbar from '../components/Navbar';
import './Feed.css';

const Feed = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);







  
  // Mock data for demonstration
  useEffect(() => {
    const mockPosts = [
      {
        id: 1,
        title: "Getting Started with React Hooks",
        content: "React Hooks revolutionized how we write functional components. Let's explore the basics...",
        author: "John Doe",
        authorAvatar: "👨‍💻",
        tags: ["React", "JavaScript", "Frontend"],
        votes: 42,
        comments: 8,
        createdAt: "2 hours ago"
      },
      {
        id: 2,
        title: "Building Scalable APIs with Node.js",
        content: "Learn how to create robust and scalable APIs using Node.js and Express...",
        author: "Jane Smith",
        authorAvatar: "👩‍💻",
        tags: ["Node.js", "API", "Backend"],
        votes: 28,
        comments: 5,
        createdAt: "4 hours ago"
      },
      {
        id: 3,
        title: "CSS Grid vs Flexbox: When to Use What?",
        content: "A comprehensive comparison of CSS Grid and Flexbox for modern layouts...",
        author: "Mike Johnson",
        authorAvatar: "👨‍🎨",
        tags: ["CSS", "Layout", "Frontend"],
        votes: 35,
        comments: 12,
        createdAt: "6 hours ago"
      },
      {
        id: 4,
        title: "Database Optimization Techniques",
        content: "Essential techniques for optimizing database performance and queries...",
        author: "Sarah Wilson",
        authorAvatar: "👩‍🔬",
        tags: ["Database", "Performance", "SQL"],
        votes: 19,
        comments: 3,
        createdAt: "8 hours ago"
      }
    ];
    
    setTimeout(() => {
      setPosts(mockPosts);
      setLoading(false);
    }, 1000);
  }, []);

  const handleVote = (postId, voteType) => {
    setPosts(prevPosts => 
      prevPosts.map(post => 
        post.id === postId 
          ? { ...post, votes: voteType === 'up' ? post.votes + 1 : post.votes - 1 }
          : post
      )
    );
    handleSuccess(voteType === 'up' ? 'Upvoted!' : 'Downvoted!');
  };

  if (loading) {
    return (
      <div className="feed-container">
        <Navbar />
        <div className="loading">
          <div className="loading-spinner"></div>
          <p>Loading posts...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="feed-container">
      <Navbar />
      <div className="feed-content">
        <div className="feed-header">
          <h1>Community Feed</h1>
          <p>Discover and engage with the latest posts from our community</p>
          <Link to="/create-post" className="create-post-btn">
            ✍️ Create New Post
          </Link>
        </div>

        <div className="posts-container">
          {posts.map(post => (
            <div key={post.id} className="post-card">
              <div className="post-votes">
                <button 
                  className="vote-btn upvote"
                  onClick={() => handleVote(post.id, 'up')}
                  title="Upvote"
                >
                  ▲
                </button>
                <span className="vote-count">{post.votes}</span>
                <button 
                  className="vote-btn downvote"
                  onClick={() => handleVote(post.id, 'down')}
                  title="Downvote"
                >
                  ▼
                </button>
              </div>

              <div className="post-content">
                <div className="post-header">
                  <h2 className="post-title">
                    <Link to={`/post/${post.id}`}>{post.title}</Link>
                  </h2>
                  <div className="post-meta">
                    <div className="author-info">
                      <span className="author-avatar">{post.authorAvatar}</span>
                      <span className="author-name">{post.author}</span>
                    </div>
                    <span className="post-time">{post.createdAt}</span>
                  </div>
                </div>

                <p className="post-preview">{post.content}</p>

                <div className="post-tags">
                  {post.tags.map((tag, index) => (
                    <span key={index} className="tag">#{tag}</span>
                  ))}
                </div>

                <div className="post-actions">
                  <Link to={`/post/${post.id}`} className="action-btn">
                    💬 {post.comments} comments
                  </Link>
                  <button className="action-btn">
                    🔗 Share
                  </button>
                  <button className="action-btn">
                    📌 Save
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Feed;
