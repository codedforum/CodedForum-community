const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// In-memory data storage (replace with MongoDB in production)
const posts = [];
const users = new Map();
const rewards = new Map();

// Routes
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'CodedForum API is running' });
});

// User routes
app.post('/api/users/register', (req, res) => {
  const { walletAddress, username } = req.body;

  if (!walletAddress) {
    return res.status(400).json({ error: 'Wallet address required' });
  }

  const user = {
    walletAddress: walletAddress.toLowerCase(),
    username: username || `User_${walletAddress.slice(0, 6)}`,
    reputation: 0,
    tokensEarned: 0,
    postsCount: 0,
    joinedAt: new Date().toISOString()
  };

  users.set(user.walletAddress, user);
  res.json({ success: true, user });
});

app.get('/api/users/:walletAddress', (req, res) => {
  const walletAddress = req.params.walletAddress.toLowerCase();
  const user = users.get(walletAddress);

  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  res.json(user);
});

// Post routes
app.get('/api/posts', (req, res) => {
  const sortedPosts = [...posts].sort((a, b) =>
    new Date(b.createdAt) - new Date(a.createdAt)
  );
  res.json(sortedPosts);
});

app.post('/api/posts', (req, res) => {
  const { title, content, author, category, ipfsHash } = req.body;

  if (!title || !content || !author) {
    return res.status(400).json({ error: 'Title, content, and author required' });
  }

  const post = {
    id: `post_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    title,
    content,
    author: author.toLowerCase(),
    category: category || 'General',
    ipfsHash: ipfsHash || null,
    upvotes: 0,
    downvotes: 0,
    comments: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  posts.push(post);

  // Update user stats
  const user = users.get(author.toLowerCase());
  if (user) {
    user.postsCount += 1;
    user.reputation += 5; // Base reputation for posting
  }

  res.json({ success: true, post });
});

app.get('/api/posts/:id', (req, res) => {
  const post = posts.find(p => p.id === req.params.id);

  if (!post) {
    return res.status(404).json({ error: 'Post not found' });
  }

  res.json(post);
});

// Comment routes
app.post('/api/posts/:id/comments', (req, res) => {
  const { content, author } = req.body;
  const postId = req.params.id;

  const post = posts.find(p => p.id === postId);
  if (!post) {
    return res.status(404).json({ error: 'Post not found' });
  }

  const comment = {
    id: `comment_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    content,
    author: author.toLowerCase(),
    upvotes: 0,
    createdAt: new Date().toISOString()
  };

  post.comments.push(comment);

  // Award reputation for commenting
  const user = users.get(author.toLowerCase());
  if (user) {
    user.reputation += 2;
    user.tokensEarned += 1;
  }

  res.json({ success: true, comment });
});

// Voting routes
app.post('/api/posts/:id/vote', (req, res) => {
  const { voteType, voter } = req.body;
  const postId = req.params.id;

  const post = posts.find(p => p.id === postId);
  if (!post) {
    return res.status(404).json({ error: 'Post not found' });
  }

  if (voteType === 'up') {
    post.upvotes += 1;
    // Award tokens to post author
    const author = users.get(post.author);
    if (author) {
      author.reputation += 1;
      author.tokensEarned += 0.5;
    }
  } else if (voteType === 'down') {
    post.downvotes += 1;
  }

  res.json({ success: true, upvotes: post.upvotes, downvotes: post.downvotes });
});

// Rewards routes
app.get('/api/rewards/leaderboard', (req, res) => {
  const leaderboard = Array.from(users.values())
    .sort((a, b) => b.tokensEarned - a.tokensEarned)
    .slice(0, 10)
    .map((user, index) => ({
      rank: index + 1,
      username: user.username,
      walletAddress: user.walletAddress,
      tokensEarned: user.tokensEarned,
      reputation: user.reputation
    }));

  res.json(leaderboard);
});

app.post('/api/rewards/claim', (req, res) => {
  const { walletAddress } = req.body;
  const user = users.get(walletAddress.toLowerCase());

  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  const claimableTokens = user.tokensEarned;

  res.json({
    success: true,
    walletAddress: user.walletAddress,
    tokensEarned: claimableTokens,
    message: `${claimableTokens} tokens ready to claim!`
  });
});

// Categories route
app.get('/api/categories', (req, res) => {
  res.json([
    { id: 1, name: 'General', icon: '💬' },
    { id: 2, name: 'DeFi', icon: '💰' },
    { id: 3, name: 'NFTs', icon: '🎨' },
    { id: 4, name: 'Smart Contracts', icon: '📜' },
    { id: 5, name: 'Tutorials', icon: '📚' },
    { id: 6, name: 'News', icon: '📰' },
    { id: 7, name: 'Development', icon: '⚙️' },
    { id: 8, name: 'Community', icon: '👥' }
  ]);
});

app.listen(PORT, () => {
  console.log(`🚀 CodedForum API server running on port ${PORT}`);
  console.log(`📡 API available at http://localhost:${PORT}/api`);
});
