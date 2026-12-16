export type AppointmentStatus =
    | "PENDING"
    | "CONFIRMED"
    | "CANCELLED"
    | "COMPLETED"

export interface Appointment {
    id: string
    clientId: string
    clientEmail: string
    serviceId: string
    mechanicId: string | null
    startAt: string
    endAt: string
    status: AppointmentStatus
    createdAt: string
    repairStatus?: RepairStatus
    returnedAt?: string
    diagnosis?: string
}

export type RepairStatus =
    | "PENDING"
    | "IN_PROGRESS"
    | "COMPLETED"