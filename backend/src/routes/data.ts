import { Router } from 'express';
import { pool } from '../db';
import { authMiddleware, AuthRequest } from '../middleware/auth';
import multer from 'multer';

const upload = multer({ storage: multer.memoryStorage() });
const router = Router({ mergeParams: true });
router.use(authMiddleware);

async function ownsApp(appId: string, userId?: number) {
  const r = await pool.query('SELECT 1 FROM apps WHERE id = $1 AND user_id = $2', [appId, userId]);
  return !!r.rows[0];
}

router.get('/:appId/:collection', async (req: AuthRequest, res) => {
  try {
    if (!(await ownsApp(req.params.appId, req.userId))) return res.status(404).json({ error: 'App not found' });
    const result = await pool.query(
      'SELECT * FROM app_data WHERE app_id = $1 AND collection = $2 ORDER BY created_at DESC',
      [req.params.appId, req.params.collection]
    );
    res.json(result.rows);
  } catch { res.status(500).json({ error: 'Server error' }); }
});

router.post('/:appId/:collection', async (req: AuthRequest, res) => {
  try {
    if (!(await ownsApp(req.params.appId, req.userId))) return res.status(404).json({ error: 'App not found' });
    const result = await pool.query(
      'INSERT INTO app_data (app_id, collection, data) VALUES ($1, $2, $3) RETURNING *',
      [req.params.appId, req.params.collection, JSON.stringify(req.body)]
    );
    res.json(result.rows[0]);
  } catch { res.status(500).json({ error: 'Server error' }); }
});

router.put('/:appId/:collection/:recordId', async (req: AuthRequest, res) => {
  try {
    if (!(await ownsApp(req.params.appId, req.userId))) return res.status(404).json({ error: 'App not found' });
    const result = await pool.query(
      'UPDATE app_data SET data = $1 WHERE id = $2 AND app_id = $3 AND collection = $4 RETURNING *',
      [JSON.stringify(req.body), req.params.recordId, req.params.appId, req.params.collection]
    );
    if (!result.rows[0]) return res.status(404).json({ error: 'Record not found' });
    res.json(result.rows[0]);
  } catch { res.status(500).json({ error: 'Server error' }); }
});

router.delete('/:appId/:collection/:recordId', async (req: AuthRequest, res) => {
  try {
    if (!(await ownsApp(req.params.appId, req.userId))) return res.status(404).json({ error: 'App not found' });
    const result = await pool.query(
      'DELETE FROM app_data WHERE id = $1 AND app_id = $2 AND collection = $3',
      [req.params.recordId, req.params.appId, req.params.collection]
    );
    if (!result.rowCount) return res.status(404).json({ error: 'Record not found' });
    res.json({ success: true });
  } catch { res.status(500).json({ error: 'Server error' }); }
});

router.post('/:appId/:collection/import-csv', upload.single('file'), async (req: AuthRequest, res) => {
  try {
    if (!(await ownsApp(req.params.appId, req.userId))) return res.status(404).json({ error: 'App not found' });
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    const csv = req.file.buffer.toString('utf-8');
    const lines = csv.split(/\r?\n/).filter(l => l.trim());
    if (lines.length < 2) return res.status(400).json({ error: 'CSV needs a header and at least one row' });
    const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
    const client = await pool.connect();
    let imported = 0;
    try {
      await client.query('BEGIN');
      for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(',').map(v => v.trim().replace(/"/g, ''));
        if (values.length !== headers.length) continue;
        const record: any = {};
        headers.forEach((h, idx) => { record[h] = values[idx]; });
        await client.query(
          'INSERT INTO app_data (app_id, collection, data) VALUES ($1, $2, $3)',
          [req.params.appId, req.params.collection, JSON.stringify(record)]
        );
        imported++;
      }
      await client.query('COMMIT');
    } catch (e) {
      await client.query('ROLLBACK');
      throw e;
    } finally { client.release(); }
    res.json({ success: true, imported });
  } catch { res.status(500).json({ error: 'CSV import failed' }); }
});

export default router;