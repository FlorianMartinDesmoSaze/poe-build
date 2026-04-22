export default async function handler(req, res) {
  try {
    // Test basic functionality
    res.status(200).json({
      message: 'Debug endpoint working',
      method: req.method,
      cookies: req.cookies,
      headers: req.headers.cookie,
      body: req.body,
      contentType: req.headers['content-type']
    });
  } catch (error) {
    console.error('Debug error:', error);
    res.status(500).json({ 
      error: 'Debug failed', 
      details: error.message,
      stack: error.stack 
    });
  }
}
