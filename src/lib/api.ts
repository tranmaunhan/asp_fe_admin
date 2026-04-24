import axios from 'axios'

export interface LocationDto {
    id: number
    name: string
    address: string
    type: string
    originRoutes: any[]
    destinationRoutes: any[]
    routeStops: any[]
}

export const api = axios.create({
    baseURL: 'https://localhost:7183/api',
    headers: {
        Accept: 'application/json, text/plain',
    },
})

export const getLocations = () => api.get<LocationDto[]>('/Locations')

export interface NewLocationDto {
    name: string
    address: string
    type: 'Station' | 'City' | 'Stop' | 'District' | 'HIGHWAY'
}

export const createLocation = (payload: NewLocationDto) =>
    api.post<LocationDto>('/Locations', payload, {
        headers: { 'Content-Type': 'application/json' },
    })

export const updateLocation = (id: number, payload: NewLocationDto) =>
    api.put<LocationDto>(`/Locations/${id}`, payload, {
        headers: { 'Content-Type': 'application/json' },
    })

export const deleteLocation = (id: number) => api.delete(`/Locations/${id}`)

export default api
