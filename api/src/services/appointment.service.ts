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

    async addDiagnosis(
        appointmentId: string,
        mechanicId: string,
        diagnosis: string
    ): Promise<Appointment> {
        const appointment = await this.appointmentRepository.findById(
            appointmentId
        )

        if (!appointment) {
            throw new Error("Rendez-vous introuvable.")
        }

        if (appointment.mechanicId !== mechanicId) {
            throw new Error("Vous n'êtes pas affecté à ce rendez-vous.")
        }

        if (!diagnosis.trim()) {
            throw new Error("Le diagnostic est obligatoire.")
        }

        appointment.diagnosis = diagnosis.trim()

        await this.appointmentRepository.update(appointment)

        return appointment
    }


    async updateRepairStatus(
        appointmentId: string,
        mechanicId: string,
        repairStatus: "IN_PROGRESS" | "COMPLETED"
    ): Promise<Appointment> {
        const appointment = await this.appointmentRepository.findById(
            appointmentId
        )

        if (!appointment) {
            throw new Error("Rendez-vous introuvable.")
        }

        if (appointment.mechanicId !== mechanicId) {
            throw new Error("Vous n'êtes pas affecté à ce rendez-vous.")
        }

        if (!appointment.diagnosis) {
            throw new Error("Un diagnostic est nécessaire avant la réparation.")
        }

        if (appointment.repairStatus === "COMPLETED") {
            throw new Error("Cette réparation est déjà terminée.")
        }

        appointment.repairStatus = repairStatus

        await this.appointmentRepository.update(appointment)

        return appointment
    }


    async create(
        appointmentData: CreateAppointmentData
    ): Promise<Appointment> {
        const existingAppointment = await this.appointmentRepository.findById(
            appointmentData.id
        )

        if (existingAppointment) {
            throw new Error("Ce rendez-vous existe déjà.")
        }

        const services = await this.serviceService.findAll()
        const service = services.find(
            (item) => item.id === appointmentData.serviceId
        )

        if (!service) {
            throw new Error("Prestation introuvable.")
        }

        const start = new Date(appointmentData.startAt).getTime()

        if (!Number.isFinite(start)) {
            throw new Error("La période du rendez-vous est invalide.")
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
            throw new Error("Vous avez déjà un rendez-vous sur ce créneau.")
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
            throw new Error("Aucun poste de réparation n'est disponible sur ce créneau.")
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
                throw new Error("Aucun mécanicien n'est disponible sur ce créneau.")
            }

            mechanicId = availableMechanic.id
        } else {
            const mechanic = await this.userService.findById(mechanicId)

            if (!mechanic || mechanic.role !== "MECHANIC") {
                throw new Error("Le mécanicien sélectionné est invalide.")
            }

            const mechanicConflict = overlappingAppointments.some(
                (appointment) => appointment.mechanicId === mechanicId
            )

            if (mechanicConflict) {
                throw new Error("Ce mécanicien a déjà un rendez-vous sur ce créneau.")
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

    async returnBike(
        appointmentId: string,
        mechanicId: string
    ): Promise<Appointment> {
        const appointment = await this.appointmentRepository.findById(
            appointmentId
        )

        if (!appointment) {
            throw new Error("Rendez-vous introuvable.")
        }

        if (appointment.mechanicId !== mechanicId) {
            throw new Error("Vous n'êtes pas affecté à ce rendez-vous.")
        }

        if (appointment.repairStatus !== "COMPLETED") {
            throw new Error("La réparation doit être terminée avant la restitution.")
        }

        if (appointment.returnedAt) {
            throw new Error("Ce vélo a déjà été restitué.")
        }

        appointment.returnedAt = new Date().toISOString()

        await this.appointmentRepository.update(appointment)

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
