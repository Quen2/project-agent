import { config } from '../config.js';

export async function chat(messages) {
  const response = await fetch(`${config.ollama.baseUrl}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: config.ollama.chatModel,
      messages,
      stream: false,
      options: { temperature: 0.1 },
    }),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Ollama (${response.status}): ${body}`);
  }

  const data = await response.json();
  return data.message?.content?.trim() ?? '';
}