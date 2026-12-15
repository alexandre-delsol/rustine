
import type { FastifyInstance } from "fastify"
import type { AuthController } from "../controllers/auth.controller.js"
import type { LoginInput } from "../schemas/user.schema.js"
import { loginSchema } from "../schemas/user.schema.js"

export async function authRoutes(
    app: FastifyInstance,
    authController: AuthController
): Promise<void> {
    app.post<{ Body: LoginInput }>("/users/login", async (request, reply) => {
        const result = loginSchema.safeParse(request.body)

        if (!result.success) {
            return reply.code(400).send({
                message: "Données invalides",
                errors: result.error.issues.map((issue) => ({
                    field: issue.path.join("."),
                    message: issue.message
                }))
            })
        }

        await authController.login(request, reply)
    })
}
