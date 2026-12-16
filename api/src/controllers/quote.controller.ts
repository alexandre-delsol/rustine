import type { FastifyReply, FastifyRequest } from "fastify"
import type { QuoteService } from "../services/quote.service.js"

interface CreateQuoteBody {
    appointmentId: string
    description: string
    amount: number
}

export class QuoteController {
    constructor(
        private readonly quoteService: QuoteService
    ) { }

    async create(
        request: FastifyRequest<{ Body: CreateQuoteBody }>,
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

            const quote = await this.quoteService.create({
                ...request.body,
                mechanicId: user.id
            })

            reply.status(201).send(quote)
        } catch (error) {
            const message = error instanceof Error
                ? error.message
                : "Impossible de créer le devis."

            reply.status(400).send({ message })
        }
    }

    async findMine(
        request: FastifyRequest,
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

            const quotes = await this.quoteService.findByClientId(user.id)

            reply.status(200).send(quotes)
        } catch (error) {
            const message = error instanceof Error
                ? error.message
                : "Impossible de récupérer vos devis."

            reply.status(500).send({ message })
        }
    }
}
