const https = require('https');
const urls = [
  "https://www.poewiki.net/wiki/Special:FilePath/Lich%27s_Circle_inventory_icon.png?width=120",
  "https://www.poewiki.net/wiki/Special:FilePath/Grim_Corona_inventory_icon.png?width=120",
  "https://www.poewiki.net/wiki/Special:FilePath/Grim_Corona_inventory_icon.png"
];

const checkUrl = url => new Promise(resolve => {
  const req = https.request(url, { method: 'HEAD' }, res => {
    resolve({ url, status: res.statusCode });
  });
  req.on('error', err => resolve({ url, error: err.message }));
  req.end();
});

(async () => {
  for (const url of urls) {
    console.log(await checkUrl(url));
  }
})();
