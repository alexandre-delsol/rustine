import type { FastifyInstance } from "fastify"
import type { AvailabilityController } from "../controllers/availability.controller.js"

export async function availabilityRoutes(
    app: FastifyInstance,
    controller: AvailabilityController
): Promise<void> {
    app.get(
        "/appointments/available-slots",
        {
            schema: {
                querystring: {
                    type: "object",
                    required: [
                        "serviceId",
                        "date",
                        "openingTime",
                        "closingTime"
                    ],
                    properties: {
                        serviceId: { type: "string" },
                        date: { type: "string" },
                        openingTime: { type: "string" },
                        closingTime: { type: "string" }
                    }
                }
            }
        },
        controller.getAvailableSlots.bind(controller)
    )
}
