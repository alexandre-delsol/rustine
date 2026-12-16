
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

    app.patch<{
        Params: { id: string }
        Body: { diagnosis: string }
    }>(
        "/appointments/:id/diagnosis",
        {
            preHandler: [
                authenticate,
                authorizeRoles("MECHANIC")
            ],
            schema: {
                params: {
                    type: "object",
                    required: ["id"],
                    properties: {
                        id: { type: "string", minLength: 1 }
                    }
                },
                body: {
                    type: "object",
                    required: ["diagnosis"],
                    properties: {
                        diagnosis: {
                            type: "string",
                            minLength: 1,
                            maxLength: 2000
                        }
                    },
                    additionalProperties: false
                }
            }
        },
        controller.addDiagnosis.bind(controller)
    )

    app.patch<{
        Params: { id: string }
        Body: { repairStatus: "IN_PROGRESS" | "COMPLETED" }
    }>(
        "/appointments/:id/repair-status",
        {
            preHandler: [
                authenticate,
                authorizeRoles("MECHANIC")
            ],
            schema: {
                params: {
                    type: "object",
                    required: ["id"],
                    properties: {
                        id: { type: "string", minLength: 1 }
                    }
                },
                body: {
                    type: "object",
                    required: ["repairStatus"],
                    properties: {
                        repairStatus: {
                            type: "string",
                            enum: ["IN_PROGRESS", "COMPLETED"]
                        }
                    },
                    additionalProperties: false
                }
            }
        },
        controller.updateRepairStatus.bind(controller)
    )

    app.patch<{
        Params: { id: string }
    }>(
        "/appointments/:id/return",
        {
            preHandler: [
                authenticate,
                authorizeRoles("MECHANIC")
            ],
            schema: {
                params: {
                    type: "object",
                    required: ["id"],
                    properties: {
                        id: { type: "string", minLength: 1 }
                    }
                }
            }
        },
        controller.returnBike.bind(controller)
    )
}
