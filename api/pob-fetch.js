export default async function handler(req, res) {
  const { id } = req.query;

  if (!id) {
    return res.status(400).json({ error: 'Build ID is required' });
  }

  const rawUrl = `https://pobb.in/${id}/raw`;

  try {
    const response = await fetch(rawUrl);
    
    if (!response.ok) {
      return res.status(response.status).json({ error: `Failed to fetch from pobb.in (HTTP ${response.status})` });
    }

    const data = await response.text();
    
    // Set CORS headers just in case, though it's internal
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET');
    
    return res.status(200).send(data);
  } catch (error) {
    console.error('Fetch Error:', error);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
}
