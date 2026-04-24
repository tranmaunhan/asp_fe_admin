export interface VehicleType {
    id: number
    typeName: string
    totalSeats: number
}

export type VehicleStatus = 'Active' | 'Inactive'

export interface Vehicle {
    id: number
    licensePlate: string
    brand: string
    manufactureYear: number
    vehicleTypeId: number
    status: VehicleStatus
    vehicleType: VehicleType | null
}

export interface VehicleDetail {
    vehicleId?: number
    id?: number
    licensePlate: string
    brand: string
    manufactureYear: number
    status: VehicleStatus
    vehicleType: {
        vehicleTypeId: number
        typeName: string
        totalSeats: number
    } | null
    seats: SeatInDetail[]
}

export interface SeatInDetail {
    seatTemplateId: number
    seatCode: string
    rowIndex: number
    colIndex: number
    deck: Deck
    seatType: SeatType
}

export type Deck = 'LOWER' | 'UPPER'

export interface SeatTemplate {
    id: number
    vehicleTypeId: number
    seatCode: string
    rowIndex: number
    colIndex: number
    deck: Deck
    seatType: SeatType
}

export type SeatType = 'BED' | 'SEAT' | 'VIP'
