<script setup lang="ts">
import { NFormItem, NInput, NButton, NAlert, NText } from "naive-ui"
import { ref, computed } from "vue"
import { register } from "../services/auth.service"

const email = ref("")
const password = ref("")
const passwordConfirm = ref("")
const errorMessage = ref("")
const successMessage = ref("")
const isSubmitting = ref(false)

const passwordRules = computed(() => [
    { label: "12 caractères minimum", valid: password.value.length >= 12 },
    { label: "128 caractères maximum", valid: password.value.length <= 128 },
    { label: "Une lettre minuscule", valid: /[a-z]/.test(password.value) },
    { label: "Une lettre majuscule", valid: /[A-Z]/.test(password.value) },
    { label: "Un chiffre", valid: /[0-9]/.test(password.value) },
    { label: "Un caractère spécial", valid: /[^A-Za-z0-9]/.test(password.value) }
])

const isEmailValid = computed(() =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)
)

const isPasswordValid = computed(() =>
    passwordRules.value.every((rule) => rule.valid)
)

const passwordsMatch = computed(() =>
    password.value.length > 0 && password.value === passwordConfirm.value
)

const canSubmit = computed(() =>
    isEmailValid.value &&
    isPasswordValid.value &&
    passwordsMatch.value
)

async function handleSubmit(): Promise<void> {
    errorMessage.value = ""
    successMessage.value = ""

    if (!canSubmit.value) {
        errorMessage.value = "Veuillez vérifier les informations saisies."
        return
    }

    isSubmitting.value = true

    try {
        const createdUser = await register(email.value, password.value)

        successMessage.value = `Compte créé avec succès pour ${createdUser.email}.`

        email.value = ""
        password.value = ""
        passwordConfirm.value = ""
    } catch (error) {
        errorMessage.value = error instanceof Error
            ? error.message
            : "Une erreur est survenue lors de l'inscription."
    } finally {
        isSubmitting.value = false
    }
}
</script>

<template>
    <main class="min-h-screen bg-[#F7F3E9] text-[#3D3329]">

        <header class="mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
            <RouterLink to="/" class="font-heading text-3xl text-[#244C38]">
                Rustine<span class="text-[#C46B42]">.</span>
            </RouterLink>

            <RouterLink to="/" class="text-sm font-medium text-[#76695B] transition hover:text-[#244C38]">
                ← Retour à l'accueil
            </RouterLink>
        </header>

        <section class="mx-auto grid max-w-6xl items-center gap-12 px-6 py-12 md:grid-cols-2 md:py-20">

            <div class="hidden md:block">
                <p class="mb-5 text-sm font-bold uppercase tracking-[0.2em] text-[#C46B42]">
                    Bienvenue chez Rustine
                </p>

                <h1 class="mb-7 font-heading text-5xl leading-tight text-[#244C38] lg:text-6xl">
                    Chaque vélo mérite une
                    <span class="italic text-[#C46B42]">seconde chance.</span>
                </h1>

                <p class="mb-10 max-w-md text-lg leading-relaxed text-[#76695B]">
                    Rejoignez notre atelier associatif et profitez
                    d'un accompagnement humain pour entretenir
                    et réparer votre vélo.
                </p>

                <div class="space-y-5 border-t border-[#DCD4C5] pt-8">
                    <div class="flex items-center gap-4">
                        <span
                            class="flex h-11 w-11 items-center justify-center rounded-full bg-[#E8E4D5] text-[#C46B42]">
                            01
                        </span>
                        <p class="text-[#76695B]">Un rendez-vous adapté à vos disponibilités</p>
                    </div>

                    <div class="flex items-center gap-4">
                        <span
                            class="flex h-11 w-11 items-center justify-center rounded-full bg-[#E8E4D5] text-[#C46B42]">
                            02
                        </span>
                        <p class="text-[#76695B]">Un diagnostic réalisé par nos mécaniciens</p>
                    </div>

                    <div class="flex items-center gap-4">
                        <span
                            class="flex h-11 w-11 items-center justify-center rounded-full bg-[#E8E4D5] text-[#C46B42]">
                            03
                        </span>
                        <p class="text-[#76695B]">Un vélo prêt à reprendre la route</p>
                    </div>
                </div>
            </div>

            <div class="mx-auto w-full max-w-lg rounded-2xl border border-[#E3DCCD] bg-[#FCFAF5] p-7 shadow-sm sm:p-10">

                <div class="mb-8">
                    <p class="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-[#C46B42]">
                        Créer mon espace
                    </p>

                    <h2 class="mb-3 font-heading text-4xl text-[#244C38]">
                        Rejoignez-nous.
                    </h2>

                    <p class="text-sm leading-relaxed text-[#76695B]">
                        Créez votre compte pour prendre rendez-vous
                        et suivre vos réparations.
                    </p>
                </div>

                <form @submit.prevent="handleSubmit" class="space-y-2">

                    <n-form-item label="Adresse email">
                        <n-input v-model:value="email" placeholder="exemple@email.com" type="text" size="large"
                            class="register-input" />
                    </n-form-item>

                    <n-form-item label="Mot de passe">
                        <n-input v-model:value="password" type="password" show-password-on="click"
                            placeholder="Votre mot de passe" size="large" />


                    </n-form-item>

                    <n-form-item label="Confirmation du mot de passe" class="confirm-password-item">
                        <n-input v-model:value="passwordConfirm" type="password" show-password-on="click"
                            placeholder="Confirmez votre mot de passe" size="large" />
                    </n-form-item>

                    <p v-if="passwordConfirm && !passwordsMatch" class="-mt-3 mb-4 text-xs text-[#C46B42]">
                        Les mots de passe ne correspondent pas.
                    </p>


                    <div class="mb-6">
                        <n-button type="primary" attr-type="submit" :disabled="!canSubmit || isSubmitting"
                            :loading="isSubmitting" size="large" block>
                            Créer mon compte →
                        </n-button>
                    </div>



                    <n-alert v-if="errorMessage" type="error" class="mb-4">
                        {{ errorMessage }}
                    </n-alert>

                    <n-alert v-if="successMessage" type="success" class="mb-4">
                        {{ successMessage }}
                    </n-alert>

                    <ul class="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                        <li v-for="rule in passwordRules" :key="rule.label">
                            <n-text :type="!password ? 'default' : rule.valid ? 'success' : 'error'"
                                :depth="!password ? 3 : undefined" class="text-xs">
                                {{ !password ? "○" : rule.valid ? "✓" : "✗" }}
                                {{ rule.label }}
                            </n-text>
                        </li>
                    </ul>


                </form>

                <div class="my-7 flex items-center gap-4">
                    <div class="h-px flex-1 bg-[#E3DCCD]"></div>
                    <span class="text-xs text-[#A39787]">RUSTINE</span>
                    <div class="h-px flex-1 bg-[#E3DCCD]"></div>
                </div>

                <p class="text-center text-sm text-[#76695B]">
                    Déjà membre ?
                    <span class="font-semibold text-[#244C38]">
                        Bientôt disponible
                    </span>
                </p>
            </div>
        </section>

        <footer class="py-8 text-center text-xs text-[#A39787]">
            Rustine — Atelier vélo associatif · Réparer plutôt que remplacer.
        </footer>
    </main>
</template>

<style scoped>
:deep(.n-form-item .n-form-item-label) {
    color: #3D3329;
    font-weight: 600;
}

:deep(.n-input) {
    --n-border: 1px solid #DCD4C5 !important;
    --n-border-hover: 1px solid #244C38 !important;
    --n-border-focus: 1px solid #244C38 !important;
    --n-caret-color: #244C38 !important;
    --n-border-radius: 0.65rem !important;
    --n-color: #FCFAF5 !important;
}

:deep(.n-button--primary-type) {
    --n-color: #244C38 !important;
    --n-color-hover: #183B2A !important;
    --n-color-pressed: #183B2A !important;
    --n-border: 1px solid #244C38 !important;
    --n-border-hover: 1px solid #183B2A !important;
    --n-border-pressed: 1px solid #183B2A !important;
    --n-border-radius: 999px !important;
    font-weight: 600;
}
</style>
