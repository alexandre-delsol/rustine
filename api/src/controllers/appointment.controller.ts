import type { FastifyReply, FastifyRequest } from "fastify"
import type { AppointmentService } from "../services/appointment.service.js"
import type { UserService } from "../services/user.service.js"

interface CreateAppointmentBody {
    serviceId: string
    startAt: string
}
interface AddDiagnosisBody {
    diagnosis: string
}
interface UpdateRepairStatusBody {
    repairStatus: "IN_PROGRESS" | "COMPLETED"
}
export class AppointmentController {
    constructor(
        private readonly appointmentService: AppointmentService,
        private readonly userService: UserService
    ) { }

    async create(
        request: FastifyRequest<{
            Body: CreateAppointmentBody
        }>,
        reply: FastifyReply
    ): Promise<void> {
        try {
            const user = request.user

            if (!user) {
                reply.status(401).send({
                    message: "Authentication required"
                })
                return
            }

            const { serviceId, startAt } = request.body

            const appointment = await this.appointmentService.create({
                id: crypto.randomUUID(),
                clientId: user.id,
                serviceId,
                mechanicId: null,
                startAt,
                status: "PENDING",
                createdAt: new Date().toISOString()
            })

            reply.status(201).send(appointment)
        } catch (error) {
            const message = error instanceof Error
                ? error.message
                : "Unable to create appointment"

            reply.status(400).send({ message })
        }
    }

    async findAll(
        request: FastifyRequest,
        reply: FastifyReply
    ): Promise<void> {
        try {
            if (!request.user) {
                reply.status(401).send({
                    message: "Authentication required"
                })
                return
            }

            const appointments = await this.appointmentService.findAll()

            const enrichedAppointments = await Promise.all(
                appointments.map(async (appointment) => {
                    const client = await this.userService.findById(
                        appointment.clientId
                    )

                    return {
                        ...appointment,
                        clientEmail: client?.email ?? "Client inconnu"
                    }
                })
            )

            reply.status(200).send(enrichedAppointments)
        } catch (error) {
            const message = error instanceof Error
                ? error.message
                : "Unable to retrieve appointments"

            reply.status(500).send({ message })
        }
    }

    async findMine(
        request: FastifyRequest,
        reply: FastifyReply
    ): Promise<void> {
        try {
            if (!request.user) {
                reply.status(401).send({
                    message: "Authentication required"
                })
                return
            }

            const appointments = await this.appointmentService.findAll()

            const mechanicAppointments = appointments.filter(
                (appointment) => appointment.mechanicId === request.user?.id
            )

            const enrichedAppointments = await Promise.all(
                mechanicAppointments.map(async (appointment) => {
                    const client = await this.userService.findById(
                        appointment.clientId
                    )

                    return {
                        ...appointment,
                        clientEmail: client?.email ?? "Client inconnu"
                    }
                })
            )

            reply.status(200).send(enrichedAppointments)
        } catch (error) {
            const message = error instanceof Error
                ? error.message
                : "Unable to retrieve mechanic appointments"

            reply.status(500).send({ message })
        }
    }

    async addDiagnosis(
        request: FastifyRequest<{
            Params: { id: string }
            Body: AddDiagnosisBody
        }>,
        reply: FastifyReply
    ): Promise<void> {
        try {
            const user = request.user

            if (!user) {
                reply.status(401).send({
                    message: "Authentification requise."
                })
                return
            }

            const appointment = await this.appointmentService.addDiagnosis(
                request.params.id,
                user.id,
                request.body.diagnosis
            )

            reply.status(200).send(appointment)
        } catch (error) {
            const message = error instanceof Error
                ? error.message
                : "Impossible d'enregistrer le diagnostic."

            reply.status(400).send({ message })
        }
    }


    async updateRepairStatus(
        request: FastifyRequest<{
            Params: { id: string }
            Body: UpdateRepairStatusBody
        }>,
        reply: FastifyReply
    ): Promise<void> {
        try {
            const user = request.user

            if (!user) {
                reply.status(401).send({
                    message: "Authentification requise."
                })
                return
            }

            const appointment = await this.appointmentService.updateRepairStatus(
                request.params.id,
                user.id,
                request.body.repairStatus
            )

            reply.status(200).send(appointment)
        } catch (error) {
            const message = error instanceof Error
                ? error.message
                : "Impossible de mettre à jour le statut de réparation."

            reply.status(400).send({ message })
        }
    }

    async returnBike(
        request: FastifyRequest<{
            Params: { id: string }
        }>,
        reply: FastifyReply
    ): Promise<void> {
        try {
            const user = request.user

            if (!user) {
                reply.status(401).send({
                    message: "Authentification requise."
                })
                return
            }

            const appointment = await this.appointmentService.returnBike(
                request.params.id,
                user.id
            )

            reply.status(200).send(appointment)
        } catch (error) {
            const message = error instanceof Error
                ? error.message
                : "Impossible d'enregistrer la restitution du vélo."

            reply.status(400).send({ message })
        }
    }
}
