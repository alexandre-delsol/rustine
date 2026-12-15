<script setup lang="ts">
import { reactive, ref } from "vue"
import { useRouter } from "vue-router"
import { useAuthStore } from "../stores/auth.store"
import { createPart } from "../services/part.api"
import type { CreatePartInput } from "../types/create-part-input"

const router = useRouter()
const authStore = useAuthStore()

const form = reactive<CreatePartInput>({
    name: "",
    description: "",
    quantity: 0,
    unitPrice: 0,
    minimumStock: 0
})

const isSubmitting = ref(false)
const errorMessage = ref<string | null>(null)
const successMessage = ref<string | null>(null)

async function handleSubmit(): Promise<void> {
    errorMessage.value = null
    successMessage.value = null

    if (!authStore.token) {
        errorMessage.value = "Vous devez être connecté pour effectuer cette action."
        return
    }

    isSubmitting.value = true

    try {
        await createPart(form, authStore.token)

        successMessage.value = "La pièce a été ajoutée au stock."

        form.name = ""
        form.description = ""
        form.quantity = 0
        form.unitPrice = 0
        form.minimumStock = 0
    } catch (error) {
        errorMessage.value = error instanceof Error
            ? error.message
            : "Une erreur est survenue."
    } finally {
        isSubmitting.value = false
    }
}
</script>

<template>
    <main class="min-h-screen bg-[#F7F3E9] px-6 py-12">
        <section class="mx-auto max-w-2xl">
            <header class="mb-8">
                <p class="mb-2 text-sm font-semibold uppercase tracking-widest text-[#C46B42]">
                    Gestion du stock
                </p>

                <h1 class="font-heading text-4xl text-[#244C38]">
                    Ajouter une pièce
                </h1>

                <p class="mt-3 text-[#3D3329]">
                    Renseignez les informations de la nouvelle pièce détachée.
                </p>
            </header>

            <form
                class="space-y-5 rounded-2xl border border-[#E5DDCE] bg-white p-6 shadow-sm"
                @submit.prevent="handleSubmit"
            >
                <div>
                    <label for="name" class="mb-2 block text-sm font-semibold text-[#244C38]">
                        Nom de la pièce
                    </label>
                    <input
                        id="name"
                        v-model.trim="form.name"
                        type="text"
                        maxlength="100"
                        required
                        class="w-full rounded-lg border border-[#E5DDCE] px-4 py-3 outline-none focus:border-[#244C38]"
                    />
                </div>

                <div>
                    <label for="description" class="mb-2 block text-sm font-semibold text-[#244C38]">
                        Description
                    </label>
                    <textarea
                        id="description"
                        v-model.trim="form.description"
                        maxlength="500"
                        rows="3"
                        required
                        class="w-full rounded-lg border border-[#E5DDCE] px-4 py-3 outline-none focus:border-[#244C38]"
                    />
                </div>

                <div class="grid gap-5 sm:grid-cols-2">
                    <div>
                        <label for="quantity" class="mb-2 block text-sm font-semibold text-[#244C38]">
                            Quantité
                        </label>
                        <input
                            id="quantity"
                            v-model.number="form.quantity"
                            type="number"
                            min="0"
                            step="1"
                            required
                            class="w-full rounded-lg border border-[#E5DDCE] px-4 py-3 outline-none focus:border-[#244C38]"
                        />
                    </div>

                    <div>
                        <label for="unitPrice" class="mb-2 block text-sm font-semibold text-[#244C38]">
                            Prix unitaire (€)
                        </label>
                        <input
                            id="unitPrice"
                            v-model.number="form.unitPrice"
                            type="number"
                            min="0"
                            step="0.01"
                            required
                            class="w-full rounded-lg border border-[#E5DDCE] px-4 py-3 outline-none focus:border-[#244C38]"
                        />
                    </div>
                </div>

                <div>
                    <label for="minimumStock" class="mb-2 block text-sm font-semibold text-[#244C38]">
                        Seuil minimal de stock
                    </label>
                    <input
                        id="minimumStock"
                        v-model.number="form.minimumStock"
                        type="number"
                        min="0"
                        step="1"
                        required
                        class="w-full rounded-lg border border-[#E5DDCE] px-4 py-3 outline-none focus:border-[#244C38]"
                    />
                </div>

                <p v-if="errorMessage" class="text-sm text-red-700">
                    {{ errorMessage }}
                </p>

                <p v-if="successMessage" class="text-sm font-semibold text-[#244C38]">
                    {{ successMessage }}
                </p>

                <div class="flex flex-wrap gap-3 pt-2">
                    <button
                        type="submit"
                        :disabled="isSubmitting"
                        class="rounded-full bg-[#244C38] px-6 py-3 font-semibold text-white transition hover:bg-[#193729] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {{ isSubmitting ? "Ajout en cours..." : "Ajouter au stock" }}
                    </button>

                    <button
                        type="button"
                        class="rounded-full border border-[#244C38] px-6 py-3 font-semibold text-[#244C38] transition hover:bg-[#244C38] hover:text-white"
                        @click="router.back()"
                    >
                        Retour
                    </button>
                </div>
            </form>
        </section>
    </main>
</template>
