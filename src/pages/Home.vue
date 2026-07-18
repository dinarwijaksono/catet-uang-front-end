<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()

const stats = [
  { label: 'Total Saldo', value: 'Rp 5.250.000', icon: '💰', color: 'text-primary' },
  { label: 'Pemasukan (Bulan ini)', value: 'Rp 3.000.000', icon: '📈', color: 'text-success' },
  { label: 'Pengeluaran (Bulan ini)', value: 'Rp 1.250.000', icon: '📉', color: 'text-error' },
]

const recentTransactions = [
  { id: 1, date: '2023-10-27', category: 'Makanan', amount: 'Rp 50.000', type: 'expense' },
  { id: 2, date: '2023-10-26', category: 'Gaji', amount: 'Rp 3.000.000', type: 'income' },
  { id: 3, date: '2023-10-25', category: 'Transportasi', amount: 'Rp 20.000', type: 'expense' },
  { id: 4, date: '2023-10-24', category: 'Hiburan', amount: 'Rp 100.000', type: 'expense' },
]
</script>

<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex justify-between items-center">
      <div>
        <h1 class="text-2xl font-bold">Ringkasan Keuangan</h1>
        <p class="text-base-content/60">Selamat datang kembali! Berikut adalah status keuangan Anda.</p>
      </div>
      <button class="btn btn-primary">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-5 h-5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
        </svg>
        Tambah Transaksi
      </button>
    </div>

    <!-- Stats -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div v-for="stat in stats" :key="stat.label" class="stat bg-base-100 shadow-sm rounded-box border border-base-300">
        <div class="stat-figure" :class="stat.color">
          <span class="text-3xl">{{ stat.icon }}</span>
        </div>
        <div class="stat-title">{{ stat.label }}</div>
        <div class="stat-value text-2xl" :class="stat.color">{{ stat.value }}</div>
        <div class="stat-desc">21% more than last month</div>
      </div>
    </div>

    <!-- Recent Transactions -->
    <div class="card bg-base-100 shadow-sm border border-base-300">
      <div class="card-body p-0">
        <div class="flex justify-between items-center px-6 py-4 border-b border-base-300">
          <h2 class="card-title text-lg">Transaksi Terakhir</h2>
          <button class="btn btn-ghost btn-sm">Lihat Semua</button>
        </div>
        <div class="overflow-x-auto">
          <table class="table table-zebra">
            <thead>
              <tr>
                <th>Tanggal</th>
                <th>Kategori</th>
                <th>Jumlah</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="tx in recentTransactions" :key="tx.id">
                <td>{{ tx.date }}</td>
                <td>{{ tx.category }}</td>
                <td :class="tx.type === 'income' ? 'text-success font-semibold' : 'text-error font-semibold'">
                  {{ tx.type === 'income' ? '+' : '-' }} {{ tx.amount }}
                </td>
                <td>
                  <div class="badge badge-sm" :class="tx.type === 'income' ? 'badge-success' : 'badge-error'">
                    {{ tx.type === 'income' ? 'Masuk' : 'Keluar' }}
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>