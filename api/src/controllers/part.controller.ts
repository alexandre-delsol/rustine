
import type { FastifyReply, FastifyRequest } from "fastify"
import type { PartService } from "../services/part.service.js"
import {
    createPartSchema,
    updatePartSchema
} from "../schemas/part.schema.js"

export class PartController {
    constructor(private readonly partService: PartService) {}

    async findAll(reply: FastifyReply) {
        const parts = await this.partService.findAll()

        return reply.status(200).send({ parts })
    }

    async create(
        request: FastifyRequest,
        reply: FastifyReply
    ) {
        const validation = createPartSchema.safeParse(request.body)

        if (!validation.success) {
            return reply.status(400).send({
                message: "Invalid part data",
                errors: validation.error.flatten().fieldErrors
            })
        }

        const part = await this.partService.create({
            id: crypto.randomUUID(),
            ...validation.data
        })

        return reply.status(201).send({ part })
    }

    async update(
        request: FastifyRequest<{
            Params: { id: string }
        }>,
        reply: FastifyReply
    ) {
        const validation = updatePartSchema.safeParse(request.body)

        if (!validation.success) {
            return reply.status(400).send({
                message: "Invalid part data",
                errors: validation.error.flatten().fieldErrors
            })
        }

        try {
            const part = await this.partService.update(
                request.params.id,
                validation.data
            )

            return reply.status(200).send({ part })
        } catch (error) {
            if (
                error instanceof Error &&
                error.message === "Part not found"
            ) {
                return reply.status(404).send({
                    message: "Part not found"
                })
            }

            throw error
        }
    }
}
