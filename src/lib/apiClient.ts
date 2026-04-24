import axios from 'axios'

const apiClient = axios.create({
    baseURL: 'https://localhost:7183/api',
    headers: {
        Accept: 'application/json, text/plain',
    },
})

export default apiClient