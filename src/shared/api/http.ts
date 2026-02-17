import axios from 'axios'
import { authStorage } from '../lib/authStorage'

export const http = axios.create({
  baseURL: 'https://dummyjson.com',
  timeout: 10000,
})

http.interceptors.request.use((config) => {
  const token = authStorage.getAccessToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})
