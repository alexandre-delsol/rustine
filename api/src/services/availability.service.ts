import type { AppointmentRepository } from "../repositories/appointment.repository.js"
import type { ServiceService } from "./service.service.js"

export interface AvailableSlot {
    startAt: string
    endAt: string
}

export class AvailabilityService {
    private readonly slotInterval = 30
    private readonly maximumWorkstations = 3

    constructor(
        private readonly appointmentRepository: AppointmentRepository,
        private readonly serviceService: ServiceService
    ) {}

    async getAvailableSlots(
        serviceId: string,
        date: string,
        openingTime: string,
        closingTime: string
    ): Promise<AvailableSlot[]> {
        const services = await this.serviceService.findAll()
        const service = services.find(
            (item) => item.id === serviceId
        )

        if (!service) {
            throw new Error("Service not found")
        }

        if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
            throw new Error("Invalid date")
        }

        const openingDate = new Date(`${date}T${openingTime}:00`)
        const closingDate = new Date(`${date}T${closingTime}:00`)

        if (
            !Number.isFinite(openingDate.getTime()) ||
            !Number.isFinite(closingDate.getTime()) ||
            openingDate >= closingDate
        ) {
            throw new Error("Invalid opening hours")
        }

        const appointments = await this.appointmentRepository.findAll()
        const availableSlots: AvailableSlot[] = []

        const duration = service.duration * 60 * 1000
        const interval = this.slotInterval * 60 * 1000

        for (
            let start = openingDate.getTime();
            start + duration <= closingDate.getTime();
            start += interval
        ) {
            const end = start + duration

            const overlappingAppointments = appointments.filter(
                (appointment) =>
                    appointment.status !== "CANCELLED" &&
                    new Date(appointment.startAt).getTime() < end &&
                    new Date(appointment.endAt).getTime() > start
            )

            if (
                overlappingAppointments.length < this.maximumWorkstations
            ) {
                availableSlots.push({
                    startAt: new Date(start).toISOString(),
                    endAt: new Date(end).toISOString()
                })
            }
        }

        return availableSlots
    }
}
