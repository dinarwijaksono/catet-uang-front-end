<script setup>
import { ref } from 'vue'

// Dummy data for testing
const uploadedFiles = ref([
    { name: 'data_januari.xlsx', generated: true, status: 'Completed' },
    { name: 'data_februari.xlsx', generated: false, status: 'Pending' },
])

// UI Placeholder - Logic to be implemented later
const importData = () => console.log('Import triggered')
const exportData = () => console.log('Export triggered')
const downloadTemplate = () => console.log('Download template triggered')
const generateFile = (fileName) => console.log('Generate triggered for:', fileName)
</script>

<template>
  <div class="space-y-6">
    <h1 class="text-2xl font-bold">Import & Export Data</h1>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <!-- Upload Section -->
      <div class="card bg-base-100 shadow-sm border border-base-300">
        <div class="card-body">
          <h2 class="card-title text-lg font-bold">Upload File</h2>
          <p class="text-sm text-base-content/70">Pilih file Excel untuk mengimpor transaksi.</p>
          <input type="file" class="file-input file-input-bordered w-full" />
          <div class="flex gap-2 mt-4">
            <button class="btn btn-outline" @click="downloadTemplate">Download Template</button>
            <button class="btn btn-primary flex-grow" @click="importData">Import</button>
          </div>
        </div>
      </div>

      <!-- Export Section -->
      <div class="card bg-base-100 shadow-sm border border-base-300">
        <div class="card-body">
          <h2 class="card-title text-lg font-bold">Export Data</h2>
          <p class="text-sm text-base-content/70">Unduh seluruh data transaksi dalam format Excel.</p>
          <div class="card-actions justify-end mt-4">
            <button class="btn btn-secondary" @click="exportData">Export</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Uploaded Files Section -->
    <div class="card bg-base-100 shadow-sm border border-base-300">
      <div class="card-body">
        <h2 class="card-title text-lg font-bold mb-4">Daftar File Terupload</h2>
        <div class="overflow-x-auto">
          <table class="table w-full">
            <thead>
              <tr>
                <th>Nama File</th>
                <th>Status Generate</th>
                <th>Status</th>
                <th class="text-center">Aksi</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="file in uploadedFiles" :key="file.name">
                <td>{{ file.name }}</td>
                <td>
                    <span class="badge" :class="file.generated ? 'badge-success' : 'badge-warning'">
                        {{ file.generated ? 'Sudah' : 'Belum' }}
                    </span>
                </td>
                <td>{{ file.status }}</td>
                <td class="text-center">
                    <button class="btn btn-primary btn-xs" :disabled="file.generated" @click="generateFile(file.name)">Generate</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>
