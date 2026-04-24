import axios from 'axios'
import type { Vehicle, VehicleDetail } from '../types'

const vehicleClient = axios.create({
    baseURL: 'https://localhost:7183',
    headers: {
        Accept: 'text/plain',
    },
})

export const getVehicles = () =>
    vehicleClient.get<Vehicle[]>('/Vehicles')

export const getVehicleById = (id: number) =>
    vehicleClient.get<VehicleDetail>(`/Vehicles/${id}`)
