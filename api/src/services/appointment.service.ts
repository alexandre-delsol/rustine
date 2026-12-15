import { Appointment } from "../domain/appointment.js"
import type { AppointmentProps } from "../domain/appointment.js"
import type { AppointmentRepository } from "../repositories/appointment.repository.js"

export class AppointmentService {
    constructor(
        private readonly appointmentRepository: AppointmentRepository
    ) {}

    async findAll(): Promise<Appointment[]> {
        return this.appointmentRepository.findAll()
    }

    async findById(id: string): Promise<Appointment | null> {
        return this.appointmentRepository.findById(id)
    }

    async create(appointmentData: AppointmentProps): Promise<Appointment> {
        const existingAppointment = await this.appointmentRepository.findById(
            appointmentData.id
        )

        if (existingAppointment) {
            throw new Error("Appointment already exists")
        }

        this.validatePeriod(
            appointmentData.startAt,
            appointmentData.endAt
        )

        const appointments = await this.appointmentRepository.findAll()

        const overlappingAppointments = appointments.filter(
            (appointment) =>
                appointment.status !== "CANCELLED" &&
                this.hasOverlap(
                    appointment.startAt,
                    appointment.endAt,
                    appointmentData.startAt,
                    appointmentData.endAt
                )
        )

        if (overlappingAppointments.length >= 3) {
            throw new Error("No available workstation")
        }

        if (appointmentData.mechanicId) {
            const mechanicConflict = overlappingAppointments.some(
                (appointment) =>
                    appointment.mechanicId === appointmentData.mechanicId
            )

            if (mechanicConflict) {
                throw new Error("Mechanic is already assigned")
            }
        }

        const appointment = new Appointment(appointmentData)

        await this.appointmentRepository.save(appointment)

        return appointment
    }

    private validatePeriod(startAt: string, endAt: string): void {
        const start = new Date(startAt).getTime()
        const end = new Date(endAt).getTime()

        if (
            !Number.isFinite(start) ||
            !Number.isFinite(end) ||
            start >= end
        ) {
            throw new Error("Invalid appointment period")
        }
    }

    private hasOverlap(
        firstStart: string,
        firstEnd: string,
        secondStart: string,
        secondEnd: string
    ): boolean {
        return (
            new Date(firstStart).getTime() < new Date(secondEnd).getTime() &&
            new Date(firstEnd).getTime() > new Date(secondStart).getTime()
        )
    }
}
