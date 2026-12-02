import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Builder } from 'selenium-webdriver'
import chrome from 'selenium-webdriver/chrome.js'
import HomePage from './pages/HomePage.js'
import LoginPage from './pages/LoginPage.js'
import { findAvailablePort } from './support/ports.js'

const suiteDirectory = fileURLToPath(new URL('.', import.meta.url))
const frontendDirectory = resolve(suiteDirectory, '..')
const viteEntryPoint = resolve(frontendDirectory, 'node_modules', 'vite', 'bin', 'vite.js')
const host = '127.0.0.1'
const timeoutMs = 10000
const serverStartTimeoutMs = 30000
const failures = []
let passed = 0

function readRemoteConfig() {
  const required = [
    'E2E_REMOTE_API_URL',
    'E2E_REMOTE_EMAIL',
    'E2E_REMOTE_PASSWORD',
  ]
  const missing = required.filter((name) => !process.env[name])
  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`)
  }

  let apiUrl
  try {
    apiUrl = new URL(process.env.E2E_REMOTE_API_URL)
  } catch {
    throw new Error('E2E_REMOTE_API_URL must be an absolute HTTPS URL.')
  }

  if (
    apiUrl.protocol !== 'https:' ||
    apiUrl.username ||
    apiUrl.password ||
    apiUrl.search ||
    apiUrl.hash ||
    apiUrl.pathname.replace(/\/+$/, '') !== '/api'
  ) {
    throw new Error('E2E_REMOTE_API_URL must be an HTTPS API base URL ending in /api, without credentials or query parameters.')
  }

  const configuredPort = process.env.E2E_REMOTE_VITE_PORT
    ? Number(process.env.E2E_REMOTE_VITE_PORT)
    : 5174
  if (!Number.isInteger(configuredPort) || configuredPort < 1024 || configuredPort > 65535) {
    throw new Error('E2E_REMOTE_VITE_PORT must be an integer between 1024 and 65535.')
  }

  return {
    apiBaseUrl: apiUrl.toString().replace(/\/+$/, ''),
    requestedVitePort: configuredPort,
    email: process.env.E2E_REMOTE_EMAIL,
    password: process.env.E2E_REMOTE_PASSWORD,
    invalidPassword: `${process.env.E2E_REMOTE_PASSWORD}__invalid`,
    headless: process.env.E2E_HEADLESS !== 'false',
  }
}

async function findAvailableVitePort(requestedPort) {
  const firstPort = requestedPort === 5173 ? 5174 : requestedPort
  return findAvailablePort(host, firstPort, [5173])
}

function redactSensitiveValues(message, config) {
  let safeMessage = String(message)
  for (const value of [config.email, config.password, config.invalidPassword]) {
    if (value) {
      safeMessage = safeMessage.split(value).join('[redacted]')
    }
  }
  return safeMessage
}

function startViteServer(config, appPort) {
  const child = spawn(
    process.execPath,
    [
      viteEntryPoint,
      '--host',
      host,
      '--port',
      String(appPort),
      '--strictPort',
      '--bypass-lock',
    ],
    {
      cwd: frontendDirectory,
      env: {
        ...process.env,
        VITE_API_URL: config.apiBaseUrl,
      },
      stdio: ['ignore', 'pipe', 'pipe'],
    },
  )

  let output = ''
  let spawnError = null
  const appendOutput = (chunk) => {
    output = `${output}${chunk.toString()}`.slice(-8000)
  }
  child.stdout.on('data', appendOutput)
  child.stderr.on('data', appendOutput)
  child.on('error', (error) => {
    spawnError = error
  })

  return {
    child,
    getOutput: () => output,
    getSpawnError: () => spawnError,
  }
}

async function waitForHttp(url, {
  name,
  expectedStatus,
  child,
  getOutput,
  getSpawnError,
}) {
  const deadline = Date.now() + serverStartTimeoutMs
  let lastError

  while (Date.now() < deadline) {
    if (getSpawnError?.()) {
      throw new Error(`${name} could not start: ${getSpawnError().message}`)
    }
    if (child && child.exitCode !== null) {
      throw new Error(`${name} exited with code ${child.exitCode}.\n${getOutput()}`)
    }

    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(5000) })
      if (response.status === expectedStatus) {
        return response
      }
      lastError = new Error(`${name} returned HTTP ${response.status}; expected ${expectedStatus}.`)
    } catch (error) {
      lastError = error
    }

    await new Promise((resolvePromise) => setTimeout(resolvePromise, 150))
  }

  throw new Error(
    `${name} did not become ready within ${serverStartTimeoutMs}ms. ` +
      `${lastError?.message || ''}\n${getOutput?.() || ''}`,
  )
}

async function verifyRemoteApi(config) {
  const response = await fetch(`${config.apiBaseUrl}/auth/me`, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(10000),
  })
  if (response.status !== 401) {
    throw new Error(`Remote API readiness check returned HTTP ${response.status}; expected 401 without a token.`)
  }
}

async function createDriver(config) {
  const options = new chrome.Options()
  if (config.headless) {
    options.addArguments('--headless=new')
  }
  options.addArguments(
    '--disable-gpu',
    '--no-sandbox',
    '--disable-dev-shm-usage',
    '--window-size=1280,900',
  )

  const driver = await new Builder()
    .forBrowser('chrome')
    .setChromeOptions(options)
    .build()

  await driver.manage().setTimeouts({
    implicit: 0,
    pageLoad: timeoutMs + 5000,
    script: timeoutMs,
  })
  return driver
}

async function stopChildProcess(child) {
  if (!child || child.exitCode !== null) {
    return
  }

  const exited = new Promise((resolvePromise) => {
    child.once('exit', resolvePromise)
    child.once('error', resolvePromise)
  })
  child.kill()
  await Promise.race([
    exited,
    new Promise((resolvePromise) => setTimeout(resolvePromise, 5000)),
  ])
  if (child.exitCode === null) {
    child.kill('SIGKILL')
  }
}

async function runScenario(name, scenario, config) {
  try {
    await scenario()
    passed += 1
    console.log(`PASS ${name}`)
  } catch (error) {
    failures.push(name)
    console.error(`FAIL ${name}: ${redactSensitiveValues(error.stack || error, config)}`)
  }
}

async function runSuite(config) {
  let vite
  let driver

  try {
    await verifyRemoteApi(config)
    console.log('Remote API readiness check passed.')

    const appPort = await findAvailableVitePort(config.requestedVitePort)
    const appBaseUrl = `http://${host}:${appPort}`
    vite = startViteServer(config, appPort)
    await waitForHttp(appBaseUrl, {
      name: 'Vite',
      expectedStatus: 200,
      child: vite.child,
      getOutput: vite.getOutput,
      getSpawnError: vite.getSpawnError,
    })

    driver = await createDriver(config)
    const loginPage = new LoginPage(driver, appBaseUrl, timeoutMs)
    const homePage = new HomePage(driver, appBaseUrl, timeoutMs)
    console.log(`Using isolated local Vite at ${appBaseUrl}.`)

    async function resetToAnonymousLogin() {
      await homePage.open()
      await homePage.clearStoredToken()
      await loginPage.open()
      await loginPage.waitUntilOpen()
    }

    await runScenario('initial application access redirects to login', async () => {
      await homePage.open()
      await loginPage.waitUntilOpen()
      assert.equal(await loginPage.getCurrentPath(), '/login')
      assert.equal(await loginPage.getHeading(), 'Iniciar sesión')
    }, config)

    await runScenario('valid QA credentials create a session and open the protected home page', async () => {
      await resetToAnonymousLogin()
      await loginPage.login({ email: config.email, password: config.password })
      await homePage.waitUntilOpen()
      assert.equal(await homePage.getUserEmail(), config.email)
      assert.ok(await homePage.getStoredToken(), 'login should store a session token')
    }, config)

    await runScenario('invalid QA credentials are rejected without creating a session', async () => {
      await resetToAnonymousLogin()
      await loginPage.login({ email: config.email, password: config.invalidPassword })
      await loginPage.waitForErrorMessage()
      assert.equal(await loginPage.getErrorMessage(), 'Credenciales inválidas.')
      assert.equal(await homePage.getStoredToken(), null)
      assert.equal(await loginPage.getCurrentPath(), '/login')
    }, config)

    await runScenario('direct protected-route access without a token redirects to login', async () => {
      await resetToAnonymousLogin()
      await homePage.open()
      await loginPage.waitUntilOpen()
      assert.equal(await loginPage.getCurrentPath(), '/login')
      assert.equal(await homePage.getStoredToken(), null)
    }, config)

    await runScenario('a valid session is restored after reloading the browser', async () => {
      await resetToAnonymousLogin()
      await loginPage.login({ email: config.email, password: config.password })
      await homePage.waitUntilOpen()
      const savedToken = await homePage.getStoredToken()
      assert.ok(savedToken, 'login should store a session token')

      await homePage.reload()
      await homePage.waitUntilOpen()
      assert.equal(await homePage.getUserEmail(), config.email)
      assert.ok(
        (await homePage.getStoredToken()) === savedToken,
        'the stored token should remain unchanged after reload',
      )
    }, config)

    await runScenario('logout clears the token and navigates to login', async () => {
      await resetToAnonymousLogin()
      await loginPage.login({ email: config.email, password: config.password })
      await homePage.waitUntilOpen()
      assert.equal(await homePage.isLogoutAvailable(), true)

      await homePage.logout()
      await loginPage.waitUntilOpen()
      assert.equal(await homePage.getStoredToken(), null)
      assert.equal(await loginPage.getCurrentPath(), '/login')
    }, config)

    await runScenario('protected access after logout redirects back to login', async () => {
      await homePage.open()
      await loginPage.waitUntilOpen()
      assert.equal(await loginPage.getCurrentPath(), '/login')
      assert.equal(await homePage.getStoredToken(), null)
    }, config)
  } catch (error) {
    failures.push('E2E suite startup')
    console.error(`Remote E2E suite could not complete: ${redactSensitiveValues(error.stack || error, config)}`)
  } finally {
    if (driver) {
      try {
        await driver.quit()
      } catch {
        failures.push('Browser cleanup')
        console.error('Could not close the remote E2E browser cleanly.')
      }
    }
    await stopChildProcess(vite?.child)
  }

  console.log(`Remote E2E scenarios: ${passed} passed, ${failures.length} failed.`)
  if (failures.length > 0) {
    process.exitCode = 1
  }
}

try {
  const config = readRemoteConfig()
  runSuite(config).catch(() => {
    console.error('Remote E2E runner failed; sensitive details suppressed.')
    process.exitCode = 1
  })
} catch (error) {
  console.error(`Remote E2E not started: ${error.message}`)
  process.exitCode = 1
}
