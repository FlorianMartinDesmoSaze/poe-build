export default async function handler(req, res) {
  try {
    // Test 1: Basic response
    res.status(200).json({
      message: 'Email change endpoint reached',
      method: req.method,
      hasBody: !!req.body,
      hasCookies: !!req.cookies,
      contentType: req.headers['content-type']
    });
  } catch (error) {
    res.status(500).json({ 
      error: error.message,
      stack: error.stack
    });
  }
}
