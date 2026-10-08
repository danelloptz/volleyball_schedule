<template>
  <div class="page-container container">
    <!-- HERO HEADER -->
    <header class="tournament-hero-card">
      <div class="hero-content">
        <div class="badge-tag">
          <span class="gold-star">✦</span> ТУРНИР 2026 <span class="gold-star">✦</span>
        </div>
        <h1 class="hero-title">
          <span class="vball-icon">🏐</span>
          ВОЛЕЙБОЛЬНЫЙ ТУРНИР
        </h1>
        <p class="hero-subtitle">Чемпионат спортивных команд</p>

        <!-- Вкладки навигации -->
        <div class="nav-tabs">
          <button 
            :class="['tab-btn', { active: activeTab === 'schedule' }]" 
            @click="activeTab = 'schedule'"
          >
            <span class="tab-icon">📅</span> Расписание
          </button>
          <button 
            :class="['tab-btn', { active: activeTab === 'standings' }]" 
            @click="activeTab = 'standings'"
          >
            <span class="tab-icon">🏆</span> Таблица
          </button>
        </div>
      </div>
    </header>

    <!-- LIVE MATCH BANNER -->
    <div v-if="liveMatch" class="live-banner-section">
      <LiveMatchCard :match="liveMatch" />
    </div>

    <!-- NEXT MATCH CARD (Если нет LIVE) -->
    <div v-else-if="nextMatch && activeTab === 'schedule'" class="next-match-card">
      <div class="next-header">
        <span class="next-badge">СЛЕДУЮЩИЙ МАТЧ</span>
        <span class="next-time" v-if="nextMatch.scheduledTime">
          🕒 {{ nextMatch.scheduledTime }}
        </span>
      </div>
      <div class="next-body">
        <div class="teams-versus">
          <span class="team-name">{{ nextMatch.teamA.name }}</span>
          <span class="vs-tag">VS</span>
          <span class="team-name">{{ nextMatch.teamB.name }}</span>
        </div>
      </div>
    </div>

    <!-- SCHEDULE TAB -->
    <main v-if="activeTab === 'schedule'" class="tab-content">
      <div class="section-title-wrap">
        <h2 class="section-title">Расписание матчей</h2>
        <div class="title-decoration"></div>
      </div>

      <LoadingState v-if="loading" />
      <div v-else-if="matches.length" class="matches-grid">
        <MatchCard v-for="m in matches" :key="m.id" :match="m" />
      </div>
      <EmptyState v-else text="Расписание пока не составлено" />
    </main>

    <!-- STANDINGS TAB -->
    <main v-if="activeTab === 'standings'" class="tab-content">
      <div class="section-title-wrap">
        <h2 class="section-title">Турнирная таблица</h2>
        <div class="title-decoration"></div>
      </div>

      <LoadingState v-if="loading" />
      <StandingsTable v-else :standings="standings" />
    </main>
  </div>
</template>

<script>
import api from '../services/api.js';
import socket from '../services/socket.js';
import MatchCard from '../components/MatchCard.vue';
import LiveMatchCard from '../components/LiveMatchCard.vue';
import StandingsTable from '../components/StandingsTable.vue';
import LoadingState from '../components/LoadingState.vue';
import EmptyState from '../components/EmptyState.vue';

export default {
  components: { MatchCard, LiveMatchCard, StandingsTable, LoadingState, EmptyState },
  data() {
    return {
      activeTab: 'schedule',
      matches: [],
      standings: [],
      loading: true,
    };
  },
  computed: {
    liveMatch() {
      return this.matches.find((m) => m.status === 'LIVE');
    },
    nextMatch() {
      return this.matches.find((m) => m.status === 'SCHEDULED');
    },
  },
  mounted() {
    this.fetchData();

    // Realtime подписки Socket.IO
    socket.on('match:score-updated', this.handleMatchUpdate);
    socket.on('match:status-changed', this.handleMatchUpdate);
    socket.on('standings:updated', (updatedStandings) => {
      this.standings = updatedStandings;
    });
  },
  unmounted() {
    socket.off('match:score-updated');
    socket.off('match:status-changed');
    socket.off('standings:updated');
  },
  methods: {
    async fetchData() {
      try {
        const [mRes, sRes] = await Promise.all([
          api.get('/matches'),
          api.get('/standings'),
        ]);
        this.matches = mRes.data;
        this.standings = sRes.data;
      } catch (e) {
        console.error(e);
      } finally {
        this.loading = false;
      }
    },
    handleMatchUpdate(updatedMatch) {
      const idx = this.matches.findIndex((m) => m.id === updatedMatch.id);
      if (idx !== -1) {
        this.matches[idx] = updatedMatch;
      } else {
        this.matches.push(updatedMatch);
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

/* HERO HEADER */
.tournament-hero-card {
  background: radial-gradient(circle at top right, rgba(118, 81, 168, 0.25), transparent 60%),
              radial-gradient(circle at bottom left, rgba(95, 121, 45, 0.2), transparent 50%),
              linear-gradient(135deg, var(--color-navy-dark, #071522) 0%, var(--color-navy, #0B1B2B) 100%);
  border: 1px solid var(--border-gold, rgba(229, 169, 29, 0.35));
  border-radius: var(--radius-lg, 24px);
  padding: 36px 24px 28px;
  text-align: center;
  margin-bottom: 24px;
  box-shadow: var(--shadow-card, 0 8px 32px rgba(7, 21, 34, 0.25));
  position: relative;
  overflow: hidden;
}

.tournament-hero-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: linear-gradient(90deg, transparent, var(--color-gold, #E5A91D), transparent);
}

.hero-content {
  position: relative;
  z-index: 1;
}

.badge-tag {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.75rem;
  font-weight: 800;
  letter-spacing: 2px;
  text-transform: uppercase;
  color: var(--color-gold, #E5A91D);
  margin-bottom: 8px;
  background: rgba(229, 169, 29, 0.1);
  padding: 4px 14px;
  border-radius: 20px;
  border: 1px solid rgba(229, 169, 29, 0.25);
}

.gold-star {
  color: var(--color-gold-light, #F0B52A);
  font-size: 0.65rem;
}

.hero-title {
  font-family: var(--font-display, 'Montserrat', sans-serif);
  font-size: 2.25rem;
  font-weight: 900;
  color: var(--color-cream-light, #FFF6E5);
  margin: 0 0 4px 0;
  letter-spacing: -0.5px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
}

.vball-icon {
  font-size: 2rem;
}

.hero-subtitle {
  color: var(--color-cream-muted, #E9DCC1);
  font-size: 0.95rem;
  margin: 0 0 24px 0;
  font-weight: 500;
  opacity: 0.9;
}

/* NAV TABS */
.nav-tabs {
  display: inline-flex;
  background: rgba(16, 31, 46, 0.7);
  padding: 4px;
  border-radius: var(--radius-md, 16px);
  border: 1px solid rgba(229, 169, 29, 0.2);
  gap: 4px;
}

.tab-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 24px;
  border: none;
  background: transparent;
  color: var(--color-cream-muted, #E9DCC1);
  font-family: var(--font-display, 'Montserrat', sans-serif);
  font-weight: 700;
  font-size: 0.9rem;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.tab-btn:hover {
  color: var(--color-cream-light, #FFF6E5);
  background: rgba(255, 255, 255, 0.05);
}

.tab-btn.active {
  background: var(--color-gold, #E5A91D);
  color: var(--color-navy-dark, #071522);
  box-shadow: 0 2px 10px rgba(229, 169, 29, 0.3);
}

.tab-icon {
  font-size: 0.95rem;
}

/* LIVE SECTION */
.live-banner-section {
  margin-bottom: 28px;
}

/* NEXT MATCH CARD */
.next-match-card {
  background: linear-gradient(135deg, #0B1B2B 0%, #101F2E 100%);
  border: 1px solid rgba(229, 169, 29, 0.25);
  border-radius: var(--radius-md, 16px);
  padding: 20px 24px;
  margin-bottom: 28px;
  box-shadow: var(--shadow-card, 0 4px 20px rgba(7, 21, 34, 0.08));
}

.next-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.next-badge {
  font-size: 0.75rem;
  font-weight: 800;
  letter-spacing: 1px;
  color: var(--color-gold, #E5A91D);
  background: rgba(229, 169, 29, 0.12);
  padding: 4px 10px;
  border-radius: 6px;
  border: 1px solid rgba(229, 169, 29, 0.2);
}

.next-time {
  font-size: 0.85rem;
  color: var(--color-cream-muted, #E9DCC1);
  font-weight: 600;
}

.next-body {
  text-align: center;
}

.teams-versus {
  display: inline-flex;
  align-items: center;
  gap: 16px;
}

.team-name {
  font-family: var(--font-display, 'Montserrat', sans-serif);
  font-size: 1.15rem;
  font-weight: 800;
  color: var(--color-cream-light, #FFF6E5);
}

.vs-tag {
  font-size: 0.8rem;
  font-weight: 900;
  color: var(--color-gold, #E5A91D);
  background: rgba(229, 169, 29, 0.15);
  padding: 2px 8px;
  border-radius: 4px;
}

/* SECTION TITLES */
.tab-content {
  margin-top: 8px;
}

.section-title-wrap {
  margin-bottom: 20px;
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

.matches-grid {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* RESPONSIVE */
@media (max-width: 640px) {
  .tournament-hero-card {
    padding: 24px 16px 20px;
  }

  .hero-title {
    font-size: 1.6rem;
    flex-direction: column;
    gap: 4px;
  }

  .vball-icon {
    font-size: 1.8rem;
  }

  .nav-tabs {
    width: 100%;
    display: flex;
  }

  .tab-btn {
    flex: 1;
    justify-content: center;
    padding: 10px 12px;
    font-size: 0.85rem;
  }

  .teams-versus {
    flex-direction: column;
    gap: 6px;
  }

  .vs-tag {
    align-self: center;
  }
}
</style>