
import type { FastifyInstance, FastifyRequest } from "fastify"
import type { PartController } from "../controllers/part.controller.js"
import { authenticate } from "../middlewares/auth.middleware.js"
import { authorizeRoles } from "../middlewares/role.middleware.js"

export async function partRoutes(
    app: FastifyInstance,
    partController: PartController
): Promise<void> {
    app.get(
        "/parts",
        {
            preHandler: [
                authenticate,
                authorizeRoles("MANAGER")
            ]
        },
        async (_request, reply) => {
            return partController.findAll(reply)
        }
    )
    app.post(
        "/parts",
        {
            preHandler: [
                authenticate,
                authorizeRoles("MANAGER")
            ]
        },
        async (request, reply) => {
            return partController.create(request, reply)
        }
    )
    app.put(
        "/parts/:id",
        {
            preHandler: [
                authenticate,
                authorizeRoles("MANAGER")
            ]
        },
        async (
            request: FastifyRequest<{
                Params: { id: string }
            }>,
            reply
        ) => {
            return partController.update(request, reply)
        }
    )
}
