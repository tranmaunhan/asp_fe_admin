// ============================================================
// Cấu hình biến môi trường dùng chung toàn dự án
// Khi deploy: thay giá trị tương ứng hoặc dùng file .env
// ============================================================

export const HOST_BACKEND = import.meta.env.VITE_BACKEND_URL ?? 'http://103.176.179.139:10000'

export const API = {
    // VehicleTypes
    vehicleTypes: `${HOST_BACKEND}/api/vehicle-types`,
    vehicleTypeById: (id: number) => `${HOST_BACKEND}/api/vehicle-types/${id}`,

    // Vehicles
    vehicles: `${HOST_BACKEND}/vehicles`,
    vehicleById: (id: number) => `${HOST_BACKEND}/vehicles/${id}`,

    // SeatTemplates
    seatTemplates: `${HOST_BACKEND}/api/seat-templates`,
    seatsByType: (vehicleTypeId: number) => `${HOST_BACKEND}/api/seat-templates?vehicleTypeId=${vehicleTypeId}`,
    seatById: (id: number) => `${HOST_BACKEND}/api/seat-templates/${id}`,
} as const
