<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { API_BASE_URL } from '../config'

const router = useRouter()
const user = ref(null)
const isLoading = ref(true)
const errorMessage = ref('')

const fetchUserProfile = async () => {
  const token = localStorage.getItem('api_token')
  
  if (!token) {
    router.push('/login')
    return
  }

  try {
    const response = await fetch(`${API_BASE_URL}/user`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'api-token': token
      }
    })

    const result = await response.json()

    if (response.status === 200) {
      user.value = result.data.user
      // Update local storage data to keep it fresh
      localStorage.setItem('user', JSON.stringify(result.data.user))
    } else if (response.status === 401) {
      // Token tidak valid, logout paksa
      localStorage.removeItem('api_token')
      localStorage.removeItem('user')
      router.push('/login')
    } else {
      errorMessage.value = result.message || 'Gagal memuat profil.'
    }
  } catch (error) {
    console.error('Fetch profile error:', error)
    errorMessage.value = 'Terjadi kesalahan koneksi.'
  } finally {
    isLoading.value = false
  }
}

onMounted(() => {
  fetchUserProfile()
})
</script>

<template>
  <div class="max-w-4xl mx-auto space-y-6">
    <div class="flex items-center justify-between">
      <h1 class="text-2xl font-bold">Profil Saya</h1>
    </div>

    <!-- Loading State -->
    <div v-if="isLoading" class="flex justify-center py-20">
      <span class="loading loading-spinner loading-lg text-primary"></span>
    </div>

    <!-- Error State -->
    <div v-else-if="errorMessage" class="alert alert-error">
      <svg xmlns="http://www.w3.org/2000/svg" class="stroke-current shrink-0 h-6 w-6" fill="none" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      <span>{{ errorMessage }}</span>
      <button @click="fetchUserProfile" class="btn btn-sm btn-ghost">Coba Lagi</button>
    </div>

    <!-- Profile Content -->
    <div v-else-if="user" class="grid grid-cols-1 md:grid-cols-3 gap-6">
      <!-- Profile Card -->
      <div class="card bg-base-100 shadow-sm border border-base-300">
        <div class="card-body items-center text-center">
          <div class="avatar placeholder mb-4">
            <div class="bg-neutral text-neutral-content rounded-full w-24 ring ring-primary ring-offset-base-100 ring-offset-2">
              <span class="text-3xl">{{ user.name.charAt(0).toUpperCase() }}</span>
            </div>
          </div>
          <h2 class="card-title text-xl">{{ user.name }}</h2>
          <p class="text-base-content/60 text-sm">{{ user.email }}</p>
          <div class="badge badge-primary mt-2">Member Aktif</div>
        </div>
      </div>

      <!-- Detail Info -->
      <div class="md:col-span-2 space-y-6">
        <div class="card bg-base-100 shadow-sm border border-base-300">
          <div class="card-body">
            <h3 class="font-bold text-lg mb-4 flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-5 h-5 text-primary">
                <path stroke-linecap="round" stroke-linejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z" />
              </svg>
              Informasi Akun
            </h3>
            
            <div class="space-y-4">
              <div class="flex flex-col sm:flex-row sm:items-center justify-between border-b border-base-200 pb-3">
                <span class="text-sm font-medium opacity-60">Nama Lengkap</span>
                <span class="font-semibold">{{ user.name }}</span>
              </div>
              <div class="flex flex-col sm:flex-row sm:items-center justify-between border-b border-base-200 pb-3">
                <span class="text-sm font-medium opacity-60">Alamat Email</span>
                <span class="font-semibold">{{ user.email }}</span>
              </div>
              <div class="flex flex-col sm:flex-row sm:items-center justify-between border-b border-base-200 pb-3">
                <span class="text-sm font-medium opacity-60">Bergabung Sejak</span>
                <span class="font-semibold">{{ new Date(user.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) }}</span>
              </div>
              <div class="flex flex-col sm:flex-row sm:items-center justify-between pb-1">
                <span class="text-sm font-medium opacity-60">Terakhir Diperbarui</span>
                <span class="font-semibold text-xs opacity-70">{{ user.updated_at }}</span>
              </div>
            </div>
          </div>
        </div>

        <div class="card bg-base-100 shadow-sm border border-base-300">
          <div class="card-body">
            <h3 class="font-bold text-lg mb-4">Keamanan</h3>
            <p class="text-sm opacity-60 mb-4">Ingin mengubah kata sandi atau memperbarui data akun?</p>
            <div class="card-actions">
              <button class="btn btn-outline btn-sm">Edit Profil</button>
              <button class="btn btn-ghost btn-sm text-error">Ubah Password</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
