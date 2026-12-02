import { createServer } from 'node:http'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { config, mockToken, mockUser, validCredentials } from '../config.js'

const MAX_BODY_SIZE = 1024 * 1024

function sendJson(response, status, payload) {
  response.writeHead(status, {
    'Cache-Control': 'no-store',
    'Content-Type': 'application/json; charset=utf-8',
  })
  response.end(JSON.stringify(payload))
}

function setCorsHeaders(response) {
  response.setHeader('Access-Control-Allow-Origin', '*')
  response.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
  response.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type')
}

async function readJsonBody(request) {
  let body = ''

  for await (const chunk of request) {
    body += chunk.toString()
    if (Buffer.byteLength(body) > MAX_BODY_SIZE) {
      throw Object.assign(new Error('El cuerpo de la solicitud es demasiado grande.'), {
        statusCode: 413,
      })
    }
  }

  if (!body) {
    return {}
  }

  try {
    return JSON.parse(body)
  } catch {
    throw Object.assign(new Error('El cuerpo de la solicitud debe contener JSON válido.'), {
      statusCode: 400,
    })
  }
}

async function handleRequest(request, response) {
  setCorsHeaders(response)

  if (request.method === 'OPTIONS') {
    response.writeHead(204)
    response.end()
    return
  }

  const { pathname } = new URL(request.url, `http://${config.host}`)

  if (request.method === 'POST' && pathname === '/api/auth/login') {
    const credentials = await readJsonBody(request)
    if (
      typeof credentials.email !== 'string' ||
      typeof credentials.password !== 'string' ||
      !credentials.email ||
      !credentials.password
    ) {
      sendJson(response, 400, { message: 'El correo y la contraseña son obligatorios.' })
      return
    }

    if (
      credentials.email !== validCredentials.email ||
      credentials.password !== validCredentials.password
    ) {
      sendJson(response, 401, { message: 'Credenciales inválidas.' })
      return
    }

    sendJson(response, 200, {
      message: 'Inicio de sesión correcto.',
      token: mockToken,
      usuario: mockUser,
    })
    return
  }

  if (request.method === 'GET' && pathname === '/api/auth/me') {
    const authorization = request.headers.authorization

    if (!authorization) {
      sendJson(response, 401, { message: 'Token de autenticación requerido.' })
      return
    }

    if (authorization !== `Bearer ${mockToken}`) {
      sendJson(response, 401, { message: 'Token inválido.' })
      return
    }

    sendJson(response, 200, { user: mockUser })
    return
  }

  sendJson(response, 404, { message: 'Ruta no encontrada.' })
}

export function startMockApiServer({
  host = config.host,
  port = config.apiPort,
} = {}) {
  const server = createServer((request, response) => {
    handleRequest(request, response).catch((error) => {
      if (!response.headersSent) {
        const statusCode = Number.isInteger(error.statusCode) ? error.statusCode : 500
        if (statusCode >= 500) {
          console.error('Mock API request failed:', error)
        }
        sendJson(response, statusCode, { message: error.message })
      } else {
        response.destroy(error)
      }
    })
  })

  return new Promise((resolveServer, rejectServer) => {
    const onError = (error) => {
      server.off('listening', onListening)
      rejectServer(error)
    }
    const onListening = () => {
      server.off('error', onError)
      resolveServer(server)
    }

    server.once('error', onError)
    server.once('listening', onListening)
    server.listen(port, host)
  })
}

const invokedPath = process.argv[1]
  ? pathToFileURL(resolve(process.argv[1])).href
  : null

if (import.meta.url === invokedPath) {
  startMockApiServer()
    .then((server) => {
      console.log(`Mock authentication API listening at ${config.apiBaseUrl}`)
      const shutdown = () => server.close()
      process.once('SIGINT', shutdown)
      process.once('SIGTERM', shutdown)
    })
    .catch((error) => {
      console.error('Could not start mock authentication API:', error)
      process.exitCode = 1
    })
}
