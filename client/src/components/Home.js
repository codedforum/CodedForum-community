import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './Home.css';

function Home({ account }) {
  const [posts, setPosts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPosts();
    fetchCategories();
  }, []);

  const fetchPosts = async () => {
    try {
      const response = await fetch('/api/posts');
      const data = await response.json();
      setPosts(data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching posts:', error);
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await fetch('/api/categories');
      const data = await response.json();
      setCategories([{ id: 0, name: 'All', icon: '🌐' }, ...data]);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const filteredPosts = selectedCategory === 'All'
    ? posts
    : posts.filter(post => post.category === selectedCategory);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatAddress = (address) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  return (
    <div className="home">
      <div className="container">
        <div className="hero">
          <h1>Welcome to CodedForum</h1>
          <p>A Web3 Learn-to-Earn Community where knowledge meets rewards</p>
          {account && (
            <Link to="/create" className="btn btn-primary">
              Create Your First Post
            </Link>
          )}
        </div>

        <div className="categories">
          {categories.map(category => (
            <button
              key={category.id}
              className={`category-btn ${selectedCategory === category.name ? 'active' : ''}`}
              onClick={() => setSelectedCategory(category.name)}
            >
              <span>{category.icon}</span> {category.name}
            </button>
          ))}
        </div>

        <div className="posts-section">
          <h2>Recent Discussions</h2>

          {loading ? (
            <div className="loading">Loading posts...</div>
          ) : filteredPosts.length === 0 ? (
            <div className="no-posts">
              <p>No posts yet. Be the first to start a discussion!</p>
              {account && (
                <Link to="/create" className="btn btn-primary">
                  Create Post
                </Link>
              )}
            </div>
          ) : (
            <div className="posts-list">
              {filteredPosts.map(post => (
                <div key={post.id} className="post-card">
                  <div className="post-header">
                    <Link to={`/post/${post.id}`} className="post-title">
                      {post.title}
                    </Link>
                    <span className="badge badge-primary">{post.category}</span>
                  </div>

                  <div className="post-content-preview">
                    {post.content.substring(0, 150)}
                    {post.content.length > 150 && '...'}
                  </div>

                  <div className="post-footer">
                    <div className="post-meta">
                      <span className="author">By {formatAddress(post.author)}</span>
                      <span className="date">{formatDate(post.createdAt)}</span>
                    </div>

                    <div className="post-stats">
                      <span className="stat">👍 {post.upvotes}</span>
                      <span className="stat">💬 {post.comments.length}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Home;
