const axios = require('axios');
const https = require('https');

async function testFetch(url) {
  console.log(`--- Testing ${url} ---`);
  const configs = [
    {
      name: "Standard Headers",
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
        'Accept-Encoding': 'gzip, deflate, br',
        'Connection': 'keep-alive',
        'Upgrade-Insecure-Requests': '1',
        'Sec-Fetch-Dest': 'document',
        'Sec-Fetch-Mode': 'navigate',
        'Sec-Fetch-Site': 'none',
        'Sec-Fetch-User': '?1',
      }
    },
    {
      name: "Minimal Headers",
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36',
      }
    },
    {
      name: "No Headers",
      headers: {}
    }
  ];

  for (const config of configs) {
    try {
      console.log(`Trying ${config.name}...`);
      const response = await axios.get(url, { 
        timeout: 10000,
        headers: config.headers,
        httpsAgent: new https.Agent({ 
          rejectUnauthorized: false,
          // Try to force older TLS if needed or specific ciphers
          // ciphers: 'DEFAULT@SECLEVEL=1'
        }),
        validateStatus: () => true,
      });
      console.log(`Success: ${response.status}`);
      return true;
    } catch (error) {
      console.log(`Failed: ${error.message}`);
    }
  }
  return false;
}

async function runTests() {
  await testFetch('https://thegermanfitness.com/');
  await testFetch('https://www.thegermanfitness.com/');
}

runTests();
