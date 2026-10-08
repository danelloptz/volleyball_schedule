<template>
  <div class="live-scoreboard-page">
    <div v-if="match" class="scoreboard-container">
      <!-- REFEREE HEADER -->
      <header class="scoreboard-header">
        <router-link to="/admin/schedule" class="back-link">
          <span class="arrow">←</span> Расписание
        </router-link>
        <div class="header-title-box">
          <h2>СУДЕЙСКОЕ ТАБЛО</h2>
          <span class="match-time-badge">МАТЧ № {{ match.scheduledTime }}</span>
        </div>
        <div class="live-badge">
          <span class="pulse-dot"></span> LIVE
        </div>
      </header>

      <!-- SCORE DISPLAY / CONTROLS -->
      <div class="score-display">
        <!-- TEAM A CONTROL CARD -->
        <div class="team-control-card">
          <div class="team-header-badge">
            <span class="team-tag">Команда А</span>
            <div class="team-title">{{ match.teamA.name }}</div>
          </div>
          
          <div class="score-box">
            <span class="big-score">{{ match.teamACurrentScore }}</span>
          </div>

          <div class="buttons-row">
            <button 
              class="btn-score btn-minus" 
              @click="changeScore('A', -1)"
              title="Уменьшить счёт"
            >
              −
            </button>
            <button 
              class="btn-score btn-plus" 
              @click="changeScore('A', 1)"
              title="Увеличить счёт"
            >
              +
            </button>
          </div>
        </div>

        <!-- TEAM B CONTROL CARD -->
        <div class="team-control-card">
          <div class="team-header-badge">
            <span class="team-tag">Команда Б</span>
            <div class="team-title">{{ match.teamB.name }}</div>
          </div>

          <div class="score-box">
            <span class="big-score">{{ match.teamBCurrentScore }}</span>
          </div>

          <div class="buttons-row">
            <button 
              class="btn-score btn-minus" 
              @click="changeScore('B', -1)"
              title="Уменьшить счёт"
            >
              −
            </button>
            <button 
              class="btn-score btn-plus" 
              @click="changeScore('B', 1)"
              title="Увеличить счёт"
            >
              +
            </button>
          </div>
        </div>
      </div>

      <!-- MATCH STATE PANEL -->
      <div class="status-panel">
        <div class="status-info-row">
          <div class="set-indicator">
            <span class="lbl">СЕТ</span>
            <span class="val">{{ match.currentSet }}</span>
          </div>

          <div class="sets-summary">
            <span class="sets-lbl">Счёт по сетам:</span>
            <span class="sets-score-val">{{ setsWonA }} : {{ setsWonB }}</span>
          </div>
        </div>

        <!-- ERROR BANNER -->
        <transition name="fade">
          <div v-if="errorMessage" class="error-banner">
            <span class="error-icon">⚠️</span>
            <span class="error-text">{{ errorMessage }}</span>
          </div>
        </transition>

        <div class="finish-set-block">
          <button class="btn-finish-set" @click="showConfirm = true">
            🏁 Завершить сет {{ match.currentSet }}
          </button>
        </div>
      </div>

      <!-- FINISHED MATCH OVERLAY -->
      <transition name="fade">
        <div v-if="match.status === 'FINISHED'" class="finished-overlay">
          <div class="finished-card">
            <div class="trophy-icon">🏆</div>
            <h1 class="finished-title">МАТЧ ЗАВЕРШЁН</h1>
            
            <div class="final-teams-score">
              <span class="t-name">{{ match.teamA.name }}</span>
              <span class="t-score">{{ setsWonA }} : {{ setsWonB }}</span>
              <span class="t-name">{{ match.teamB.name }}</span>
            </div>

            <p class="winner-declaration">
              Победитель: 
              <strong>
                {{ match.winnerId === match.teamAId ? match.teamA.name : match.teamB.name }}
              </strong> 🎉
            </p>

            <router-link to="/admin/schedule" class="btn-return-schedule">
              Вернуться к расписанию
            </router-link>
          </div>
        </div>
      </transition>
    </div>

    <LoadingState v-else />

    <!-- CONFIRM DIALOG -->
    <ConfirmDialog
      :isOpen="showConfirm"
      title="Завершение сета"
      :message="`Завершить сет №${match?.currentSet} со счётом ${match?.teamACurrentScore} : ${match?.teamBCurrentScore}?`"
      @cancel="showConfirm = false"
      @confirm="confirmFinishSet"
    />
  </div>
</template>

<script>
import api from '../../services/api.js';
import socket from '../../services/socket.js';
import LoadingState from '../../components/LoadingState.vue';
import ConfirmDialog from '../../components/ConfirmDialog.vue';

export default {
  components: { LoadingState, ConfirmDialog },
  data() {
    return {
      match: null,
      errorMessage: '',
      showConfirm: false,
    };
  },
  computed: {
    finishedSets() {
      return (this.match?.sets || []).filter((s) => s.status === 'FINISHED');
    },
    setsWonA() {
      return this.finishedSets.filter((s) => s.teamAScore > s.teamBScore).length;
    },
    setsWonB() {
      return this.finishedSets.filter((s) => s.teamBScore > s.teamAScore).length;
    },
  },
  mounted() {
    this.fetchMatch();
    socket.on('match:score-updated', this.onMatchUpdate);
    socket.on('match:status-changed', this.onMatchUpdate);
  },
  unmounted() {
    socket.off('match:score-updated');
    socket.off('match:status-changed');
  },
  methods: {
    async fetchMatch() {
      const id = this.$route.params.id;
      try {
        const res = await api.get(`/matches/${id}`);
        this.match = res.data;
      } catch (e) {
        console.error(e);
      }
    },
    onMatchUpdate(updatedMatch) {
      if (updatedMatch.id === this.match?.id) {
        this.match = updatedMatch;
      }
    },
    async changeScore(team, delta) {
      this.errorMessage = '';
      try {
        const res = await api.post(`/matches/${this.match.id}/score`, { team, delta });
        this.match = res.data;
      } catch (e) {
        this.errorMessage = e.response?.data?.error || 'Ошибка при изменении счёта';
      }
    },
    async confirmFinishSet() {
      this.showConfirm = false;
      this.errorMessage = '';
      try {
        const res = await api.post(`/matches/${this.match.id}/finish-set`);
        this.match = res.data;
      } catch (e) {
        this.errorMessage = e.response?.data?.error || 'Нельзя завершить сет';
      }
    },
  },
};
</script>

<style scoped>
.live-scoreboard-page {
  max-width: 960px;
  margin: 0 auto;
  padding: 24px 16px 48px;
}

/* HEADER */
.scoreboard-header {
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

.scoreboard-header::before {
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

.header-title-box {
  text-align: center;
}

.header-title-box h2 {
  font-family: var(--font-display, 'Montserrat', sans-serif);
  font-size: 1.15rem;
  font-weight: 900;
  color: var(--color-cream-light, #FFF6E5);
  margin: 0 0 4px 0;
  letter-spacing: 0.5px;
}

.match-time-badge {
  font-size: 0.75rem;
  font-weight: 700;
  color: var(--color-gold, #E5A91D);
  text-transform: uppercase;
}

.live-badge {
  display: flex;
  align-items: center;
  gap: 6px;
  background: rgba(229, 57, 53, 0.15);
  border: 1px solid rgba(229, 57, 53, 0.4);
  color: #ef4444;
  font-family: var(--font-display, 'Montserrat', sans-serif);
  font-weight: 900;
  font-size: 0.85rem;
  padding: 6px 14px;
  border-radius: 20px;
}

.pulse-dot {
  width: 8px;
  height: 8px;
  background-color: #ef4444;
  border-radius: 50%;
  animation: pulse 1.5s infinite;
}

@keyframes pulse {
  0% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.7); }
  70% { transform: scale(1); box-shadow: 0 0 0 8px rgba(239, 68, 68, 0); }
  100% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(239, 68, 68, 0); }
}

/* SCORE DISPLAY */
.score-display {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-bottom: 24px;
}

.team-control-card {
  background: var(--bg-card, #ffffff);
  border: 1px solid var(--border-light, rgba(7, 21, 34, 0.08));
  border-radius: var(--radius-lg, 24px);
  padding: 28px 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  box-shadow: var(--shadow-card, 0 4px 20px rgba(7, 21, 34, 0.06));
}

.team-header-badge {
  text-align: center;
  margin-bottom: 16px;
}

.team-tag {
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  color: var(--color-gold-dark, #B88010);
  letter-spacing: 1px;
}

.team-title {
  font-family: var(--font-display, 'Montserrat', sans-serif);
  font-size: 1.4rem;
  font-weight: 800;
  color: var(--color-navy-dark, #071522);
  margin-top: 2px;
}

.score-box {
  background: linear-gradient(135deg, #071522 0%, #0B1B2B 100%);
  border: 2px solid var(--color-gold, #E5A91D);
  border-radius: var(--radius-md, 16px);
  width: 100%;
  max-width: 200px;
  height: 120px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 20px;
  box-shadow: inset 0 2px 10px rgba(0, 0, 0, 0.5);
}

.big-score {
  font-family: var(--font-display, 'Montserrat', sans-serif);
  font-size: 4.5rem;
  font-weight: 900;
  line-height: 1;
  color: var(--color-gold, #E5A91D);
  text-shadow: 0 0 15px rgba(229, 169, 29, 0.4);
}

.buttons-row {
  display: flex;
  gap: 12px;
  width: 100%;
  max-width: 240px;
}

.btn-score {
  height: 70px;
  border-radius: var(--radius-md, 16px);
  font-family: var(--font-display, 'Montserrat', sans-serif);
  font-size: 2.2rem;
  font-weight: 900;
  cursor: pointer;
  border: none;
  transition: all 0.15s ease;
  user-select: none;
}

.btn-plus {
  flex: 2;
  background: var(--color-gold, #E5A91D);
  color: var(--color-navy-dark, #071522);
  box-shadow: 0 4px 15px rgba(229, 169, 29, 0.3);
}

.btn-plus:active {
  transform: scale(0.96);
  background: var(--color-gold-light, #F0B52A);
}

.btn-minus {
  flex: 1;
  background: #0B1B2B;
  color: var(--color-cream-light, #FFF6E5);
  border: 1px solid rgba(229, 169, 29, 0.2);
}

.btn-minus:active {
  transform: scale(0.96);
  background: #071522;
}

/* STATUS PANEL */
.status-panel {
  background: var(--bg-card, #ffffff);
  border: 1px solid var(--border-light, rgba(7, 21, 34, 0.08));
  border-radius: var(--radius-lg, 24px);
  padding: 24px 28px;
  box-shadow: var(--shadow-card, 0 4px 20px rgba(7, 21, 34, 0.06));
}

.status-info-row {
  display: flex;
  justify-content: space-around;
  align-items: center;
  background: #f8fafc;
  border: 1px solid var(--border-light, rgba(7, 21, 34, 0.08));
  border-radius: var(--radius-md, 16px);
  padding: 16px;
  margin-bottom: 20px;
}

.set-indicator {
  display: flex;
  align-items: center;
  gap: 8px;
}

.set-indicator .lbl {
  font-size: 0.8rem;
  font-weight: 700;
  color: #64748b;
  text-transform: uppercase;
}

.set-indicator .val {
  font-family: var(--font-display, 'Montserrat', sans-serif);
  font-size: 1.4rem;
  font-weight: 900;
  color: var(--color-navy-dark, #071522);
  background: var(--color-gold, #E5A91D);
  padding: 2px 10px;
  border-radius: 8px;
}

.sets-summary {
  display: flex;
  align-items: center;
  gap: 10px;
}

.sets-lbl {
  font-size: 0.9rem;
  font-weight: 700;
  color: #64748b;
}

.sets-score-val {
  font-family: var(--font-display, 'Montserrat', sans-serif);
  font-size: 1.4rem;
  font-weight: 900;
  color: var(--color-navy-dark, #071522);
}

.btn-finish-set {
  width: 100%;
  padding: 18px;
  background: linear-gradient(135deg, var(--color-navy-dark, #071522) 0%, var(--color-navy, #0B1B2B) 100%);
  color: var(--color-gold, #E5A91D);
  border: 1px solid var(--color-gold, #E5A91D);
  border-radius: var(--radius-sm, 8px);
  font-family: var(--font-display, 'Montserrat', sans-serif);
  font-size: 1.1rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 4px 20px rgba(7, 21, 34, 0.2);
}

.btn-finish-set:hover {
  background: var(--color-gold, #E5A91D);
  color: var(--color-navy-dark, #071522);
  transform: translateY(-2px);
  box-shadow: 0 6px 24px rgba(229, 169, 29, 0.35);
}

/* ERROR BANNER */
.error-banner {
  display: flex;
  align-items: center;
  gap: 10px;
  background: rgba(229, 57, 53, 0.12);
  border: 1px solid rgba(229, 57, 53, 0.4);
  padding: 12px 16px;
  border-radius: var(--radius-sm, 8px);
  color: #c62828;
  font-size: 0.88rem;
  font-weight: 600;
  margin-bottom: 20px;
}

/* FINISHED OVERLAY */
.finished-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(7, 21, 34, 0.85);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 200;
  padding: 20px;
}

.finished-card {
  background: linear-gradient(135deg, #071522 0%, #0B1B2B 100%);
  border: 2px solid var(--color-gold, #E5A91D);
  border-radius: var(--radius-lg, 24px);
  text-align: center;
  max-width: 520px;
  width: 100%;
  padding: 40px;
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.5);
  color: var(--color-cream-light, #FFF6E5);
}

.trophy-icon {
  font-size: 4rem;
  margin-bottom: 12px;
}

.finished-title {
  font-family: var(--font-display, 'Montserrat', sans-serif);
  font-size: 1.6rem;
  font-weight: 900;
  color: var(--color-gold, #E5A91D);
  margin: 0 0 20px 0;
  letter-spacing: 1px;
}

.final-teams-score {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  margin-bottom: 20px;
}

.t-name {
  font-family: var(--font-display, 'Montserrat', sans-serif);
  font-size: 1.2rem;
  font-weight: 800;
}

.t-score {
  font-family: var(--font-display, 'Montserrat', sans-serif);
  font-size: 1.8rem;
  font-weight: 900;
  color: var(--color-gold, #E5A91D);
  background: rgba(229, 169, 29, 0.15);
  padding: 4px 16px;
  border-radius: 12px;
  border: 1px solid rgba(229, 169, 29, 0.3);
}

.winner-declaration {
  font-size: 1.1rem;
  margin-bottom: 28px;
  color: #cbd5e1;
}

.winner-declaration strong {
  color: var(--color-gold, #E5A91D);
}

.btn-return-schedule {
  display: inline-block;
  padding: 14px 28px;
  background: var(--color-gold, #E5A91D);
  color: var(--color-navy-dark, #071522);
  border-radius: var(--radius-sm, 8px);
  text-decoration: none;
  font-family: var(--font-display, 'Montserrat', sans-serif);
  font-size: 0.95rem;
  font-weight: 800;
  text-transform: uppercase;
  transition: all 0.2s ease;
}

.btn-return-schedule:hover {
  background: var(--color-gold-light, #F0B52A);
  transform: translateY(-2px);
  box-shadow: 0 4px 15px rgba(229, 169, 29, 0.4);
}

.fade-enter-active, .fade-leave-active {
  transition: opacity 0.3s ease;
}
.fade-enter-from, .fade-leave-to {
  opacity: 0;
}

/* RESPONSIVE */
@media (max-width: 640px) {
  .scoreboard-header {
    flex-direction: column;
    gap: 12px;
    text-align: center;
  }

  .score-display {
    grid-template-columns: 1fr;
  }

  .status-info-row {
    flex-direction: column;
    gap: 12px;
  }
}
</style>