<template>
  <div class="table-wrapper">
    <table class="standings-table">
      <thead>
        <tr>
          <th>#</th>
          <th>Команда</th>
          <th>И</th>
          <th>В</th>
          <th>П</th>
          <th>Очки</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in standings" :key="row.id">
          <td class="rank">{{ row.rank }}</td>
          <td class="team-cell">
            <router-link :to="`/team/${row.id}`" class="team-link">{{ row.name }}</router-link>
          </td>
          <td>{{ row.played }}</td>
          <td>{{ row.won }}</td>
          <td>{{ row.lost }}</td>
          <td class="pts">{{ row.points }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script>
export default {
  props: { standings: Array },
};
</script>

<style scoped>
.table-wrapper { overflow-x: auto; }
.standings-table { width: 100%; border-collapse: collapse; text-align: center; background: white; border-radius: 8px; }
.standings-table th { background: #f1f5f9; padding: 12px; font-size: 0.85rem; color: var(--text-muted); }
.standings-table td { padding: 12px; border-bottom: 1px solid var(--border-color); }
.team-cell { text-align: left; font-weight: 600; }
.team-link { color: var(--text-main); text-decoration: none; }
.team-link:hover { color: var(--primary); }
.pts { font-weight: 800; color: var(--accent); }
.rank { font-weight: 700; }
</style>