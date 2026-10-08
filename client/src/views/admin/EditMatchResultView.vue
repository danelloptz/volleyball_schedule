<template>
  <div class="page-container container">
    <!-- ADMIN HEADER NAV -->
    <div class="admin-nav-card">
      <router-link to="/admin/schedule" class="back-link">
        <span class="arrow">←</span> В расписание
      </router-link>
      <h2 class="nav-title">Редактирование результата матча</h2>
    </div>

    <!-- MAIN EDIT CARD -->
    <div v-if="match" class="editor-card">
      <!-- MATCH TEAMS HEADER -->
      <div class="match-teams-banner">
        <div class="team-box team-a">
          <span class="team-label">Команда А</span>
          <span class="team-name">{{ match.teamA.name }}</span>
        </div>
        <div class="vs-badge">VS</div>
        <div class="team-box team-b">
          <span class="team-label">Команда Б</span>
          <span class="team-name">{{ match.teamB.name }}</span>
        </div>
      </div>

      <!-- FORM -->
      <form @submit.prevent="saveResult" class="edit-form">
        <div class="sets-header">
          <h3 class="sets-title">Сеты и очки</h3>
          <span class="sets-counter">{{ sets.length }} / 3 сетов</span>
        </div>

        <div class="sets-list">
          <div v-for="(set, idx) in sets" :key="idx" class="set-row">
            <div class="set-number">
              <span class="set-badge">СЕТ {{ idx + 1 }}</span>
            </div>

            <div class="scores-input-group">
              <div class="score-input-wrap">
                <label class="score-lbl">{{ match.teamA.name }}</label>
                <input 
                  v-model.number="set.teamAScore" 
                  type="number" 
                  min="0" 
                  required 
                />
              </div>

              <span class="colon-divider">:</span>

              <div class="score-input-wrap">
                <label class="score-lbl">{{ match.teamB.name }}</label>
                <input 
                  v-model.number="set.teamBScore" 
                  type="number" 
                  min="0" 
                  required 
                />
              </div>
            </div>

            <div class="set-actions">
              <button 
                v-if="sets.length > 1" 
                type="button" 
                class="btn-delete-set" 
                @click="removeSet(idx)"
                title="Удалить этот сет"
              >
                <span>🗑️</span> Удалить
              </button>
            </div>
          </div>
        </div>

        <!-- ADD SET BUTTON -->
        <div v-if="sets.length < 3" class="add-set-box">
          <button type="button" class="btn-add-set" @click="addSet">
            <span class="plus-icon">+</span> Добавить сет
          </button>
        </div>

        <!-- ERROR BANNER -->
        <transition name="fade">
          <div v-if="error" class="error-banner">
            <span class="error-icon">⚠️</span>
            <span class="error-text">{{ error }}</span>
          </div>
        </transition>

        <!-- SUBMIT -->
        <div class="submit-box">
          <button type="submit" class="submit-btn" :disabled="isSubmitting">
            <span v-if="!isSubmitting">💾 Пересчитать результат и сохранить</span>
            <span v-else>Сохранение...</span>
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script>
import api from '../../services/api.js';

export default {
  data() {
    return {
      match: null,
      sets: [],
      error: '',
      isSubmitting: false,
    };
  },
  async mounted() {
    try {
      const id = this.$route.params.id;
      const res = await api.get(`/matches/${id}`);
      this.match = res.data;
      this.sets = (res.data.sets || []).map((s) => ({
        teamAScore: s.teamAScore,
        teamBScore: s.teamBScore,
      }));
    } catch (e) {
      console.error(e);
    }
  },
  methods: {
    addSet() {
      if (this.sets.length < 3) {
        this.sets.push({ teamAScore: 25, teamBScore: 20 });
      }
    },
    removeSet(idx) {
      this.sets.splice(idx, 1);
    },
    async saveResult() {
      this.error = '';
      this.isSubmitting = true;
      try {
        await api.put(`/matches/${this.match.id}/result`, { sets: this.sets });
        this.$router.push('/admin/schedule');
      } catch (e) {
        this.error = e.response?.data?.error || 'Ошибка валидации результатов';
      } finally {
        this.isSubmitting = false;
      }
    },
  },
};
</script>

<style scoped>
.page-container {
  padding-top: 24px;
  padding-bottom: 48px;
  max-width: 900px;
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

/* EDITOR CARD */
.editor-card {
  background: var(--bg-card, #ffffff);
  border: 1px solid var(--border-light, rgba(7, 21, 34, 0.08));
  border-radius: var(--radius-lg, 24px);
  padding: 32px;
  box-shadow: var(--shadow-card, 0 4px 20px rgba(7, 21, 34, 0.06));
}

/* MATCH TEAMS BANNER */
.match-teams-banner {
  background: linear-gradient(135deg, var(--color-navy-dark, #071522) 0%, var(--color-navy, #0B1B2B) 100%);
  border-radius: var(--radius-md, 16px);
  padding: 20px 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 28px;
  border: 1px solid rgba(229, 169, 29, 0.2);
}

.team-box {
  display: flex;
  flex-direction: column;
}

.team-box.team-b {
  text-align: right;
}

.team-label {
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1px;
  color: var(--color-gold, #E5A91D);
  margin-bottom: 2px;
}

.team-name {
  font-family: var(--font-display, 'Montserrat', sans-serif);
  font-size: 1.35rem;
  font-weight: 800;
  color: var(--color-cream-light, #FFF6E5);
}

.vs-badge {
  font-family: var(--font-display, 'Montserrat', sans-serif);
  font-size: 0.85rem;
  font-weight: 900;
  color: var(--color-gold, #E5A91D);
  background: rgba(229, 169, 29, 0.15);
  border: 1px solid rgba(229, 169, 29, 0.3);
  padding: 6px 14px;
  border-radius: 20px;
}

/* SETS LIST */
.sets-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  border-bottom: 2px solid rgba(7, 21, 34, 0.06);
  padding-bottom: 10px;
}

.sets-title {
  font-family: var(--font-display, 'Montserrat', sans-serif);
  font-size: 1.15rem;
  font-weight: 800;
  color: var(--color-navy-dark, #071522);
  margin: 0;
}

.sets-counter {
  font-size: 0.8rem;
  font-weight: 700;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.sets-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.set-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #f8fafc;
  border: 1px solid var(--border-light, rgba(7, 21, 34, 0.08));
  border-radius: var(--radius-md, 16px);
  padding: 16px 20px;
  gap: 16px;
}

.set-badge {
  font-family: var(--font-display, 'Montserrat', sans-serif);
  font-size: 0.8rem;
  font-weight: 800;
  color: var(--color-navy-dark, #071522);
  background: rgba(7, 21, 34, 0.06);
  padding: 6px 12px;
  border-radius: 8px;
}

.scores-input-group {
  display: flex;
  align-items: center;
  gap: 16px;
}

.score-input-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.score-lbl {
  font-size: 0.7rem;
  font-weight: 700;
  color: #64748b;
  max-width: 100px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.score-input-wrap input {
  width: 72px;
  padding: 10px;
  font-family: var(--font-display, 'Montserrat', sans-serif);
  font-size: 1.3rem;
  font-weight: 800;
  text-align: center;
  color: var(--color-navy-dark, #071522);
  background: #ffffff;
  border: 1px solid var(--border-light, rgba(7, 21, 34, 0.2));
  border-radius: var(--radius-sm, 8px);
  outline: none;
  transition: all 0.2s ease;
}

.score-input-wrap input:focus {
  border-color: var(--color-gold, #E5A91D);
  box-shadow: 0 0 10px rgba(229, 169, 29, 0.25);
}

.colon-divider {
  font-size: 1.5rem;
  font-weight: 900;
  color: var(--color-navy-dark, #071522);
  align-self: flex-end;
  margin-bottom: 6px;
}

.btn-delete-set {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 12px;
  background: rgba(229, 57, 53, 0.1);
  color: #e53935;
  border: 1px solid rgba(229, 57, 53, 0.25);
  border-radius: var(--radius-sm, 8px);
  font-weight: 700;
  font-size: 0.8rem;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-delete-set:hover {
  background: #e53935;
  color: #ffffff;
}

/* ADD SET BOX */
.add-set-box {
  margin-top: 16px;
}

.btn-add-set {
  width: 100%;
  padding: 12px;
  background: transparent;
  border: 2px dashed rgba(229, 169, 29, 0.5);
  color: var(--color-navy-dark, #071522);
  border-radius: var(--radius-md, 16px);
  font-family: var(--font-display, 'Montserrat', sans-serif);
  font-weight: 700;
  font-size: 0.9rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: all 0.2s ease;
}

.btn-add-set:hover {
  background: rgba(229, 169, 29, 0.08);
  border-color: var(--color-gold, #E5A91D);
}

.plus-icon {
  font-size: 1.2rem;
  font-weight: 900;
  color: var(--color-gold-dark, #B88010);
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
  margin-top: 20px;
}

/* SUBMIT BOX */
.submit-box {
  margin-top: 24px;
}

.submit-btn {
  width: 100%;
  padding: 16px;
  background: var(--color-gold, #E5A91D);
  color: var(--color-navy-dark, #071522);
  border: none;
  border-radius: var(--radius-sm, 8px);
  font-family: var(--font-display, 'Montserrat', sans-serif);
  font-size: 1rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 4px 15px rgba(229, 169, 29, 0.3);
}

.submit-btn:hover:not(:disabled) {
  background: var(--color-gold-light, #F0B52A);
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(229, 169, 29, 0.45);
}

.submit-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.fade-enter-active, .fade-leave-active {
  transition: opacity 0.2s ease;
}
.fade-enter-from, .fade-leave-to {
  opacity: 0;
}

/* RESPONSIVE */
@media (max-width: 640px) {
  .admin-nav-card {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .match-teams-banner {
    flex-direction: column;
    gap: 12px;
    text-align: center;
  }

  .team-box.team-b {
    text-align: center;
  }

  .set-row {
    flex-direction: column;
    align-items: center;
    gap: 12px;
  }

  .btn-delete-set {
    width: 100%;
    justify-content: center;
  }
}
</style>