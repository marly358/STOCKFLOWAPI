import { beforeEach, describe, expect, it, vi } from 'vitest'
import { api } from '../api.js'
import { getCurrentUser, login } from '../authService.js'

vi.mock('../api.js', () => ({
  api: {
    get: vi.fn(),
    post: vi.fn(),
  },
}))

beforeEach(() => {
  vi.resetAllMocks()
})

describe('login', () => {
  it('posts credentials to /auth/login and returns response.data', async () => {
    const credentials = { email: 'ana@example.com', password: 'test-password' }
    const responseData = { token: 'test-token', usuario: { id: 'user-1' } }
    api.post.mockResolvedValue({ data: responseData })

    await expect(login(credentials)).resolves.toBe(responseData)

    expect(api.post).toHaveBeenCalledOnce()
    expect(api.post).toHaveBeenCalledWith('/auth/login', credentials)
  })

  it('propagates errors from the Axios client', async () => {
    const error = new Error('Request failed')
    api.post.mockRejectedValue(error)

    await expect(login({ email: 'ana@example.com', password: 'wrong' })).rejects.toBe(
      error,
    )
  })
})

describe('getCurrentUser', () => {
  it('gets /auth/me and returns response.data', async () => {
    const responseData = { user: { id: 'user-1', email: 'ana@example.com' } }
    api.get.mockResolvedValue({ data: responseData })

    await expect(getCurrentUser()).resolves.toBe(responseData)

    expect(api.get).toHaveBeenCalledOnce()
    expect(api.get).toHaveBeenCalledWith('/auth/me')
  })

  it('propagates errors from the Axios client', async () => {
    const error = new Error('Request failed')
    api.get.mockRejectedValue(error)

    await expect(getCurrentUser()).rejects.toBe(error)
  })
})
