<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Swal from 'sweetalert2'

const route = useRoute()
const router = useRouter()
const date = ref(route.params.date || '2023-10-27')

const transactions = ref([])
const isLoading = ref(true)

// Simulasi data dummy tanpa paginasi
const fetchTransactionsByDate = () => {
  isLoading.value = true
  setTimeout(() => {
    transactions.value = [
      {
        transaction: { code: 'T005', date: date.value, description: 'Belanja Harian', income: 0, spending: 75000 },
        category: { name: 'Belanja' }
      },
      {
        transaction: { code: 'T006', date: date.value, description: 'Transport', income: 0, spending: 15000 },
        category: { name: 'Transportasi' }
      }
    ]
    isLoading.value = false
  }, 500)
}

const formatCurrency = (value) => {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(value)
}

onMounted(() => {
  fetchTransactionsByDate()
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
