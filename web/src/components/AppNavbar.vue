<script setup lang="ts">
import { useRouter } from "vue-router"
import { useAuthStore } from "../stores/auth.store"
import {
    LogIn,
    UserPlus,
    LogOut,
    UserRound,
    LayoutDashboard,
    Wrench
} from "lucide-vue-next"

const authStore = useAuthStore()
const router = useRouter()

async function handleLogout(): Promise<void> {
    authStore.logout()
    await router.push("/")
}
</script>

<template>
    <nav class="sticky top-0 z-50 border-b border-[#E8E4D5] bg-[#F7F3E9]/95 px-4 py-4 backdrop-blur-md sm:px-6">
        <div class="mx-auto flex max-w-6xl items-center justify-between gap-3">

            <!-- Application logo -->
            <RouterLink
                to="/"
                class="shrink-0 font-heading text-3xl text-[#244C38]"
            >
                Rustine<span class="text-[#C46B42]">.</span>
            </RouterLink>

            <!-- Navigation for all users -->
            <div class="flex items-center gap-2 sm:gap-4">
                <RouterLink
                    to="/services"
                    aria-label="Nos prestations"
                    title="Nos prestations"
                    class="flex items-center justify-center gap-2 rounded-full border border-[#244C38] px-3 py-2.5 text-sm font-semibold text-[#244C38] transition hover:bg-[#244C38] hover:text-[#F7F3E9] sm:px-5"
                >
                    <Wrench :size="18" />
                    <span class="hidden sm:inline">Nos prestations</span>
                </RouterLink>
            </div>

            <!-- Navigation for unauthenticated users -->
            <div
                v-if="!authStore.isAuthenticated"
                class="flex items-center gap-2 sm:gap-3"
            >
                <RouterLink
                    to="/login"
                    aria-label="Se connecter"
                    title="Se connecter"
                    class="flex items-center justify-center gap-2 rounded-full border border-[#244C38] px-3 py-2.5 text-sm font-semibold text-[#244C38] transition hover:bg-[#244C38] hover:text-[#F7F3E9] sm:px-5"
                >
                    <LogIn :size="18" />
                    <span class="hidden sm:inline">Se connecter</span>
                </RouterLink>

                <RouterLink
                    to="/register"
                    aria-label="Créer un compte"
                    title="Créer un compte"
                    class="flex items-center justify-center gap-2 rounded-full bg-[#244C38] px-3 py-2.5 text-sm font-semibold text-[#F7F3E9] transition hover:bg-[#C46B42] sm:px-5"
                >
                    <UserPlus :size="18" />
                    <span class="hidden sm:inline">Créer un compte</span>
                </RouterLink>
            </div>

            <!-- Navigation for authenticated users -->
            <div
                v-else
                class="flex items-center gap-2 sm:gap-4"
            >
                <!-- User account information -->
                <div class="flex items-center gap-2 sm:block sm:text-right">
                    <UserRound
                        :size="20"
                        class="text-[#244C38] sm:hidden"
                    />

                    <div class="hidden sm:block">
                        <p class="text-sm font-semibold text-[#244C38]">
                            {{ authStore.user?.email }}
                        </p>

                        <p class="text-xs text-[#756B5F]">
                            {{ authStore.user?.role }}
                        </p>
                    </div>
                </div>

                <!-- Manager dashboard link -->
                <RouterLink
                    v-if="authStore.user?.role === 'MANAGER'"
                    to="/manager/dashboard"
                    aria-label="Mon espace"
                    title="Mon espace"
                    class="flex items-center justify-center gap-2 rounded-full border border-[#244C38] px-3 py-2.5 text-sm font-semibold text-[#244C38] transition hover:bg-[#244C38] hover:text-[#F7F3E9] sm:px-4"
                >
                    <LayoutDashboard :size="18" />
                    <span class="hidden sm:inline">Mon espace</span>
                </RouterLink>

                <!-- Mechanic dashboard link -->
                <RouterLink
                    v-else-if="authStore.user?.role === 'MECHANIC'"
                    to="/mechanic/dashboard"
                    aria-label="Mon espace"
                    title="Mon espace"
                    class="flex items-center justify-center gap-2 rounded-full border border-[#244C38] px-3 py-2.5 text-sm font-semibold text-[#244C38] transition hover:bg-[#244C38] hover:text-[#F7F3E9] sm:px-4"
                >
                    <LayoutDashboard :size="18" />
                    <span class="hidden sm:inline">Mon espace</span>
                </RouterLink>

                <!-- Client dashboard link -->
                <RouterLink
                    v-else-if="authStore.user?.role === 'CLIENT'"
                    to="/client/dashboard"
                    aria-label="Mon espace"
                    title="Mon espace"
                    class="flex items-center justify-center gap-2 rounded-full border border-[#244C38] px-3 py-2.5 text-sm font-semibold text-[#244C38] transition hover:bg-[#244C38] hover:text-[#F7F3E9] sm:px-4"
                >
                    <LayoutDashboard :size="18" />
                    <span class="hidden sm:inline">Mon espace</span>
                </RouterLink>

                <!-- Logout button -->
                <button
                    type="button"
                    @click="handleLogout"
                    aria-label="Déconnexion"
                    title="Déconnexion"
                    class="flex cursor-pointer items-center justify-center gap-2 rounded-full bg-[#C46B42] px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-[#A95432] sm:px-5"
                >
                    <LogOut :size="18" />
                    <span class="hidden sm:inline">Déconnexion</span>
                </button>
            </div>

        </div>
    </nav>
</template>
