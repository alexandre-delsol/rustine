import { mkdir, readFile, writeFile } from "node:fs/promises"
import { resolve } from "node:path"
import { ZodError } from "zod"
import { Appointment } from "../domain/appointment.js"
import type { AppointmentRepository } from "./appointment.repository.js"
import { appointmentsSchema } from "../schemas/appointment.schema.js"

export class JsonAppointmentRepository implements AppointmentRepository {
    private readonly filePath = resolve(
        process.cwd(),
        "data/appointments.json"
    )

    private async readAppointments(): Promise<Appointment[]> {
        try {
            const content = await readFile(this.filePath, "utf-8")
            const data: unknown = JSON.parse(content)
            const validatedAppointments = appointmentsSchema.parse(data)

            return validatedAppointments.map(
                (appointment) => new Appointment(appointment)
            )
        } catch (error) {
            if (
                error instanceof Error &&
                "code" in error &&
                error.code === "ENOENT"
            ) {
                await mkdir(resolve(process.cwd(), "data"), {
                    recursive: true
                })

                await writeFile(this.filePath, "[]", {
                    flag: "wx"
                })

                return []
            }

            if (error instanceof ZodError) {
                throw new Error("Invalid appointments data in JSON file")
            }

            throw error
        }
    }

    async findAll(): Promise<Appointment[]> {
        return this.readAppointments()
    }

    async findById(id: string): Promise<Appointment | null> {
        const appointments = await this.readAppointments()

        return appointments.find(
            (appointment) => appointment.id === id
        ) ?? null
    }

    async findOverlapping(
        startAt: string,
        endAt: string
    ): Promise<Appointment[]> {
        const appointments = await this.readAppointments()

        return appointments.filter(
            (appointment) =>
                appointment.startAt < endAt &&
                appointment.endAt > startAt
        )
    }

    async save(appointment: Appointment): Promise<void> {
        const appointments = await this.readAppointments()

        appointments.push(appointment)

        await writeFile(
            this.filePath,
            JSON.stringify(appointments, null, 2),
            "utf-8"
        )
    }

    async update(appointment: Appointment): Promise<void> {
        const appointments = await this.readAppointments()

        const appointmentIndex = appointments.findIndex(
            (existingAppointment) => existingAppointment.id === appointment.id
        )

        if (appointmentIndex === -1) {
            throw new Error("Appointment not found")
        }

        appointments[appointmentIndex] = appointment

        await writeFile(
            this.filePath,
            JSON.stringify(appointments, null, 2),
            "utf-8"
        )
    }
}
