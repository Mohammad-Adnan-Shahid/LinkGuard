async function testFetchApi(url) {
  console.log(`--- Testing fetch API for ${url} ---`);
  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36'
      }
    });
    console.log(`Status: ${response.status}`);
    const text = await response.text();
    console.log(`Length: ${text.length}`);
  } catch (error) {
    console.log(`Failed: ${error.message}`);
  }
}

testFetchApi('https://thegermanfitness.com/');
