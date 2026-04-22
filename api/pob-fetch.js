export default async function handler(req, res) {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { id } = req.query;
  
  if (!id) {
    return res.status(400).json({ error: 'Build ID is required' });
  }

  try {
    // Fetch the raw PoB data from pobb.in
    const pobUrl = `https://pobb.in/pob/${id}`;
    console.log('Fetching PoB data from:', pobUrl);
    
    const response = await fetch(pobUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
      }
    });

    if (!response.ok) {
      console.error('PoB fetch failed:', response.status, response.statusText);
      return res.status(404).json({ 
        error: 'Build not found or private',
        status: response.status 
      });
    }

    const data = await response.text();
    
    if (!data || data.length < 50) {
      return res.status(400).json({ 
        error: 'Invalid or empty build data' 
      });
    }

    // Return the raw base64 data
    res.status(200).send(data);
    
  } catch (error) {
    console.error('PoB fetch error:', error);
    res.status(500).json({ 
      error: 'Failed to fetch PoB data',
      details: error.message 
    });
  }
}
