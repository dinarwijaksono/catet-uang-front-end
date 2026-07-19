<script setup>
import { ref, onMounted, computed } from 'vue'
import { API_BASE_URL } from '../config'
import Swal from 'sweetalert2'

const transactions = ref([])
const categories = ref([])
const isLoading = ref(true)
const modalVisible = ref(false)

const currentPage = ref(1)
const lastPage = ref(1)

const form = ref({
  category_code: '',
  nominal: '',
  date: new Date().toISOString().split('T')[0],
  description: '',
  type: 'spending'
})

const filteredCategories = computed(() => {
  return categories.value.filter(cat => cat.type === form.value.type)
})

const getAuthHeaders = () => ({
  'Accept': 'application/json',
  'Content-Type': 'application/json',
  'api-token': localStorage.getItem('api_token')
})

const fetchTransactions = async (page = 1) => {
  isLoading.value = true
  try {
    const response = await fetch(`${API_BASE_URL}/transaction/get-all-paging/${page}`, {
      headers: getAuthHeaders()
    })
    const result = await response.json()
    if (response.ok) {
      transactions.value = result.data.transaction_list
      currentPage.value = result.data.current_page
      lastPage.value = result.data.total_page
    }
  } catch (error) {
    console.error('Error:', error)
  } finally {
    isLoading.value = false
  }
}

const fetchCategories = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/category/get-all`, {
      headers: getAuthHeaders()
    })
    const result = await response.json()
    if (response.ok) {
      categories.value = result.data.category
    }
  } catch (error) {
    console.error('Error:', error)
  }
}

const saveTransaction = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/transaction`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({
        date: form.value.date,
        category: form.value.category_code,
        type: form.value.type,
        value: Number(form.value.nominal),
        description: form.value.description
      })
    })
    if (response.ok) {
      closeModal()
      fetchTransactions(1)
      Swal.fire('Berhasil', 'Transaksi berhasil ditambahkan.', 'success')
    } else {
      Swal.fire('Gagal', 'Gagal menambahkan transaksi.', 'error')
    }
  } catch (error) {
    console.error('Error:', error)
  }
}

const openModal = () => {
  form.value = {
    category_code: '',
    nominal: '',
    date: new Date().toISOString().split('T')[0],
    description: '',
    type: 'spending'
  }
  modalVisible.value = true
}

const closeModal = () => {
  modalVisible.value = false
}

const formatCurrency = (value) => {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(value)
}

const deleteTransaction = async (code) => {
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
      const response = await fetch(`${API_BASE_URL}/transaction/${code}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      })
      if (response.ok) {
        fetchTransactions(currentPage.value)
        Swal.fire('Terhapus!', 'Transaksi telah dihapus.', 'success')
      } else {
        Swal.fire('Gagal', 'Gagal menghapus transaksi.', 'error')
      }
    } catch (error) {
      console.error('Error:', error)
    }
  }
}

onMounted(() => {
  fetchTransactions(1)
  fetchCategories()
})
</script>

<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <h1 class="text-2xl font-bold">Data Transaksi</h1>
      <button class="btn btn-primary btn-sm" @click="openModal">+ Tambah Transaksi</button>
    </div>

    <div class="card bg-base-100 shadow-sm border border-base-300">
      <!-- Pagination -->
      <div class="flex justify-end items-center gap-2 p-2 border-b border-base-300">
        <span class="text-xs">{{ currentPage }} dari {{ lastPage }}</span>
        <div class="join">
          <button class="btn btn-xs join-item" :disabled="currentPage === 1"
            @click="fetchTransactions(currentPage - 1)">«</button>
          <button class="btn btn-xs join-item" :disabled="currentPage === lastPage"
            @click="fetchTransactions(currentPage + 1)">»</button>
        </div>
      </div>
      <div class="overflow-x-auto">
        <table class="table">
          <thead>
            <tr>
              <th>Tanggal</th>
              <th>Kategori</th>
              <th>Deskripsi</th>
              <th class="text-right">Pemasukan</th>
              <th class="text-right">Pengeluaran</th>
              <th class="text-center">Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="isLoading">
              <td colspan="6" class="text-center">Memuat...</td>
            </tr>
            <tr v-else v-for="t in transactions" :key="t.transaction.code">
              <td>{{ t.transaction.date }}</td>
              <td>{{ t.category.name }}</td>
              <td>{{ t.transaction.description }}</td>
              <td class="text-right font-mono text-success">
                {{ t.transaction.income > 0 ? formatCurrency(t.transaction.income) : '-' }}
              </td>
              <td class="text-right font-mono text-error">
                {{ t.transaction.spending > 0 ? formatCurrency(t.transaction.spending) : '-' }}
              </td>
              <td class="text-center space-x-2">
                <button class="btn btn-error btn-outline btn-xs"
                  @click="deleteTransaction(t.transaction.code)">Hapus</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Modal -->
    <div class="modal" :class="{ 'modal-open': modalVisible }">
      <div class="modal-box">
        <h3 class="font-bold text-lg">Tambah Transaksi</h3>
        <div class="py-4 space-y-4">
          <div class="form-control">
            <label class="label">Tanggal</label>
            <input v-model="form.date" type="date" class="input input-bordered w-full" />
          </div>

          <div class="form-control">
            <label class="label">Tipe Transaksi</label>
            <div class="join w-full">
              <button class="btn join-item w-1/2" :class="{ 'btn-primary': form.type === 'income' }"
                @click="form.type = 'income'; form.category_code = ''">Pemasukan</button>
              <button class="btn join-item w-1/2" :class="{ 'btn-primary': form.type === 'spending' }"
                @click="form.type = 'spending'; form.category_code = ''">Pengeluaran</button>
            </div>
          </div>

          <div class="form-control">
            <label class="label">Kategori</label>
            <select v-model="form.category_code" class="select select-bordered w-full">
              <option disabled value="">Pilih Kategori</option>
              <option v-for="cat in filteredCategories" :key="cat.code" :value="cat.code">
                {{ cat.name }}
              </option>
            </select>
          </div>

          <div class="form-control">
            <label class="label">Deskripsi</label>
            <input v-model="form.description" type="text" placeholder="Deskripsi" class="input input-bordered w-full" />
          </div>

          <div class="form-control">
            <label class="label">Nilai</label>
            <input v-model="form.nominal" type="number" placeholder="Nominal" class="input input-bordered w-full" />
          </div>
        </div>
        <div class="modal-action">
          <button class="btn" @click="closeModal">Batal</button>
          <button class="btn btn-primary" @click="saveTransaction">Simpan</button>
        </div>
      </div>
    </div>
  </div>
</template>
