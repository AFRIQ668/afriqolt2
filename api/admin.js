import { sql } from '../lib/db.js';

export default async function handler(req, res) {
  if (!process.env.ADMIN_KEY || req.query.key !== process.env.ADMIN_KEY) {
    return res.status(401).json({ status: 'error', message: 'Unauthorized' });
  }

  try {
    const zone = req.query.zone;
    const rows = zone
      ? await sql`SELECT id, name, school, contact, zone, drink, created_at FROM registrations WHERE zone ILIKE ${zone + '%'} ORDER BY id`
      : await sql`SELECT id, name, school, contact, zone, drink, created_at FROM registrations ORDER BY id`;

    if (req.query.format === 'csv') {
      const esc = (v) => '"' + String(v ?? '').replace(/"/g, '""') + '"';
      const header = 'id,name,school,contact,zone,drink,created_at';
      const lines = rows.map((r) =>
        [r.id, r.name, r.school, r.contact, r.zone, r.drink, r.created_at].map(esc).join(',')
      );
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="olt-registrations.csv"');
      return res.status(200).send([header, ...lines].join('\n'));
    }

    return res.status(200).json({ total: rows.length, registrations: rows });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ status: 'error', message: 'Server error' });
  }
}
