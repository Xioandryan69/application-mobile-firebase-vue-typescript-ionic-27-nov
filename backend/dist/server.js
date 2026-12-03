import express from 'express';
import './config/firebaseAdmin.js';
import cors from 'cors';
import dotenv from 'dotenv';
import { pool } from './config/db.js';
import { verifyFirebaseToken } from './middlewares/auth.middleware.js';
dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());
async function ensureUserExists(firebaseUid, email) {
    await pool.query(`INSERT INTO users (firebase_uid, email)
     VALUES ($1, $2)
     ON CONFLICT (firebase_uid) DO UPDATE SET email = EXCLUDED.email`, [firebaseUid, email]);
}
app.get('/health', async (_req, res) => {
    try {
        await pool.query('SELECT 1');
        res.json({ status: 'ok', database: 'connected' });
    }
    catch {
        res.status(500).json({ status: 'error', database: 'disconnected' });
    }
});
// --- CATEGORIES ---
app.get('/api/categories', verifyFirebaseToken, async (req, res) => {
    try {
        const result = await pool.query(`SELECT * FROM categories
       WHERE user_firebase_uid = $1
       ORDER BY name ASC`, [req.firebaseUid]);
        res.json(result.rows);
    }
    catch {
        res.status(500).json({ error: 'Erreur lors de la lecture des catégories.' });
    }
});
app.post('/api/categories', verifyFirebaseToken, async (req, res) => {
    const { name, color } = req.body;
    if (!name || typeof name !== 'string' || !name.trim()) {
        res.status(400).json({ error: 'Le nom de la catégorie est obligatoire.' });
        return;
    }
    const normalizedColor = typeof color === 'string' && color.trim() ? color.trim() : '#3880ff';
    try {
        await ensureUserExists(req.firebaseUid, req.userEmail ?? '');
        const result = await pool.query(`INSERT INTO categories (user_firebase_uid, name, color)
       VALUES ($1, $2, $3)
       RETURNING *`, [req.firebaseUid, name.trim(), normalizedColor]);
        res.status(201).json(result.rows[0]);
    }
    catch {
        res.status(500).json({ error: 'Erreur lors de la création de la catégorie.' });
    }
});
// --- HISTORIQUE ---
app.get('/api/tasks/history', verifyFirebaseToken, async (req, res) => {
    try {
        const result = await pool.query(`SELECT * FROM task_history
       WHERE user_firebase_uid = $1
       ORDER BY created_at DESC
       LIMIT 100`, [req.firebaseUid]);
        res.json(result.rows);
    }
    catch {
        res.status(500).json({ error: "Erreur lors de la lecture de l'historique des tâches." });
    }
});
// --- TÂCHES ---
app.get('/api/tasks', verifyFirebaseToken, async (req, res) => {
    const categoryIdRaw = req.query.category_id;
    try {
        if (categoryIdRaw !== undefined && categoryIdRaw !== '') {
            const categoryId = Number(categoryIdRaw);
            if (!Number.isInteger(categoryId) || categoryId <= 0) {
                res.status(400).json({ error: 'Paramètre category_id invalide.' });
                return;
            }
            const result = await pool.query(`SELECT t.*, c.name AS category_name, c.color AS category_color
         FROM tasks t
         LEFT JOIN categories c ON c.id = t.category_id AND c.user_firebase_uid = t.user_firebase_uid
         WHERE t.user_firebase_uid = $1 AND t.category_id = $2
         ORDER BY t.created_at DESC`, [req.firebaseUid, categoryId]);
            res.json(result.rows);
            return;
        }
        const result = await pool.query(`SELECT t.*, c.name AS category_name, c.color AS category_color
       FROM tasks t
       LEFT JOIN categories c ON c.id = t.category_id AND c.user_firebase_uid = t.user_firebase_uid
       WHERE t.user_firebase_uid = $1
       ORDER BY t.created_at DESC`, [req.firebaseUid]);
        res.json(result.rows);
    }
    catch {
        res.status(500).json({ error: 'Erreur lors de la lecture des tâches.' });
    }
});
app.post('/api/tasks', verifyFirebaseToken, async (req, res) => {
    const { title, description, category_id, due_date } = req.body;
    if (!title || typeof title !== 'string' || !title.trim()) {
        res.status(400).json({ error: 'Le titre de la tâche est obligatoire.' });
        return;
    }
    let normalizedCategoryId = null;
    if (category_id !== undefined && category_id !== null && category_id !== '') {
        const parsedCat = Number(category_id);
        if (!Number.isInteger(parsedCat) || parsedCat <= 0) {
            res.status(400).json({ error: 'category_id invalide.' });
            return;
        }
        normalizedCategoryId = parsedCat;
    }
    try {
        await ensureUserExists(req.firebaseUid, req.userEmail ?? '');
        if (normalizedCategoryId !== null) {
            const catCheck = await pool.query('SELECT id FROM categories WHERE id = $1 AND user_firebase_uid = $2', [normalizedCategoryId, req.firebaseUid]);
            if (catCheck.rowCount === 0) {
                res.status(400).json({ error: 'Catégorie introuvable pour cet utilisateur.' });
                return;
            }
        }
        const insertResult = await pool.query(`INSERT INTO tasks (user_firebase_uid, category_id, title, description, due_date)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`, [
            req.firebaseUid,
            normalizedCategoryId,
            title.trim(),
            typeof description === 'string' && description.trim() ? description.trim() : null,
            typeof due_date === 'string' && due_date.trim() ? due_date.trim() : null,
        ]);
        const createdTask = insertResult.rows[0];
        await pool.query(`INSERT INTO task_history (user_firebase_uid, task_id, action, details)
       VALUES ($1, $2, 'CREATE', $3::jsonb)`, [req.firebaseUid, createdTask.id, JSON.stringify({ title: createdTask.title })]);
        res.status(201).json(createdTask);
    }
    catch {
        res.status(500).json({ error: 'Erreur lors de la création de la tâche.' });
    }
});
app.patch('/api/tasks/:id', verifyFirebaseToken, async (req, res) => {
    const taskId = Number(req.params.id);
    if (!Number.isInteger(taskId) || taskId <= 0) {
        res.status(400).json({ error: 'Identifiant de tâche invalide.' });
        return;
    }
    const { title, description, category_id, is_completed, due_date } = req.body;
    try {
        const existingRes = await pool.query('SELECT * FROM tasks WHERE id = $1 AND user_firebase_uid = $2', [taskId, req.firebaseUid]);
        if (existingRes.rowCount === 0) {
            res.status(404).json({ error: 'Tâche introuvable.' });
            return;
        }
        const current = existingRes.rows[0];
        let nextTitle = current.title;
        if (title !== undefined) {
            if (typeof title !== 'string' || !title.trim()) {
                res.status(400).json({ error: 'Le titre ne peut pas être vide.' });
                return;
            }
            nextTitle = title.trim();
        }
        let nextDescription = current.description;
        if (description !== undefined) {
            nextDescription =
                typeof description === 'string' && description.trim() ? description.trim() : null;
        }
        let nextCategoryId = current.category_id;
        if (category_id !== undefined) {
            if (category_id === null || category_id === '') {
                nextCategoryId = null;
            }
            else {
                const parsedCat = Number(category_id);
                if (!Number.isInteger(parsedCat) || parsedCat <= 0) {
                    res.status(400).json({ error: 'category_id invalide.' });
                    return;
                }
                const catCheck = await pool.query('SELECT id FROM categories WHERE id = $1 AND user_firebase_uid = $2', [parsedCat, req.firebaseUid]);
                if (catCheck.rowCount === 0) {
                    res.status(400).json({ error: 'Catégorie introuvable pour cet utilisateur.' });
                    return;
                }
                nextCategoryId = parsedCat;
            }
        }
        let nextCompleted = current.is_completed;
        if (is_completed !== undefined) {
            if (typeof is_completed !== 'boolean') {
                res.status(400).json({ error: 'is_completed doit être un booléen.' });
                return;
            }
            nextCompleted = is_completed;
        }
        let nextDueDate = current.due_date;
        if (due_date !== undefined) {
            nextDueDate = typeof due_date === 'string' && due_date.trim() ? due_date.trim() : null;
        }
        const updateRes = await pool.query(`UPDATE tasks
       SET title = $1,
           description = $2,
           category_id = $3,
           is_completed = $4,
           due_date = $5,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $6 AND user_firebase_uid = $7
       RETURNING *`, [
            nextTitle,
            nextDescription,
            nextCategoryId,
            nextCompleted,
            nextDueDate,
            taskId,
            req.firebaseUid,
        ]);
        const updatedTask = updateRes.rows[0];
        const action = current.is_completed !== nextCompleted
            ? nextCompleted
                ? 'COMPLETE'
                : 'REOPEN'
            : 'UPDATE';
        await pool.query(`INSERT INTO task_history (user_firebase_uid, task_id, action, details)
       VALUES ($1, $2, $3, $4::jsonb)`, [
            req.firebaseUid,
            updatedTask.id,
            action,
            JSON.stringify({
                title: updatedTask.title,
                is_completed: updatedTask.is_completed,
                category_id: updatedTask.category_id,
            }),
        ]);
        res.json(updatedTask);
    }
    catch {
        res.status(500).json({ error: 'Erreur lors de la mise à jour de la tâche.' });
    }
});
app.delete('/api/tasks/:id', verifyFirebaseToken, async (req, res) => {
    const taskId = Number(req.params.id);
    if (!Number.isInteger(taskId) || taskId <= 0) {
        res.status(400).json({ error: 'Identifiant de tâche invalide.' });
        return;
    }
    try {
        const deleteRes = await pool.query('DELETE FROM tasks WHERE id = $1 AND user_firebase_uid = $2 RETURNING *', [taskId, req.firebaseUid]);
        if (deleteRes.rowCount === 0) {
            res.status(404).json({ error: 'Tâche introuvable.' });
            return;
        }
        const deletedTask = deleteRes.rows[0];
        await pool.query(`INSERT INTO task_history (user_firebase_uid, task_id, action, details)
       VALUES ($1, $2, 'DELETE', $3::jsonb)`, [req.firebaseUid, deletedTask.id, JSON.stringify({ title: deletedTask.title })]);
        res.json({ deleted: true, id: deletedTask.id });
    }
    catch {
        res.status(500).json({ error: 'Erreur lors de la suppression de la tâche.' });
    }
});
const port = Number(process.env.PORT) || 3000;
app.listen(port, () => {
    console.log(`Backend démarré sur http://localhost:${port}`);
});
//# sourceMappingURL=server.js.map