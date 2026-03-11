import express from 'express';
import WebSocket, { WebSocketServer } from 'ws';
import { DynamoDBClient, ScanCommand } from '@aws-sdk/client-dynamodb';
import cors from 'cors';
import dotenv from 'dotenv';
dotenv.config();



const app = express();
app.use(cors());
const PORT = process.env.PORT || 3001;

const dynamodb = new DynamoDBClient({ region: process.env.AWS_REGION || 'us-east-1' });
const wss = new WebSocketServer({ noServer: true });

async function broadcastResults() {
  try {
    const command = new ScanCommand({
      TableName: process.env.DYNAMODB_TABLE || 'election-results',
      Limit: 100,
    });

    const response = await dynamodb.send(command);
    const items = response.Items || [];

    // Aggregate by candidate
    const candidateMap = new Map();

    items.forEach((item) => {
      const candidateId = item.candidateId?.S || '';
      const existing = candidateMap.get(candidateId) || {
        candidateId,
        candidateName: item.candidateName?.S || '',
        totalVotes: 0,
        votesByRegion: {},
        sentimentBreakdown: { positive: 0, negative: 0, neutral: 0 },
        trendingTopics: [],
        lastUpdated: 0,
      };

      existing.totalVotes += parseInt(item.totalVotes?.N || '0');
      existing.lastUpdated = Math.max(
        existing.lastUpdated,
        parseInt(item.lastUpdated?.N || '0')
      );

      // Aggregate regions
      ['North', 'South', 'East', 'West', 'Central'].forEach((region) => {
        const key = `region_${region}`;
        if (item[key]?.N) {
          existing.votesByRegion[region] =
            (existing.votesByRegion[region] || 0) + parseInt(item[key].N);
        }
      });

      // Aggregate sentiments
      ['positive', 'negative', 'neutral'].forEach((sentiment) => {
        const key = `sentiment_${sentiment}`;
        if (item[key]?.N) {
          existing.sentimentBreakdown[sentiment] += parseInt(item[key].N);
        }
      });

      // Trending topics
      if (item.trendingTopics?.SS) {
        existing.trendingTopics = [
          ...new Set([...existing.trendingTopics, ...item.trendingTopics.SS]),
        ];
      }

      candidateMap.set(candidateId, existing);
    });

    const results = Array.from(candidateMap.values());

    // Broadcast to all clients
    wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(JSON.stringify({ type: 'results-update', data: results }));
      }
    });

    console.log(`📊 Broadcasted results to ${wss.clients.size} clients`);
  } catch (error) {
    console.error('❌ Broadcast error:', error);
  }
}

// Broadcast every 3 seconds
setInterval(broadcastResults, 500);

const server = app.listen(PORT, () => {
  console.log(`🚀 WebSocket server running on ws://localhost:${PORT}`);
});

server.on('upgrade', (request, socket, head) => {
  wss.handleUpgrade(request, socket, head, (ws) => {
    console.log('✅ Client connected');
    wss.emit('connection', ws, request);
  });
});

app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    clients: wss.clients.size,
    uptime: process.uptime(),
  });
});

app.get('/api/stats', async (req, res) => {
  try {
    const command = new ScanCommand({
      TableName: process.env.DYNAMODB_TABLE || 'election-results',
    });
    const response = await dynamodb.send(command);
    res.json({ totalRecords: response.Count, items: response.Items });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});
