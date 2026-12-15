import type { FastifyInstance } from "fastify"
import type { ServiceController } from "../controllers/service.controller.js"

export async function serviceRoutes(
    app: FastifyInstance,
    serviceController: ServiceController
): Promise<void> {
    app.get("/services", async (request, reply) => {
        return serviceController.getAll(request, reply)
    })
}
