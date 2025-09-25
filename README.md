# 🚶‍♂️ StepRewards: Blockchain-Powered Fitness Incentives

Welcome to StepRewards, a Web3 project that tackles the real-world problem of low motivation for daily physical activity! In a world where sedentary lifestyles contribute to health issues like obesity and mental fatigue, StepRewards uses the Stacks blockchain to reward users with tokens for hitting daily step goals. By integrating fitness tracking (via oracles) with decentralized incentives, users stay motivated, earn crypto, and build healthier habits—all transparently and securely on-chain.

## ✨ Features

🏃 Track and verify daily steps via trusted oracles  
🎯 Set personalized daily step goals (e.g., 10,000 steps)  
💰 Earn reward tokens for meeting goals, with bonuses for streaks  
🔒 Immutable records of achievements and rewards  
📈 Stake tokens to boost future rewards  
🗳️ Community governance for updating reward parameters  
🏅 Mint NFTs for milestone achievements  
🔄 Trade or redeem tokens in an on-chain marketplace  
📊 Analytics for personal progress tracking  
🚫 Anti-cheat mechanisms to ensure fair play  

## 🛠 How It Works

**For Users**  
- Connect your wallet and register your profile.  
- Set a daily step goal using the goal-setter contract.  
- Sync your fitness data (e.g., from a wearable) via an oracle submission.  
- Once verified, claim your tokens if you hit the goal—get extra for consistent streaks!  
- Stake earned tokens for yield, vote on governance proposals, or trade them.  
- Unlock NFTs for big milestones like 30-day streaks.  

**For Verifiers/Community**  
- Use the analytics contract to view user progress (anonymized).  
- Participate in governance to adjust reward rates or add features.  
- Check oracle submissions for transparency and dispute if needed.  

That's it! Turn your walks into wealth while staying healthy.

## 📜 Smart Contracts

This project involves 8 smart contracts written in Clarity for the Stacks blockchain, ensuring modularity, security, and scalability:  

1. **TokenContract**: Manages the SIP-10 fungible token (STEP) used for rewards, including minting, burning, and transfers.  
2. **UserRegistry**: Handles user registration, profile storage, and basic KYC-like verification to prevent duplicates.  
3. **GoalSetter**: Allows users to set and update daily step goals, storing them immutably.  
4. **OracleIntegrator**: Integrates with external oracles to submit and verify step data securely, with timestamping.  
5. **RewardDistributor**: Calculates and distributes tokens based on verified steps, including streak bonuses.  
6. **StakingPool**: Enables token staking for additional yields, with locking periods and reward multipliers.  
7. **GovernanceDAO**: Facilitates community voting on parameters like reward rates or oracle trusts.  
8. **AchievementNFT**: Mints and manages NFTs for fitness milestones, with metadata storage and trading hooks.