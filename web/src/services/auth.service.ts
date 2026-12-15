
const API_URL = "http://127.0.0.1:3000"

interface RegisterResponse {
    id: string
    email: string
    role: "CLIENT" | "MECHANIC" | "MANAGER"
}

interface ApiError {
    message: string
}

export async function register(
    email: string,
    password: string
): Promise<RegisterResponse> {
    const response = await fetch(`${API_URL}/users/register`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ email, password })
    })

    const data: unknown = await response.json()

    if (!response.ok) {
        const error = data as ApiError
        throw new Error(error.message)
    }

    return data as RegisterResponse
}
