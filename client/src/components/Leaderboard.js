import React, { useState, useEffect } from 'react';
import './Leaderboard.css';

function Leaderboard() {
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const fetchLeaderboard = async () => {
    try {
      const response = await fetch('/api/rewards/leaderboard');
      const data = await response.json();
      setLeaderboard(data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching leaderboard:', error);
      setLoading(false);
    }
  };

  const formatAddress = (address) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const getMedalEmoji = (rank) => {
    switch (rank) {
      case 1: return '🥇';
      case 2: return '🥈';
      case 3: return '🥉';
      default: return `#${rank}`;
    }
  };

  return (
    <div className="leaderboard">
      <div className="container">
        <div className="leaderboard-header">
          <h1>🏆 Leaderboard</h1>
          <p>Top contributors earning tokens for their knowledge</p>
        </div>

        <div className="leaderboard-card">
          {loading ? (
            <div className="loading">Loading leaderboard...</div>
          ) : leaderboard.length === 0 ? (
            <div className="no-data">
              <p>No data yet. Be the first to earn tokens!</p>
            </div>
          ) : (
            <div className="leaderboard-table">
              <div className="table-header">
                <div className="col-rank">Rank</div>
                <div className="col-user">User</div>
                <div className="col-tokens">Tokens Earned</div>
                <div className="col-reputation">Reputation</div>
              </div>

              {leaderboard.map((user) => (
                <div key={user.walletAddress} className={`table-row rank-${user.rank}`}>
                  <div className="col-rank">
                    <span className="rank-badge">{getMedalEmoji(user.rank)}</span>
                  </div>
                  <div className="col-user">
                    <div className="user-info">
                      <span className="username">{user.username}</span>
                      <span className="wallet-address">{formatAddress(user.walletAddress)}</span>
                    </div>
                  </div>
                  <div className="col-tokens">
                    <span className="token-amount">{user.tokensEarned.toFixed(1)} CFT</span>
                  </div>
                  <div className="col-reputation">
                    <span className="reputation-score">⭐ {user.reputation}</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="rewards-info-section">
            <h3>How to Earn Tokens</h3>
            <div className="earning-methods">
              <div className="method">
                <span className="method-icon">📝</span>
                <div>
                  <h4>Create Posts</h4>
                  <p>Earn 5 reputation points per post</p>
                </div>
              </div>
              <div className="method">
                <span className="method-icon">💬</span>
                <div>
                  <h4>Comment</h4>
                  <p>Earn 2 reputation + 1 token per comment</p>
                </div>
              </div>
              <div className="method">
                <span className="method-icon">👍</span>
                <div>
                  <h4>Get Upvoted</h4>
                  <p>Earn 1 reputation + 0.5 tokens per upvote</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Leaderboard;
