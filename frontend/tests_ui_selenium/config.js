const host = process.env.E2E_HOST || '127.0.0.1'
const apiPort = Number(process.env.E2E_API_PORT || 4174)
const vitePort = Number(process.env.E2E_VITE_PORT || 5173)

export const config = {
  host,
  apiPort,
  vitePort,
  apiBaseUrl: `http://${host}:${apiPort}/api`,
  appBaseUrl: `http://${host}:${vitePort}`,
  timeoutMs: 10000,
  serverStartTimeoutMs: 20000,
  headless: process.env.E2E_HEADLESS !== 'false',
}

export const validCredentials = {
  email: 'e2e.admin@stockflow.test',
  password: 'E2E-Password-123!',
}

export const invalidCredentials = {
  email: validCredentials.email,
  password: 'incorrect-e2e-password',
}

export const mockUser = {
  id: 'e2e-admin-001',
  email: validCredentials.email,
  role: 'admin',
}

export const mockToken = 'stockflow-e2e-mock-token'
