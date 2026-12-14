
import type { FastifyInstance } from "fastify"
import type { UserController } from "../controllers/user.controller.js"

export async function userRoutes(
    app: FastifyInstance,
    userController: UserController
): Promise<void> {
    app.post<{
        Body: {
            email: string
            password: string
        }
    }>("/users/register", async (request, reply) => {
        await userController.register(request, reply)
    })
}
