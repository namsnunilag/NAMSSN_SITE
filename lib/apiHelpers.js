export class HttpError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

export function sendJson(res, status, body) {
  res.status(status).setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')
  res.end(JSON.stringify(body))
}

export function requireMethod(req, method) {
  if (req.method !== method) {
    throw new HttpError(405, 'That request method is not supported.')
  }
}

export function handleApiError(res, error) {
  if (error instanceof HttpError) {
    return sendJson(res, error.status, { error: error.message })
  }
  console.error('API error:', error)
  return sendJson(res, 500, { error: 'We could not complete that request. Please try again.' })
}
