<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { API_BASE_URL } from '../config'
import Swal from 'sweetalert2'

const route = useRoute()
const router = useRouter()
const date = ref(route.params.date || '')

const transactions = ref([])
const isLoading = ref(true)

const fetchTransactionsByDate = async () => {
  isLoading.value = true
  try {
    const response = await fetch(`${API_BASE_URL}/transaction/get-by-date/${date.value}`, {
      method: 'GET',
      headers: {
        'api-token': localStorage.getItem('api_token'),
        'Accept': 'application/json'
      }
    })
    const result = await response.json()
    
    if (response.ok && result.success) {
      transactions.value = Object.values(result.data.transaction_list || {})
    } else {
      throw new Error(result.errors?.general?.[0] || 'Gagal mengambil detail transaksi')
    }
  } catch (error) {
    console.error(error)
    Swal.fire({
      icon: 'error',
      title: 'Oops...',
      text: error.message || 'Terjadi kesalahan saat mengambil detail transaksi.'
    })
  } finally {
    isLoading.value = false
  }
}

const formatCurrency = (value) => {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(value)
}

onMounted(() => {
  if (date.value) {
    fetchTransactionsByDate()
  } else {
    isLoading.value = false
    Swal.fire({
      icon: 'error',
      title: 'Oops...',
      text: 'Tanggal tidak valid.'
    })
  }
})
</script>

<template>
  <div class="space-y-6">
    <div class="text-sm font-semibold text-primary uppercase tracking-wider">
      Tanggal: {{ date }}
    </div>
    
    <div class="flex items-center justify-between">
      <h1 class="text-2xl font-bold">Detail Transaksi</h1>
      <button class="btn btn-sm" @click="router.back()">Kembali</button>
    </div>

    <div class="card bg-base-100 shadow-sm border border-base-300">
      <div class="overflow-x-auto">
        <table class="table">
          <thead>
            <tr>
              <th>Kategori</th>
              <th>Deskripsi</th>
              <th class="text-right">Pemasukan</th>
              <th class="text-right">Pengeluaran</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="isLoading">
              <td colspan="4" class="text-center">Memuat...</td>
            </tr>
            <tr v-else v-for="t in transactions" :key="t.transaction.code">
              <td>{{ t.category.name }}</td>
              <td>{{ t.transaction.description }}</td>
              <td class="text-right font-mono text-success">
                {{ t.transaction.income > 0 ? formatCurrency(t.transaction.income) : '-' }}
              </td>
              <td class="text-right font-mono text-error">
                {{ t.transaction.spending > 0 ? formatCurrency(t.transaction.spending) : '-' }}
              </td>
            </tr>
            <tr v-if="!isLoading && transactions.length === 0">
              <td colspan="4" class="text-center">Tidak ada transaksi untuk tanggal ini.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
