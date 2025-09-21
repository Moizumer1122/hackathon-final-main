import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { AuthContext } from '../App';  // assuming this gives you current user / isAuthenticated
import { handleError, handleSuccess } from '../utils/utils';
import './Feed.css';

const Feed = () => {
  const { loggedInUser } = useContext(AuthContext);  // assuming you store the username or id
  const [posts, setPosts] = useState([]);
  const [filterTag, setFilterTag] = useState('');
  const [editingPostId, setEditingPostId] = useState(null);
  const [editData, setEditData] = useState({ title: '', content: '', tags: '' });
  const [commentsByPost, setCommentsByPost] = useState({});  
  const [openCommentsPostId, setOpenCommentsPostId] = useState(null);
  const [newComment, setNewComment] = useState('');
  const [actionLoading, setActionLoading] = useState({}); // e.g. { postId: true/false }
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const POSTS_PER_PAGE = 10;


  // Demo hardcoded posts
  const demoPosts = [
    {
      id: 1,
      title: "Welcome to CommunityHub!",
      content: "This is a demo post. Your real posts will appear here once you create them.",
      author: "Admin",
      tags: ["Demo", "Welcome"],
      votes: 10,
      createdAt: new Date().toISOString(),
      comments: []
    },
    {
      id: 2,
      title: "How to use the Feed",
      content: "Create a post using the button above. Your post will show up here!",
      author: "Admin",
      tags: ["Guide", "Feed"],
      votes: 5,
      createdAt: new Date().toISOString(),
      comments: []
    },
    {
      id: 3,
      title: "React Tips & Tricks",
      content: "Learn how to optimize your React apps for performance and scalability.",
      author: "Jane Doe",
      tags: ["React", "Tips"],
      votes: 7,
      createdAt: new Date().toISOString(),
      comments: []
    }
  ];

  // Fetch posts (no tag filtering, no pagination)
  const fetchPosts = async () => {
    try {
      const res = await fetch('http://localhost:3000/api/posts');
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        setPosts([...data, ...demoPosts]);
      } else {
        setPosts([...demoPosts]);
      }
    } catch (err) {
      handleError('Unable to load posts');
      setPosts([...demoPosts]);
    }
  };


  useEffect(() => {
    fetchPosts();
  }, []);

  const handleFilterTagChange = (e) => {
    setFilterTag(e.target.value);
    setPage(1);
  };

  const loadMore = () => {
    if (!hasMore) return;
    const nextPage = page + 1;
    setPage(nextPage);
    fetchPosts(nextPage, filterTag);
  };

  const sortedPosts = React.useMemo(() => {
    return [...posts].sort((a, b) => (b.votes || 0) - (a.votes || 0));
  }, [posts]);

  const handleEditStart = (post) => {
    if (post.author !== loggedInUser) {
      handleError('You can only edit your own posts');
      return;
    }
    setEditingPostId(post._id);
    setEditData({
      title: post.title,
      content: post.content,
      tags: Array.isArray(post.tags) ? post.tags.join(', ') : post.tags || ''
    });
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditData(prev => ({ ...prev, [name]: value }));
  };

  const handleEditSave = async (postId) => {
    setActionLoading(prev => ({ ...prev, [postId]: true }));
    try {
      const res = await fetch(`http://localhost:3000/api/posts/${postId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(editData)
      });
      const data = await res.json();
      if (data.success) {
        handleSuccess('Post updated');
        // update post in state
        setPosts(prev => prev.map(p => {
          if (p._id === postId) {
            return { ...p, title: editData.title, content: editData.content, tags: editData.tags.split(',').map(t => t.trim()) };
          }
          return p;
        }));
        setEditingPostId(null);
      } else {
        throw new Error(data.message || 'Edit failed');
      }
    } catch (err) {
      console.error('Edit error:', err);
      handleError('Edit failed');
    }
    setActionLoading(prev => ({ ...prev, [postId]: false }));
  };

  const handleDelete = async (postId, author) => {
    if (author !== loggedInUser) {
      handleError('You can only delete your own posts');
      return;
    }
    setActionLoading(prev => ({ ...prev, [postId]: true }));
    try {
      const res = await fetch(`http://localhost:3000/api/posts/${postId}`, {
        method: 'DELETE'
      });
      const data = await res.json();
      if (data.success) {
        handleSuccess('Post deleted');
        setPosts(prev => prev.filter(p => p._id !== postId));
      } else {
        throw new Error(data.message || 'Delete failed');
      }
    } catch (err) {
      console.error('Delete error:', err);
      handleError('Delete failed');
    }
    setActionLoading(prev => ({ ...prev, [postId]: false }));
  };

  const handleCommentsClick = async (postId) => {
    if (openCommentsPostId === postId) {
      setOpenCommentsPostId(null);
      return;
    }
    // Lazy load comments if not fetched yet
    if (!commentsByPost[postId]) {
      setActionLoading(prev => ({ ...prev, [postId]: true }));
      try {
        const res = await fetch(`http://localhost:3000/api/posts/${postId}/comments`);
        const data = await res.json();
        if (data.success) {
          setCommentsByPost(prev => ({ ...prev, [postId]: data.comments }));
        } else {
          throw new Error(data.message || 'Failed to fetch comments');
        }
      } catch (err) {
        console.error('Error fetching comments:', err);
        handleError('Could not load comments');
      }
      setActionLoading(prev => ({ ...prev, [postId]: false }));
    }
    setOpenCommentsPostId(postId);
  };

  const handleAddComment = async (postId) => {
    if (!newComment.trim()) {
      handleError('Comment cannot be empty');
      return;
    }
    setActionLoading(prev => ({ ...prev, [postId]: true }));
    try {
      const res = await fetch(`http://localhost:3000/api/posts/${postId}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: newComment, user: loggedInUser })
      });
      const data = await res.json();
      if (data.success) {
        handleSuccess('Comment added');
        setCommentsByPost(prev => ({
          ...prev,
          [postId]: prev[postId] ? [ ...prev[postId], data.comment ] : [ data.comment ]
        }));
        setNewComment('');
      } else {
        throw new Error(data.message || 'Add comment failed');
      }
    } catch (err) {
      console.error('Add comment error:', err);
      handleError('Failed to add comment');
    }
    setActionLoading(prev => ({ ...prev, [postId]: false }));
  };

  return (
    <div className="feed-container">
      <Navbar />

      <div className="feed-content">
        <div className="feed-header">
          <h1>Community Feed</h1>
          <p>Discover and engage with the latest posts from our community</p>

        </div>

        <div className="posts-container">
          {sortedPosts.length === 0 ? (
            <div className="no-posts">
              <h2>No posts yet</h2>
            </div>
          ) : (
            sortedPosts.map(post => {
              const commentCount = (commentsByPost[post._id] || []).length;
              const isEditing = editingPostId === post._id;
              const isAuthor = post.author === loggedInUser;

              return (
                <div key={post._id} className="post-card">
                  <div className="post-header">
                    <h2 className="post-title">
                      <Link to={`/post/${post._id}`}>{post.title}</Link>
                    </h2>
                    <div className="post-meta">
                      <span className="author-name">{post.author || 'Anonymous'}</span>
                      <span className="post-time">{post.createdAt ? new Date(post.createdAt).toLocaleString() : ''}</span>
                    </div>
                  </div>

                  {isEditing ? (
                    <div className="edit-block">
                      <input  
                        name="title"
                        value={editData.title}
                        onChange={handleEditChange}
                        disabled={actionLoading[post._id]}
                      />
                      <textarea
                        name="content"
                        value={editData.content}
                        onChange={handleEditChange}
                        disabled={actionLoading[post._id]}
                      />
                      <input
                        name="tags"
                        value={editData.tags}
                        onChange={handleEditChange}
                        disabled={actionLoading[post._id]}
                      />
                      <button 
                        onClick={() => handleEditSave(post._id)} 
                        disabled={actionLoading[post._id]}
                      >
                        {actionLoading[post._id] ? 'Saving...' : 'Save'}
                      </button>
                      <button 
                        onClick={() => setEditingPostId(null)} 
                        disabled={actionLoading[post._id]}
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <div className="post-body">
                      <p className="post-content-preview">{post.content}</p>
                      <div className="post-tags">
                        {post.tags && (
                          Array.isArray(post.tags)
                            ? post.tags.map((t, i) => <span key={i} className="tag">#{t}</span>)
                            : post.tags.split(',').map((t, i) => <span key={i} className="tag">#{t.trim()}</span>)
                        )}
                      </div>
                    </div>
                  )}

                  <div className="post-actions">
                    {isAuthor && !isEditing && (
                      <button 
                        onClick={() => handleEditStart(post)} 
                        disabled={actionLoading[post._id]}
                      >
                        Edit
                      </button>
                    )}
                    {isAuthor && (
                      <button 
                        onClick={() => handleDelete(post._id, post.author)} 
                        disabled={actionLoading[post._id]}
                      >
                        {actionLoading[post._id] ? 'Deleting...' : 'Delete'}
                      </button>
                    )}
                    <button 
                      onClick={() => handleCommentsClick(post._id)} 
                      disabled={actionLoading[post._id]}
                    >
                      {openCommentsPostId === post._id ? 'Hide Comments' : `Comments (${commentCount})`}
                    </button>
                  </div>

                  {openCommentsPostId === post._id && (
                    <div className="comments-section">
                      {(actionLoading[post._id] && !commentsByPost[post._id]) ? (
                        <p>Loading comments...</p>
                      ) : (
                        <div>
                          <form onSubmit={e => { e.preventDefault(); handleAddComment(post._id); }}>
                            <textarea
                              value={newComment}
                              onChange={e => setNewComment(e.target.value)}
                              placeholder="Add a comment..."
                              rows={3}
                              disabled={actionLoading[post._id]}
                            />
                            <button type="submit" disabled={actionLoading[post._id]}>
                              {actionLoading[post._id] ? 'Adding...' : 'Add Comment'}
                            </button>
                          </form>
                          <div className="comments-list">
                            {(commentsByPost[post._id] || []).map((c, idx) => (
                              <div key={idx} className="comment">
                                <span className="comment-user">{c.user || 'Anonymous'}</span>
                                <span className="comment-text">{c.text}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                </div>
              );
            })
          )}
        </div>



      </div>
    </div>
  );
};

export default Feed;
