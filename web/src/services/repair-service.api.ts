import type { RepairService } from "../types/repair-service"

const API_URL = "http://127.0.0.1:3000"

interface RepairServicesResponse {
    services: RepairService[]
}

export async function getRepairServices(): Promise<RepairService[]> {
    const response = await fetch(`${API_URL}/services`)

    if (!response.ok) {
        throw new Error("Unable to fetch repair services")
    }

    const data: RepairServicesResponse = await response.json()

    return data.services
}
