import express from 'express';
import './config/firebaseAdmin.js';
import cors from 'cors';
import dotenv from 'dotenv';
import { pool } from './config/db.js';
import { verifyFirebaseToken, type AuthenticatedRequest } from './middlewares/auth.middleware.js';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.get('/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', database: 'connected' });
  } catch {
    res.status(500).json({ status: 'error', database: 'disconnected' });
  }
});

app.get('/api/tasks', verifyFirebaseToken, async (req: AuthenticatedRequest, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM tasks WHERE user_firebase_uid = $1 ORDER BY created_at DESC',
      [req.firebaseUid]
    );
    res.json(result.rows);
  } catch {
    res.status(500).json({ error: 'Erreur lors de la lecture des tâches.' });
  }
});

app.post('/api/tasks', verifyFirebaseToken, async (req: AuthenticatedRequest, res) => {
  const { title, description, category_id, due_date } = req.body;
  if (!title || typeof title !== 'string' || !title.trim()) {
    res.status(400).json({ error: 'Le titre de la tâche est obligatoire.' });
    return;
  }

  try {
    await pool.query(
      `INSERT INTO users (firebase_uid, email)
       VALUES ($1, $2)
       ON CONFLICT (firebase_uid) DO NOTHING`,
      [req.firebaseUid, req.userEmail]
    );

    const insertResult = await pool.query(
      `INSERT INTO tasks (user_firebase_uid, category_id, title, description, due_date)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [req.firebaseUid, category_id ?? null, title.trim(), description ?? null, due_date ?? null]
    );

    const createdTask = insertResult.rows[0];
    await pool.query(
      `INSERT INTO task_history (user_firebase_uid, task_id, action, details)
       VALUES ($1, $2, 'CREATE', $3::jsonb)`,
      [req.firebaseUid, createdTask.id, JSON.stringify({ title: createdTask.title })]
    );

    res.status(201).json(createdTask);
  } catch {
    res.status(500).json({ error: 'Erreur lors de la création de la tâche.' });
  }
});

const port = Number(process.env.PORT) || 3000;
app.listen(port, () => {
  console.log(`Backend démarré sur http://localhost:${port}`);
});