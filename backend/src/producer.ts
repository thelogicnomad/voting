import { KinesisClient, PutRecordsCommand } from '@aws-sdk/client-kinesis';

const kinesis = new KinesisClient({ region:  'us-east-1' });
const STREAM_NAME = process.env.KINESIS_STREAM || 'election-stream';

const candidates = [
  { id: 'cand1', name: 'chirag s', topics: ['healthcare', 'education'] },
  { id: 'cand2', name: 'Arijeet', topics: ['economy', 'jobs'] },
  { id: 'cand3', name: 'Gowtham j', topics: ['climate', 'technology'] },
];

const regions = ['North', 'South', 'East', 'West', 'Central'];
const sentiments = ['positive', 'negative', 'neutral'] as const;

const tweetTemplates = [
  'Great candidate! Support for {topic} #election2025',
  '{name} has the best policy on {topic}',
  'Impressed with the debate performance',
  'Strong leadership qualities from {name}',
];

function generateVote() {
  const candidate = candidates[Math.floor(Math.random() * candidates.length)];
  if (!candidate) throw new Error('No candidate available');

  const topicIndex = Math.floor(Math.random() * (candidate.topics?.length || 0));
  const topic: string = (candidate.topics?.[topicIndex] ?? 'general');

  const tplIndex = Math.floor(Math.random() * (tweetTemplates?.length || 0));
  const template: string = (tweetTemplates?.[tplIndex] ?? '{name} supports {topic}');

  const tweetText = template.replace('{name}', candidate.name).replace('{topic}', topic);

  return {
    voteId: `vote-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    candidateId: candidate.id,
    candidateName: candidate.name,
    region: regions[Math.floor(Math.random() * regions.length)],
    timestamp: Date.now(),
    sentiment: sentiments[Math.floor(Math.random() * sentiments.length)],
    tweetText,
    trendingTopic: topic,
  };
}

async function produceVotes() {
  console.log('🚀 Producer started - Sending votes to Kinesis...');

  setInterval(async () => {
    const records = Array(4)
      .fill(0)
      .map(() => {
        const vote = generateVote();
        return {
          Data: Buffer.from(JSON.stringify(vote)),
          PartitionKey: vote.candidateId,
        };
      });

    try {
      const command = new PutRecordsCommand({
        StreamName: STREAM_NAME,
        Records: records,
      });

      const response = await kinesis.send(command);
      console.log(`✅ Sent ${records.length} votes | Failed: ${response.FailedRecordCount || 0}`);
    } catch (error) {
      console.error('❌ Error:', error);
    }
  }, 500);
}

produceVotes().catch(console.error);
