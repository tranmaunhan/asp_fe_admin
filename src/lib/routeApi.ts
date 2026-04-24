import apiClient from './apiClient'

export interface RouteDto {
    routeId: number
    origin: string
    destination: string
    distanceKm: number
    estimatedDurationMinutes: number
    routePath: string
}

export interface RouteStopDto {
    routeStopId?: number
    routeId?: number
    locationId: number
    stopOrder: number
    distanceFromStartKm: number
    estimatedTimeFromStartMinutes: number
    locationName?: string
}

export interface RouteDetailDto {
    routeId: number
    originId: number
    destinationId: number
    distanceKm: number
    estimatedDurationMinutes: number
    routeStops: RouteStopDto[]
}

export interface RouteUpsertPayload {
    originId: number
    destinationId: number
    distanceKm: number
    estimatedDurationMinutes: number
    routeStops: RouteStopDto[]
}

// GET ALL ROUTES
export const getRoutes = () =>
    apiClient.get<RouteDto[]>('/Routes', {
        headers: {
            Accept: 'text/plain',
        },
    })

// GET ROUTE BY ID
export const getRouteById = (id: number) =>
    apiClient.get<RouteDetailDto>(`/Routes/${id}`)

// CREATE ROUTE
export const createRoute = (payload: RouteUpsertPayload) =>
    apiClient.post<RouteDetailDto>('/Routes', payload, {
        headers: {
            'Content-Type': 'application/json',
        },
    })

// UPDATE ROUTE
export const updateRoute = (id: number, payload: RouteUpsertPayload) =>
    apiClient.put<RouteDetailDto>(`/Routes/${id}`, payload, {
        headers: {
            'Content-Type': 'application/json',
        },
    })

// DELETE ROUTE
export const deleteRoute = (id: number) =>
    apiClient.delete(`/Routes/${id}`, {
        headers: {
            Accept: '*/*',
        },
    })
