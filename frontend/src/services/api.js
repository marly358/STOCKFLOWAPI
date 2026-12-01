import axios from 'axios'
import { API_BASE_URL } from './apiConfig.js'
import { getToken } from './tokenStorage.js'

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use(
  (config) => {
    const token = getToken()

    if (token) {
      if (config.headers?.set) {
        config.headers.set('Authorization', `Bearer ${token}`)
      } else {
        config.headers = {
          ...config.headers,
          Authorization: `Bearer ${token}`,
        }
      }
    }

    return config
  },
  (error) => Promise.reject(error),
)

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (!error.response) {
      error.isTimeoutError = error.code === 'ECONNABORTED'
      error.isNetworkError = !error.isTimeoutError
      error.kind = error.isTimeoutError ? 'timeout' : 'network'
    } else {
      const status = error.response.status

      error.isHttpError = true
      error.httpStatus = status
      error.statusCode = status
      error.kind = 'http'

      if ([400, 401, 403, 404, 500].includes(status)) {
        error.httpErrorType = String(status)
      }
    }

    return Promise.reject(error)
  },
)
