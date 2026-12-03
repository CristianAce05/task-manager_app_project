import axios from 'axios'

// In local dev, VITE_API_URL is unset and requests stay relative, so Vite's
// dev proxy (see vite.config.js) forwards them to the backend. In production
// the frontend and backend are deployed separately, so this needs to point
// at the deployed backend's URL.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '',
})

// A 401 means the token is missing/expired/invalid server-side. Without this,
// every request on an already-open dashboard would just keep failing with a
// generic "Failed to load tasks" forever, with no way back to the login
// screen short of a manual refresh.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      if (window.location.pathname !== '/') {
        window.location.href = '/'
      }
    }
    return Promise.reject(error)
  }
)

export default api
