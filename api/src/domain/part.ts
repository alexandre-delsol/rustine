
export interface PartProps {
    id: string
    name: string
    description: string
    quantity: number
    unitPrice: number
    minimumStock: number
}

export class Part {
    id: string
    name: string
    description: string
    quantity: number
    unitPrice: number
    minimumStock: number

    constructor({
        id,
        name,
        description,
        quantity,
        unitPrice,
        minimumStock
    }: PartProps) {
        this.id = id
        this.name = name
        this.description = description
        this.quantity = quantity
        this.unitPrice = unitPrice
        this.minimumStock = minimumStock
    }
}
