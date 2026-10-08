<!-- StandingsView.vue -->
<template>
  <div class="page-container container">
    <!-- ADMIN NAV HEADER -->
    <div class="admin-nav-card">
      <router-link to="/admin" class="back-link">
        <span class="arrow">←</span> Dashboard
      </router-link>
      <h2 class="nav-title">Турнирная Таблица (Админ)</h2>
    </div>

    <!-- STANDINGS TABLE CARD -->
    <div class="card standings-card">
      <div class="card-header-title">
        <span class="icon">🏆</span>
        <h3>Текущее положение команд</h3>
      </div>
      <StandingsTable :standings="standings" />
    </div>
  </div>
</template>

<script>
import api from '../../services/api.js';
import StandingsTable from '../../components/StandingsTable.vue';

export default {
  components: { StandingsTable },
  data() {
    return { 
      standings: [] 
    };
  },
  async mounted() {
    try {
      const res = await api.get('/standings');
      this.standings = res.data;
    } catch (e) {
      console.error(e);
    }
  },
};
</script>

<style scoped>
.page-container {
  padding-top: 24px;
  padding-bottom: 48px;
  max-width: 1000px;
  margin: 0 auto;
}

/* ADMIN NAV CARD */
.admin-nav-card {
  background: linear-gradient(135deg, var(--color-navy-dark, #071522) 0%, var(--color-navy, #0B1B2B) 100%);
  border: 1px solid var(--border-gold, rgba(229, 169, 29, 0.35));
  border-radius: var(--radius-lg, 24px);
  padding: 20px 28px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: var(--shadow-card, 0 8px 32px rgba(7, 21, 34, 0.25));
  margin-bottom: 24px;
  position: relative;
  overflow: hidden;
}

.admin-nav-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: linear-gradient(90deg, transparent, var(--color-gold, #E5A91D), transparent);
}

.back-link {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: rgba(16, 31, 46, 0.8);
  color: var(--color-cream-light, #FFF6E5);
  border: 1px solid rgba(229, 169, 29, 0.25);
  border-radius: var(--radius-sm, 8px);
  text-decoration: none;
  font-family: var(--font-display, 'Montserrat', sans-serif);
  font-weight: 700;
  font-size: 0.85rem;
  transition: all 0.2s ease;
}

.back-link:hover {
  background: var(--color-gold, #E5A91D);
  color: var(--color-navy-dark, #071522);
  border-color: var(--color-gold, #E5A91D);
}

.back-link .arrow {
  color: var(--color-gold, #E5A91D);
}

.back-link:hover .arrow {
  color: var(--color-navy-dark, #071522);
}

.nav-title {
  font-family: var(--font-display, 'Montserrat', sans-serif);
  font-size: 1.25rem;
  font-weight: 800;
  color: var(--color-cream-light, #FFF6E5);
  margin: 0;
}

/* CARD COMMON */
.card {
  background: var(--bg-card, #ffffff);
  border: 1px solid var(--border-light, rgba(7, 21, 34, 0.08));
  border-radius: var(--radius-lg, 24px);
  padding: 28px;
  box-shadow: var(--shadow-card, 0 4px 20px rgba(7, 21, 34, 0.06));
}

.card-header-title {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 20px;
  border-bottom: 2px solid rgba(7, 21, 34, 0.06);
  padding-bottom: 12px;
}

.card-header-title h3 {
  font-family: var(--font-display, 'Montserrat', sans-serif);
  font-size: 1.15rem;
  font-weight: 800;
  color: var(--color-navy-dark, #071522);
  margin: 0;
}

.card-header-title .icon {
  font-size: 1.2rem;
}

/* RESPONSIVE */
@media (max-width: 580px) {
  .admin-nav-card {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
}
</style>