const axios = require('axios');
const cheerio = require('cheerio');
const https = require('https');

// Mock analyzer
function analyzeLink(url) {
  return { url, status: 'safe' };
}

async function debugScan() {
  const targetUrl = 'https://thegermanfitness.com/';
  try {
    const response = await axios.get(targetUrl, { 
      timeout: 10000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      },
      httpsAgent: new https.Agent({ rejectUnauthorized: false }),
      validateStatus: () => true,
    });

    console.log('Status:', response.status);
    const html = response.data;
    console.log('Data type:', typeof html);
    
    const $ = cheerio.load(html);
    const pageTitle = $("title").text() || "Unknown Page";
    console.log('Title:', pageTitle);
    
    const links = [];
    $("a").each((_, el) => {
      const href = $(el).attr("href");
      if (href) links.push(href);
    });
    
    console.log('Found links:', links.length);
    const analysis = links.map(url => analyzeLink(url));
    console.log('Analysis count:', analysis.length);
    
  } catch (error) {
    console.error('Error:', error.message);
  }
}

debugScan();
