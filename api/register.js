import { sql } from '../lib/db.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ status: 'error', message: 'Method not allowed' });
  }

  try {
    let body = req.body || {};
    if (typeof body === 'string') {
      try {
        body = JSON.parse(body);
      } catch {
        body = {};
      }
    }

    const name = String(body.name || '').trim();
    const school = String(body.school || '').trim();
    const contact = String(body.contact || '').replace(/\D/g, '');
    const zone = String(body.zone || '').trim();
    const drink = String(body.drink || '').trim();

    if (!name || !school || !zone || !drink) {
      return res.status(400).json({ status: 'error', message: 'Missing fields' });
    }
    if (contact.length !== 9) {
      return res.status(400).json({ status: 'error', message: 'Invalid contact' });
    }
    if (zone !== 'MANKON Zone' && zone !== 'NKWEN Zone') {
      return res.status(400).json({ status: 'error', message: 'Invalid zone' });
    }
    if (name.length > 100 || school.length > 150 || drink.length > 60) {
      return res.status(400).json({ status: 'error', message: 'Input too long' });
    }

    const inserted = await sql`
      INSERT INTO registrations (name, school, contact, zone, drink)
      VALUES (${name}, ${school}, ${contact}, ${zone}, ${drink})
      ON CONFLICT (contact) DO NOTHING
      RETURNING id
    `;

    if (inserted.length === 0) {
      const existing = await sql`
        SELECT name, zone FROM registrations WHERE contact = ${contact}
      `;
      return res.status(200).json({
        status: 'duplicate',
        name: existing[0]?.name,
        zone: existing[0]?.zone
      });
    }

    return res.status(200).json({ status: 'success' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ status: 'error', message: 'Server error' });
  }
}