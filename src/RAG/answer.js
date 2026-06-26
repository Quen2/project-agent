import axios from 'axios';

const SYSTEM = `Tu es un analyste NovaRetail.
Tu réponds TOUJOURS en français, de façon claire et concise.
Tu t'appuies UNIQUEMENT sur le contexte fourni ci-dessous.
Si le contexte ne permet pas de répondre, dis-le clairement.
Ne invente aucun chiffre.`;

export async function generateAnswer(question, context) {
  const res = await axios.post('http://localhost:11434/api/chat', {
    model: 'llama3.2',
    stream: false,
    messages: [
      { role: 'system', content: SYSTEM },
      {
        role: 'user',
        content: `Contexte :\n\n${context}\n\n---\n\nQuestion : ${question}`,
      },
    ],
  });

  return res.data.message?.content?.trim() ?? '';
}