
const API_URL = "http://127.0.0.1:3000"

interface RegisterResponse {
    id: string
    email: string
    role: "CLIENT" | "MECHANIC" | "MANAGER"
}

interface LoginResponse {
    token: string
    user: {
        id: string
        email: string
        role: "CLIENT" | "MECHANIC" | "MANAGER"
    }
}

interface ApiError {
    message: string
}

async function apiRequest<T>(
    endpoint: string,
    body: Record<string, string>
): Promise<T> {
    const response = await fetch(`${API_URL}${endpoint}`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(body)
    })

    const data: unknown = await response.json()

    if (!response.ok) {
        const error = data as ApiError
        throw new Error(error.message)
    }

    return data as T
}

export function register(
    email: string,
    password: string
): Promise<RegisterResponse> {
    return apiRequest<RegisterResponse>("/users/register", {
        email,
        password
    })
}

export function login(
    email: string,
    password: string
): Promise<LoginResponse> {
    return apiRequest<LoginResponse>("/users/login", {
        email,
        password
    })
}
