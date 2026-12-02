import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Builder } from 'selenium-webdriver'
import chrome from 'selenium-webdriver/chrome.js'
import { config, invalidCredentials, mockToken, validCredentials } from './config.js'
import HomePage from './pages/HomePage.js'
import LoginPage from './pages/LoginPage.js'
import { startMockApiServer } from './support/mockApiServer.js'
import { findAvailablePort } from './support/ports.js'

const suiteDirectory = fileURLToPath(new URL('.', import.meta.url))
const frontendDirectory = resolve(suiteDirectory, '..')
const viteEntryPoint = resolve(frontendDirectory, 'node_modules', 'vite', 'bin', 'vite.js')
const externalServers = process.argv.includes('--external')
const failures = []
let passed = 0

function startViteServer(port) {
  const child = spawn(
    process.execPath,
    [
      viteEntryPoint,
      '--host',
      config.host,
      '--port',
      String(port),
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
  const deadline = Date.now() + config.serverStartTimeoutMs
  let lastError

  while (Date.now() < deadline) {
    if (getSpawnError?.()) {
      throw new Error(`${name} could not start: ${getSpawnError().message}`)
    }
    if (child && child.exitCode !== null) {
      throw new Error(`${name} exited with code ${child.exitCode}.\n${getOutput()}`)
    }

    try {
      const response = await fetch(url)
      if (response.status === expectedStatus) {
        return response
      }
      lastError = new Error(`${name} returned HTTP ${response.status}; expected ${expectedStatus}.`)
    } catch (error) {
      lastError = error
    }

    await new Promise((resolvePromise) => setTimeout(resolvePromise, 100))
  }

  throw new Error(
    `${name} did not become ready at ${url} within ${config.serverStartTimeoutMs}ms. ` +
      `${lastError?.message || ''}\n${getOutput?.() || ''}`,
  )
}

async function createDriver() {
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
    pageLoad: config.timeoutMs + 5000,
    script: config.timeoutMs,
  })
  return driver
}

function waitForChildExit(child, timeoutMs) {
  if (child.exitCode !== null || child.signalCode !== null) {
    return Promise.resolve(true)
  }

  return new Promise((resolveExit) => {
    let timer
    const finish = (exited) => {
      clearTimeout(timer)
      child.removeListener('exit', onExit)
      resolveExit(exited)
    }
    const onExit = () => finish(true)

    child.once('exit', onExit)
    timer = setTimeout(() => finish(false), timeoutMs)
  })
}

async function stopChildProcess(child) {
  if (!child || !child.pid || child.exitCode !== null || child.signalCode !== null) {
    return
  }

  child.kill()
  if (await waitForChildExit(child, 5000)) {
    return
  }

  child.kill('SIGKILL')
  if (!(await waitForChildExit(child, 5000))) {
    throw new Error('The Vite process started by the E2E suite did not exit.')
  }
}

function closeServer(server) {
  return new Promise((resolveClose, rejectClose) => {
    server.close((error) => {
      if (error) {
        rejectClose(error)
      } else {
        resolveClose()
      }
    })
  })
}

async function runScenario(name, scenario) {
  try {
    await scenario()
    passed += 1
    console.log(`PASS ${name}`)
  } catch (error) {
    failures.push({ name, error })
    console.error(`FAIL ${name}: ${error.stack || error}`)
  }
}

async function runSuite() {
  let apiServer
  let vite
  let driver
  let appBaseUrl

  try {
    if (!externalServers) {
      apiServer = await startMockApiServer()
      console.log(`Using local mock API at ${config.apiBaseUrl}`)
      const firstVitePort = config.vitePort === 5173 ? 5174 : config.vitePort
      const vitePort = await findAvailablePort(config.host, firstVitePort, [5173])
      appBaseUrl = `http://${config.host}:${vitePort}`
      vite = startViteServer(vitePort)
      await waitForHttp(appBaseUrl, {
        name: 'Vite',
        expectedStatus: 200,
        child: vite.child,
        getOutput: vite.getOutput,
        getSpawnError: vite.getSpawnError,
      })
      console.log(`Using frontend at ${appBaseUrl}`)
    } else {
      console.log('Using externally started local servers.')
      appBaseUrl = config.appBaseUrl
      await waitForHttp(`${config.apiBaseUrl}/auth/me`, {
        name: 'Mock API',
        expectedStatus: 401,
      })
      await waitForHttp(appBaseUrl, {
        name: 'Vite',
        expectedStatus: 200,
      })
    }

    if (externalServers) {
      console.log(`Using frontend at ${appBaseUrl}`)
    }
    driver = await createDriver()
    const loginPage = new LoginPage(driver, appBaseUrl, config.timeoutMs)
    const homePage = new HomePage(driver, appBaseUrl, config.timeoutMs)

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
    })

    await runScenario('valid credentials create a session and open the protected home page', async () => {
      await resetToAnonymousLogin()
      await loginPage.login(validCredentials)
      await homePage.waitUntilOpen()
      assert.equal(await homePage.getHeading(), 'StockFlowAPI')
      assert.equal(await homePage.getUserEmail(), validCredentials.email)
      assert.equal(await homePage.getStoredToken(), mockToken)
    })

    await runScenario('invalid credentials show the backend error without creating a session', async () => {
      await resetToAnonymousLogin()
      await loginPage.login(invalidCredentials)
      await loginPage.waitForErrorMessage()
      assert.equal(await loginPage.getErrorMessage(), 'Credenciales inválidas.')
      assert.equal(await homePage.getStoredToken(), null)
      assert.equal(await loginPage.getCurrentPath(), '/login')
    })

    await runScenario('direct access to the protected route redirects to login without a token', async () => {
      await resetToAnonymousLogin()
      await homePage.open()
      await loginPage.waitUntilOpen()
      assert.equal(await loginPage.getCurrentPath(), '/login')
      assert.equal(await homePage.getStoredToken(), null)
    })

    await runScenario('a valid session is restored after reloading the browser', async () => {
      await resetToAnonymousLogin()
      await loginPage.login(validCredentials)
      await homePage.waitUntilOpen()
      const savedToken = await homePage.getStoredToken()
      assert.equal(savedToken, mockToken)

      await homePage.reload()
      await homePage.waitUntilOpen()
      assert.equal(await homePage.getHeading(), 'StockFlowAPI')
      assert.equal(await homePage.getUserEmail(), validCredentials.email)
      assert.equal(await homePage.getStoredToken(), savedToken)
    })

    await runScenario('logout clears the token and navigates to login', async () => {
      await resetToAnonymousLogin()
      await loginPage.login(validCredentials)
      await homePage.waitUntilOpen()
      assert.equal(await homePage.isLogoutAvailable(), true)

      await homePage.logout()
      await loginPage.waitUntilOpen()
      assert.equal(await homePage.getStoredToken(), null)
      assert.equal(await loginPage.getCurrentPath(), '/login')
    })

    await runScenario('protected access after logout redirects back to login', async () => {
      await homePage.open()
      await loginPage.waitUntilOpen()
      assert.equal(await loginPage.getCurrentPath(), '/login')
      assert.equal(await homePage.getStoredToken(), null)
    })
  } catch (error) {
    failures.push({ name: 'E2E suite startup', error })
    console.error(`E2E suite could not complete: ${error.stack || error}`)
  } finally {
    if (driver) {
      try {
        await driver.quit()
      } catch (error) {
        failures.push({ name: 'Browser cleanup', error })
        console.error(`Could not close the browser cleanly: ${error.message}`)
      }
    }
    try {
      await stopChildProcess(vite?.child)
    } catch (error) {
      failures.push({ name: 'Vite cleanup', error })
      console.error(`Could not stop the Vite process started by the suite: ${error.message}`)
    }
    if (apiServer) {
      try {
        await closeServer(apiServer)
      } catch (error) {
        failures.push({ name: 'Mock API cleanup', error })
        console.error(`Could not stop the mock API cleanly: ${error.message}`)
      }
    }
  }

  console.log(`E2E scenarios: ${passed} passed, ${failures.length} failed.`)
  if (failures.length > 0) {
    process.exitCode = 1
  }
}

runSuite()
