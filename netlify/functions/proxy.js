const https = require('https');
const http = require('http');

exports.handler = async function(event) {
  const path = event.queryStringParameters?.path || '';
  const targetUrl = `https://matchstats.sea.ffesports.com${path}`;

  return new Promise((resolve) => {
    const lib = targetUrl.startsWith('https') ? https : http;

    const req = lib.get(targetUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Accept': '*/*',
        'Referer': 'https://matchstats.sea.ffesports.com/',
        'Origin': 'https://matchstats.sea.ffesports.com',
      }
    }, (res) => {
      const chunks = [];
      res.on('data', chunk => chunks.push(chunk));
      res.on('end', () => {
        const buffer = Buffer.concat(chunks);
        const contentType = res.headers['content-type'] || '';
        const isZip = contentType.includes('zip') || contentType.includes('octet') || path.includes('download');

        resolve({
          statusCode: res.statusCode,
          headers: {
            'Access-Control-Allow-Origin': '*',
            'Content-Type': isZip ? 'application/zip' : contentType,
          },
          body: buffer.toString('base64'),
          isBase64Encoded: true,
        });
      });
    });

    req.on('error', (err) => {
      resolve({
        statusCode: 500,
        headers: { 'Access-Control-Allow-Origin': '*' },
        body: JSON.stringify({ error: err.message }),
      });
    });
  });
};
