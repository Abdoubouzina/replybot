const express = require('express');
const Anthropic = require('@anthropic-ai/sdk');
const axios = require('axios');
const app = express();
app.use(express.json());

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
const VERIFY_TOKEN = process.env.VERIFY_TOKEN;
const PAGE_ACCESS_TOKEN = process.env.PAGE_ACCESS_TOKEN;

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

  if (body.object === 'page') {
    for (const entry of body.entry) {
      const messaging = entry.messaging;
      if (!messaging) continue;
      for (const event of messaging) {
        if (event.message && event.message.text && event.sender) {
          const senderId = event.sender.id;
          const userMessage = event.message.text;
          console.log(`Message from ${senderId}: ${userMessage}`);
          const reply = await getAIReply(userMessage);
          await sendReply(senderId, reply);
        }
      }
    }
  }
});

async function getAIReply(userMessage) {
  try {
    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 300,
      system: `Nta agent de service client d'une marque ecom Kidz. Jaweb b Darija algerienne wla française 3la hsab lmessage.
Kun mwadab w professionnel w wdoud. Ila kan lmessage 3la prix, shipping, wla commande, jaweb b ma3lomat 3amia w gol lih ydir DM wla ysu3 b site.
Matjawebch b english ila makatabch english. Jaweb qsir w mfid.`,
      messages: [{ role: 'user', content: userMessage }]
    });
    return response.content[0].text;
  } catch (error) {
    console.error('Claude error:', error);
    return 'Marhba! Kayn chi mochkil sgir, 3awd proavia men b3d.';
  }
}

async function sendReply(recipientId, message) {
  try {
    await axios.post(
      `https://graph.facebook.com/v18.0/me/messages?access_token=${PAGE_ACCESS_TOKEN}`,
      {
        recipient: { id: recipientId },
        message: { text: message }
      }
    );
    console.log(`Reply sent to ${recipientId}`);
  } catch (error) {
    console.error('Send error:', error.response?.data || error.message);
  }
}

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Bot running on port ${PORT}`));
```

Save with **Ctrl+S**, then run these commands in the terminal:
```
git add .
git commit -m "add messenger reply functionality"
git push