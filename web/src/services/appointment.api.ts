import type { Appointment } from "../types/appointment"

const API_URL = "http://127.0.0.1:3000"

export async function getAppointments(
    token: string
): Promise<Appointment[]> {
    const response = await fetch(`${API_URL}/appointments`, {
        method: "GET",
        headers: {
            Authorization: `Bearer ${token}`
        }
    })

    const data = await response.json()

    if (!response.ok) {
        throw new Error(data.message ?? "Unable to fetch appointments")
    }

    return data
}

export async function getMyAppointments(token: string): Promise<Appointment[]> {
    const response = await fetch(`${API_URL}/appointments/me`, {
        method: "GET",
        headers: {
            Authorization: `Bearer ${token}`
        }
    })

    const data = await response.json()

    if (!response.ok) {
        throw new Error(data.message ?? "Unable to fetch mechanic appointments")
    }

    return data
}