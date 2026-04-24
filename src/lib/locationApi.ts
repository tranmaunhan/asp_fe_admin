import apiClient from './apiClient'

export interface LocationDto {
    id: number
    name: string
    address: string
    type: string
    originRoutes: any[]
    destinationRoutes: any[]
    routeStops: any[]
}

export interface NewLocationDto {
    name: string
    address: string
    type: 'Station' | 'City' | 'Stop' | 'District' | 'HIGHWAY'
}

export const getLocations = () =>
    apiClient.get<LocationDto[]>('/Locations')

export const createLocation = (payload: NewLocationDto) =>
    apiClient.post<LocationDto>('/Locations', payload, {
        headers: { 'Content-Type': 'application/json' },
    })

export const updateLocation = (id: number, payload: NewLocationDto) =>
    apiClient.put<LocationDto>(`/Locations/${id}`, payload, {
        headers: { 'Content-Type': 'application/json' },
    })

export const deleteLocation = (id: number) =>
    apiClient.delete(`/Locations/${id}`)