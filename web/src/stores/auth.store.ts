
import { defineStore } from "pinia"
import { ref, computed } from "vue"

interface AuthUser {
    id: string
    email: string
    role: "CLIENT" | "MECHANIC" | "MANAGER"
}

export const useAuthStore = defineStore("auth", () => {
    const token = ref<string | null>(localStorage.getItem("auth_token"))
    const user = ref<AuthUser | null>(null)

    const isAuthenticated = computed(() => token.value !== null)

    function setSession(authToken: string, authUser: AuthUser): void {
        token.value = authToken
        user.value = authUser

        localStorage.setItem("auth_token", authToken)
        localStorage.setItem("auth_user", JSON.stringify(authUser))
    }
    async function login(email: string, password: string): Promise<void> {
        const { login: loginRequest } = await import("../services/auth.service")

        const result = await loginRequest(email, password)

        setSession(result.token, result.user)
    }
    function logout(): void {
        token.value = null
        user.value = null

        localStorage.removeItem("auth_token")
        localStorage.removeItem("auth_user")
    }

    function initialize(): void {
        const storedUser = localStorage.getItem("auth_user")

        if (storedUser) {
            try {
                user.value = JSON.parse(storedUser) as AuthUser
            } catch {
                logout()
            }
        }

        if (!token.value) {
            user.value = null
        }
    }

    return {
        token,
        user,
        isAuthenticated,
        setSession,
        login,
        logout,
        initialize
    }
})
