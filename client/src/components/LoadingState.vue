<!-- LoadingState.vue -->
<template>
  <div class="loading-container">
    <div class="spinner"></div>
    <p>Загрузка данных...</p>
  </div>
</template>

<style scoped>
.loading-container { text-align: center; padding: 40px; color: var(--text-muted); }
.spinner { width: 30px; height: 30px; border: 3px solid #cbd5e1; border-top-color: var(--primary); border-radius: 50%; animation: spin 1s linear infinite; margin: 0 auto 10px; }
@keyframes spin { to { transform: rotate(360deg); } }
</style>