
<script setup lang="ts">
import { ref } from "vue"
import { useRouter } from "vue-router"
import { NFormItem, NInput, NButton, NAlert } from "naive-ui"
import { useAuthStore } from "../stores/auth.store"

const authStore = useAuthStore()
const router = useRouter()

const email = ref("")
const password = ref("")
const errorMessage = ref("")
const isSubmitting = ref(false)

async function handleSubmit(): Promise<void> {
    errorMessage.value = ""

    if (!email.value.trim() || !password.value) {
        errorMessage.value = "Veuillez renseigner votre email et votre mot de passe."
        return
    }

    isSubmitting.value = true

    try {
        await authStore.login(email.value, password.value)

        const role = authStore.user?.role

        if (role === "MANAGER") {
            await router.push({ name: "manager-dashboard" })
        } else if (role === "MECHANIC") {
            await router.push({ name: "mechanic-dashboard" })
        } else if (role === "CLIENT") {
            await router.push({ name: "client-dashboard" })
        }

        email.value = ""
        password.value = ""
    } catch (error) {
        errorMessage.value = error instanceof Error
            ? error.message
            : "Une erreur est survenue lors de la connexion."
    } finally {
        isSubmitting.value = false
    }
}
</script>

<template>
    <main class="min-h-screen bg-[#F7F3E9] px-6 py-10">
        <header class="mx-auto flex max-w-6xl items-center justify-between">
            <RouterLink to="/" class="font-heading text-3xl text-[#244C38]">
                Rustine<span class="text-[#C46B42]">.</span>
            </RouterLink>

            <RouterLink
                to="/"
                class="text-sm text-[#3D3329] hover:text-[#C46B42]"
            >
                Retour à l'accueil
            </RouterLink>
        </header>

        <section class="mx-auto grid max-w-5xl items-center gap-12 py-20 md:grid-cols-2">
            <div>
                <p class="mb-4 text-sm font-semibold uppercase tracking-widest text-[#C46B42]">
                    Heureux de vous retrouver
                </p>

                <h1 class="mb-6 font-heading text-5xl leading-tight text-[#244C38]">
                    Bienvenue dans votre atelier.
                </h1>

                <p class="max-w-md leading-relaxed text-[#3D3329]">
                    Connectez-vous pour suivre vos réparations,
                    gérer vos rendez-vous et retrouver votre espace Rustine.
                </p>
            </div>

            <div class="rounded-2xl border border-[#E8E4D5] bg-white p-8 shadow-sm">
                <h2 class="mb-2 font-heading text-3xl text-[#244C38]">
                    Connexion
                </h2>

                <p class="mb-8 text-sm text-[#756B5F]">
                    Renseignez vos identifiants pour continuer.
                </p>

                <NAlert
                    v-if="errorMessage"
                    type="error"
                    class="mb-5"
                >
                    {{ errorMessage }}
                </NAlert>

                <form @submit.prevent="handleSubmit">
                    <NFormItem label="Adresse email">
                        <NInput
                            v-model:value="email"
                            type="text"
                            placeholder="exemple@email.fr"
                            size="large"
                        />
                    </NFormItem>

                    <NFormItem label="Mot de passe">
                        <NInput
                            v-model:value="password"
                            type="password"
                            show-password-on="click"
                            placeholder="Votre mot de passe"
                            size="large"
                        />
                    </NFormItem>

                    <NButton
                        attr-type="submit"
                        type="primary"
                        size="large"
                        block
                        :loading="isSubmitting"
                        class="!mt-4"
                    >
                        Se connecter
                    </NButton>
                </form>

                <p class="mt-6 text-center text-sm text-[#756B5F]">
                    Pas encore de compte ?
                    <RouterLink
                        to="/register"
                        class="font-semibold text-[#244C38] hover:text-[#C46B42]"
                    >
                        Créer un compte
                    </RouterLink>
                </p>
            </div>
        </section>
    </main>
</template>
