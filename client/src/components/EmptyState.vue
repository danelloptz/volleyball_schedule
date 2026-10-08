<template>
  <div class="empty-container card">
    <p>{{ text || 'Нет доступных данных' }}</p>
  </div>
</template>

<script>
export default { props: { text: String } };
</script>

<style scoped>
.empty-container { text-align: center; color: var(--text-muted); padding: 30px; }
</style>