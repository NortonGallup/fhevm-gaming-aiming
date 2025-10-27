
/*
  This file is auto-generated.
  Command: 'npm run genabi'
*/
export const FHEAimTrainerABI = {
  "abi": [
    {
      "anonymous": false,
      "inputs": [
        {
          "indexed": true,
          "internalType": "address",
          "name": "player",
          "type": "address"
        },
        {
          "indexed": false,
          "internalType": "uint256",
          "name": "gameIndex",
          "type": "uint256"
        },
        {
          "indexed": false,
          "internalType": "uint8",
          "name": "mode",
          "type": "uint8"
        },
        {
          "indexed": false,
          "internalType": "euint32",
          "name": "score",
          "type": "bytes32"
        },
        {
          "indexed": false,
          "internalType": "euint32",
          "name": "hits",
          "type": "bytes32"
        },
        {
          "indexed": false,
          "internalType": "euint32",
          "name": "shots",
          "type": "bytes32"
        }
      ],
      "name": "GameResultSubmitted",
      "type": "event"
    },
    {
      "anonymous": false,
      "inputs": [
        {
          "indexed": true,
          "internalType": "address",
          "name": "player",
          "type": "address"
        },
        {
          "indexed": false,
          "internalType": "bool",
          "name": "allowed",
          "type": "bool"
        }
      ],
      "name": "PublicViewPermissionChanged",
      "type": "event"
    },
    {
      "inputs": [],
      "name": "MODE_CLASSIC",
      "outputs": [
        {
          "internalType": "uint8",
          "name": "",
          "type": "uint8"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [],
      "name": "MODE_COMBO",
      "outputs": [
        {
          "internalType": "uint8",
          "name": "",
          "type": "uint8"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        }
      ],
      "name": "allPlayers",
      "outputs": [
        {
          "internalType": "address",
          "name": "",
          "type": "address"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [],
      "name": "allowMyGameHistory",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "uint256",
          "name": "index",
          "type": "uint256"
        }
      ],
      "name": "allowMyGameRecord",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [],
      "name": "getLeaderboardData",
      "outputs": [
        {
          "internalType": "address[]",
          "name": "players",
          "type": "address[]"
        },
        {
          "internalType": "euint32[]",
          "name": "totalScores",
          "type": "bytes32[]"
        },
        {
          "internalType": "euint32[]",
          "name": "bestScores",
          "type": "bytes32[]"
        },
        {
          "internalType": "euint32[]",
          "name": "totalHits",
          "type": "bytes32[]"
        },
        {
          "internalType": "euint32[]",
          "name": "totalShots",
          "type": "bytes32[]"
        },
        {
          "internalType": "uint256[]",
          "name": "gamesPlayed",
          "type": "uint256[]"
        },
        {
          "internalType": "bool[]",
          "name": "isPublic",
          "type": "bool[]"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "address",
          "name": "player",
          "type": "address"
        }
      ],
      "name": "getPlayerGameCount",
      "outputs": [
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "address",
          "name": "player",
          "type": "address"
        }
      ],
      "name": "getPlayerGameHistory",
      "outputs": [
        {
          "components": [
            {
              "internalType": "uint256",
              "name": "timestamp",
              "type": "uint256"
            },
            {
              "internalType": "uint8",
              "name": "mode",
              "type": "uint8"
            },
            {
              "internalType": "euint32",
              "name": "score",
              "type": "bytes32"
            },
            {
              "internalType": "euint32",
              "name": "hits",
              "type": "bytes32"
            },
            {
              "internalType": "euint32",
              "name": "shots",
              "type": "bytes32"
            },
            {
              "internalType": "euint32",
              "name": "avgReactionTime",
              "type": "bytes32"
            }
          ],
          "internalType": "struct FHEAimTrainer.GameRecord[]",
          "name": "",
          "type": "tuple[]"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "address",
          "name": "player",
          "type": "address"
        }
      ],
      "name": "getPlayerStats",
      "outputs": [
        {
          "components": [
            {
              "internalType": "uint256",
              "name": "totalGames",
              "type": "uint256"
            },
            {
              "internalType": "euint32",
              "name": "totalScore",
              "type": "bytes32"
            },
            {
              "internalType": "euint32",
              "name": "bestScore",
              "type": "bytes32"
            },
            {
              "internalType": "euint32",
              "name": "totalHits",
              "type": "bytes32"
            },
            {
              "internalType": "euint32",
              "name": "totalShots",
              "type": "bytes32"
            },
            {
              "internalType": "bool",
              "name": "isPublicViewAllowed",
              "type": "bool"
            }
          ],
          "internalType": "struct FHEAimTrainer.PlayerStats",
          "name": "stats",
          "type": "tuple"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [],
      "name": "getTotalPlayers",
      "outputs": [
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "address",
          "name": "",
          "type": "address"
        }
      ],
      "name": "playerStats",
      "outputs": [
        {
          "internalType": "uint256",
          "name": "totalGames",
          "type": "uint256"
        },
        {
          "internalType": "euint32",
          "name": "totalScore",
          "type": "bytes32"
        },
        {
          "internalType": "euint32",
          "name": "bestScore",
          "type": "bytes32"
        },
        {
          "internalType": "euint32",
          "name": "totalHits",
          "type": "bytes32"
        },
        {
          "internalType": "euint32",
          "name": "totalShots",
          "type": "bytes32"
        },
        {
          "internalType": "bool",
          "name": "isPublicViewAllowed",
          "type": "bool"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [],
      "name": "protocolId",
      "outputs": [
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        }
      ],
      "stateMutability": "pure",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "bool",
          "name": "allowed",
          "type": "bool"
        }
      ],
      "name": "setPublicViewPermission",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "uint8",
          "name": "mode",
          "type": "uint8"
        },
        {
          "internalType": "externalEuint32",
          "name": "encryptedScore",
          "type": "bytes32"
        },
        {
          "internalType": "externalEuint32",
          "name": "encryptedHits",
          "type": "bytes32"
        },
        {
          "internalType": "externalEuint32",
          "name": "encryptedShots",
          "type": "bytes32"
        },
        {
          "internalType": "externalEuint32",
          "name": "encryptedAvgTime",
          "type": "bytes32"
        },
        {
          "internalType": "bytes",
          "name": "inputProof",
          "type": "bytes"
        }
      ],
      "name": "submitGameResult",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    }
  ]
} as const;

