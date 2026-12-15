import type { PartProps } from "../domain/part.js"
import type { PartService } from "./part.service.js"

export class InitialPartService {
    constructor(private readonly partService: PartService) {}

    async initialize(): Promise<void> {
        const initialParts: PartProps[] = [
            {
                id: "inner-tube-700",
                name: "Chambre à air 700",
                description: "Chambre à air pour vélo de route ou vélo urbain.",
                quantity: 20,
                unitPrice: 5.5,
                minimumStock: 5
            },
            {
                id: "inner-tube-26",
                name: "Chambre à air 26 pouces",
                description: "Chambre à air pour vélo avec roues de 26 pouces.",
                quantity: 15,
                unitPrice: 5,
                minimumStock: 5
            },
            {
                id: "bike-chain",
                name: "Chaîne de vélo",
                description: "Chaîne standard compatible avec plusieurs transmissions.",
                quantity: 10,
                unitPrice: 12,
                minimumStock: 3
            },
            {
                id: "brake-pads",
                name: "Patins de frein",
                description: "Paire de patins de frein pour vélo.",
                quantity: 12,
                unitPrice: 8,
                minimumStock: 4
            },
            {
                id: "brake-cable",
                name: "Câble de frein",
                description: "Câble de remplacement pour système de freinage.",
                quantity: 15,
                unitPrice: 3,
                minimumStock: 5
            }
        ]

        for (const partData of initialParts) {
            const existingPart = await this.partService.findById(partData.id)

            if (!existingPart) {
                await this.partService.create(partData)
            }
        }
    }
}
