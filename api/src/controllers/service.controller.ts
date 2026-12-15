import type { FastifyReply, FastifyRequest } from "fastify"
import type { ServiceService } from "../services/service.service.js"

export class ServiceController {
    constructor(private readonly serviceService: ServiceService) {}

    async getAll(
        _request: FastifyRequest,
        _reply: FastifyReply
    ) {
        const services = await this.serviceService.findAll()

        return { services }
    }
}
