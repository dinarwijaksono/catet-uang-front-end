<script setup>
import { ref, onMounted, computed } from 'vue'
import { API_BASE_URL } from '../config'
import Swal from 'sweetalert2'

const reportData = ref(null)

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
            text: 'Terjadi kesalahan saat mengambil data laporan.'
        })
    } finally {
        isLoading.value = false
    }
}
const monthlyReports = ref([])

const fetchMonthlyReports = async () => {
    try {
        const response = await fetch(`${API_BASE_URL}/report/total-income-spending-every-period`, {
            method: 'GET',
            headers: {
                'api-token': localStorage.getItem('api_token')
            }
        })
        const result = await response.json()

        if (result.success) {
            monthlyReports.value = result.data
        } else {
            throw new Error('Gagal mengambil data laporan bulanan')
        }
    } catch (error) {
        console.error(error)
        Swal.fire({
            icon: 'error',
            title: 'Oops...',
            text: 'Terjadi kesalahan saat mengambil data laporan bulanan.'
        })
    }
}

const categoricalReports = ref([
    { 
        period: 'Januari 2026', 
        data: [
            { name: 'Gaji', income: 5000000, spending: 0 }, 
            { name: 'Makan', income: 0, spending: 1000000 }, 
            { name: 'Transport', income: 0, spending: 2000000 }
        ] 
    },
    { 
        period: 'Februari 2026', 
        data: [
            { name: 'Gaji', income: 6000000, spending: 0 }, 
            { name: 'Makan', income: 0, spending: 1500000 }, 
            { name: 'Internet', income: 0, spending: 1000000 }
        ] 
    },
])

const selectedPeriod = ref('Januari 2026')

const filteredCategoricalData = computed(() => {
    const periodData = categoricalReports.value.find(item => item.period === selectedPeriod.value)
    return periodData ? periodData.data : []
})

const totals = computed(() => {
    return filteredCategoricalData.value.reduce((acc, curr) => {
        acc.income += curr.income
        acc.spending += curr.spending
        return acc
    }, { income: 0, spending: 0 })
})

const isLoading = ref(false)

const formatCurrency = (value) => {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(value)
}

onMounted(() => {
    fetchReport(),
    fetchMonthlyReports()
})
</script>

<template>
  <div class="space-y-6">
    <h1 class="text-2xl font-bold">Laporan Keuangan</h1>

    <div v-if="isLoading" class="text-center">Memuat data...</div>

    <div v-else-if="reportData" class="space-y-6">
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div class="card bg-base-100 shadow-sm border border-base-300 p-6">
          <div class="text-sm text-base-content/70">Total Pemasukan</div>
          <div class="text-2xl font-bold text-success">{{ formatCurrency(reportData.total_income) }}</div>
        </div>
        <div class="card bg-base-100 shadow-sm border border-base-300 p-6">
          <div class="text-sm text-base-content/70">Total Pengeluaran</div>
          <div class="text-2xl font-bold text-error">{{ formatCurrency(reportData.total_spending) }}</div>
        </div>
        <div class="card bg-base-100 shadow-sm border border-base-300 p-6">
          <div class="text-sm text-base-content/70">Saldo</div>
          <div class="text-2xl font-bold" :class="reportData.balance >= 0 ? 'text-primary' : 'text-error'">
            {{ formatCurrency(reportData.balance) }}
          </div>
        </div>
      </div>

      <!-- Monthly Breakdown -->
      <div class="card bg-base-100 shadow-sm border border-base-300">
        <div class="card-body">
          <h2 class="card-title text-lg font-bold mb-4">Rincian Bulanan</h2>
          <div class="overflow-x-auto">
            <table class="table">
              <thead>
                <tr>
                  <th>Periode</th>
                  <th class="text-right">Pemasukan</th>
                  <th class="text-right">Pengeluaran</th>
                  <th class="text-center">Aksi</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="item in monthlyReports" :key="item.period.id">
                  <td>{{ item.period.period_name }}</td>
                  <td class="text-right text-success">{{ formatCurrency(item.total_income) }}</td>
                  <td class="text-right text-error">{{ formatCurrency(item.total_spending) }}</td>
                  <td class="text-center">
                    <button class="btn btn-ghost btn-xs">Detail</button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Categorical Breakdown -->
      <div class="card bg-base-100 shadow-sm border border-base-300">
        <div class="card-body">
            <div class="flex items-center justify-between mb-4">
                <h2 class="card-title text-lg font-bold">Rincian Per Kategori</h2>
                <div class="flex gap-2">
                    <select v-model="selectedPeriod" class="select select-bordered select-sm">
                        <option v-for="item in categoricalReports" :key="item.period" :value="item.period">{{ item.period }}</option>
                    </select>
                    <button class="btn btn-primary btn-sm">Cari</button>
                </div>
            </div>
          <div class="overflow-x-auto">
            <table class="table">
              <thead>
                <tr>
                  <th>Kategori</th>
                  <th class="text-right">Pemasukan</th>
                  <th class="text-right">Pengeluaran</th>
                  <th class="text-center">Aksi</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="item in filteredCategoricalData" :key="item.name">
                  <td>{{ item.name }}</td>
                  <td class="text-right text-success">{{ formatCurrency(item.income) }}</td>
                  <td class="text-right text-error">{{ formatCurrency(item.spending) }}</td>
                  <td class="text-center">
                    <button class="btn btn-ghost btn-xs">Detail</button>
                  </td>
                </tr>
                <tr v-if="filteredCategoricalData.length === 0">
                    <td colspan="4" class="text-center">Tidak ada data untuk periode ini</td>
                </tr>
              </tbody>
              <tfoot v-if="filteredCategoricalData.length > 0" class="font-bold border-t border-base-300">
                <tr>
                    <td>Total</td>
                    <td class="text-right text-success">{{ formatCurrency(totals.income) }}</td>
                    <td class="text-right text-error">{{ formatCurrency(totals.spending) }}</td>
                    <td></td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
