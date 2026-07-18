<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { API_BASE_URL } from '../config'

const router = useRouter()

const email = ref('')
const password = ref('')
const showPassword = ref(false)
const isLoading = ref(false)
const errorMessage = ref('')
const successMessage = ref('')

const handleLogin = async () => {
  // Reset alert messages
  errorMessage.value = ''
  successMessage.value = ''

  // Validasi Sederhana
  if (!email.value) {
    errorMessage.value = 'Email atau username tidak boleh kosong!'
    return
  }
  if (!password.value) {
    errorMessage.value = 'Password tidak boleh kosong!'
    return
  }

  isLoading.value = true

  try {
    const response = await fetch(`${API_BASE_URL}/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        email: email.value,
        password: password.value
      })
    })

    const result = await response.json()

    if (response.status === 200) {
      successMessage.value = 'Login Berhasil! Mengalihkan ke Beranda...'
      
      // Simpan token dan data user ke localStorage
      localStorage.setItem('api_token', result.data.token.api_token)
      localStorage.setItem('user', JSON.stringify(result.data.user))

      // Alihkan ke halaman beranda setelah 1.5 detik
      setTimeout(() => {
        router.push('/')
      }, 1500)
    } else if (response.status === 400 || response.status === 422) {
      if (result.errors) {
        errorMessage.value = Object.values(result.errors)
          .flatMap(err => err)
          .join('\n')
      } else {
        errorMessage.value = result.message || 'Login gagal! Periksa kembali email dan password Anda.'
      }
    } else {
      errorMessage.value = result.message || 'Terjadi kesalahan pada server.'
    }
  } catch (error) {
    console.error('Login error:', error)
    errorMessage.value = 'Tidak dapat terhubung ke server. Silakan coba lagi nanti.'
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <div class="min-h-screen bg-base-200 flex items-center justify-center p-4 relative overflow-hidden select-none">

    <!-- Ornamen Background Glow (Aesthetic) -->
    <div class="absolute w-[400px] h-[400px] bg-primary/10 rounded-full blur-3xl -top-10 -left-10 pointer-events-none">
    </div>
    <div
      class="absolute w-[400px] h-[400px] bg-secondary/10 rounded-full blur-3xl -bottom-10 -right-10 pointer-events-none">
    </div>

    <div class="card bg-base-100 shadow-2xl rounded-3xl w-full max-w-md border border-base-300/30 z-10 overflow-hidden">
      <div class="card-body p-8 md:p-10">

        <!-- Header Brand -->
        <div class="flex flex-col items-center mb-6">
          <div
            class="bg-gradient-to-tr from-primary to-secondary text-primary-content p-4 rounded-2xl shadow-md inline-flex items-center justify-center mb-3">
            <!-- Icon Dompet / Wallet SVG -->
            <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8" fill="none" viewBox="0 0 24 24"
              stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round"
                d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </div>
          <h2 class="text-3xl font-extrabold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            CatetUang
          </h2>
          <p class="text-xs text-base-content/60 mt-1 text-center">
            Kelola pendapatan dan pengeluaran harianmu dengan cerdas
          </p>
        </div>

        <!-- Alert Error -->
        <div v-if="errorMessage"
          class="alert alert-error shadow-sm py-3 px-4 rounded-xl mb-4 text-sm flex items-start gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" class="stroke-current shrink-0 h-5 w-5 mt-0.5" fill="none"
            viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span class="whitespace-pre-line">{{ errorMessage }}</span>
        </div>

        <!-- Alert Sukses -->
        <div v-if="successMessage"
          class="alert alert-success shadow-sm py-3 px-4 rounded-xl mb-4 text-sm flex items-start gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" class="stroke-current shrink-0 h-5 w-5 mt-0.5" fill="none"
            viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span>{{ successMessage }}</span>
        </div>

        <!-- Form Login -->
        <form @submit.prevent="handleLogin" class="space-y-4">

          <!-- Input Email / Username -->
          <div class="form-control">
            <label class="label pb-1.5">
              <span class="label-text font-semibold text-xs tracking-wide uppercase opacity-70">Email / Username</span>
            </label>
            <label
              class="input input-bordered rounded-2xl flex items-center gap-3 bg-base-50 focus-within:outline-primary/50">
              <!-- Icon Mail -->
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor"
                class="h-4 w-4 opacity-55 text-base-content">
                <path
                  d="M2.5 3A1.5 1.5 0 0 0 1 4.5v.793c.026.009.051.02.076.032L7.674 8.51c.206.1.446.1.652 0l6.598-3.185A.755.755 0 0 1 15 5.293V4.5A1.5 1.5 0 0 0 13.5 3h-11Z" />
                <path
                  d="M15 6.954 8.978 9.86a2.25 2.25 0 0 1-1.956 0L1 6.954V11.5A1.5 1.5 0 0 0 2.5 13h11a1.5 1.5 0 0 0 1.5-1.5V6.954Z" />
              </svg>
              <input v-model="email" type="text" class="grow text-sm" placeholder="masukkan email atau username"
                :disabled="isLoading" />
            </label>
          </div>

          <!-- Input Password -->
          <div class="form-control">
            <div class="flex justify-between items-center pb-1.5">
              <label class="label p-0">
                <span class="label-text font-semibold text-xs tracking-wide uppercase opacity-70">Password</span>
              </label>
              <a href="#" class="link link-hover link-primary text-xs font-semibold">Lupa Password?</a>
            </div>
            <label
              class="input input-bordered rounded-2xl flex items-center gap-3 bg-base-50 focus-within:outline-primary/50">
              <!-- Icon Lock -->
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor"
                class="h-4 w-4 opacity-55 text-base-content">
                <path fill-rule="evenodd"
                  d="M14 6a4 4 0 0 1-4.899 3.899l-1.955 1.955a.5.5 0 0 1-.353.146H5v1.5a.5.5 0 0 1-.5.5h-2a.5.5 0 0 1-.5-.5v-2.293a.5.5 0 0 1 .146-.353l3.9-3.9A4 4 0 1 1 14 6Zm-4-2a.75.75 0 0 0 0 1.5.5.5 0 0 1 .5.5.75.75 0 0 0 1.5 0 2 2 0 0 0-2-2Z"
                  clip-rule="evenodd" />
              </svg>
              <input v-model="password" :type="showPassword ? 'text' : 'password'" class="grow text-sm"
                placeholder="••••••••" :disabled="isLoading" />
              <!-- Toggle Show Password -->
              <button type="button" @click="showPassword = !showPassword"
                class="focus:outline-none hover:text-primary transition-colors p-1" title="Tampilkan Password">
                <!-- Icon Eye / Eye Slash -->
                <svg v-if="showPassword" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"
                  stroke-width="1.5" stroke="currentColor" class="w-4 h-4 opacity-60">
                  <path stroke-linecap="round" stroke-linejoin="round"
                    d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                </svg>
                <svg v-else xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5"
                  stroke="currentColor" class="w-4 h-4 opacity-60">
                  <path stroke-linecap="round" stroke-linejoin="round"
                    d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                  <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </button>
            </label>
          </div>

          <!-- Button Login -->
          <button type="submit"
            class="btn btn-primary btn-block rounded-2xl font-bold shadow-lg shadow-primary/25 mt-6 h-12 text-sm"
            :disabled="isLoading">
            <span v-if="isLoading" class="loading loading-spinner loading-sm"></span>
            <span v-else>Masuk ke Akun</span>
          </button>
        </form>

        <!-- Footer Card -->
                <p class="text-center text-xs text-base-content/60 mt-8">
                  Belum punya akun? 
                  <router-link to="/register" class="link link-primary link-hover font-bold">Daftar sekarang</router-link>
                </p>

      </div>
    </div>
  </div>
</template>
