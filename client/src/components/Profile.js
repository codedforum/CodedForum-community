import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './Profile.css';

function Profile({ account }) {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [claiming, setClaiming] = useState(false);

  useEffect(() => {
    if (account) {
      fetchUserProfile();
    } else {
      setLoading(false);
    }
  }, [account]);

  const fetchUserProfile = async () => {
    try {
      const response = await fetch(`/api/users/${account}`);

      if (response.ok) {
        const data = await response.json();
        setUser(data);
      }
      setLoading(false);
    } catch (error) {
      console.error('Error fetching user profile:', error);
      setLoading(false);
    }
  };

  const handleClaimRewards = async () => {
    if (!account || !user) return;

    setClaiming(true);

    try {
      const response = await fetch('/api/rewards/claim', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          walletAddress: account
        }),
      });

      const data = await response.json();

      if (data.success) {
        alert(`Successfully claimed ${data.tokensEarned} tokens! Check your wallet.`);
      }
    } catch (error) {
      console.error('Error claiming rewards:', error);
      alert('Failed to claim rewards. Please try again.');
    } finally {
      setClaiming(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (!account) {
    return (
      <div className="profile">
        <div className="container">
          <div className="connect-prompt">
            <h2>Connect Your Wallet</h2>
            <p>Please connect your wallet to view your profile!</p>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="profile">
        <div className="container">
          <div className="loading">Loading profile...</div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="profile">
        <div className="container">
          <div className="error">Profile not found</div>
        </div>
      </div>
    );
  }

  return (
    <div className="profile">
      <div className="container">
        <div className="profile-card">
          <div className="profile-header">
            <div className="profile-avatar">
              <span className="avatar-emoji">👤</span>
            </div>
            <div className="profile-info">
              <h1>{user.username}</h1>
              <p className="wallet-address">{account}</p>
              <p className="joined-date">Member since {formatDate(user.joinedAt)}</p>
            </div>
          </div>

          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon">💰</div>
              <div className="stat-content">
                <div className="stat-value">{user.tokensEarned.toFixed(1)}</div>
                <div className="stat-label">Tokens Earned</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon">⭐</div>
              <div className="stat-content">
                <div className="stat-value">{user.reputation}</div>
                <div className="stat-label">Reputation Score</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon">📝</div>
              <div className="stat-content">
                <div className="stat-value">{user.postsCount}</div>
                <div className="stat-label">Posts Created</div>
              </div>
            </div>
          </div>

          <div className="rewards-section">
            <h2>Claim Your Rewards</h2>
            <div className="claim-card">
              <div className="claimable-amount">
                <span className="amount">{user.tokensEarned.toFixed(1)} CFT</span>
                <span className="label">Available to Claim</span>
              </div>
              <button
                onClick={handleClaimRewards}
                className="btn btn-success claim-btn"
                disabled={claiming || user.tokensEarned === 0}
              >
                {claiming ? 'Claiming...' : 'Claim Tokens'}
              </button>
            </div>
            <p className="claim-note">
              Tokens will be sent to your connected wallet address
            </p>
          </div>

          <div className="activity-section">
            <h2>Your Activity</h2>
            <div className="activity-summary">
              <div className="activity-item">
                <span className="activity-label">Total Posts:</span>
                <span className="activity-value">{user.postsCount}</span>
              </div>
              <div className="activity-item">
                <span className="activity-label">Reputation Earned:</span>
                <span className="activity-value">{user.reputation} points</span>
              </div>
              <div className="activity-item">
                <span className="activity-label">Tokens Earned:</span>
                <span className="activity-value">{user.tokensEarned.toFixed(1)} CFT</span>
              </div>
            </div>
          </div>

          <div className="actions">
            <button onClick={() => navigate('/create')} className="btn btn-primary">
              Create New Post
            </button>
            <button onClick={() => navigate('/leaderboard')} className="btn btn-secondary">
              View Leaderboard
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile;
