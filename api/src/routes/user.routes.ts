import type { FastifyInstance } from "fastify"
import type { UserController } from "../controllers/user.controller.js"
import type { RegisterInput } from "../schemas/user.schema.js"
import { registerSchema } from "../schemas/user.schema.js"

export async function userRoutes(
    app: FastifyInstance,
    userController: UserController
): Promise<void> {
    app.post<{
        Body: RegisterInput
    }>("/users/register", async (request, reply) => {

        const result = registerSchema.safeParse(request.body)

        if (!result.success) {
            return reply.code(400).send({
                message: "Données invalides",
                errors: result.error.issues.map((issue) => ({
                    field: issue.path.join("."),
                    message: issue.message,
                })),
            })
        }

        await userController.register(request, reply)
    })
}