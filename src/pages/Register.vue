<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { API_BASE_URL } from '../config'

const router = useRouter()

const fullName = ref('')
const email = ref('')
const password = ref('')
const confirmPassword = ref('')
const showPassword = ref(false)
const isLoading = ref(false)
const errorMessage = ref('')
const successMessage = ref('')

const handleRegister = async () => {
  errorMessage.value = ''
  successMessage.value = ''

  // Validasi
  if (!fullName.value) {
    errorMessage.value = 'Nama lengkap tidak boleh kosong!'
    return
  }
  if (!email.value) {
    errorMessage.value = 'Email tidak boleh kosong!'
    return
  }
  if (!password.value) {
    errorMessage.value = 'Password tidak boleh kosong!'
    return
  }
  if (password.value.length < 6) {
    errorMessage.value = 'Password minimal harus 6 karakter!'
    return
  }
  if (password.value !== confirmPassword.value) {
    errorMessage.value = 'Konfirmasi password tidak cocok!'
    return
  }

  isLoading.value = true

  try {
    const response = await fetch(`${API_BASE_URL}/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        name: fullName.value,
        email: email.value,
        password: password.value,
        confirmation_password: confirmPassword.value
      })
    })

    const data = await response.json()

    if (response.status === 201) {
      successMessage.value = 'Pendaftaran Berhasil! Silakan login...'

      router.push('/login')

    } else if (response.status === 422) {
      if (data.errors) {
        // Menggabungkan pesan error dari objek validasi
        errorMessage.value = Object.values(data.errors)
          .flatMap(err => err)
          .join('\n')
      } else {
        errorMessage.value = data.message || 'Pendaftaran gagal!'
      }
    } else {
      errorMessage.value = data.message || 'Terjadi kesalahan pada server.'
    }
  } catch (error) {
    console.error('Register error:', error)
    errorMessage.value = 'Tidak dapat terhubung ke server. Silakan coba lagi nanti.'
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <div class="min-h-screen bg-base-200 flex items-center justify-center p-4 relative overflow-hidden select-none">

    <!-- Ornamen Background Glow -->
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
            <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8" fill="none" viewBox="0 0 24 24"
              stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round"
                d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
            </svg>
          </div>
          <h2 class="text-3xl font-extrabold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            Daftar Akun
          </h2>
          <p class="text-xs text-base-content/60 mt-1 text-center">
            Mulai kelola keuanganmu sekarang juga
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

        <!-- Form Register -->
        <form @submit.prevent="handleRegister" class="space-y-4">

          <!-- Input Nama Lengkap -->
          <div class="form-control">
            <label class="label pb-1.5">
              <span class="label-text font-semibold text-xs tracking-wide uppercase opacity-70">Nama Lengkap</span>
            </label>
            <label
              class="input input-bordered rounded-2xl flex items-center gap-3 bg-base-50 focus-within:outline-primary/50">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor"
                class="h-4 w-4 opacity-55 text-base-content">
                <path d="M8 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM4.5 13.5a3.5 3.5 0 0 1 7 0h-7Z" />
              </svg>
              <input v-model="fullName" type="text" class="grow text-sm" placeholder="masukkan nama lengkap"
                :disabled="isLoading" />
            </label>
          </div>

          <!-- Input Email -->
          <div class="form-control">
            <label class="label pb-1.5">
              <span class="label-text font-semibold text-xs tracking-wide uppercase opacity-70">Email</span>
            </label>
            <label
              class="input input-bordered rounded-2xl flex items-center gap-3 bg-base-50 focus-within:outline-primary/50">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor"
                class="h-4 w-4 opacity-55 text-base-content">
                <path
                  d="M2.5 3A1.5 1.5 0 0 0 1 4.5v.793c.026.009.051.02.076.032L7.674 8.51c.206.1.446.1.652 0l6.598-3.185A.755.755 0 0 1 15 5.293V4.5A1.5 1.5 0 0 0 13.5 3h-11Z" />
                <path
                  d="M15 6.954 8.978 9.86a2.25 2.25 0 0 1-1.956 0L1 6.954V11.5A1.5 1.5 0 0 0 2.5 13h11a1.5 1.5 0 0 0 1.5-1.5V6.954Z" />
              </svg>
              <input v-model="email" type="email" class="grow text-sm" placeholder="nama@email.com"
                :disabled="isLoading" />
            </label>
          </div>

          <!-- Input Password -->
          <div class="form-control">
            <label class="label pb-1.5">
              <span class="label-text font-semibold text-xs tracking-wide uppercase opacity-70">Password</span>
            </label>

            <label
              class="input input-bordered rounded-2xl flex items-center gap-3 bg-base-50 focus-within:outline-primary/50">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor"
                class="h-4 w-4 opacity-55 text-base-content">
                <path fill-rule="evenodd"
                  d="M14 6a4 4 0 0 1-4.899 3.899l-1.955 1.955a.5.5 0 0 1-.353.146H5v1.5a.5.5 0 0 1-.5.5h-2a.5.5 0 0 1-.5-.5v-2.293a.5.5 0 0 1 .146-.353l3.9-3.9A4 4 0 1 1 14 6Zm-4-2a.75.75 0 0 0 0 1.5.5.5 0 0 1 .5.5.75.75 0 0 0 1.5 0 2 2 0 0 0-2-2Z"
                  clip-rule="evenodd" />
              </svg>

              <input v-model="password" :type="showPassword ? 'text' : 'password'" class="grow text-sm"
                placeholder="Password" :disabled="isLoading" />

              <button type="button" @click="showPassword = !showPassword"
                class="focus:outline-none hover:text-primary transition-colors p-1">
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

          <!-- Input Konfirmasi Password -->
          <div class="form-control">
            <label class="label pb-1.5">
              <span class="label-text font-semibold text-xs tracking-wide uppercase opacity-70">Konfirmasi
                Password</span>
            </label>
            <label
              class="input input-bordered rounded-2xl flex items-center gap-3 bg-base-50 focus-within:outline-primary/50">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor"
                class="h-4 w-4 opacity-55 text-base-content">
                <path fill-rule="evenodd"
                  d="M14 6a4 4 0 0 1-4.899 3.899l-1.955 1.955a.5.5 0 0 1-.353.146H5v1.5a.5.5 0 0 1-.5.5h-2a.5.5 0 0 1-.5-.5v-2.293a.5.5 0 0 1 .146-.353l3.9-3.9A4 4 0 1 1 14 6Zm-4-2a.75.75 0 0 0 0 1.5.5.5 0 0 1 .5.5.75.75 0 0 0 1.5 0 2 2 0 0 0-2-2Z"
                  clip-rule="evenodd" />
              </svg>
              <input v-model="confirmPassword" :type="showPassword ? 'text' : 'password'" class="grow text-sm"
                placeholder="Konfirmasi Password" :disabled="isLoading" />
            </label>
          </div>

          <!-- Button Register -->
          <button type="submit"
            class="btn btn-primary btn-block rounded-2xl font-bold shadow-lg shadow-primary/25 mt-6 h-12 text-sm"
            :disabled="isLoading">
            <span v-if="isLoading" class="loading loading-spinner loading-sm"></span>
            <span v-else>Buat Akun</span>
          </button>
        </form>

        <!-- Footer Card -->
        <p class="text-center text-xs text-base-content/60 mt-8">
          Sudah punya akun?
          <router-link to="/login" class="link link-primary link-hover font-bold">Masuk di sini</router-link>
        </p>

      </div>
    </div>
  </div>
</template>
