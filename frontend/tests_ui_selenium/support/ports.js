import { createServer } from 'node:net'

function isPortAvailable(host, port) {
  const server = createServer()
  return new Promise((resolvePort) => {
    server.once('error', () => resolvePort(false))
    server.listen({ host, port, exclusive: true }, () => {
      server.close((error) => resolvePort(!error))
    })
  })
}

export async function findAvailablePort(host, startPort, excludedPorts = []) {
  for (let port = startPort; port <= 65535; port += 1) {
    if (!excludedPorts.includes(port) && await isPortAvailable(host, port)) {
      return port
    }
  }
  throw new Error(`No available port was found from ${startPort}.`)
}
