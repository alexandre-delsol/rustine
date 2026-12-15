import type { Appointment } from "../domain/appointment.js"

export interface AppointmentRepository {
    findAll(): Promise<Appointment[]>
    findById(id: string): Promise<Appointment | null>
    save(appointment: Appointment): Promise<void>
    update(appointment: Appointment): Promise<void>
}
