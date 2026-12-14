
import type { FastifyReply, FastifyRequest } from "fastify"
import type { UserService } from "../services/user.service.js"
import { hash } from "argon2"

export class UserController {
    constructor(
        private readonly userService: UserService
    ) { }

    async register(
        request: FastifyRequest<{
            Body: {
                email: string
                password: string
            }
        }>,
        reply: FastifyReply
    ): Promise<void> {
        try {
            const { email, password } = request.body
            const passwordHash = await hash(password)

            const createdUser = await this.userService.register(
                email,
                passwordHash,
                "CLIENT"
            )

            reply.code(201).send({
                id: createdUser.id,
                email: createdUser.email,
                role: createdUser.role
            })
        } catch (error) {
            if (error instanceof Error && error.message === "Email already in use") {
                reply.code(409).send({
                    message: "L'email est déjà utilisé"
                })
                return
            }

            reply.code(500).send({
                message: "Erreur serveur"
            })
        }
    }
}
