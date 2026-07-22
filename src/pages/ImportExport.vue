<script setup>
import { ref } from 'vue'
import { API_BASE_URL } from '../config'
import Swal from 'sweetalert2'

// Dummy data for testing
const uploadedFiles = ref([
    { name: 'data_januari.xlsx', generated: true, status: 'Completed' },
    { name: 'data_februari.xlsx', generated: false, status: 'Pending' },
])

const isDownloading = ref(false)
const isUploading = ref(false)
const fileInput = ref(null)

// UI Placeholder - Logic to be implemented later
const exportData = () => console.log('Export triggered')

const downloadTemplate = async () => {
  const token = localStorage.getItem('api_token')
  if (!token) {
    Swal.fire('Gagal', 'Sesi Anda telah berakhir. Silakan login kembali.', 'error')
    return
  }

  isDownloading.value = true
  
  try {
    const response = await fetch(`${API_BASE_URL}/file/csv-format-download`, {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'api-token': token
      }
    })

    if (response.ok) {
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', 'template_transaksi.csv')
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
      
      Swal.fire({
        title: 'Berhasil',
        text: 'Format CSV berhasil diunduh.',
        icon: 'success',
        timer: 1500,
        showConfirmButton: false
      })
    } else {
      let errorMessage = 'Gagal mengunduh format CSV.'
      try {
        const result = await response.json()
        errorMessage = result.Message || errorMessage
      } catch (e) {
        // Abaikan jika bukan JSON
      }
      Swal.fire('Gagal', errorMessage, 'error')
    }
  } catch (error) {
    console.error('Download template error:', error)
    Swal.fire('Gagal', 'Terjadi kesalahan koneksi saat mengunduh template.', 'error')
  } finally {
    isDownloading.value = false
  }
}

const handleFileUpload = async () => {
  const file = fileInput.value?.files?.[0]
  if (!file) {
    Swal.fire('Perhatian', 'Silakan pilih file CSV terlebih dahulu.', 'warning')
    return
  }

  const token = localStorage.getItem('api_token')
  if (!token) {
    Swal.fire('Gagal', 'Sesi Anda telah berakhir. Silakan login kembali.', 'error')
    return
  }

  const formData = new FormData()
  formData.append('file', file)

  isUploading.value = true
  
  try {
    const response = await fetch(`${API_BASE_URL}/file/csv-upload`, {
      method: 'POST',
      headers: {
        'api-token': token
        // Catatan: Jangan set Content-Type secara manual saat menggunakan FormData
      },
      body: formData
    })

    const result = await response.json()

    if (response.status === 201) {
      Swal.fire('Berhasil', result.Message || 'File berhasil diupload.', 'success')
      // Reset input
      if (fileInput.value) fileInput.value.value = ''
    } else if (response.status === 422) {
      const errorMessage = result.errors?.file || result.Message || 'Data file tidak valid.'
      Swal.fire('Gagal', errorMessage, 'error')
    } else if (response.status === 401) {
      Swal.fire('Gagal', 'Token tidak valid.', 'error')
    } else {
      Swal.fire('Gagal', result.Message || 'Terjadi kesalahan saat upload.', 'error')
    }
  } catch (error) {
    console.error('Upload error:', error)
    Swal.fire('Gagal', 'Terjadi kesalahan koneksi saat upload.', 'error')
  } finally {
    isUploading.value = false
  }
}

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
          <p class="text-sm text-base-content/70">Pilih file CSV untuk mengimpor transaksi.</p>
          <input type="file" ref="fileInput" accept=".csv" class="file-input file-input-bordered w-full" />
          <div class="flex gap-2 mt-4">
            <button class="btn btn-outline" :disabled="isDownloading" @click="downloadTemplate">
              <span v-if="isDownloading" class="loading loading-spinner loading-xs"></span>
              {{ isDownloading ? 'Mengunduh...' : 'Download Template' }}
            </button>
            <button class="btn btn-primary flex-grow" :disabled="isUploading" @click="handleFileUpload">
              <span v-if="isUploading" class="loading loading-spinner loading-xs"></span>
              {{ isUploading ? 'Mengupload...' : 'Import' }}
            </button>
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
