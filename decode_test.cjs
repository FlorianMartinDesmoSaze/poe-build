const fs = require('fs');
const zlib = require('zlib');

const raw = fs.readFileSync('C:\\Users\\Desmo\\.gemini\\antigravity\\brain\\b058fc87-3dac-450c-812a-721512e78732\\.system_generated\\steps\\326\\content.md', 'utf8');

// The file has some header lines, let's extract just the base64 string
const base64Str = raw.split('\n').filter(line => line.trim().length > 100)[0].trim();

// Base64 to buffer
const buffer = Buffer.from(base64Str, 'base64');

// zlib inflate
zlib.inflate(buffer, (err, result) => {
  if (err) {
    console.error("Error inflating:", err);
    return;
  }
  const xml = result.toString('utf8');
  console.log("XML starts with:", xml.substring(0, 500));
  fs.writeFileSync('pob_decoded.xml', xml);
});
