import { Appointment } from "../domain/appointment.js"
import type { AppointmentProps } from "../domain/appointment.js"
import type { AppointmentRepository } from "../repositories/appointment.repository.js"
import type { ServiceService } from "./service.service.js"
import type { UserService } from "./user.service.js"

type CreateAppointmentData = Omit<AppointmentProps, "endAt">

export class AppointmentService {
    constructor(
        private readonly appointmentRepository: AppointmentRepository,
        private readonly serviceService: ServiceService,
        private readonly userService: UserService
    ) { }

    async findAll(): Promise<Appointment[]> {
        return this.appointmentRepository.findAll()
    }

    async findById(id: string): Promise<Appointment | null> {
        return this.appointmentRepository.findById(id)
    }

    async create(
        appointmentData: CreateAppointmentData
    ): Promise<Appointment> {
        const existingAppointment = await this.appointmentRepository.findById(
            appointmentData.id
        )

        if (existingAppointment) {
            throw new Error("Appointment already exists")
        }

        const services = await this.serviceService.findAll()
        const service = services.find(
            (item) => item.id === appointmentData.serviceId
        )

        if (!service) {
            throw new Error("Service not found")
        }

        const start = new Date(appointmentData.startAt).getTime()

        if (!Number.isFinite(start)) {
            throw new Error("Invalid appointment period")
        }

        const end = start + service.duration * 60 * 1000
        const endAt = new Date(end).toISOString()

        const appointments = await this.appointmentRepository.findAll()

        const duplicateAppointment = appointments.find(
            (appointment) =>
                appointment.clientId === appointmentData.clientId &&
                appointment.status !== "CANCELLED" &&
                this.hasOverlap(
                    appointment.startAt,
                    appointment.endAt,
                    appointmentData.startAt,
                    endAt
                )
        )

        if (duplicateAppointment) {
            throw new Error("You already have an appointment during this period")
        }

        const overlappingAppointments = appointments.filter(
            (appointment) =>
                appointment.status !== "CANCELLED" &&
                this.hasOverlap(
                    appointment.startAt,
                    appointment.endAt,
                    appointmentData.startAt,
                    endAt
                )
        )

        if (overlappingAppointments.length >= 3) {
            throw new Error("No available workstation")
        }

        let mechanicId = appointmentData.mechanicId

        if (!mechanicId) {
            const users = await this.userService.findAll()

            const mechanics = users.filter(
                (user) => user.role === "MECHANIC"
            )

            const availableMechanic = mechanics.find((mechanic) => {
                return !overlappingAppointments.some(
                    (appointment) => appointment.mechanicId === mechanic.id
                )
            })

            if (!availableMechanic) {
                throw new Error("No available mechanic")
            }

            mechanicId = availableMechanic.id
        } else {
            const mechanicConflict = overlappingAppointments.some(
                (appointment) => appointment.mechanicId === mechanicId
            )

            if (mechanicConflict) {
                throw new Error("Mechanic is already assigned")
            }
        }

        const appointment = new Appointment({
            ...appointmentData,
            mechanicId,
            endAt
        })

        await this.appointmentRepository.save(appointment)

        return appointment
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
