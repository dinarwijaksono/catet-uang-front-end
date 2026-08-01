<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Swal from 'sweetalert2'

const route = useRoute()
const router = useRouter()
const categoryName = ref(route.query.name || 'Umum')

const transactions = ref([])
const isLoading = ref(true)
const currentPage = ref(1)
const lastPage = ref(3) // Simulasi 3 halaman

// Simulasi data dummy dengan paginasi
const fetchTransactionsByCategory = (page = 1) => {
  isLoading.value = true
  currentPage.value = page
  setTimeout(() => {
    transactions.value = [
      {
        transaction: { code: `T003-${page}`, date: '2026-06-10', description: `Makan Siang (Hal ${page})`, income: 0, spending: 50000 },
        category: { name: categoryName.value }
      },
      {
        transaction: { code: `T004-${page}`, date: '2026-06-12', description: `Camilan (Hal ${page})`, income: 0, spending: 20000 },
        category: { name: categoryName.value }
      }
    ]
    isLoading.value = false
  }, 500)
}

const formatCurrency = (value) => {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(value)
}

onMounted(() => {
  fetchTransactionsByCategory(1)
})
</script>

<template>
  <div class="space-y-6">
    <div class="text-sm font-semibold text-primary uppercase tracking-wider">
      Kategori: {{ categoryName }}
    </div>
    
    <div class="flex items-center justify-between">
      <h1 class="text-2xl font-bold">Detail Transaksi</h1>
      <button class="btn btn-sm" @click="router.back()">Kembali</button>
    </div>

    <div class="card bg-base-100 shadow-sm border border-base-300">
      <!-- Pagination -->
      <div class="flex justify-center items-center gap-4 p-2 border-b border-base-300">
        <div class="join">
          <button class="btn btn-xs join-item" :disabled="currentPage === 1"
            @click="fetchTransactionsByCategory(currentPage - 1)">«</button>
          <button class="btn btn-xs join-item btn-disabled text-base-content/70">halaman {{ currentPage }} dari {{ lastPage }}</button>
          <button class="btn btn-xs join-item" :disabled="currentPage === lastPage"
            @click="fetchTransactionsByCategory(currentPage + 1)">»</button>
        </div>
      </div>
      <div class="overflow-x-auto">
        <table class="table">
          <thead>
            <tr>
              <th>Tanggal</th>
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
              <td>{{ t.transaction.date }}</td>
              <td>{{ t.transaction.description }}</td>
              <td class="text-right font-mono text-success">
                {{ t.transaction.income > 0 ? formatCurrency(t.transaction.income) : '-' }}
              </td>
              <td class="text-right font-mono text-error">
                {{ t.transaction.spending > 0 ? formatCurrency(t.transaction.spending) : '-' }}
              </td>
            </tr>
            <tr v-if="!isLoading && transactions.length === 0">
              <td colspan="4" class="text-center">Tidak ada transaksi untuk kategori ini.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
