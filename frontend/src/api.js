import axios from 'axios'
const BASE = import.meta.env.VITE_API_BASE || 'https://your-api-id.execute-api.us-east-1.amazonaws.com/dev'
export const signup = (payload) => axios.post(`${BASE}/signup`, payload)
export const signin = (payload) => axios.post(`${BASE}/signin`, payload)
export const sendOtp = (payload) => axios.post(`${BASE}/send-otp`, payload)
export const verifyOtp = (payload) => axios.post(`${BASE}/verify-otp`, payload)