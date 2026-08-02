<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { API_BASE_URL } from '../config'
import Swal from 'sweetalert2'

const route = useRoute()
const router = useRouter()
const periodId = route.params.periodId
const period = ref(null)

const transactions = ref([])
const isLoading = ref(true)

const fetchPeriodData = async () => {
  isLoading.value = true
  try {
    const response = await fetch(`${API_BASE_URL}/period/get-by-id/${periodId}`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'api-token': localStorage.getItem('api_token')
      }
    })
    const result = await response.json()
    
    if (response.ok && result.success) {
      period.value = result.data.period
    } else {
      throw new Error(result.errors?.general?.[0] || 'Gagal mengambil data periode')
    }
  } catch (error) {
    console.error(error)
    Swal.fire({
      icon: 'error',
      title: 'Oops...',
      text: error.message || 'Terjadi kesalahan saat mengambil data periode.'
    }).then(() => {
        router.push('/reports')
    })
  } finally {
    isLoading.value = false
  }
}

const fetchTransactionsByPeriod = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/transaction/get-by-period/${periodId}`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'api-token': localStorage.getItem('api_token')
      }
    })
    const result = await response.json()
    
    if (response.ok && result.success) {
        // Asumsi data respons berupa array di transaction_list
        transactions.value = result.data.transaction_list || []
    } else {
        throw new Error('Gagal mengambil data transaksi periode')
    }
  } catch (error) {
    console.error(error)
    Swal.fire({
      icon: 'error',
      title: 'Oops...',
      text: 'Terjadi kesalahan saat mengambil data transaksi.'
    })
  }
}

const formatCurrency = (value) => {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(value)
}

onMounted(() => {
  if (periodId) {
    fetchPeriodData()
    fetchTransactionsByPeriod()
  } else {
    router.push('/reports')
  }
})
// ... (Bagian akhir script tetap sama)
</script>

<template>
  <div class="space-y-6">
    <div class="text-sm font-semibold text-primary uppercase tracking-wider">
      Periode: {{ period ? period.period_name : 'Memuat...' }}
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
              <th>Tanggal</th>
              <th>Kategori</th>
              <th>Deskripsi</th>
              <th class="text-right">Pemasukan</th>
              <th class="text-right">Pengeluaran</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="isLoading">
              <td colspan="5" class="text-center">Memuat...</td>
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
            </tr>
            <tr v-if="!isLoading && transactions.length === 0">
              <td colspan="5" class="text-center">Tidak ada transaksi di periode ini.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
