import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getToken } from '../tokenStorage.js'
import { api } from '../api.js'

vi.mock('../apiConfig.js', () => ({
  API_BASE_URL: 'https://stockflow.example/api',
}))

vi.mock('../tokenStorage.js', () => ({
  getToken: vi.fn(),
}))

const successfulAdapter = vi.fn(async (config) => ({
  data: { ok: true },
  status: 200,
  statusText: 'OK',
  headers: {},
  config,
}))

beforeEach(() => {
  vi.resetAllMocks()
  successfulAdapter.mockImplementation(async (config) => ({
    data: { ok: true },
    status: 200,
    statusText: 'OK',
    headers: {},
    config,
  }))
  getToken.mockReturnValue(null)
})

describe('Axios instance configuration', () => {
  it('uses the configured base URL and timeout', () => {
    expect(api.defaults.baseURL).toBe('https://stockflow.example/api')
    expect(api.defaults.timeout).toBe(15000)
  })

  it('sends the configured JSON content type by default', async () => {
    await api.get('/health', { adapter: successfulAdapter })

    const requestConfig = successfulAdapter.mock.calls[0][0]
    expect(requestConfig.headers.get('Content-Type')).toBe('application/json')
  })
})

describe('Authorization request interceptor', () => {
  it('adds a Bearer authorization header when a token exists', async () => {
    getToken.mockReturnValue('stored-token')

    await api.get('/auth/me', { adapter: successfulAdapter })

    const requestConfig = successfulAdapter.mock.calls[0][0]
    expect(requestConfig.headers.get('Authorization')).toBe('Bearer stored-token')
    expect(getToken).toHaveBeenCalledOnce()
  })

  it('does not add an authorization header when no token exists', async () => {
    await api.get('/public', { adapter: successfulAdapter })

    const requestConfig = successfulAdapter.mock.calls[0][0]
    expect(requestConfig.headers.get('Authorization')).toBeUndefined()
    expect(getToken).toHaveBeenCalledOnce()
  })
})

describe('Axios response error interceptor', () => {
  it('classifies and propagates network errors', async () => {
    const error = Object.assign(new Error('Connection refused'), {
      code: 'ECONNREFUSED',
    })
    const adapter = vi.fn(() => Promise.reject(error))

    await expect(api.get('/resource', { adapter })).rejects.toBe(error)

    expect(error.isTimeoutError).toBe(false)
    expect(error.isNetworkError).toBe(true)
    expect(error.kind).toBe('network')
  })

  it('classifies and propagates timeout errors', async () => {
    const error = Object.assign(new Error('Request timed out'), {
      code: 'ECONNABORTED',
    })
    const adapter = vi.fn(() => Promise.reject(error))

    await expect(api.get('/resource', { adapter })).rejects.toBe(error)

    expect(error.isTimeoutError).toBe(true)
    expect(error.isNetworkError).toBe(false)
    expect(error.kind).toBe('timeout')
  })

  it.each([
    [400, '400'],
    [401, '401'],
    [403, '403'],
    [404, '404'],
    [500, '500'],
    [418, undefined],
  ])('classifies and propagates HTTP %s errors', async (status, errorType) => {
    const error = Object.assign(new Error(`HTTP ${status}`), {
      response: {
        status,
        data: { message: 'Request failed' },
        headers: {},
        config: {},
      },
    })
    const adapter = vi.fn(() => Promise.reject(error))

    await expect(api.get('/resource', { adapter })).rejects.toBe(error)

    expect(error.isHttpError).toBe(true)
    expect(error.httpStatus).toBe(status)
    expect(error.statusCode).toBe(status)
    expect(error.kind).toBe('http')
    expect(error.httpErrorType).toBe(errorType)
  })
})
