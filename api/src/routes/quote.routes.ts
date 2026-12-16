import type { FastifyInstance } from "fastify"
import type { QuoteController } from "../controllers/quote.controller.js"
import { authenticate } from "../middlewares/auth.middleware.js"
import { authorizeRoles } from "../middlewares/role.middleware.js"

export async function quoteRoutes(
    app: FastifyInstance,
    controller: QuoteController
): Promise<void> {
    app.get(
        "/quotes/me",
        {
            preHandler: [
                authenticate,
                authorizeRoles("CLIENT")
            ]
        },
        controller.findMine.bind(controller)
    )
    app.post<{
        Body: {
            appointmentId: string
            description: string
            amount: number
        }
    }>(
        "/quotes",
        {
            preHandler: [
                authenticate,
                authorizeRoles("MECHANIC")
            ],
            schema: {
                body: {
                    type: "object",
                    required: ["appointmentId", "description", "amount"],
                    properties: {
                        appointmentId: { type: "string", minLength: 1 },
                        description: {
                            type: "string",
                            minLength: 1,
                            maxLength: 2000
                        },
                        amount: {
                            type: "number",
                            exclusiveMinimum: 0
                        }
                    },
                    additionalProperties: false
                }
            }
        },
        controller.create.bind(controller)
    )
}
