const express = require('express');
const Anthropic = require('@anthropic-ai/sdk');
const app = express();
app.use(express.json());

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
const VERIFY_TOKEN = process.env.VERIFY_TOKEN;

// Webhook verification
app.get('/webhook', (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];
  if (mode === 'subscribe' && token === VERIFY_TOKEN) {
    console.log('Webhook verified!');
    res.status(200).send(challenge);
  } else {
    res.sendStatus(403);
  }
});

// Receive messages
app.post('/webhook', async (req, res) => {
  const body = req.body;
  res.status(200).send('OK');

  if (body.object === 'page' || body.object === 'instagram') {
    for (const entry of body.entry) {
      const messaging = entry.messaging || entry.changes;
      for (const event of messaging) {
        const msg = event.message || event.value?.messages?.[0];
        const senderId = event.sender?.id || event.value?.contacts?.[0]?.wa_id;
        if (msg && msg.text && senderId) {
          const reply = await getAIReply(msg.text);
          await sendReply(senderId, reply, body.object);
        }
      }
    }
  }
});

async function getAIReply(userMessage) {
  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 300,
    system: `Nta agent de service client d'une marque ecom. Jaweb b Darija morocaine wla française 3la hsab lmessage. 
    Kun m礼貌 w professionnel. Ila kan lmessage 3la prix, shipping, wla commande, jaweb b ma3lomat 3amia w gol lih ydir DM wla ysu3 b site.
    Matjawebch b english ila makatabch english.`,
    messages: [{ role: 'user', content: userMessage }]
  });
  return response.content[0].text;
}

async function sendReply(recipientId, message, platform) {
  console.log(`Replying to ${recipientId} on ${platform}: ${message}`);
  // Reply logic will be added per platform
}

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Bot running on port ${PORT}`));