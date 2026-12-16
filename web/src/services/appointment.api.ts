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

export async function updateRepairStatus(
    appointmentId: string,
    repairStatus: "IN_PROGRESS" | "COMPLETED",
    token: string
): Promise<Appointment> {
    const response = await fetch(
        `${API_URL}/appointments/${appointmentId}/repair-status`,
        {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({ repairStatus })
        }
    )

    const data = await response.json()

    if (!response.ok) {
        throw new Error(data.message ?? "Unable to update repair status")
    }

    return data
}


export async function returnBike(
    appointmentId: string,
    token: string
): Promise<Appointment> {
    const response = await fetch(
        `${API_URL}/appointments/${appointmentId}/return`,
        {
            method: "PATCH",
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    )

    const data = await response.json()

    if (!response.ok) {
        throw new Error(data.message ?? "Unable to register bike return")
    }

    return data
}
