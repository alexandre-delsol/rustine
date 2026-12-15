
import type { preHandlerHookHandler } from "fastify"
import type { UserRole } from "../domain/user.js"

export function authorizeRoles(
    ...allowedRoles: UserRole[]
): preHandlerHookHandler {
    return async (request, reply): Promise<void> => {
        if (!request.user) {
            return reply.code(401).send({
                message: "Authentification requise."
            })
        }

        if (!allowedRoles.includes(request.user.role)) {
            return reply.code(403).send({
                message: "Vous n'avez pas les permissions nécessaires."
            })
        }
    }
}
