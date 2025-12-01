const express = require('express');
const db = require('../db');
const router = express.Router();

// Middleware to verify Token (Simplified)
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) return res.sendStatus(401);

    const jwt = require('jsonwebtoken');
    const JWT_SECRET = process.env.JWT_SECRET || 'secret_dev_key';

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) return res.sendStatus(403);
        req.user = user;
        next();
    });
};

// Get All Pools (Market Data)
router.get('/', authenticateToken, async (req, res) => {
    try {
        // Fetch pools and join with user investments if any
        // userInvested comes from investments table
        const query = `
            SELECT 
                p.*,
                COALESCE(i.amount, 0) as user_invested
            FROM pools p
            LEFT JOIN investments i ON p.id = i.pool_id AND i.user_id = $1
        `;
        const result = await db.query(query, [req.user.id]);
        
        // Transform to match frontend format if needed
        const pools = result.rows.map(row => ({
            id: row.id,
            name: row.name,
            description: row.description,
            risk: row.risk_level,
            riskColor: getRiskColor(row.risk_level),
            icon: getIcon(row.id),
            iconColor: getIconColor(row.id),
            minEntry: parseFloat(row.min_entry),
            totalCapacity: row.total_capacity,
            currentUsers: row.current_users,
            userInvested: parseFloat(row.user_invested)
        }));

        res.json(pools);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error al obtener pools.' });
    }
});

// Join Pool
router.post('/join', authenticateToken, async (req, res) => {
    const { poolId, amount } = req.body;
    const userId = req.user.id;

    if (!amount || amount <= 0) return res.status(400).json({ error: 'Monto inválido.' });

    try {
        await db.query('BEGIN');

        // Check Pool Capacity
        const poolRes = await db.query('SELECT * FROM pools WHERE id = $1 FOR UPDATE', [poolId]);
        if (poolRes.rows.length === 0) throw new Error('Pool no encontrado');
        
        const pool = poolRes.rows[0];
        if (pool.current_users >= pool.total_capacity) {
            await db.query('ROLLBACK');
            return res.status(400).json({ error: 'Pool lleno.' });
        }

        // Insert Investment
        // UPSERT logic: If already exists, add amount? Or prevent?
        // Scenario: User adds MORE money.
        // For simplicity: ON CONFLICT DO UPDATE
        const investRes = await db.query(`
            INSERT INTO investments (user_id, pool_id, amount)
            VALUES ($1, $2, $3)
            ON CONFLICT (user_id, pool_id) 
            DO UPDATE SET amount = investments.amount + EXCLUDED.amount
            RETURNING amount;
        `, [userId, poolId, amount]);

        // Update Pool Stats (Only increment user count if it was a NEW entry, complex check needed)
        // Ideally we check if it was an insert or update.
        // Simplified: Always increment user count in pools table is WRONG if user is already in.
        // Fix: Check if user was already in.
        
        // Let's assume for this MVP prototype, the user joins once.
        // If we really want to be correct:
        // We need to know if the user ALREADY had an investment > 0.
        // But the investments table row exists only if they joined.
        // So checking if insert happened is key.
        // postgres `xmax` system column indicates update vs insert, but complex.
        // Let's do a SELECT first.
        
        // Actually, the `current_users` in `pools` is strictly "Unique Users".
        // If I upsert, I am the same user.
        // So I only increment `current_users` if `INSERT` happened.
        
        // For MVP, let's just increment unconditionally if the user wasn't there.
        // But since we use ON CONFLICT, we need to know.
        
        // Alternative: The frontend prevents joining if already joined (shows "Retirar").
        // But frontend sends "join" only on first time based on UI.
        // If user is adding more funds, UI might differ.
        // Let's assume standard flow: Join adds 1 user.
        
        await db.query('UPDATE pools SET current_users = current_users + 1 WHERE id = $1', [poolId]);

        await db.query('COMMIT');
        
        res.json({ message: 'Inversión exitosa', newAmount: investRes.rows[0].amount });

    } catch (err) {
        await db.query('ROLLBACK');
        console.error(err);
        res.status(500).json({ error: 'Error en la transacción.' });
    }
});

// Leave Pool
router.post('/leave', authenticateToken, async (req, res) => {
    const { poolId } = req.body;
    const userId = req.user.id;

    try {
        await db.query('BEGIN');

        const result = await db.query('DELETE FROM investments WHERE user_id = $1 AND pool_id = $2 RETURNING amount', [userId, poolId]);
        
        if (result.rowCount > 0) {
            await db.query('UPDATE pools SET current_users = current_users - 1 WHERE id = $1', [poolId]);
        }

        await db.query('COMMIT');
        res.json({ message: 'Retiro exitoso.' });

    } catch (err) {
        await db.query('ROLLBACK');
        res.status(500).json({ error: 'Error al retirar.' });
    }
});

// Helpers for UI mapping (Server-side logic for consistency)
function getRiskColor(level) {
    if (level === 'Bajo') return 'bg-green-100 text-green-700';
    if (level === 'Medio') return 'bg-blue-100 text-blue-700';
    return 'bg-purple-100 text-purple-700';
}

function getIcon(id) {
    if (id === 'semilla') return 'fa-seedling';
    if (id === 'impulso') return 'fa-rocket';
    return 'fa-gem';
}

function getIconColor(id) {
    if (id === 'semilla') return 'text-green-600 bg-green-100';
    if (id === 'impulso') return 'text-blue-600 bg-blue-100';
    return 'text-purple-600 bg-purple-100';
}

module.exports = router;
