<template>
  <div class="card live-card">
    <!-- HEADER -->
    <div class="live-header">
      <span class="badge-live">
        <span class="pulse-dot"></span> ИДЁТ СЕЙЧАС
      </span>
      <span class="scheduled-time">{{ match.scheduledTime }}</span>
    </div>

    <!-- TEAMS & SCORES CONTAINER -->
    <div class="teams-container">
      <div class="team-block">
        <span class="team-name" :title="match.teamA?.name">{{ match.teamA?.name }}</span>
        <span class="live-score">{{ match.teamACurrentScore }}</span>
      </div>

      <div class="vs-divider">:</div>

      <div class="team-block">
        <span class="live-score">{{ match.teamBCurrentScore }}</span>
        <span class="team-name" :title="match.teamB?.name">{{ match.teamB?.name }}</span>
      </div>
    </div>

    <!-- SET INFORMATION -->
    <div class="set-info">
      <div class="current-set-label">
        <span class="set-badge">Сет {{ match.currentSet }}</span>
      </div>
      
      <div class="sets-summary">
        Счёт по сетам: <span class="sets-score">{{ setsWonA }} : {{ setsWonB }}</span>
      </div>

      <div v-if="finishedSets.length" class="finished-sets">
        <span v-for="s in finishedSets" :key="s.id" class="set-chip">
          S{{ s.setNumber }}: {{ s.teamAScore }}:{{ s.teamBScore }}
        </span>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  props: {
    match: {
      type: Object,
      required: true,
      default: () => ({
        scheduledTime: '',
        teamA: { name: '' },
        teamB: { name: '' },
        teamACurrentScore: 0,
        teamBCurrentScore: 0,
        currentSet: 1,
        sets: [],
      }),
    },
  },
  computed: {
    finishedSets() {
      return (this.match.sets || []).filter((s) => s.status === 'FINISHED');
    },
    setsWonA() {
      return this.finishedSets.filter((s) => s.teamAScore > s.teamBScore).length;
    },
    setsWonB() {
      return this.finishedSets.filter((s) => s.teamBScore > s.teamAScore).length;
    },
  },
};
</script>

<style scoped>
.live-card {
  background: linear-gradient(135deg, var(--color-navy-dark, #071522) 0%, var(--color-navy, #0B1B2B) 100%);
  border: 1px solid rgba(239, 68, 68, 0.4);
  border-radius: var(--radius-lg, 24px);
  padding: 24px;
  box-shadow: 0 10px 30px rgba(239, 68, 68, 0.15), 0 4px 20px rgba(7, 21, 34, 0.25);
  position: relative;
  overflow: hidden;
  color: var(--color-cream-light, #FFF6E5);
}

.live-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: linear-gradient(90deg, transparent, #ef4444, transparent);
}

/* HEADER */
.live-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.badge-live {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: rgba(239, 68, 68, 0.15);
  border: 1px solid rgba(239, 68, 68, 0.4);
  color: #ef4444;
  font-family: var(--font-display, 'Montserrat', sans-serif);
  font-weight: 800;
  font-size: 0.75rem;
  padding: 6px 12px;
  border-radius: 14px;
  letter-spacing: 0.5px;
  text-transform: uppercase;
}

.pulse-dot {
  width: 8px;
  height: 8px;
  background-color: #ef4444;
  border-radius: 50%;
  box-shadow: 0 0 8px #ef4444;
  animation: pulse 1.5s infinite;
}

@keyframes pulse {
  0% { transform: scale(0.9); box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.7); }
  70% { transform: scale(1.1); box-shadow: 0 0 0 8px rgba(239, 68, 68, 0); }
  100% { transform: scale(0.9); box-shadow: 0 0 0 0 rgba(239, 68, 68, 0); }
}

.scheduled-time {
  font-family: var(--font-display, 'Montserrat', sans-serif);
  font-weight: 700;
  font-size: 0.9rem;
  color: var(--color-gold, #E5A91D);
  background: rgba(16, 31, 46, 0.8);
  border: 1px solid rgba(229, 169, 29, 0.25);
  padding: 4px 10px;
  border-radius: 8px;
}

/* TEAMS CONTAINER */
.teams-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin: 10px 0 20px 0;
}

.team-block {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  text-align: center;
}

.team-name {
  font-family: var(--font-display, 'Montserrat', sans-serif);
  font-size: 1.1rem;
  font-weight: 800;
  color: var(--color-cream-light, #FFF6E5);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 140px;
}

.live-score {
  font-family: var(--font-display, 'Montserrat', sans-serif);
  font-size: 2.8rem;
  font-weight: 900;
  line-height: 1;
  color: #ef4444;
  text-shadow: 0 0 16px rgba(239, 68, 68, 0.35);
}

.vs-divider {
  font-family: var(--font-display, 'Montserrat', sans-serif);
  font-size: 2rem;
  font-weight: 800;
  color: rgba(255, 246, 229, 0.3);
  padding-bottom: 8px;
}

/* SET INFO */
.set-info {
  text-align: center;
  border-top: 1px solid rgba(229, 169, 29, 0.2);
  padding-top: 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.set-badge {
  display: inline-block;
  background: var(--color-gold, #E5A91D);
  color: var(--color-navy-dark, #071522);
  font-family: var(--font-display, 'Montserrat', sans-serif);
  font-weight: 800;
  font-size: 0.8rem;
  padding: 4px 12px;
  border-radius: 12px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.sets-summary {
  font-size: 0.9rem;
  font-weight: 600;
  color: rgba(255, 246, 229, 0.85);
}

.sets-score {
  font-family: var(--font-display, 'Montserrat', sans-serif);
  font-weight: 800;
  color: var(--color-gold, #E5A91D);
}

.finished-sets {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 4px;
}

.set-chip {
  background: rgba(16, 31, 46, 0.9);
  border: 1px solid rgba(229, 169, 29, 0.25);
  color: var(--color-cream-light, #FFF6E5);
  padding: 3px 10px;
  border-radius: 8px;
  font-family: var(--font-display, 'Montserrat', sans-serif);
  font-size: 0.8rem;
  font-weight: 700;
}

/* RESPONSIVE */
@media (max-width: 480px) {
  .live-score {
    font-size: 2.2rem;
  }

  .team-name {
    font-size: 0.95rem;
    max-width: 100px;
  }
}
</style>