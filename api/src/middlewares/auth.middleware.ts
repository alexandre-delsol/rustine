
import type { FastifyReply, FastifyRequest } from "fastify"
import { jwtVerify } from "jose"

import type { UserRole } from "../domain/user.js"

export interface AuthenticatedUser {
    id: string
    email: string
    role: UserRole
}

declare module "fastify" {
    interface FastifyRequest {
        user: AuthenticatedUser | null
    }
}

export async function authenticate(
    request: FastifyRequest,
    reply: FastifyReply
): Promise<void> {
    const authorization = request.headers.authorization

    if (!authorization || !authorization.startsWith("Bearer ")) {
        return reply.code(401).send({
            message: "Authentification requise."
        })
    }

    const token = authorization.slice(7)

    const secret = process.env.JWT_SECRET

    if (!secret) {
        request.log.error("JWT_SECRET is not defined")

        return reply.code(500).send({
            message: "Configuration serveur invalide."
        })
    }

    const jwtSecret = new TextEncoder().encode(secret)

    try {
        const { payload } = await jwtVerify(token, jwtSecret, {
            algorithms: ["HS256"]
        })

        const { sub, email, role } = payload

        if (
            typeof sub !== "string" ||
            typeof email !== "string" ||
            (role !== "CLIENT" && role !== "MECHANIC" && role !== "MANAGER")
        ) {
            return reply.code(401).send({
                message: "Token invalide."
            })
        }

        request.user = {
            id: sub,
            email,
            role
        }
    } catch {
        return reply.code(401).send({
            message: "Token invalide ou expiré."
        })
    }
}
