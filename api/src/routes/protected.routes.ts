
import type { FastifyPluginAsync } from "fastify"

import { authenticate } from "../middlewares/auth.middleware.js"
import { authorizeRoles } from "../middlewares/role.middleware.js"

export const protectedRoutes: FastifyPluginAsync = async (app) => {
    app.get(
        "/auth/me",
        {
            preHandler: [authenticate]
        },
        async (request, reply) => {
            if (!request.user) {
                return reply.code(401).send({
                    message: "Authentification requise."
                })
            }

            return {
                user: request.user
            }
        }
    )

    app.get(
        "/manager/dashboard",
        {
            preHandler: [
                authenticate,
                authorizeRoles("MANAGER")
            ]
        },
        async () => {
            return {
                message: "Manager access granted"
            }
        }
    )
}
