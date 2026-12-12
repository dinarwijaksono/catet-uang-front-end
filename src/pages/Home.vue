<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { API_BASE_URL } from '../config'
import Swal from 'sweetalert2'

const router = useRouter()
const isLoading = ref(true)
const reportData = ref({
  total_income: 0,
  total_spending: 0,
  balance: 0
})

const formatCurrency = (value) => {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(value)
}

const fetchReport = async () => {
    isLoading.value = true
    try {
        const response = await fetch(`${API_BASE_URL}/report/total-income-spending`, {
            method: 'GET',
            headers: {
                'api-token': localStorage.getItem('api_token')
            }
        })
        const result = await response.json()
        
        if (result.success) {
            reportData.value = {
                total_income: result.data.total_income,
                total_spending: result.data.total_spending,
                balance: result.data.total_income - result.data.total_spending
            }
        } else {
            throw new Error('Gagal mengambil data laporan')
        }
    } catch (error) {
        console.error(error)
        Swal.fire({
            icon: 'error',
            title: 'Oops...',
            text: 'Terjadi kesalahan saat mengambil data statistik.'
        })

        localStorage.removeItem('api_token');
        localStorage.removeItem('user');
        router.push('login');
    } finally {
        isLoading.value = false
    }
}

const stats = [
  { label: 'Pemasukan (Total)', value: () => formatCurrency(reportData.value.total_income), icon: '📈', color: 'text-success' },
  { label: 'Pengeluaran (Total)', value: () => formatCurrency(reportData.value.total_spending), icon: '📉', color: 'text-error' },
  { label: 'Total Saldo', value: () => formatCurrency(reportData.value.balance), icon: '💰', color: 'text-primary' }
]

const recentTransactions = ref([])
const currentPage = ref(1)
const totalPages = ref(1)
const isLoadingTransactions = ref(true)

const fetchTransactions = async (page) => {
    isLoadingTransactions.value = true
    try {
        const response = await fetch(`${API_BASE_URL}/transaction/summary-each-date/${page}`, {
            method: 'GET',
            headers: {
                'api-token': localStorage.getItem('api_token')
            }
        })
        const result = await response.json()
        
        if (result.success) {
            recentTransactions.value = result.data.summary || []
            currentPage.value = result.data.current_page || page
            totalPages.value = result.data.total_page || 1
        } else {
            throw new Error('Gagal mengambil data transaksi')
        }
    } catch (error) {
        console.error(error)
        Swal.fire({
            icon: 'error',
            title: 'Oops...',
            text: 'Terjadi kesalahan saat mengambil data transaksi.'
        })
    } finally {
        isLoadingTransactions.value = false
    }
}

onMounted(() => {
    fetchReport()
    fetchTransactions(currentPage.value)
})

watch(currentPage, (newPage) => {
    fetchTransactions(newPage)
})
</script>

<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex justify-between items-center">
      <div>
        <h1 class="text-2xl font-bold">Ringkasan Keuangan</h1>
        <p class="text-base-content/60">Selamat datang kembali! Berikut adalah status keuangan Anda.</p>
      </div>
    </div>

    <!-- Stats -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4" v-if="!isLoading">
      <div v-for="stat in stats" :key="stat.label" class="stat bg-base-100 shadow-sm rounded-box border border-base-300">
        <div class="stat-title">{{ stat.label }}</div>
        <div class="stat-value text-2xl" :class="stat.color">{{ stat.value() }}</div>
      </div>
    </div>
    <div v-else class="text-center p-4">Memuat statistik...</div>


    <!-- Recent Transactions -->
    <div class="card bg-base-100 shadow-sm border border-base-300">
      <div class="card-body p-0">
        <div class="px-6 py-4 border-b border-base-300">
          <h2 class="card-title text-lg">Transaksi Terakhir</h2>
        </div>
        
        <!-- Pagination -->
        <div class="flex justify-center items-center gap-4 p-2 border-b border-base-300">
          <div class="join">
            <button class="btn btn-xs join-item" :disabled="currentPage === 1"
              @click="currentPage--">«</button>
            <button class="btn btn-xs join-item btn-disabled text-base-content/70">halaman {{ currentPage }} dari {{ totalPages }}</button>
            <button class="btn btn-xs join-item" :disabled="currentPage >= totalPages"
              @click="currentPage++">»</button>
          </div>
        </div>

        <div v-if="isLoadingTransactions" class="text-center p-6 text-base-content/60">
          Memuat data transaksi...
        </div>
        <div v-else class="overflow-x-auto">
          <table class="table table-zebra" v-if="recentTransactions.length > 0">
            <thead>
              <tr>
                <th>Tanggal</th>
                <th class="text-right">Pemasukan</th>
                <th class="text-right">Pengeluaran</th>
                <th class="text-center">Aksi</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="tx in recentTransactions" :key="tx.date">
                <td>{{ tx.date }}</td>
                <td class="text-right text-success font-semibold">
                  {{ tx.total_income > 0 ? formatCurrency(tx.total_income) : '-' }}
                </td>
                <td class="text-right text-error font-semibold">
                  {{ tx.total_spending > 0 ? formatCurrency(tx.total_spending) : '-' }}
                </td>
                <td class="text-center">
                    <RouterLink :to="`/reports/detail-date/${tx.date}`" class="btn btn-ghost btn-xs">Detail</RouterLink>
                </td>
              </tr>
            </tbody>
          </table>
          <div v-else class="text-center p-6 text-base-content/60">
            Tidak ada data transaksi.
          </div>
        </div>
      </div>
    </div>
  </div>
</template>