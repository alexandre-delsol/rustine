import {
    Appointment,
    type AppointmentStatus
} from "../../../domain/appointment.js"
import type { Models } from "../../../../prisma/contract.d.js"

type AppointmentRecord = Omit<
    Models.public_Appointment,
    "client" | "mechanic" | "quote" | "service"
>

export class AppointmentMapper {
    static toDomain(record: AppointmentRecord): Appointment {
        if (
            !["PENDING", "CONFIRMED", "CANCELLED", "COMPLETED"].includes(
                record.status
            )
        ) {
            throw new Error(`Invalid appointment status: ${record.status}`)
        }

        return new Appointment({
            id: record.id,
            clientId: record.clientId,
            serviceId: record.serviceId,
            mechanicId: record.mechanicId,
            startAt: record.startAt.toISOString(),
            endAt: record.endAt.toISOString(),
            status: record.status as AppointmentStatus,
            createdAt: record.createdAt.toISOString(),
            diagnosis: record.diagnosis ?? undefined,
            repairStatus: record.repairStatus,
            returnedAt: record.returnedAt?.toISOString()
        })
    }

    static toPersistence(appointment: Appointment): AppointmentRecord {
        return {
            id: appointment.id,
            clientId: appointment.clientId,
            serviceId: appointment.serviceId,
            mechanicId: appointment.mechanicId,
            startAt: new Date(appointment.startAt),
            endAt: new Date(appointment.endAt),
            status: appointment.status,
            createdAt: new Date(appointment.createdAt),
            diagnosis: appointment.diagnosis ?? null,
            repairStatus: appointment.repairStatus ?? "PENDING",
            returnedAt: appointment.returnedAt
                ? new Date(appointment.returnedAt)
                : null
        }
    }
}