async function checkSource(url) {
  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36'
      }
    });
    const html = await response.text();
    console.log("HTML length:", html.length);
    console.log("Sample HTML:", html.substring(0, 1000));
    
    const linkMatches = html.match(/<a\s+[^>]*href=["']([^"']*)["'][^>]*>/gi);
    console.log("Regex found links count:", linkMatches ? linkMatches.length : 0);
    if (linkMatches) {
        console.log("First 5 links:", linkMatches.slice(0, 5));
    }
  } catch (error) {
    console.error("Error:", error.message);
  }
}

checkSource('https://thegermanfitness.com/');
