// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {FHE, euint32, ebool, externalEuint32} from "@fhevm/solidity/lib/FHE.sol";
import {SepoliaConfig} from "@fhevm/solidity/config/ZamaConfig.sol";

/// @title FHE Aim Trainer - Privacy-Preserving On-Chain Shooting Range
/// @author FHEVM Gaming Team
/// @notice A shooting training game using FHEVM to encrypt player stats
contract FHEAimTrainer is SepoliaConfig {
    // Game modes
    uint8 public constant MODE_CLASSIC = 0;
    uint8 public constant MODE_COMBO = 1;

    /// @notice Single game record
    struct GameRecord {
        uint256 timestamp;
        uint8 mode;
        euint32 score;
        euint32 hits;
        euint32 shots;
        euint32 avgReactionTime;
    }

    /// @notice Player aggregate statistics
    struct PlayerStats {
        uint256 totalGames;
        euint32 totalScore;
        euint32 bestScore;
        euint32 totalHits;
        euint32 totalShots;
        bool isPublicViewAllowed;
    }

    // State variables
    mapping(address => PlayerStats) public playerStats;
    mapping(address => GameRecord[]) private playerGameHistory;
    address[] public allPlayers;
    
    // Events
    event GameResultSubmitted(
        address indexed player,
        uint256 gameIndex,
        uint8 mode,
        euint32 score,
        euint32 hits,
        euint32 shots
    );
    
    event PublicViewPermissionChanged(
        address indexed player,
        bool allowed
    );

    /// @notice Submit game result with encrypted data
    /// @param mode Game mode (0=Classic, 1=Combo)
    /// @param encryptedScore Encrypted score input
    /// @param encryptedHits Encrypted hits input
    /// @param encryptedShots Encrypted shots input
    /// @param encryptedAvgTime Encrypted average reaction time input
    /// @param inputProof Combined input proof for all inputs
    function submitGameResult(
        uint8 mode,
        externalEuint32 encryptedScore,
        externalEuint32 encryptedHits,
        externalEuint32 encryptedShots,
        externalEuint32 encryptedAvgTime,
        bytes calldata inputProof
    ) external {
        require(mode == MODE_CLASSIC || mode == MODE_COMBO, "Invalid mode");

        _processGameResult(
            mode,
            FHE.fromExternal(encryptedScore, inputProof),
            FHE.fromExternal(encryptedHits, inputProof),
            FHE.fromExternal(encryptedShots, inputProof),
            FHE.fromExternal(encryptedAvgTime, inputProof)
        );
    }

    /// @notice Internal function to process game result
    function _processGameResult(
        uint8 mode,
        euint32 score,
        euint32 hits,
        euint32 shots,
        euint32 avgTime
    ) private {
        // Store game record
        playerGameHistory[msg.sender].push(GameRecord({
            timestamp: block.timestamp,
            mode: mode,
            score: score,
            hits: hits,
            shots: shots,
            avgReactionTime: avgTime
        }));

        // Get the index of the newly added record
        uint256 recordIndex = playerGameHistory[msg.sender].length - 1;
        GameRecord storage record = playerGameHistory[msg.sender][recordIndex];

        // Grant permissions for the game record (authorize from storage reference)
        FHE.allow(record.score, msg.sender);
        FHE.allow(record.hits, msg.sender);
        FHE.allow(record.shots, msg.sender);
        FHE.allow(record.avgReactionTime, msg.sender);
        
        // Also allow contract to access these values for future re-authorization
        FHE.allowThis(record.score);
        FHE.allowThis(record.hits);
        FHE.allowThis(record.shots);
        FHE.allowThis(record.avgReactionTime);

        // Update stats
        PlayerStats storage stats = playerStats[msg.sender];
        
        if (stats.totalGames == 0) {
            allPlayers.push(msg.sender);
            stats.totalScore = score;
            stats.bestScore = score;
            stats.totalHits = hits;
            stats.totalShots = shots;
        } else {
            stats.totalScore = FHE.add(stats.totalScore, score);
            stats.bestScore = FHE.select(FHE.gt(score, stats.bestScore), score, stats.bestScore);
            stats.totalHits = FHE.add(stats.totalHits, hits);
            stats.totalShots = FHE.add(stats.totalShots, shots);
        }
        
        stats.totalGames++;

        // Grant permissions for player stats
        FHE.allow(stats.totalScore, msg.sender);
        FHE.allow(stats.bestScore, msg.sender);
        FHE.allow(stats.totalHits, msg.sender);
        FHE.allow(stats.totalShots, msg.sender);
        
        FHE.allowThis(stats.totalScore);
        FHE.allowThis(stats.bestScore);
        FHE.allowThis(stats.totalHits);
        FHE.allowThis(stats.totalShots);

        emit GameResultSubmitted(msg.sender, stats.totalGames - 1, mode, score, hits, shots);
    }

    /// @notice Get player's game history
    /// @param player Player address
    /// @return Array of game records
    function getPlayerGameHistory(address player)
        external
        view
        returns (GameRecord[] memory)
    {
        return playerGameHistory[player];
    }

    /// @notice Grant permission to decrypt game history for caller
    /// @dev Call this before attempting to decrypt game records
    function allowMyGameHistory() external {
        GameRecord[] storage history = playerGameHistory[msg.sender];
        for (uint256 i = 0; i < history.length; i++) {
            FHE.allow(history[i].score, msg.sender);
            FHE.allow(history[i].hits, msg.sender);
            FHE.allow(history[i].shots, msg.sender);
            FHE.allow(history[i].avgReactionTime, msg.sender);
        }
    }

    /// @notice Grant permission to decrypt a specific game record for caller
    /// @param index The index of the game record
    function allowMyGameRecord(uint256 index) external {
        require(index < playerGameHistory[msg.sender].length, "Invalid index");
        GameRecord storage record = playerGameHistory[msg.sender][index];
        FHE.allow(record.score, msg.sender);
        FHE.allow(record.hits, msg.sender);
        FHE.allow(record.shots, msg.sender);
        FHE.allow(record.avgReactionTime, msg.sender);
    }

    /// @notice Get player's game count
    /// @param player Player address
    /// @return Number of games played
    function getPlayerGameCount(address player) external view returns (uint256) {
        return playerGameHistory[player].length;
    }

    /// @notice Set public view permission for leaderboard
    /// @param allowed Whether to allow public viewing
    function setPublicViewPermission(bool allowed) external {
        PlayerStats storage stats = playerStats[msg.sender];
        stats.isPublicViewAllowed = allowed;

        if (allowed) {
            // Authorize contract to enable public viewing
            FHE.allow(stats.totalScore, address(this));
            FHE.allow(stats.bestScore, address(this));
            FHE.allow(stats.totalHits, address(this));
            FHE.allow(stats.totalShots, address(this));
        }

        emit PublicViewPermissionChanged(msg.sender, allowed);
    }

    /// @notice Get leaderboard data for all players
    /// @return players Array of player addresses
    /// @return totalScores Array of encrypted total scores
    /// @return bestScores Array of encrypted best scores
    /// @return totalHits Array of encrypted total hits
    /// @return totalShots Array of encrypted total shots
    /// @return gamesPlayed Array of total games played (plaintext)
    /// @return isPublic Array of public view permissions
    function getLeaderboardData()
        external
        view
        returns (
            address[] memory players,
            euint32[] memory totalScores,
            euint32[] memory bestScores,
            euint32[] memory totalHits,
            euint32[] memory totalShots,
            uint256[] memory gamesPlayed,
            bool[] memory isPublic
        )
    {
        uint256 playerCount = allPlayers.length;
        players = new address[](playerCount);
        totalScores = new euint32[](playerCount);
        bestScores = new euint32[](playerCount);
        totalHits = new euint32[](playerCount);
        totalShots = new euint32[](playerCount);
        gamesPlayed = new uint256[](playerCount);
        isPublic = new bool[](playerCount);

        for (uint256 i = 0; i < playerCount; i++) {
            address player = allPlayers[i];
            PlayerStats storage stats = playerStats[player];
            
            players[i] = player;
            totalScores[i] = stats.totalScore;
            bestScores[i] = stats.bestScore;
            totalHits[i] = stats.totalHits;
            totalShots[i] = stats.totalShots;
            gamesPlayed[i] = stats.totalGames;
            isPublic[i] = stats.isPublicViewAllowed;
        }

        return (players, totalScores, bestScores, totalHits, totalShots, gamesPlayed, isPublic);
    }

    /// @notice Get total number of players
    /// @return Player count
    function getTotalPlayers() external view returns (uint256) {
        return allPlayers.length;
    }

    /// @notice Get player statistics
    /// @param player Player address
    /// @return stats Player statistics struct
    function getPlayerStats(address player) 
        external 
        view 
        returns (PlayerStats memory stats) 
    {
        return playerStats[player];
    }
}

