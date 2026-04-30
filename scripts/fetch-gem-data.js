import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function run() {
  console.log('Fetching RePoE gems.json...');
  const res = await fetch('https://raw.githubusercontent.com/brather1ng/RePoE/master/RePoE/data/gems.json');
  if (!res.ok) {
    throw new Error(`Failed to fetch data: ${res.statusText}`);
  }
  const gems = await res.json();
  
  const attrMap = {};
  
  for (const [key, gemData] of Object.entries(gems)) {
    if (!gemData.base_item) continue;
    
    const name = gemData.base_item.display_name;
    if (!name) continue;
    
    let attr = null;
    const tags = gemData.tags || [];
    const lowerName = name.toLowerCase();
    
    // Check support first
    if (tags.includes('support') || lowerName.includes('support')) {
      attr = 'support';
    } else if (tags.includes('intelligence')) {
      attr = 'int';
    } else if (tags.includes('strength')) {
      attr = 'str';
    } else if (tags.includes('dexterity')) {
      attr = 'dex';
    }
    
    if (attr) {
      attrMap[lowerName] = attr;
    }
  }
  
  const targetDir = path.join(__dirname, '../src/data');
  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
  }
  
  const targetFile = path.join(targetDir, 'gemAttributes.json');
  fs.writeFileSync(targetFile, JSON.stringify(attrMap, null, 2));
  console.log(`Wrote ${Object.keys(attrMap).length} gems to src/data/gemAttributes.json`);
}

run().catch(console.error);
