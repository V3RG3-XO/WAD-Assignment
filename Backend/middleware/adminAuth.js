const { timingSafeEqual } = require('node:crypto');

function adminAuth(req, res, next) {
  const adminKey = process.env.ADMIN_API_KEY;
  if (!adminKey) {
    return res.status(503).json({ message: 'Admin API is disabled until ADMIN_API_KEY is configured.' });
  }

  const authorization = req.get('authorization') || '';
  const providedKey = authorization.startsWith('Bearer ') ? authorization.slice(7) : '';
  const expected = Buffer.from(adminKey);
  const provided = Buffer.from(providedKey);
  const valid = expected.length === provided.length && timingSafeEqual(expected, provided);

  if (!valid) {
    return res.status(401).json({ message: 'A valid admin API key is required.' });
  }

  return next();
}

module.exports = adminAuth;
