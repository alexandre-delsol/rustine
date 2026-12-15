import Fastify from "fastify"
import { JsonUserRepository } from "./repositories/json-user.repository.js"
import { UserService } from "./services/user.service.js"
import { UserController } from "./controllers/user.controller.js"
import { userRoutes } from "./routes/user.routes.js"
import { InitialUserService } from "./services/initial-user.service.js"
import cors from "@fastify/cors"
const app = Fastify({
    logger: true,
})

const userRepository = new JsonUserRepository()
const userService = new UserService(userRepository)
const initialUserService = new InitialUserService(userService)
const userController = new UserController(userService)

app.register(cors, {
    origin: "http://localhost:5173"
})

app.get("/health", async () => {
    return {
        status: "ok",
        application: "Rustine API",
    }
})

app.register(async (instance) => {
    await userRoutes(instance, userController)
})

const start = async (): Promise<void> => {
    try {
        await initialUserService.initialize()

        await app.listen({
            port: 3000,
            host: "127.0.0.1",
        })
    } catch (error) {
        app.log.error(error)
        process.exit(1)
    }
}

start()
