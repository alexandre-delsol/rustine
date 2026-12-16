import type { Quote } from "../types/quote"

const API_URL = "http://127.0.0.1:3000"

export async function getMyQuotes(token: string): Promise<Quote[]> {
    const response = await fetch(`${API_URL}/quotes/me`, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    })

    if (!response.ok) {
        throw new Error("Impossible de récupérer vos devis.")
    }

    return response.json() as Promise<Quote[]>
}

export async function respondToQuote(
    quoteId: string,
    status: "ACCEPTED" | "REFUSED",
    token: string
): Promise<Quote> {
    const response = await fetch(`${API_URL}/quotes/${quoteId}/respond`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status })
    })

    if (!response.ok) {
        throw new Error("Impossible de répondre au devis.")
    }

    return response.json() as Promise<Quote>
}
