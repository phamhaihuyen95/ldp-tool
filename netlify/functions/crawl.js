// netlify/functions/crawl.js
// Server-side crawler — không bị CORS vì chạy trên server

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Content-Type': 'application/json'
  }

  if (event.httpMethod === 'OPTIONS') return { statusCode: 200, headers, body: '' }
  if (event.httpMethod !== 'POST') return { statusCode: 405, headers, body: JSON.stringify({ error: 'Method not allowed' }) }

  try {
    const { url } = JSON.parse(event.body)
    if (!url) return { statusCode: 400, headers, body: JSON.stringify({ error: 'URL required' }) }

    // Validate URL
    const parsed = new URL(url)
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      return { statusCode: 400, headers, body: JSON.stringify({ error: 'Invalid URL' }) }
    }

    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'vi-VN,vi;q=0.9,en;q=0.8',
        'Cache-Control': 'no-cache'
      },
      redirect: 'follow'
    })

    if (!response.ok) {
      return { statusCode: response.status, headers, body: JSON.stringify({ error: `Fetch failed: ${response.status} ${response.statusText}` }) }
    }

    const html = await response.text()
    const finalUrl = response.url

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ html, finalUrl, size: html.length })
    }
  } catch (err) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: err.message })
    }
  }
}
