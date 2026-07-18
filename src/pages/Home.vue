<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()
</script>

<template>
    <section class="p-4 m-4 bg-secondary text-secondary-content rounded-2xl">
        <h1 class="mb-4 text-xl font-bold">Selamat Datang di CatetUang!</h1>
        <p class="mb-4 text-sm opacity-90">Aplikasi pencatatan keuangan modern.</p>

        <div class="flex gap-2">
            <button class="btn btn-sm btn-primary">Kirim</button>
            <button @click="router.push('/login')" class="btn btn-sm btn-outline btn-neutral">Ke Halaman Login</button>
        </div>
    </section>
</template>