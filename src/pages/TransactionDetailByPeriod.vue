<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { API_BASE_URL } from '../config'
import Swal from 'sweetalert2'

const route = useRoute()
const router = useRouter()
const periodId = route.params.periodId
const periodName = ref('')

const transactions = ref([])
const isLoading = ref(true)

const getAuthHeaders = () => ({
  'Accept': 'application/json',
  'Content-Type': 'application/json',
  'api-token': localStorage.getItem('api_token')
})

// TODO: Sesuaikan endpoint ini dengan API yang benar untuk mengambil detail transaksi per periode
const fetchTransactionsByPeriod = () => {
  isLoading.value = true
  // Simulasi data dummy
  setTimeout(() => {
    periodName.value = 'Juni 2026'
    transactions.value = [
      {
        transaction: { code: 'T001', date: '2026-06-01', description: 'Gaji Bulanan', income: 5000000, spending: 0 },
        category: { name: 'Gaji' }
      },
      {
        transaction: { code: 'T002', date: '2026-06-05', description: 'Makan Siang', income: 0, spending: 50000 },
        category: { name: 'Makanan' }
      }
    ]
    isLoading.value = false
  }, 500)
}

const formatCurrency = (value) => {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(value)
}

onMounted(() => {
  if (periodId) {
    fetchTransactionsByPeriod()
  } else {
    router.push('/reports')
  }
})
</script>

<template>
  <div class="space-y-6">
    <div class="text-sm font-semibold text-primary uppercase tracking-wider">
      Periode: {{ periodName || 'Memuat...' }}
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
