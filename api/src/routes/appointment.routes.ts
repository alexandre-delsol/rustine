
import type { FastifyInstance } from "fastify"
import type { AppointmentController } from "../controllers/appointment.controller.js"
import { authenticate } from "../middlewares/auth.middleware.js"
import { authorizeRoles } from "../middlewares/role.middleware.js"

interface CreateAppointmentBody {
    serviceId: string
    startAt: string
}

export async function appointmentRoutes(
    app: FastifyInstance,
    controller: AppointmentController
): Promise<void> {
    app.post<{ Body: CreateAppointmentBody }>(
        "/appointments",
        {
            preHandler: authenticate,
            schema: {
                body: {
                    type: "object",
                    required: ["serviceId", "startAt"],
                    properties: {
                        serviceId: { type: "string", minLength: 1 },
                        startAt: { type: "string", format: "date-time" }
                    },
                    additionalProperties: false
                }
            }
        },
        controller.create.bind(controller)
    )

    app.get(
        "/appointments",
        {
            preHandler: [
                authenticate,
                authorizeRoles("MANAGER")
            ]
        },
        controller.findAll.bind(controller)
    )
    
    app.get(
        "/appointments/me",
        {
            preHandler: [
                authenticate,
                authorizeRoles("MECHANIC")
            ]
        },
        controller.findMine.bind(controller)
    )
}
