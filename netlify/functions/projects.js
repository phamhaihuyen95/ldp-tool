// netlify/functions/projects.js
// Lưu projects vào Netlify Blobs (key-value storage)

const { getStore } = require('@netlify/blobs')

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
    'Content-Type': 'application/json'
  }

  if (event.httpMethod === 'OPTIONS') return { statusCode: 200, headers, body: '' }

  // Extract user from Netlify Identity JWT
  const user = event.clientContext?.user
  if (!user) return { statusCode: 401, headers, body: JSON.stringify({ error: 'Unauthorized' }) }

  const userId = user.sub
  const store = getStore({ name: 'projects', consistency: 'strong' })

  try {
    // GET — list all projects for user
    if (event.httpMethod === 'GET' && !event.queryStringParameters?.id) {
      const { blobs } = await store.list({ prefix: `${userId}/` })
      const projects = []
      for (const blob of blobs) {
        const meta = await store.getWithMetadata(blob.key, { type: 'json' })
        if (meta) projects.push({ id: blob.key.split('/')[1], ...meta.metadata })
      }
      return { statusCode: 200, headers, body: JSON.stringify({ projects }) }
    }

    // GET by ID — load single project
    if (event.httpMethod === 'GET' && event.queryStringParameters?.id) {
      const key = `${userId}/${event.queryStringParameters.id}`
      const data = await store.get(key, { type: 'json' })
      if (!data) return { statusCode: 404, headers, body: JSON.stringify({ error: 'Not found' }) }
      return { statusCode: 200, headers, body: JSON.stringify(data) }
    }

    // POST — save project
    if (event.httpMethod === 'POST') {
      const body = JSON.parse(event.body)
      const { id, name, sections, theme, originalHTML } = body
      if (!id || !name) return { statusCode: 400, headers, body: JSON.stringify({ error: 'id and name required' }) }

      const key = `${userId}/${id}`
      await store.setJSON(key, { id, name, sections, theme, originalHTML, updatedAt: new Date().toISOString() }, {
        metadata: { name, updatedAt: new Date().toISOString(), sectionCount: sections?.length || 0 }
      })
      return { statusCode: 200, headers, body: JSON.stringify({ ok: true, id }) }
    }

    // DELETE
    if (event.httpMethod === 'DELETE') {
      const { id } = JSON.parse(event.body)
      await store.delete(`${userId}/${id}`)
      return { statusCode: 200, headers, body: JSON.stringify({ ok: true }) }
    }

    return { statusCode: 405, headers, body: JSON.stringify({ error: 'Method not allowed' }) }
  } catch (err) {
    console.error(err)
    return { statusCode: 500, headers, body: JSON.stringify({ error: err.message }) }
  }
}
