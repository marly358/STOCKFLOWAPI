import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

beforeEach(() => {
  vi.resetModules()
})

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('API_BASE_URL', () => {
  it('uses VITE_API_URL when it is configured', async () => {
    vi.stubEnv('VITE_API_URL', 'https://stockflow.example/api')

    const { API_BASE_URL } = await import('../apiConfig.js')

    expect(API_BASE_URL).toBe('https://stockflow.example/api')
  })

  it('uses the default URL when VITE_API_URL is undefined', async () => {
    vi.stubEnv('VITE_API_URL', undefined)

    const { API_BASE_URL } = await import('../apiConfig.js')

    expect(API_BASE_URL).toBe('http://localhost:3000/api')
  })
})
