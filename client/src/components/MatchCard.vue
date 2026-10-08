<template>
  <div class="card match-card">
    <!-- HEADER / TIME -->
    <div class="card-header">
      <span class="match-time">{{ match.scheduledTime }}</span>
      <div class="status-badge">
        <span v-if="match.status === 'FINISHED'" class="status finished">Завершён</span>
        <span v-else-if="match.status === 'LIVE'" class="status live">
          <span class="pulse-dot"></span> LIVE
        </span>
        <span v-else class="status scheduled">Запланирован</span>
      </div>
    </div>

    <!-- MAIN TEAMS & SCORE BLOCK -->
    <div class="match-main">
      <div class="team team-a" :class="{ winner: isWinnerA }">
        <router-link :to="`/team/${match.teamA?.id}`" class="team-link">
          <span class="team-name">{{ match.teamA?.name }}</span>
          <span v-if="isWinnerA" class="winner-icon" title="Победитель">👑</span>
        </router-link>
      </div>

      <div class="score-block">
        <template v-if="match.status === 'FINISHED'">
          <span class="match-score">{{ setsWonA }} : {{ setsWonB }}</span>
          <div v-if="setScoresText" class="sets-detail">{{ setScoresText }}</div>
        </template>

        <template v-else-if="match.status === 'LIVE'">
          <span class="badge-live-tag">ИДЁТ СЕЙЧАС</span>
        </template>

        <template v-else>
          <span class="vs">VS</span>
        </template>
      </div>

      <div class="team team-b" :class="{ winner: isWinnerB }">
        <router-link :to="`/team/${match.teamB?.id}`" class="team-link">
          <span v-if="isWinnerB" class="winner-icon" title="Победитель">👑</span>
          <span class="team-name">{{ match.teamB?.name }}</span>
        </router-link>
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
        status: 'SCHEDULED',
        teamA: { id: null, name: '' },
        teamB: { id: null, name: '' },
        teamAId: null,
        teamBId: null,
        winnerId: null,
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
    setScoresText() {
      return this.finishedSets.map((s) => `${s.teamAScore}:${s.teamBScore}`).join(' · ');
    },
    isWinnerA() {
      return this.match.winnerId && this.match.winnerId === (this.match.teamAId || this.match.teamA?.id);
    },
    isWinnerB() {
      return this.match.winnerId && this.match.winnerId === (this.match.teamBId || this.match.teamB?.id);
    },
  },
};
</script>

<style scoped>
.match-card {
  background: linear-gradient(135deg, var(--color-navy-dark, #071522) 0%, var(--color-navy, #0B1B2B) 100%);
  border: 1px solid rgba(229, 169, 29, 0.2);
  border-radius: var(--radius-lg, 20px);
  padding: 20px 24px;
  box-shadow: 0 10px 25px rgba(7, 21, 34, 0.25);
  display: flex;
  flex-direction: column;
  gap: 16px;
  transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease;
  color: var(--color-cream-light, #FFF6E5);
}

.match-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 14px 30px rgba(7, 21, 34, 0.4), 0 0 15px rgba(229, 169, 29, 0.15);
  border-color: rgba(229, 169, 29, 0.4);
}

/* HEADER / TIME & STATUS */
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid rgba(255, 246, 229, 0.08);
  padding-bottom: 10px;
}

.match-time {
  font-family: var(--font-display, 'Montserrat', sans-serif);
  font-size: 0.85rem;
  font-weight: 700;
  color: var(--color-gold, #E5A91D);
  background: rgba(16, 31, 46, 0.8);
  border: 1px solid rgba(229, 169, 29, 0.2);
  padding: 4px 10px;
  border-radius: 8px;
}

.status {
  font-family: var(--font-display, 'Montserrat', sans-serif);
  font-size: 0.75rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  padding: 4px 10px;
  border-radius: 10px;
}

.status.finished {
  background: rgba(255, 246, 229, 0.08);
  color: rgba(255, 246, 229, 0.6);
  border: 1px solid rgba(255, 246, 229, 0.12);
}

.status.scheduled {
  background: rgba(59, 130, 246, 0.12);
  color: #60a5fa;
  border: 1px solid rgba(96, 165, 250, 0.3);
}

.status.live {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: rgba(239, 68, 68, 0.15);
  color: #ef4444;
  border: 1px solid rgba(239, 68, 68, 0.4);
}

.pulse-dot {
  width: 6px;
  height: 6px;
  background-color: #ef4444;
  border-radius: 50%;
  box-shadow: 0 0 6px #ef4444;
}

/* TEAMS & MAIN CONTENT */
.match-main {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.team {
  flex: 1;
  font-family: var(--font-display, 'Montserrat', sans-serif);
  font-weight: 700;
  font-size: 1.05rem;
}

.team-a {
  text-align: right;
}

.team-b {
  text-align: left;
}

.team-link {
  color: var(--color-cream-light, #FFF6E5);
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  transition: color 0.2s ease;
}

.team-link:hover {
  color: var(--color-gold, #E5A91D);
}

.team.winner .team-link {
  color: var(--color-gold, #E5A91D);
  font-weight: 800;
}

.winner-icon {
  font-size: 0.9rem;
}

/* SCORE BLOCK */
.score-block {
  min-width: 120px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
}

.match-score {
  font-family: var(--font-display, 'Montserrat', sans-serif);
  font-size: 1.8rem;
  font-weight: 900;
  color: var(--color-gold, #E5A91D);
  line-height: 1;
  letter-spacing: 1px;
}

.sets-detail {
  font-family: var(--font-display, 'Montserrat', sans-serif);
  font-size: 0.75rem;
  font-weight: 600;
  color: rgba(255, 246, 229, 0.7);
  background: rgba(16, 31, 46, 0.9);
  border: 1px solid rgba(229, 169, 29, 0.2);
  padding: 2px 8px;
  border-radius: 6px;
  margin-top: 4px;
}

.vs {
  font-family: var(--font-display, 'Montserrat', sans-serif);
  font-size: 1.2rem;
  font-weight: 900;
  color: rgba(255, 246, 229, 0.3);
  letter-spacing: 1px;
}

.badge-live-tag {
  font-family: var(--font-display, 'Montserrat', sans-serif);
  font-size: 0.75rem;
  font-weight: 800;
  color: #ef4444;
  background: rgba(239, 68, 68, 0.12);
  border: 1px solid rgba(239, 68, 68, 0.3);
  padding: 4px 8px;
  border-radius: 6px;
}

/* RESPONSIVE */
@media (max-width: 520px) {
  .match-score {
    font-size: 1.4rem;
  }

  .team {
    font-size: 0.95rem;
  }

  .match-card {
    padding: 16px;
  }
}
</style>