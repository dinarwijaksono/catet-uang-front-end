<script setup>
import { RouterView } from 'vue-router';
import Navbar from '../components/Navbar.vue';
import Sidebar from '../components/Sidebar.vue';
</script>

<template>
  <div class="drawer lg:drawer-open">
    <input id="my-drawer-2" type="checkbox" class="drawer-toggle" />
    <div class="drawer-content flex flex-col">
      <!-- Navbar -->
      <Navbar />
      
      <!-- Main content -->
      <main class="flex-grow p-6 bg-base-200/50">
        <RouterView />
      </main>
    </div> 
    <div class="drawer-side border-r border-base-300">
      <label for="my-drawer-2" aria-label="close sidebar" class="drawer-overlay"></label> 
      <Sidebar />
    </div>
  </div>
</template>
