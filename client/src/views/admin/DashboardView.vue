<template>
  <div class="page-container container">
    <!-- ADMIN NAVIGATION HEADER -->
    <div class="admin-nav-card">
      <div class="nav-brand">
        <span class="vball-icon">🏐</span>
        <h2>Панель Администратора</h2>
      </div>
      <div class="nav-links">
        <router-link to="/admin" class="nav-item active">Dashboard</router-link>
        <router-link to="/admin/teams" class="nav-item">Команды</router-link>
        <router-link to="/admin/schedule" class="nav-item">Расписание</router-link>
        <router-link to="/admin/standings" class="nav-item">Таблица</router-link>
        <button class="logout-btn" @click="logout" title="Выйти из системы">
          <span class="logout-icon">🚪</span> Выйти
        </button>
      </div>
    </div>

    <!-- METRICS GRID -->
    <div class="metrics-grid">
      <div class="metric-card">
        <div class="metric-val">{{ matches.length }}</div>
        <div class="metric-lbl">Матчей всего</div>
      </div>
      <div class="metric-card finished-card">
        <div class="metric-val">{{ finishedCount }}</div>
        <div class="metric-lbl">Завершено</div>
      </div>
      <div class="metric-card live-card">
        <div class="metric-val text-live">
          <span class="pulse-dot" v-if="liveCount > 0"></span>
          {{ liveCount }}
        </div>
        <div class="metric-lbl">Идёт сейчас</div>
      </div>
      <div class="metric-card scheduled-card">
        <div class="metric-val">{{ scheduledCount }}</div>
        <div class="metric-lbl">Осталось</div>
      </div>
    </div>

    <!-- CURRENT LIVE MATCH IF ANY -->
    <transition name="fade">
      <div v-if="liveMatch" class="live-now-box">
        <div class="live-info">
          <div class="live-badge-row">
            <span class="live-badge">🔴 СЕЙЧАС ИДЁТ МАТЧ</span>
            <span class="set-badge">Сет {{ liveMatch.currentSet }}</span>
          </div>
          <div class="live-teams-score">
            <span class="team-name">{{ liveMatch.teamA.name }}</span>
            <span class="score-display">
              {{ liveMatch.teamACurrentScore }} : {{ liveMatch.teamBCurrentScore }}
            </span>
            <span class="team-name">{{ liveMatch.teamB.name }}</span>
          </div>
        </div>

        <router-link :to="`/admin/matches/${liveMatch.id}/live`" class="btn-live-score">
          Открыть табло →
        </router-link>
      </div>
    </transition>
  </div>
</template>

<script>
import api from '../../services/api.js';

export default {
  data() {
    return { matches: [] };
  },
  computed: {
    finishedCount() { return this.matches.filter((m) => m.status === 'FINISHED').length; },
    liveCount() { return this.matches.filter((m) => m.status === 'LIVE').length; },
    scheduledCount() { return this.matches.filter((m) => m.status === 'SCHEDULED').length; },
    liveMatch() { return this.matches.find((m) => m.status === 'LIVE'); },
  },
  async mounted() {
    try {
      const res = await api.get('/matches');
      this.matches = res.data;
    } catch (e) {
      console.error(e);
    }
  },
  methods: {
    async logout() {
      try {
        await api.post('/admin/logout');
      } catch (e) {
        console.error(e);
      } finally {
        this.$router.push('/admin/login');
      }
    },
  },
};
</script>

<style scoped>
.page-container {
  padding-top: 24px;
  padding-bottom: 48px;
  max-width: 1200px;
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
  position: relative;
  overflow: hidden;
  margin-bottom: 24px;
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

.nav-brand {
  display: flex;
  align-items: center;
  gap: 12px;
}

.vball-icon {
  font-size: 1.6rem;
}

.nav-brand h2 {
  font-family: var(--font-display, 'Montserrat', sans-serif);
  font-size: 1.35rem;
  font-weight: 800;
  color: var(--color-cream-light, #FFF6E5);
  margin: 0;
  letter-spacing: -0.3px;
}

.nav-links {
  display: flex;
  gap: 12px;
  align-items: center;
}

.nav-item {
  text-decoration: none;
  font-family: var(--font-display, 'Montserrat', sans-serif);
  font-weight: 700;
  font-size: 0.88rem;
  color: var(--color-cream-muted, #E9DCC1);
  padding: 8px 16px;
  border-radius: var(--radius-sm, 8px);
  transition: all 0.2s ease;
}

.nav-item:hover {
  color: var(--color-cream-light, #FFF6E5);
  background: rgba(255, 255, 255, 0.06);
}

.nav-item.active {
  background: var(--color-gold, #E5A91D);
  color: var(--color-navy-dark, #071522);
  box-shadow: 0 2px 10px rgba(229, 169, 29, 0.3);
}

.logout-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  background: rgba(229, 57, 53, 0.12);
  border: 1px solid rgba(229, 57, 53, 0.3);
  color: #ff8a80;
  font-family: var(--font-display, 'Montserrat', sans-serif);
  font-weight: 700;
  font-size: 0.85rem;
  border-radius: var(--radius-sm, 8px);
  cursor: pointer;
  transition: all 0.2s ease;
  margin-left: 8px;
}

.logout-btn:hover {
  background: #e53935;
  color: #ffffff;
  border-color: #e53935;
  box-shadow: 0 4px 12px rgba(229, 57, 53, 0.3);
}

/* METRICS GRID */
.metrics-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 28px;
}

.metric-card {
  background: var(--bg-card, #ffffff);
  border: 1px solid var(--border-light, rgba(7, 21, 34, 0.08));
  border-radius: var(--radius-md, 16px);
  padding: 22px 16px;
  text-align: center;
  box-shadow: var(--shadow-card, 0 4px 20px rgba(7, 21, 34, 0.06));
  transition: transform 0.2s ease, border-color 0.2s ease;
}

.metric-card:hover {
  transform: translateY(-2px);
  border-color: rgba(7, 21, 34, 0.2);
}

.metric-card.live-card {
  background: linear-gradient(180deg, rgba(229, 57, 53, 0.06) 0%, #ffffff 100%);
  border-color: rgba(229, 57, 53, 0.3);
}

.metric-val {
  font-family: var(--font-display, 'Montserrat', sans-serif);
  font-size: 2.2rem;
  font-weight: 900;
  color: var(--color-navy-dark, #071522);
  line-height: 1;
  margin-bottom: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.metric-val.text-live {
  color: #e53935;
}

.pulse-dot {
  width: 10px;
  height: 10px;
  background-color: #e53935;
  border-radius: 50%;
  display: inline-block;
  animation: pulse 1.5s infinite;
}

@keyframes pulse {
  0% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(229, 57, 53, 0.7); }
  70% { transform: scale(1); box-shadow: 0 0 0 8px rgba(229, 57, 53, 0); }
  100% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(229, 57, 53, 0); }
}

.metric-lbl {
  font-size: 0.8rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: #64748b;
}

/* LIVE NOW BOX */
.live-now-box {
  background: linear-gradient(135deg, #1f080a 0%, #071522 100%);
  border: 1px solid rgba(229, 57, 53, 0.5);
  border-radius: var(--radius-lg, 24px);
  padding: 24px 32px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 8px 30px rgba(229, 57, 53, 0.2);
  position: relative;
  overflow: hidden;
}

.live-now-box::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 4px;
  height: 100%;
  background: #e53935;
}

.live-info {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.live-badge-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.live-badge {
  font-size: 0.75rem;
  font-weight: 800;
  letter-spacing: 1px;
  color: #ff8a80;
  background: rgba(229, 57, 53, 0.2);
  padding: 4px 10px;
  border-radius: 6px;
  border: 1px solid rgba(229, 57, 53, 0.4);
}

.set-badge {
  font-size: 0.75rem;
  font-weight: 700;
  color: var(--color-gold, #E5A91D);
  background: rgba(229, 169, 29, 0.12);
  padding: 4px 10px;
  border-radius: 6px;
}

.live-teams-score {
  display: flex;
  align-items: center;
  gap: 12px;
}

.team-name {
  font-family: var(--font-display, 'Montserrat', sans-serif);
  font-size: 1.25rem;
  font-weight: 800;
  color: var(--color-cream-light, #FFF6E5);
}

.score-display {
  font-family: var(--font-display, 'Montserrat', sans-serif);
  font-size: 1.4rem;
  font-weight: 900;
  color: var(--color-gold, #E5A91D);
  background: rgba(16, 31, 46, 0.8);
  padding: 2px 12px;
  border-radius: 8px;
  border: 1px solid rgba(229, 169, 29, 0.3);
}

.btn-live-score {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px;
  background: #e53935;
  color: #ffffff;
  border: none;
  border-radius: var(--radius-sm, 8px);
  font-family: var(--font-display, 'Montserrat', sans-serif);
  font-size: 0.9rem;
  font-weight: 800;
  text-decoration: none;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  transition: all 0.2s ease;
  box-shadow: 0 4px 15px rgba(229, 57, 53, 0.4);
}

.btn-live-score:hover {
  background: #ff4d4d;
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(229, 57, 53, 0.6);
}

/* FADE ANIMATION */
.fade-enter-active, .fade-leave-active {
  transition: opacity 0.3s ease;
}
.fade-enter-from, .fade-leave-to {
  opacity: 0;
}

/* RESPONSIVE */
@media (max-width: 900px) {
  .admin-nav-card {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }

  .nav-links {
    width: 100%;
    flex-wrap: wrap;
  }

  .metrics-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .live-now-box {
    flex-direction: column;
    align-items: flex-start;
    gap: 20px;
  }

  .btn-live-score {
    width: 100%;
    justify-content: center;
  }
}

@media (max-width: 480px) {
  .live-teams-score {
    flex-direction: column;
    align-items: flex-start;
    gap: 6px;
  }
}
</style>