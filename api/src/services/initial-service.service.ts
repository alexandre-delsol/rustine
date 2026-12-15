import type { ServiceProps } from "../domain/service.js"
import type { ServiceService } from "./service.service.js"

export class InitialServiceService {
    constructor(private readonly serviceService: ServiceService) {}

    async initialize(): Promise<void> {
        const initialServices: ServiceProps[] = [
            {
                id: "brake-adjustment",
                name: "Réglage des freins",
                description: "Réglage et vérification du système de freinage.",
                duration: 30,
                price: 15,
                isActive: true
            },
            {
                id: "gear-adjustment",
                name: "Réglage des vitesses",
                description: "Réglage du dérailleur et des passages de vitesses.",
                duration: 30,
                price: 15,
                isActive: true
            },
            {
                id: "inner-tube-replacement",
                name: "Remplacement d'une chambre à air",
                description: "Remplacement d'une chambre à air crevée.",
                duration: 30,
                price: 10,
                isActive: true
            },
            {
                id: "full-service",
                name: "Révision complète",
                description: "Contrôle général et réglage des principaux composants du vélo.",
                duration: 120,
                price: 60,
                isActive: true
            },
            {
                id: "chain-replacement",
                name: "Remplacement de la chaîne",
                description: "Remplacement et réglage de la chaîne du vélo.",
                duration: 45,
                price: 20,
                isActive: true
            }
        ]

        for (const serviceData of initialServices) {
            const existingService = await this.serviceService.findById(serviceData.id)

            if (existingService) {
                continue
            }

            await this.serviceService.create(serviceData)
        }
    }
}
