const axios = require('axios');

async function testFetch() {
  const url = 'http://thegermanfitness.com/';
  try {
    console.log(`Fetching ${url}...`);
    const response = await axios.get(url, { 
      timeout: 10000
    });
    console.log('Status:', response.status);
    console.log('Data length:', response.data.length);
    console.log('Sample data:', response.data.substring(0, 200));
  } catch (error) {
    console.error('Fetch failed:');
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', error.response.data);
    } else {
      console.error('Error message:', error.message);
    }
  }
}

testFetch();
