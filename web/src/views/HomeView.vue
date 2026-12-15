<script setup lang="ts">
</script>

<template>
    <main class="min-h-screen bg-[#F7F3E9] text-[#3D3329]">

        <header class="mx-auto flex max-w-7xl items-center justify-between px-6 py-6">

            <RouterLink to="/" class="font-heading text-3xl text-[#244C38]">
                Rustine<span class="text-[#C46B42]">.</span>
            </RouterLink>
            <div class="flex gap-2">
            <RouterLink to="/register"
                class="rounded-full border border-[#244C38] px-6 py-2.5 text-sm font-semibold text-[#244C38] transition hover:bg-[#244C38] hover:text-[#F7F3E9]">
                Créer un compte
            </RouterLink>

            <RouterLink to="/login"
                class="rounded-full bg-[#244C38] px-6 py-2.5 text-sm font-semibold text-[#F7F3E9] transition hover:bg-[#C46B42]">
                Se connecter
            </RouterLink>
            </div>
        </header>

        <section class="mx-auto grid max-w-7xl items-center gap-16 px-6 py-20 md:grid-cols-2 md:py-28">

            <div>
                <div class="mb-6 flex items-center gap-3">
                    <span class="h-px w-10 bg-[#C46B42]"></span>
                    <p class="text-sm font-bold uppercase tracking-[0.2em] text-[#C46B42]">
                        Atelier vélo associatif
                    </p>
                </div>

                <h1 class="mb-8 font-heading text-5xl leading-[1.12] text-[#244C38] md:text-7xl">
                    Votre vélo mérite une
                    <span class="italic text-[#C46B42]">seconde vie.</span>
                </h1>

                <p class="mb-9 max-w-lg text-lg leading-relaxed text-[#76695B]">
                    Chez Rustine, nous croyons qu'un vélo mérite toujours
                    une seconde chance. Prenez rendez-vous avec nos
                    mécaniciens bénévoles et donnez-lui une nouvelle vie.
                </p>

                <div class="flex flex-wrap items-center gap-5">
                    <RouterLink to="/register"
                        class="rounded-full bg-[#244C38] px-8 py-4 font-semibold text-[#F7F3E9] shadow-sm transition hover:bg-[#183B2A]">
                        Rejoindre Rustine
                        <span class="ml-2">→</span>
                    </RouterLink>

                    <span class="text-sm text-[#76695B]">
                        Réparer plutôt que remplacer.
                    </span>
                </div>
            </div>

            <div class="relative">
                <div class="absolute -right-4 -top-4 h-full w-full rounded-[2rem] border border-[#C46B42]/40"></div>

                <div
                    class="relative flex min-h-[380px] flex-col items-center justify-center overflow-hidden rounded-[2rem] bg-[#E8E4D5] p-10 text-center">
                    <div class="absolute -left-12 -top-12 h-48 w-48 rounded-full bg-[#D5DDC9]"></div>
                    <div class="absolute -bottom-16 -right-12 h-56 w-56 rounded-full bg-[#D9B99D]/50"></div>

                    <svg viewBox="0 0 320 180" class="relative mb-8 w-full max-w-sm" fill="none"
                        xmlns="http://www.w3.org/2000/svg">
                        <circle cx="75" cy="125" r="43" stroke="#244C38" stroke-width="5" />
                        <circle cx="245" cy="125" r="43" stroke="#244C38" stroke-width="5" />
                        <path d="M75 125L125 65L165 125H75L115 125L155 65L245 125" stroke="#C46B42" stroke-width="5"
                            stroke-linecap="round" stroke-linejoin="round" />
                        <path d="M125 65H155M155 65L169 49M145 49H178" stroke="#244C38" stroke-width="5"
                            stroke-linecap="round" />
                        <path d="M155 65L178 65" stroke="#244C38" stroke-width="5" stroke-linecap="round" />
                        <circle cx="155" cy="65" r="5" fill="#C46B42" />
                    </svg>

                    <h2 class="relative mb-3 font-heading text-3xl text-[#244C38]">
                        Une histoire de passion
                    </h2>
                    <p class="relative max-w-xs leading-relaxed text-[#76695B]">
                        Des bénévoles, des outils et beaucoup d'envie
                        pour remettre vos vélos en selle.
                    </p>
                </div>
            </div>
        </section>

        <!-- Values -->
        <section class="border-y border-[#DCD4C5] bg-[#F1EBDD] px-6 py-20">
            <div class="mx-auto max-w-7xl">

                <div class="mb-14 text-center">
                    <p class="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-[#C46B42]">
                        Simplement, ensemble
                    </p>
                    <h2 class="font-heading text-4xl text-[#244C38] md:text-5xl">
                        Comment ça fonctionne ?
                    </h2>
                </div>

                <div class="grid gap-8 md:grid-cols-3">

                    <article class="border-t-2 border-[#C46B42] bg-[#F7F3E9] p-8">
                        <span class="mb-6 block font-heading text-4xl text-[#C46B42]">01.</span>
                        <h3 class="mb-3 font-heading text-2xl text-[#244C38]">
                            Prenez rendez-vous
                        </h3>
                        <p class="leading-relaxed text-[#76695B]">
                            Choisissez une prestation et un créneau disponible
                            pour nous confier votre vélo.
                        </p>
                    </article>

                    <article class="border-t-2 border-[#C46B42] bg-[#F7F3E9] p-8">
                        <span class="mb-6 block font-heading text-4xl text-[#C46B42]">02.</span>
                        <h3 class="mb-3 font-heading text-2xl text-[#244C38]">
                            Faites réparer
                        </h3>
                        <p class="leading-relaxed text-[#76695B]">
                            Nos mécaniciens réalisent un diagnostic et vous
                            proposent un devis adapté.
                        </p>
                    </article>

                    <article class="border-t-2 border-[#C46B42] bg-[#F7F3E9] p-8">
                        <span class="mb-6 block font-heading text-4xl text-[#C46B42]">03.</span>
                        <h3 class="mb-3 font-heading text-2xl text-[#244C38]">
                            Repartez à vélo
                        </h3>
                        <p class="leading-relaxed text-[#76695B]">
                            Suivez votre réparation et retrouvez le plaisir
                            de rouler en toute tranquillité.
                        </p>
                    </article>

                </div>
            </div>
        </section>

        <section class="bg-[#244C38] px-6 py-20 text-center">
            <p class="mb-4 text-sm font-bold uppercase tracking-[0.2em] text-[#D99A70]">
                Votre vélo nous attend
            </p>

            <h2 class="mx-auto mb-6 max-w-2xl font-heading text-4xl text-[#F7F3E9] md:text-5xl">
                Prêt à remettre votre vélo en selle ?
            </h2>

            <RouterLink to="/register"
                class="inline-block rounded-full bg-[#C46B42] px-8 py-4 font-semibold text-white transition hover:bg-[#AD5935]">
                Créer mon compte →
            </RouterLink>
        </section>

        <footer class="bg-[#193829] px-6 py-8 text-center text-sm text-[#D8D0BF]">
            <p class="font-heading text-2xl text-[#F7F3E9]">
                Rustine<span class="text-[#C46B42]">.</span>
            </p>
            <p class="mt-2">Atelier vélo associatif · Réparer plutôt que remplacer.</p>
        </footer>

    </main>
</template>
