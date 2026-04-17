import fs from 'fs';
import express from 'express';
import admin from 'firebase-admin';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(express.json());

function initializeFirebase() {
  const projectId = process.env.FIREBASE_PROJECT_ID;
  if (!projectId) {
    throw new Error('FIREBASE_PROJECT_ID is required in .env');
  }

  if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
    const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
      projectId,
    });
  } else if (process.env.FIREBASE_SERVICE_ACCOUNT_PATH) {
    const raw = fs.readFileSync(process.env.FIREBASE_SERVICE_ACCOUNT_PATH, 'utf8');
    const serviceAccount = JSON.parse(raw);
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
      projectId,
    });
  } else {
    admin.initializeApp({
      credential: admin.credential.applicationDefault(),
      projectId,
    });
  }

  return admin.firestore();
}

const firestore = initializeFirebase();
const contextCollection = firestore.collection('mcp_context');

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'firebase-mcp-server' });
});

app.post('/mcp/context', async (req, res) => {
  try {
    const payload = req.body || {};
    const snapshot = await contextCollection.where('enabled', '==', true).get();
    const items = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));

    const response = {
      request: payload,
      context: {
        source: 'firebase-firestore',
        documents: items,
        generatedAt: new Date().toISOString(),
      },
    };

    res.json(response);
  } catch (error) {
    console.error('MCP context error:', error);
    res.status(500).json({ error: 'Unable to build MCP context from Firebase.', details: String(error) });
  }
});

app.post('/mcp/context/items', async (req, res) => {
  try {
    const doc = req.body;
    if (!doc || typeof doc !== 'object') {
      return res.status(400).json({ error: 'Request body must be a Firestore document object.' });
    }

    const result = await contextCollection.add({ ...doc, enabled: true, createdAt: admin.firestore.FieldValue.serverTimestamp() });
    res.json({ id: result.id, status: 'created' });
  } catch (error) {
    console.error('Create MCP context item error:', error);
    res.status(500).json({ error: 'Unable to create context item.', details: String(error) });
  }
});

const port = Number(process.env.PORT || 8080);
app.listen(port, () => {
  console.log(`Firebase MCP server listening on http://localhost:${port}`);
});
