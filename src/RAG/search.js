import fs from 'fs-extra';
import { config } from '../config.js';
import { getEmbedding } from './embed.js';

function cosineSimilarity(a, b) {
  let dot = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }

  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

export async function search(question, topK = config.rag.topK) {
  const index = await fs.readJson(config.indexPath);
  const questionEmbedding = await getEmbedding(question);

  const scored = index.map((entry) => ({
    text: entry.text,
    score: cosineSimilarity(questionEmbedding, entry.embedding),
  }));

  scored.sort((a, b) => b.score - a.score);

  return scored.slice(0, topK);
}