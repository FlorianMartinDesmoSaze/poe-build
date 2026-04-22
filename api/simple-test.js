export default async function handler(req, res) {
  try {
    // Just return basic info to see if the endpoint works
    res.status(200).json({
      message: 'Simple test working',
      timestamp: new Date().toISOString(),
      method: req.method,
      hasCookies: !!req.cookies,
      cookieHeader: req.headers.cookie
    });
  } catch (error) {
    res.status(500).json({ 
      error: error.message,
      stack: error.stack
    });
  }
}
