export type AppointmentStatus =
    | "PENDING"
    | "CONFIRMED"
    | "CANCELLED"
    | "COMPLETED"

export type RepairStatus =
    | "PENDING"
    | "IN_PROGRESS"
    | "COMPLETED"

export interface AppointmentProps {
    id: string
    clientId: string
    serviceId: string
    mechanicId: string | null
    startAt: string
    endAt: string
    status: AppointmentStatus
    createdAt: string
    diagnosis?: string | undefined
    repairStatus?: RepairStatus | undefined
    returnedAt?: string | undefined
}

export class Appointment {
    id: string
    clientId: string
    serviceId: string
    mechanicId: string | null
    startAt: string
    endAt: string
    status: AppointmentStatus
    createdAt: string
    diagnosis: string | undefined
    repairStatus: RepairStatus | undefined
    returnedAt: string | undefined

    constructor({
        id,
        clientId,
        serviceId,
        mechanicId,
        startAt,
        endAt,
        status,
        createdAt,
        diagnosis,
        repairStatus,
        returnedAt
    }: AppointmentProps) {
        this.id = id
        this.clientId = clientId
        this.serviceId = serviceId
        this.mechanicId = mechanicId
        this.startAt = startAt
        this.endAt = endAt
        this.status = status
        this.createdAt = createdAt
        this.diagnosis = diagnosis
        this.repairStatus = repairStatus ?? "PENDING"
        this.returnedAt = returnedAt
    }
}
