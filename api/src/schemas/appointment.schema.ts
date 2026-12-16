import { z } from "zod"

export const appointmentStatusSchema = z.enum([
    "PENDING",
    "CONFIRMED",
    "CANCELLED",
    "COMPLETED"
])

export const repairStatusSchema = z.enum([
    "PENDING",
    "IN_PROGRESS",
    "COMPLETED"
])

export const appointmentSchema = z.object({
    id: z.string().min(1),
    clientId: z.string().min(1),
    serviceId: z.string().min(1),
    mechanicId: z.string().min(1).nullable(),
    startAt: z.iso.datetime(),
    endAt: z.iso.datetime(),
    status: appointmentStatusSchema,
    createdAt: z.iso.datetime(),
    diagnosis: z.string().optional(),
    repairStatus: repairStatusSchema.optional(),
    returnedAt: z.iso.datetime().optional()
})

export const appointmentsSchema = z.array(appointmentSchema)

export type AppointmentInput = z.infer<typeof appointmentSchema>
