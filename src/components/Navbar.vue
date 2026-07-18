<script setup>
import { useRouter } from 'vue-router';
import { API_BASE_URL } from '../config';

const router = useRouter();

const handleLogout = async () => {
  const token = localStorage.getItem('api_token');
  
  try {
    if (token) {
      await fetch(`${API_BASE_URL}/logout`, {
        method: 'DELETE',
        headers: {
          'Accept': 'application/json',
          'api-token': token
        }
      });
    }
  } catch (error) {
    console.error('Logout error:', error);
  } finally {
    // Selalu hapus data lokal dan redirect ke login, 
    // terlepas dari apakah API berhasil atau tidak (untuk keamanan user)
    localStorage.removeItem('api_token');
    localStorage.removeItem('user');
    router.push('/login');
  }
};
</script>

<template>
  <div class="navbar bg-base-100 shadow-sm px-4">
    <div class="flex-none lg:hidden">
      <label for="my-drawer-2" aria-label="open sidebar" class="btn btn-square btn-ghost">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" class="inline-block w-6 h-6 stroke-current">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"></path>
        </svg>
      </label>
    </div>
    <div class="flex-1">
      <a class="btn btn-ghost text-xl">CatetUang</a>
    </div>
    <div class="flex-none gap-2">
      <div class="dropdown dropdown-end">
        <div tabindex="0" role="button" class="btn btn-ghost btn-circle avatar">
          <div class="w-10 rounded-full">
            <img alt="Tailwind CSS Navbar component" src="https://img.daisyui.com/images/stock/photo-1534528741775-53994a69daeb.webp" />
          </div>
        </div>
        <ul tabindex="0" class="mt-3 z-[1] p-2 shadow menu menu-sm dropdown-content bg-base-100 rounded-box w-52">
          <li><a>Profile</a></li>
          <li><a>Settings</a></li>
          <li><a @click="handleLogout">Logout</a></li>
        </ul>
      </div>
    </div>
  </div>
</template>
