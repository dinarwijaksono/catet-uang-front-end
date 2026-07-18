<script setup>
import { ref, onMounted } from 'vue'
import { API_BASE_URL } from '../config'

const categories = ref([])
const isLoading = ref(true)
const modalVisible = ref(false)
const isEdit = ref(false)
const filterType = ref('all') // Add filter state
const form = ref({ id: null, name: '', type: 'spending' })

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
  const url = isEdit.value ? `${API_BASE_URL}/category/${form.value.id}` : `${API_BASE_URL}/category`
  const method = isEdit.value ? 'PUT' : 'POST'
  
  try {
    const response = await fetch(url, {
      method,
      headers: getAuthHeaders(),
      body: JSON.stringify(form.value)
    })
    if (response.ok) {
      closeModal()
      fetchCategories()
    }
  } catch (error) {
    console.error('Error:', error)
  }
}

const deleteCategory = async (code) => {
  if (!confirm('Yakin ingin menghapus?')) return
  try {
    const response = await fetch(`${API_BASE_URL}/category/${code}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    })
    
    if (response.status === 204) {
        fetchCategories()
    } else {
        const result = await response.json()
        alert(result.Message || 'Gagal menghapus kategori.')
    }
  } catch (error) {
    console.error('Error:', error)
  }
}

const openModal = (category = null) => {
  if (category) {
    isEdit.value = true
    form.value = { ...category }
  } else {
    isEdit.value = false
    form.value = { id: null, name: '', type: 'spending' }
  }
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
              <th>Nama</th>
              <th>Tipe</th>
              <th class="text-right">Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="isLoading">
              <td colspan="3" class="text-center">Memuat...</td>
            </tr>
            <tr v-else v-for="cat in categories" :key="cat.id">
              <td>{{ cat.name }}</td>
              <td><span class="badge badge-sm">{{ cat.type }}</span></td>
              <td class="text-right space-x-2">
                <button class="btn btn-ghost btn-xs" @click="openModal(cat)">Edit</button>
                <button class="btn btn-ghost btn-xs text-error" @click="deleteCategory(cat.code)">Hapus</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Modal -->
    <div class="modal" :class="{'modal-open': modalVisible}">
      <div class="modal-box">
        <h3 class="font-bold text-lg">{{ isEdit ? 'Edit' : 'Tambah' }} Kategori</h3>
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
