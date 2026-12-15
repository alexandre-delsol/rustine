
import type { FastifyReply, FastifyRequest } from "fastify"
import type { AuthService } from "../services/auth.service.js"

export class AuthController {
    constructor(private readonly authService: AuthService) { }

    async login(
        request: FastifyRequest<{ Body: { email: string; password: string } }>,
        reply: FastifyReply
    ): Promise<void> {
        try {
            const { email, password } = request.body

            const result = await this.authService.login(email, password)

            reply.code(200).send(result)
        } catch (error) {
            if (error instanceof Error && error.message === "Invalid credentials") {
                reply.code(401).send({
                    message: "Email ou mot de passe incorrect."
                })
                return
            }

            reply.code(500).send({
                message: "Une erreur serveur est survenue."
            })
        }
    }
}
