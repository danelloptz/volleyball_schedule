<template>
  <div class="page-container container">
    <router-link to="/" class="back-link">
      <span class="arrow">←</span> К расписанию
    </router-link>

    <LoadingState v-if="loading" />
    
    <div v-else-if="team" class="team-content">
      <!-- Главная карточка команды -->
      <div class="team-header-card">
        <div class="header-main">
          <div class="team-title-wrap">
            <span class="sport-badge">Волейбол · Турнир 2026</span>
            <h1 class="team-name">{{ team.name }}</h1>
          </div>

          <div v-if="standing" class="rank-badge">
            <div class="rank-num">#{{ standing.rank }}</div>
            <div class="rank-label">место в турнире</div>
          </div>
        </div>
      </div>

      <!-- Статистика команды -->
      <div class="stats-grid">
        <div class="stat-card primary-stat">
          <div class="stat-val">{{ standing ? standing.points : 0 }}</div>
          <div class="stat-lbl">Очков</div>
        </div>
        <div class="stat-card">
          <div class="stat-val">{{ standing ? standing.played : 0 }}</div>
          <div class="stat-lbl">Игр</div>
        </div>
        <div class="stat-card win-stat">
          <div class="stat-val">{{ standing ? standing.won : 0 }}</div>
          <div class="stat-lbl">Побед</div>
        </div>
        <div class="stat-card loss-stat">
          <div class="stat-val">{{ standing ? standing.lost : 0 }}</div>
          <div class="stat-lbl">Поражений</div>
        </div>
      </div>

      <!-- Секция матчей -->
      <div class="section-title-wrap">
        <h2 class="section-title">Матчи команды</h2>
        <div class="title-decoration"></div>
      </div>

      <div v-if="matches.length" class="matches-list">
        <MatchCard v-for="m in matches" :key="m.id" :match="m" />
      </div>
      <EmptyState v-else text="У этой команды пока нет зарегистрированных матчей" />
    </div>
  </div>
</template>

<script>
import api from '../services/api.js';
import MatchCard from '../components/MatchCard.vue';
import LoadingState from '../components/LoadingState.vue';
import EmptyState from '../components/EmptyState.vue';

export default {
  components: { MatchCard, LoadingState, EmptyState },
  data() {
    return {
      team: null,
      matches: [],
      standing: null,
      loading: true,
    };
  },
  async mounted() {
    const id = this.$route.params.id;
    try {
      const [tRes, sRes] = await Promise.all([
        api.get(`/teams/${id}`),
        api.get('/standings'),
      ]);
      this.team = tRes.data.team;
      this.matches = tRes.data.matches;
      this.standing = sRes.data.find((s) => s.id === id);
    } catch (e) {
      console.error(e);
    } finally {
      this.loading = false;
    }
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

/* Кнопка назад */
.back-link {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 20px;
  padding: 8px 16px;
  background: var(--bg-card, #ffffff);
  color: var(--color-navy-dark, #071522);
  border: 1px solid var(--border-light, rgba(7, 21, 34, 0.12));
  border-radius: var(--radius-sm, 8px);
  text-decoration: none;
  font-weight: 600;
  font-size: 0.9rem;
  transition: all 0.2s ease;
}

.back-link:hover {
  background: var(--color-navy-dark, #071522);
  color: var(--color-gold, #E5A91D);
  border-color: var(--color-gold, #E5A91D);
  transform: translateX(-3px);
}

.back-link .arrow {
  color: var(--color-gold, #E5A91D);
  font-weight: bold;
}

/* Шапка команды */
.team-header-card {
  background: radial-gradient(circle at top right, rgba(118, 81, 168, 0.18), transparent 50%),
              radial-gradient(circle at bottom left, rgba(95, 121, 45, 0.15), transparent 40%),
              linear-gradient(135deg, var(--color-navy-dark, #071522) 0%, var(--color-navy, #0B1B2B) 100%);
  border: 1px solid var(--border-gold, rgba(229, 169, 29, 0.3));
  border-radius: var(--radius-lg, 24px);
  padding: 32px;
  margin-bottom: 24px;
  box-shadow: var(--shadow-card, 0 4px 20px rgba(7, 21, 34, 0.15));
  position: relative;
  overflow: hidden;
}

.team-header-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: linear-gradient(90deg, transparent, var(--color-gold, #E5A91D), transparent);
}

.header-main {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
}

.sport-badge {
  display: inline-block;
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1.5px;
  color: var(--color-gold, #E5A91D);
  margin-bottom: 8px;
}

.team-name {
  margin: 0;
  font-family: var(--font-display, 'Montserrat', sans-serif);
  font-size: 2.25rem;
  font-weight: 900;
  color: var(--color-cream-light, #FFF6E5);
  letter-spacing: -0.5px;
  line-height: 1.2;
}

.rank-badge {
  text-align: center;
  background: rgba(16, 31, 46, 0.8);
  border: 1px solid var(--color-gold, #E5A91D);
  padding: 12px 24px;
  border-radius: var(--radius-md, 16px);
  box-shadow: var(--shadow-gold, 0 4px 20px rgba(229, 169, 29, 0.15));
  min-width: 120px;
}

.rank-num {
  font-family: var(--font-display, 'Montserrat', sans-serif);
  font-size: 2.2rem;
  font-weight: 900;
  color: var(--color-gold, #E5A91D);
  line-height: 1;
}

.rank-label {
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: var(--color-cream-muted, #E9DCC1);
  margin-top: 4px;
}

/* Сетка статистики */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 36px;
}

.stat-card {
  background: var(--bg-card, #ffffff);
  border: 1px solid var(--border-light, rgba(7, 21, 34, 0.08));
  border-radius: var(--radius-md, 16px);
  padding: 20px 16px;
  text-align: center;
  box-shadow: var(--shadow-card, 0 4px 20px rgba(7, 21, 34, 0.06));
  transition: transform 0.2s ease, border-color 0.2s ease;
  position: relative;
  overflow: hidden;
}

.stat-card:hover {
  transform: translateY(-2px);
  border-color: rgba(7, 21, 34, 0.2);
}

.stat-card.primary-stat {
  background: linear-gradient(180deg, rgba(229, 169, 29, 0.06) 0%, #ffffff 100%);
  border-color: rgba(229, 169, 29, 0.4);
}

.stat-card.primary-stat .stat-val {
  color: var(--color-gold-dark, #B88010);
}

.stat-val {
  font-family: var(--font-display, 'Montserrat', sans-serif);
  font-size: 2rem;
  font-weight: 900;
  color: var(--color-navy-dark, #071522);
  line-height: 1;
  margin-bottom: 6px;
}

.stat-lbl {
  font-size: 0.8rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: #64748b;
}

/* Секция списка матчей */
.section-title-wrap {
  margin-bottom: 20px;
  position: relative;
}

.section-title {
  font-family: var(--font-display, 'Montserrat', sans-serif);
  font-size: 1.5rem;
  font-weight: 800;
  color: var(--color-navy-dark, #071522);
  margin: 0 0 8px 0;
}

.title-decoration {
  width: 48px;
  height: 3px;
  background: var(--color-gold, #E5A91D);
  border-radius: 2px;
}

.matches-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* Адаптивность для мобильных */
@media (max-width: 768px) {
  .team-header-card {
    padding: 20px;
  }

  .header-main {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }

  .team-name {
    font-size: 1.75rem;
  }

  .rank-badge {
    align-self: flex-start;
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 8px 16px;
    min-width: auto;
  }

  .rank-num {
    font-size: 1.5rem;
  }

  .rank-label {
    margin-top: 0;
  }

  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
  }

  .stat-card {
    padding: 16px 12px;
  }

  .stat-val {
    font-size: 1.6rem;
  }
}
</style>