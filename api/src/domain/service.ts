export interface ServiceProps {
    id: string
    name: string
    description: string
    duration: number
    price: number
    isActive: boolean
}

export class Service {
    id: string
    name: string
    description: string
    duration: number
    price: number
    isActive: boolean

    constructor({
        id,
        name,
        description,
        duration,
        price,
        isActive
    }: ServiceProps) {
        this.id = id
        this.name = name
        this.description = description
        this.duration = duration
        this.price = price
        this.isActive = isActive
    }
}
