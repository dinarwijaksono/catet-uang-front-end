<script setup>
import { ref, onMounted } from 'vue'
import { API_BASE_URL } from '../config'
import Swal from 'sweetalert2'

const uploadedFiles = ref([])
const isLoadingFiles = ref(false)
const isDownloading = ref(false)
const isUploading = ref(false)
const fileInput = ref(null)

const fetchFiles = async () => {
  const token = localStorage.getItem('api_token')
  if (!token) return

  isLoadingFiles.value = true
  try {
    const response = await fetch(`${API_BASE_URL}/file/get-all`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'api-token': token
      }
    })

    const result = await response.json()
    if (response.ok && result.success) {
      uploadedFiles.value = result.data.file
    } else {
      console.error('Failed to fetch files:', result.message)
    }
  } catch (error) {
    console.error('Fetch files error:', error)
  } finally {
    isLoadingFiles.value = false
  }
}

onMounted(fetchFiles)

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
        errorMessage = result.message || errorMessage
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
      },
      body: formData
    })

    const result = await response.json()

    if (response.status === 201) {
      Swal.fire('Berhasil', result.message || 'File berhasil diupload.', 'success')
      // Reset input
      if (fileInput.value) fileInput.value.value = ''
      fetchFiles() // Refresh daftar file
    } else if (response.status === 422) {
      const errorMessage = result.errors?.file[0] || result.message || 'Data file tidak valid.'
      Swal.fire('Gagal', errorMessage, 'error')
    } else if (response.status === 401) {
      Swal.fire('Gagal', 'Token tidak valid.', 'error')
    } else {
      Swal.fire('Gagal', result.message || 'Terjadi kesalahan saat upload.', 'error')
    }
  } catch (error) {
    console.error('Upload error:', error)
    Swal.fire('Gagal', 'Terjadi kesalahan koneksi saat upload.', 'error')
  } finally {
    isUploading.value = false
  }
}

const isGenerating = ref(false)

const generateFile = async (idFile) => {
  const token = localStorage.getItem('api_token')
  if (!token) {
    Swal.fire('Gagal', 'Sesi Anda telah berakhir. Silakan login kembali.', 'error')
    return
  }

  const result = await Swal.fire({
    title: 'Konfirmasi',
    text: `Yakin ingin memproses file?`,
    icon: 'question',
    showCancelButton: true,
    confirmButtonText: 'Ya, Proses',
    cancelButtonText: 'Batal'
  })

  if (!result.isConfirmed) return

  isGenerating.value = true

  try {
    const response = await fetch(`${API_BASE_URL}/file/csv-generate/${idFile}`, {
      method: 'PATCH',
      headers: {
        'Accept': 'application/json',
        'api-token': token
      }
    })

    const result = await response.json()

    if (response.ok && result.success) {
      Swal.fire('Berhasil', result.message || 'File berhasil digenerate.', 'success')
      fetchFiles() // Refresh daftar file
    } else {
      let errorMessage = 'Gagal memproses file.'
      if (result.errors && Array.isArray(result.errors)) {
        errorMessage = result.errors.map(err => Object.values(err)[0]).join('\n')
      } else {
        errorMessage = result.message || errorMessage
      }
      Swal.fire('Gagal', errorMessage, 'error')
    }
  } catch (error) {
    console.error('Generate error:', error)
    Swal.fire('Gagal', 'Terjadi kesalahan koneksi saat generate file.', 'error')
  } finally {
    isGenerating.value = false
  }
}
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
            <button class="btn btn-secondary" disabled>Fitur Segera Hadir</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Uploaded Files Section -->
    <div class="card bg-base-100 shadow-sm border border-base-300">
      <div class="card-body">
        <h2 class="card-title text-lg font-bold mb-4">Daftar File Terupload</h2>
        <div v-if="isLoadingFiles" class="text-center py-4">Memuat data...</div>
        <div v-else class="overflow-x-auto">
          <table class="table w-full">
            <thead>
              <tr>
                <th>Nama File</th>
                <th class="text-center">Status</th>
                <th class="text-center">Keterangan</th>
                <th class="text-center">Dibuat Pada</th>
                <th class="text-center">Aksi</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="file in uploadedFiles" :key="file.file_name">
                <td>{{ file.original_name }}</td>
                <td class="text-center">
                  <span class="badge badge-sm" :class="file.is_generate ? 'badge-success' : 'badge-warning'">
                    {{ file.is_generate ? 'Sudah' : 'Belum' }}
                  </span>
                </td>

                <td>{{ file.message }}</td>

                <td>{{ file.created_at }}</td>
                <td class="text-center">
                  <button class="btn btn-primary btn-xs" :disabled="file.is_generate || isGenerating"
                    @click="generateFile(file.id)">
                    <span v-if="isGenerating" class="loading loading-spinner loading-xs"></span>
                    {{ isGenerating ? '...' : 'Generate' }}
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>
