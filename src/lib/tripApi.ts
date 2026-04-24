import apiClient from './apiClient'

export interface TripRouteDto {
    trip_id: number
    departure_time: string
    route_origin: string
    route_destination: string
    license_plate: string
    vehicle_type: string
}

export interface CreateTripPayload {
    routeId: number
    vehicleId: number
    departureTime: string
    status: 'Scheduled'
}

export const getTripsByDate = (date: string) =>
    apiClient.get<TripRouteDto[]>('/Trips/fullroutes', {
        params: { date },
        headers: {
            Accept: '*/*',
        },
    })

export const createTrip = (payload: CreateTripPayload) =>
    apiClient.post('/Trips', payload, {
        headers: {
            Accept: '*/*',
            'Content-Type': 'application/json',
        },
    })
