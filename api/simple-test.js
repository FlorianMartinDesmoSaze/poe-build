export default async function handler(req, res) {
  try {
    res.status(200).json({
      message: 'Simple test working',
      method: req.method,
      headers: req.headers,
      cookies: req.cookies,
      cookie_header: req.headers.cookie,
      query: req.query
    });
  } catch (error) {
    console.error('Simple test error:', error);
    res.status(500).json({ error: error.message });
  }
}
