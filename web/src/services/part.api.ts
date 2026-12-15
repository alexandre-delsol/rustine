import type { CreatePartInput } from "../types/create-part-input"
import type { Part } from "@/types/parts"

const API_URL = "http://127.0.0.1:3000"

interface CreatePartResponse {
    part: {
        id: string
        name: string
        description: string
        quantity: number
        unitPrice: number
        minimumStock: number
    }
}

export async function createPart(
    partData: CreatePartInput,
    token: string
): Promise<CreatePartResponse["part"]> {
    const response = await fetch(`${API_URL}/parts`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(partData)
    })

    const data = await response.json()

    if (!response.ok) {
        throw new Error(data.message ?? "Unable to create part")
    }

    return data.part
}

export async function getParts(token: string): Promise<Part[]> {
    const response = await fetch(`${API_URL}/parts`, {
        method: "GET",
        headers: {
            Authorization: `Bearer ${token}`
        }
    })

    const data = await response.json()

    if (!response.ok) {
        throw new Error(data.message ?? "Unable to fetch parts")
    }

    return data.parts
}
export async function updatePart(
    id: string,
    partData: CreatePartInput,
    token: string
): Promise<Part> {
    const response = await fetch(`${API_URL}/parts/${id}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(partData)
    })

    const data = await response.json()

    if (!response.ok) {
        throw new Error(data.message ?? "Unable to update part")
    }

    return data.part
}