import Fastify from "fastify"
import "dotenv/config"
import cors from "@fastify/cors"

import { JsonUserRepository } from "./repositories/json-user.repository.js"

import { UserService } from "./services/user.service.js"
import { InitialUserService } from "./services/initial-user.service.js"
import { AuthService } from "./services/auth.service.js"

import { UserController } from "./controllers/user.controller.js"
import { AuthController } from "./controllers/auth.controller.js"

import { userRoutes } from "./routes/user.routes.js"
import { authRoutes } from "./routes/auth.routes.js"
import { protectedRoutes } from "./routes/protected.routes.js"

import { JsonServiceRepository } from "./repositories/json-service.repository.js"
import { ServiceService } from "./services/service.service.js"
import { InitialServiceService } from "./services/initial-service.service.js"

import { ServiceController } from "./controllers/service.controller.js"
import { serviceRoutes } from "./routes/service.routes.js"

import { JsonPartRepository } from "./repositories/json-part.repository.js"
import { PartService } from "./services/part.service.js"
import { InitialPartService } from "./services/initial-part.service.js"

import { PartController } from "./controllers/part.controller.js"
import { partRoutes } from "./routes/part.routes.js"

import { JsonAppointmentRepository } from "./repositories/json-appointment.repository.js"
import { AvailabilityService } from "./services/availability.service.js"
import { AvailabilityController } from "./controllers/availability.controller.js"
import { availabilityRoutes } from "./routes/availability.routes.js"

import { AppointmentService } from "./services/appointment.service.js"
import { AppointmentController } from "./controllers/appointment.controller.js"
import { appointmentRoutes } from "./routes/appointment.routes.js"

import { JsonQuoteRepository } from "./repositories/json-quote.repository.js"
import { QuoteService } from "./services/quote.service.js"
import { QuoteController } from "./controllers/quote.controller.js"
import { quoteRoutes } from "./routes/quote.routes.js"

import { db } from "./infrastructure/database/db.js"

const app = Fastify({
    logger: true,
})

app.decorateRequest("user", null)

const userRepository = new JsonUserRepository()

const userService = new UserService(userRepository)
const initialUserService = new InitialUserService(userService)
const authService = new AuthService(userService)

const userController = new UserController(userService)
const authController = new AuthController(authService)

const serviceRepository = new JsonServiceRepository()
const serviceService = new ServiceService(serviceRepository)
const initialServiceService = new InitialServiceService(serviceService)

const serviceController = new ServiceController(serviceService)

const partRepository = new JsonPartRepository()
const partService = new PartService(partRepository)
const initialPartService = new InitialPartService(partService)

const partController = new PartController(partService)

const appointmentRepository = new JsonAppointmentRepository()

const appointmentService = new AppointmentService(
    appointmentRepository,
    serviceService,
    userService
)

const quoteRepository = new JsonQuoteRepository(appointmentRepository)

const quoteService = new QuoteService(
    quoteRepository,
    appointmentService
)

const quoteController = new QuoteController(quoteService)

const appointmentController = new AppointmentController(
    appointmentService,
    userService
)

const availabilityService = new AvailabilityService(
    appointmentRepository,
    serviceService
)

const availabilityController = new AvailabilityController(
    availabilityService
)
await app.register(cors, {
    origin: process.env.FRONTEND_URL ?? "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
})

app.addHook("onClose", async () => {
    await db.close()
    app.log.info("PostgreSQL connection closed")
})

app.register(async (instance) => {
    await availabilityRoutes(instance, availabilityController)
})

app.register(async (instance) => {
    await appointmentRoutes(instance, appointmentController)
})

app.get("/health", async () => {
    return {
        status: "ok",
        application: "Rustine API",
    }
})

app.register(async (instance) => {
    await serviceRoutes(instance, serviceController)
})

app.register(async (instance) => {
    await userRoutes(instance, userController)
})

app.register(async (instance) => {
    await authRoutes(instance, authController)
})

app.register(async (instance) => {
    await partRoutes(instance, partController)
})

app.register(async (instance) => {
    await quoteRoutes(instance, quoteController)
})

app.register(protectedRoutes)

const start = async (): Promise<void> => {
    try {
        await db.connect()
        app.log.info("PostgreSQL connection established")

        await initialUserService.initialize()
        await initialServiceService.initialize()
        await initialPartService.initialize()

        await app.listen({ port: 3000, host: "0.0.0.0" })
    } catch (error) {
        app.log.error(error)
        await app.close()
        process.exitCode = 1
    }
}

const shutdown = async (signal: NodeJS.Signals): Promise<void> => {
    app.log.info(`${signal} received, shutting down...`)

    try {
        await app.close()
    } catch (error) {
        app.log.error(error)
        process.exitCode = 1
    }
}

process.once("SIGINT", () => {
    void shutdown("SIGINT")
})

process.once("SIGTERM", () => {
    void shutdown("SIGTERM")
})

start()
