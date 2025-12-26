import React from 'react';
import { Link } from 'react-router-dom';
import './Header.css';

function Header({ account, connectWallet, disconnectWallet }) {
  const formatAddress = (address) => {
    if (!address) return '';
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  return (
    <header className="header">
      <div className="header-container">
        <Link to="/" className="logo">
          <span className="logo-icon">🚀</span>
          <span className="logo-text">CodedForum</span>
        </Link>

        <nav className="nav">
          <Link to="/" className="nav-link">Home</Link>
          <Link to="/leaderboard" className="nav-link">Leaderboard</Link>
          {account && (
            <>
              <Link to="/create" className="nav-link">Create Post</Link>
              <Link to="/profile" className="nav-link">Profile</Link>
            </>
          )}
        </nav>

        <div className="wallet-section">
          {account ? (
            <div className="wallet-connected">
              <span className="wallet-address">{formatAddress(account)}</span>
              <button onClick={disconnectWallet} className="btn btn-secondary">
                Disconnect
              </button>
            </div>
          ) : (
            <button onClick={connectWallet} className="btn btn-primary">
              Connect Wallet
            </button>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;
