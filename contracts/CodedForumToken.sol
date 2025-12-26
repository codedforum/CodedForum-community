// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title CodedForumToken
 * @dev ERC20 Token for CodedForum Learn-to-Earn rewards
 */
contract CodedForumToken is ERC20, Ownable {

    // Reward amounts for different actions
    uint256 public constant POST_REWARD = 10 * 10**18; // 10 tokens
    uint256 public constant COMMENT_REWARD = 2 * 10**18; // 2 tokens
    uint256 public constant UPVOTE_REWARD = 1 * 10**18; // 1 token

    // Mapping to track user reputation
    mapping(address => uint256) public reputation;

    // Mapping to track claimed rewards
    mapping(address => uint256) public totalRewardsClaimed;

    // Events
    event RewardClaimed(address indexed user, uint256 amount, string reason);
    event ReputationUpdated(address indexed user, uint256 newReputation);

    constructor() ERC20("CodedForum Token", "CFT") Ownable(msg.sender) {
        // Mint initial supply to contract owner
        _mint(msg.sender, 1000000 * 10**18); // 1 million tokens
    }

    /**
     * @dev Reward user for creating a post
     */
    function rewardPost(address user) external onlyOwner {
        require(user != address(0), "Invalid user address");

        _mint(user, POST_REWARD);
        reputation[user] += 5;
        totalRewardsClaimed[user] += POST_REWARD;

        emit RewardClaimed(user, POST_REWARD, "Post creation");
        emit ReputationUpdated(user, reputation[user]);
    }

    /**
     * @dev Reward user for commenting
     */
    function rewardComment(address user) external onlyOwner {
        require(user != address(0), "Invalid user address");

        _mint(user, COMMENT_REWARD);
        reputation[user] += 2;
        totalRewardsClaimed[user] += COMMENT_REWARD;

        emit RewardClaimed(user, COMMENT_REWARD, "Comment creation");
        emit ReputationUpdated(user, reputation[user]);
    }

    /**
     * @dev Reward user for receiving upvotes
     */
    function rewardUpvote(address user) external onlyOwner {
        require(user != address(0), "Invalid user address");

        _mint(user, UPVOTE_REWARD);
        reputation[user] += 1;
        totalRewardsClaimed[user] += UPVOTE_REWARD;

        emit RewardClaimed(user, UPVOTE_REWARD, "Upvote received");
        emit ReputationUpdated(user, reputation[user]);
    }

    /**
     * @dev Get user's reputation score
     */
    function getReputation(address user) external view returns (uint256) {
        return reputation[user];
    }

    /**
     * @dev Get total rewards claimed by user
     */
    function getTotalRewards(address user) external view returns (uint256) {
        return totalRewardsClaimed[user];
    }

    /**
     * @dev Batch reward multiple users
     */
    function batchReward(address[] calldata users, uint256[] calldata amounts) external onlyOwner {
        require(users.length == amounts.length, "Arrays length mismatch");

        for (uint256 i = 0; i < users.length; i++) {
            _mint(users[i], amounts[i]);
            totalRewardsClaimed[users[i]] += amounts[i];
            emit RewardClaimed(users[i], amounts[i], "Batch reward");
        }
    }
}
