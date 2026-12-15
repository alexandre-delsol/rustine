import type { FastifyReply, FastifyRequest } from "fastify"
import type { AvailabilityService } from "../services/availability.service.js"

interface AvailableSlotsQuery {
    serviceId: string
    date: string
    openingTime: string
    closingTime: string
}

export class AvailabilityController {
    constructor(
        private readonly availabilityService: AvailabilityService
    ) {}

    async getAvailableSlots(
        request: FastifyRequest<{
            Querystring: AvailableSlotsQuery
        }>,
        reply: FastifyReply
    ): Promise<void> {
        try {
            const slots = await this.availabilityService.getAvailableSlots(
                request.query.serviceId,
                request.query.date,
                request.query.openingTime,
                request.query.closingTime
            )

            reply.status(200).send(slots)
        } catch (error) {
            const message = error instanceof Error
                ? error.message
                : "Unable to retrieve available slots"

            const statusCode = message === "Service not found" ? 404 : 400

            reply.status(statusCode).send({
                message
            })
        }
    }
}
