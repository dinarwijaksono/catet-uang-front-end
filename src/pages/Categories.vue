<script setup>
import { ref, onMounted } from 'vue'
import { API_BASE_URL } from '../config'

import Swal from 'sweetalert2'

const categories = ref([])
const isLoading = ref(true)
const modalVisible = ref(false)
const filterType = ref('all')
const form = ref({ name: '', type: 'spending' })

const getAuthHeaders = () => ({
  'Accept': 'application/json',
  'Content-Type': 'application/json',
  'api-token': localStorage.getItem('api_token')
})

const fetchCategories = async () => {
  isLoading.value = true
  try {
    let url = `${API_BASE_URL}/category/get-all`
    if (filterType.value !== 'all') {
      url = `${API_BASE_URL}/category/get-by-type/${filterType.value}`
    }
    const response = await fetch(url, {
      headers: getAuthHeaders()
    })
    const result = await response.json()
    if (response.ok) {
      categories.value = result.data.category
    }
  } catch (error) {
    console.error('Error:', error)
  } finally {
    isLoading.value = false
  }
}

const saveCategory = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/category`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(form.value)
    })
    if (response.ok) {
      closeModal()
      fetchCategories()
      Swal.fire('Berhasil', 'Kategori berhasil ditambahkan.', 'success')
    } else {
      Swal.fire('Gagal', 'Gagal menambahkan kategori.', 'error')
    }
  } catch (error) {
    console.error('Error:', error)
  }
}

const deleteCategory = async (code) => {
  const result = await Swal.fire({
    title: 'Yakin?',
    text: "Anda tidak akan dapat mengembalikan ini!",
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#d33',
    cancelButtonColor: '#3085d6',
    confirmButtonText: 'Ya, hapus!'
  })

  if (result.isConfirmed) {
    try {
      const response = await fetch(`${API_BASE_URL}/category/${code}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      })

      if (response.status === 204) {
        fetchCategories()
        Swal.fire('Terhapus!', 'Kategori telah dihapus.', 'success')
      } else {
        const result = await response.json()
        Swal.fire('Gagal', result.Message || 'Gagal menghapus kategori.', 'error')
      }
    } catch (error) {
      console.error('Error:', error)
      Swal.fire('Gagal', 'Terjadi kesalahan.', 'error')
    }
  }
}

const openModal = () => {
  form.value = { name: '', type: 'spending' }
  modalVisible.value = true
}

const closeModal = () => {
  modalVisible.value = false
}

onMounted(fetchCategories)
</script>

<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <h1 class="text-2xl font-bold">Manajemen Kategori</h1>
      <div class="flex gap-2">
        <select v-model="filterType" @change="fetchCategories" class="select select-bordered select-sm">
          <option value="all">Semua</option>
          <option value="spending">Pengeluaran</option>
          <option value="income">Pemasukan</option>
        </select>
        <button class="btn btn-primary btn-sm" @click="openModal()">+ Tambah Kategori</button>
      </div>
    </div>

    <div class="card bg-base-100 shadow-sm border border-base-300">
      <div class="overflow-x-auto">
        <table class="table">
          <thead>
            <tr>
              <th class="text-center">Nama</th>
              <th class="text-center">Tipe</th>
              <th class="text-center">Aksi</th>
            </tr>
          </thead>

          <tbody>
            <tr v-if="isLoading">
              <td colspan="3" class="text-center">Memuat...</td>
            </tr>

            <tr v-else v-for="cat in categories" :key="cat.code">
              <td>{{ cat.name }}</td>
              <td class="text-center">
                <span class="badge badge-sm"
                  :class="{ 'badge-success': cat.type == 'income', 'badge-error': cat.type == 'spending' }">
                  {{ cat.type == "income" ? "Pemasukan" : "Pengeluaran" }}
                </span>
              </td>

              <td class="text-center space-x-2">
                <button class="btn btn-ghost btn-xs text-error" @click="deleteCategory(cat.code)">Hapus</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Modal -->
    <div class="modal" :class="{ 'modal-open': modalVisible }">
      <div class="modal-box">
        <h3 class="font-bold text-lg">Tambah Kategori</h3>
        <div class="py-4 space-y-4">
          <input v-model="form.name" type="text" placeholder="Nama Kategori" class="input input-bordered w-full" />
          <select v-model="form.type" class="select select-bordered w-full">
            <option value="spending">Pengeluaran</option>
            <option value="income">Pemasukan</option>
          </select>
        </div>
        <div class="modal-action">
          <button class="btn" @click="closeModal">Batal</button>
          <button class="btn btn-primary" @click="saveCategory">Simpan</button>
        </div>
      </div>
    </div>

  </div>
</template>
