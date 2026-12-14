import { sql } from '../lib/db.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ status: 'error', message: 'Method not allowed' });
  }

  try {
    const contact = String(req.query?.check || '').replace(/\D/g, '');

    if (contact.length !== 9) {
      return res.status(400).json({ status: 'error', message: 'Invalid contact' });
    }

    const rows = await sql`
      SELECT name, zone FROM registrations WHERE contact = ${contact}
    `;

    if (rows.length > 0) {
      return res.status(200).json({
        status: 'duplicate',
        name: rows[0].name,
        zone: rows[0].zone
      });
    }
    return res.status(200).json({ status: 'ok' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ status: 'error', message: 'Server error' });
  }
}