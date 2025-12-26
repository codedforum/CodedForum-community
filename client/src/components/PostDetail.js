import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import './PostDetail.css';

function PostDetail({ account }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);

  useEffect(() => {
    fetchPost();
  }, [id]);

  const fetchPost = async () => {
    try {
      const response = await fetch(`/api/posts/${id}`);
      const data = await response.json();
      setPost(data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching post:', error);
      setLoading(false);
    }
  };

  const handleVote = async (voteType) => {
    if (!account) {
      alert('Please connect your wallet to vote!');
      return;
    }

    try {
      const response = await fetch(`/api/posts/${id}/vote`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          voteType,
          voter: account
        }),
      });

      const data = await response.json();

      if (data.success) {
        setPost({
          ...post,
          upvotes: data.upvotes,
          downvotes: data.downvotes
        });
      }
    } catch (error) {
      console.error('Error voting:', error);
    }
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();

    if (!account) {
      alert('Please connect your wallet to comment!');
      return;
    }

    if (!commentText.trim()) return;

    setSubmittingComment(true);

    try {
      const response = await fetch(`/api/posts/${id}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          content: commentText,
          author: account
        }),
      });

      const data = await response.json();

      if (data.success) {
        setPost({
          ...post,
          comments: [...post.comments, data.comment]
        });
        setCommentText('');
        alert('Comment posted! You earned 2 reputation points and 1 token!');
      }
    } catch (error) {
      console.error('Error posting comment:', error);
    } finally {
      setSubmittingComment(false);
    }
  };

  const formatAddress = (address) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="post-detail">
        <div className="container">
          <div className="loading">Loading post...</div>
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="post-detail">
        <div className="container">
          <div className="error">Post not found</div>
          <button onClick={() => navigate('/')} className="btn btn-primary">
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="post-detail">
      <div className="container">
        <button onClick={() => navigate('/')} className="back-btn">
          ← Back to Posts
        </button>

        <div className="post-detail-card">
          <div className="post-header-detail">
            <div className="post-header-top">
              <span className="badge badge-primary">{post.category}</span>
              <span className="post-date">{formatDate(post.createdAt)}</span>
            </div>
            <h1>{post.title}</h1>
            <div className="author-info">
              <span>By {formatAddress(post.author)}</span>
            </div>
          </div>

          <div className="post-content-full">
            {post.content}
          </div>

          <div className="post-actions">
            <div className="voting">
              <button
                onClick={() => handleVote('up')}
                className="vote-btn upvote"
                disabled={!account}
              >
                👍 {post.upvotes}
              </button>
              <button
                onClick={() => handleVote('down')}
                className="vote-btn downvote"
                disabled={!account}
              >
                👎 {post.downvotes}
              </button>
            </div>
          </div>

          <div className="comments-section">
            <h2>Comments ({post.comments.length})</h2>

            {account && (
              <form onSubmit={handleCommentSubmit} className="comment-form">
                <textarea
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Share your thoughts..."
                  rows={4}
                />
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={submittingComment || !commentText.trim()}
                >
                  {submittingComment ? 'Posting...' : 'Post Comment'}
                </button>
              </form>
            )}

            <div className="comments-list">
              {post.comments.length === 0 ? (
                <p className="no-comments">No comments yet. Be the first to comment!</p>
              ) : (
                post.comments.map(comment => (
                  <div key={comment.id} className="comment">
                    <div className="comment-header">
                      <span className="comment-author">
                        {formatAddress(comment.author)}
                      </span>
                      <span className="comment-date">
                        {formatDate(comment.createdAt)}
                      </span>
                    </div>
                    <div className="comment-content">{comment.content}</div>
                    <div className="comment-actions">
                      <span className="comment-upvotes">👍 {comment.upvotes}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PostDetail;
