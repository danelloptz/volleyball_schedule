<template>
  <div class="page-container container">
    <!-- ADMIN NAV HEADER -->
    <div class="admin-nav-card">
      <router-link to="/admin" class="back-link">
        <span class="arrow">←</span> Dashboard
      </router-link>
      <h2 class="nav-title">Управление Расписанием</h2>
    </div>

    <!-- CREATE MATCH FORM CARD -->
    <div class="form-card card">
      <div class="card-header-title">
        <span class="icon">➕</span>
        <h3>Добавить матч в расписание</h3>
      </div>

      <form @submit.prevent="createMatch" class="grid-form">
        <div class="form-group">
          <label class="form-label">Время (HH:mm)</label>
          <input 
            v-model="form.scheduledTime" 
            type="text" 
            placeholder="10:30" 
            class="form-input"
            required 
          />
        </div>

        <div class="form-group">
          <label class="form-label">Команда 1</label>
          <select v-model="form.teamAId" class="form-select" required>
            <option value="" disabled>Выберите команду A</option>
            <option v-for="t in teams" :key="t.id" :value="t.id">{{ t.name }}</option>
          </select>
        </div>

        <div class="form-group">
          <label class="form-label">Команда 2</label>
          <select v-model="form.teamBId" class="form-select" required>
            <option value="" disabled>Выберите команду B</option>
            <option v-for="t in teams" :key="t.id" :value="t.id">{{ t.name }}</option>
          </select>
        </div>

        <div class="btn-submit-container">
          <button class="submit-btn" type="submit">
            <span>Создать матч</span>
          </button>
        </div>
      </form>

      <transition name="fade">
        <div v-if="error" class="error-banner">
          <span class="error-icon">⚠️</span>
          <span>{{ error }}</span>
        </div>
      </transition>
    </div>

    <!-- MATCHES TABLE CARD -->
    <div class="table-card card">
      <div class="card-header-title">
        <span class="icon">📅</span>
        <h3>Расписание матчей</h3>
      </div>

      <div class="table-wrapper">
        <table class="schedule-table">
          <thead>
            <tr>
              <th>Время</th>
              <th>Команда A</th>
              <th>Команда B</th>
              <th>Статус</th>
              <th>Счёт</th>
              <th class="text-right">Действия</th>
            </tr>
          </thead>
          <tbody>
            <tr 
              v-for="m in matches" 
              :key="m.id" 
              :class="{ 'row-live': m.status === 'LIVE' }"
            >
              <td class="time-cell">
                <span class="time-badge">{{ m.scheduledTime }}</span>
              </td>
              <td class="team-cell font-bold">{{ m.teamA.name }}</td>
              <td class="team-cell font-bold">{{ m.teamB.name }}</td>
              <td>
                <span v-if="m.status === 'LIVE'" class="status-badge badge-live">
                  <span class="pulse-dot"></span> LIVE
                </span>
                <span v-else-if="m.status === 'FINISHED'" class="status-badge badge-finished">
                  Завершён
                </span>
                <span v-else class="status-badge badge-scheduled">
                  Запланирован
                </span>
              </td>
              <td class="score-cell">
                <span v-if="m.status === 'FINISHED'" class="finished-score">{{ getSetsScore(m) }}</span>
                <span v-else-if="m.status === 'LIVE'" class="live-score">{{ m.teamACurrentScore }} : {{ m.teamBCurrentScore }}</span>
                <span v-else class="no-score">—</span>
              </td>
              <td class="actions-cell">
                <button 
                  v-if="m.status === 'SCHEDULED'" 
                  class="action-btn btn-start" 
                  @click="startMatch(m.id)"
                >
                  ▶ Начать
                </button>
                
                <router-link 
                  v-if="m.status === 'LIVE'" 
                  :to="`/admin/matches/${m.id}/live`" 
                  class="action-btn btn-scoreboard"
                >
                  🔴 Табло
                </router-link>
                
                <router-link 
                  v-if="m.status === 'FINISHED'" 
                  :to="`/admin/matches/${m.id}/edit`" 
                  class="action-btn btn-edit"
                >
                  ✏️ Редактировать
                </router-link>
                
                <button 
                  class="action-btn btn-del" 
                  @click="deleteMatch(m)" 
                  title="Удалить матч"
                >
                  🗑️
                </button>
              </td>
            </tr>
            <tr v-if="matches.length === 0">
              <td colspan="6" class="empty-table">
                Матчи пока не добавлены
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script>
import api from '../../services/api.js';

export default {
  data() {
    return {
      teams: [],
      matches: [],
      form: { scheduledTime: '', teamAId: '', teamBId: '' },
      error: '',
    };
  },
  mounted() {
    this.fetchData();
  },
  methods: {
    async fetchData() {
      const [tRes, mRes] = await Promise.all([api.get('/teams'), api.get('/matches')]);
      this.teams = tRes.data;
      this.matches = mRes.data;
    },
    async createMatch() {
      this.error = '';
      try {
        await api.post('/matches', this.form);
        this.form = { scheduledTime: '', teamAId: '', teamBId: '' };
        this.fetchData();
      } catch (e) {
        this.error = e.response?.data?.error || 'Ошибка при создании матча';
      }
    },
    async startMatch(id) {
      try {
        await api.post(`/matches/${id}/start`);
        this.$router.push(`/admin/matches/${id}/live`);
      } catch (e) {
        alert(e.response?.data?.error || 'Не удалось запустить матч');
      }
    },
    async deleteMatch(m) {
      const msg = m.status === 'FINISHED'
        ? 'Этот матч уже завершён. Его удаление изменит турнирную таблицу. Продолжить?'
        : 'Удалить этот матч из расписания?';
      if (!confirm(msg)) return;

      try {
        await api.delete(`/matches/${m.id}`);
        this.fetchData();
      } catch (e) {
        alert(e.response?.data?.error || 'Ошибка при удалении');
      }
    },
    getSetsScore(m) {
      const sets = m.sets.filter((s) => s.status === 'FINISHED');
      const wA = sets.filter((s) => s.teamAScore > s.teamBScore).length;
      const wB = sets.filter((s) => s.teamBScore > s.teamAScore).length;
      return `${wA} : ${wB}`;
    },
  },
};
</script>

<style scoped>
.page-container {
  padding-top: 24px;
  padding-bottom: 48px;
  max-width: 1100px;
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

/* CARDS COMMON */
.card {
  background: var(--bg-card, #ffffff);
  border: 1px solid var(--border-light, rgba(7, 21, 34, 0.08));
  border-radius: var(--radius-lg, 24px);
  padding: 28px;
  box-shadow: var(--shadow-card, 0 4px 20px rgba(7, 21, 34, 0.06));
  margin-bottom: 24px;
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

/* GRID FORM */
.grid-form {
  display: grid;
  grid-template-columns: 1fr 2fr 2fr 1.5fr;
  gap: 16px;
  align-items: end;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.form-label {
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: #64748b;
}

.form-input, .form-select {
  width: 100%;
  padding: 12px 14px;
  font-family: inherit;
  font-size: 0.95rem;
  font-weight: 600;
  color: var(--color-navy-dark, #071522);
  background: #f8fafc;
  border: 1px solid var(--border-light, rgba(7, 21, 34, 0.15));
  border-radius: var(--radius-sm, 8px);
  outline: none;
  transition: all 0.2s ease;
}

.form-input:focus, .form-select:focus {
  border-color: var(--color-gold, #E5A91D);
  background: #ffffff;
  box-shadow: 0 0 10px rgba(229, 169, 29, 0.2);
}

.submit-btn {
  width: 100%;
  padding: 12px;
  background: var(--color-gold, #E5A91D);
  color: var(--color-navy-dark, #071522);
  border: none;
  border-radius: var(--radius-sm, 8px);
  font-family: var(--font-display, 'Montserrat', sans-serif);
  font-weight: 800;
  font-size: 0.9rem;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 4px 12px rgba(229, 169, 29, 0.25);
}

.submit-btn:hover {
  background: var(--color-gold-light, #F0B52A);
  transform: translateY(-1px);
  box-shadow: 0 6px 16px rgba(229, 169, 29, 0.35);
}

/* ERROR BANNER */
.error-banner {
  display: flex;
  align-items: center;
  gap: 10px;
  background: rgba(229, 57, 53, 0.12);
  border: 1px solid rgba(229, 57, 53, 0.4);
  padding: 10px 14px;
  border-radius: var(--radius-sm, 8px);
  color: #c62828;
  font-size: 0.85rem;
  font-weight: 600;
  margin-top: 16px;
}

/* TABLE STYLES */
.table-wrapper {
  overflow-x: auto;
}

.schedule-table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
}

.schedule-table th {
  background: linear-gradient(135deg, #071522 0%, #0B1B2B 100%);
  color: var(--color-gold, #E5A91D);
  font-family: var(--font-display, 'Montserrat', sans-serif);
  font-size: 0.8rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  padding: 14px 16px;
}

.schedule-table th:first-child {
  border-top-left-radius: var(--radius-sm, 8px);
}

.schedule-table th:last-child {
  border-top-right-radius: var(--radius-sm, 8px);
}

.schedule-table td {
  padding: 14px 16px;
  border-bottom: 1px solid var(--border-light, rgba(7, 21, 34, 0.08));
  font-size: 0.95rem;
  color: var(--color-navy-dark, #071522);
}

.schedule-table tbody tr:hover {
  background: #f8fafc;
}

.schedule-table tbody tr.row-live {
  background: rgba(239, 68, 68, 0.04);
}

.time-badge {
  font-family: var(--font-display, 'Montserrat', sans-serif);
  font-weight: 800;
  background: rgba(7, 21, 34, 0.06);
  padding: 4px 10px;
  border-radius: 6px;
}

.font-bold {
  font-weight: 700;
}

/* STATUS BADGES */
.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.75rem;
  font-weight: 800;
  padding: 4px 10px;
  border-radius: 12px;
  text-transform: uppercase;
}

.badge-live {
  background: rgba(239, 68, 68, 0.12);
  color: #ef4444;
  border: 1px solid rgba(239, 68, 68, 0.3);
}

.pulse-dot {
  width: 6px;
  height: 6px;
  background-color: #ef4444;
  border-radius: 50%;
  animation: pulse 1.5s infinite;
}

@keyframes pulse {
  0% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.7); }
  70% { transform: scale(1); box-shadow: 0 0 0 6px rgba(239, 68, 68, 0); }
  100% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(239, 68, 68, 0); }
}

.badge-finished {
  background: rgba(100, 116, 139, 0.12);
  color: #475569;
}

.badge-scheduled {
  background: rgba(229, 169, 29, 0.15);
  color: var(--color-gold-dark, #B88010);
}

/* SCORES */
.finished-score {
  font-family: var(--font-display, 'Montserrat', sans-serif);
  font-weight: 800;
  color: var(--color-navy-dark, #071522);
}

.live-score {
  font-family: var(--font-display, 'Montserrat', sans-serif);
  font-weight: 900;
  color: #ef4444;
}

.no-score {
  color: #94a3b8;
}

/* ACTIONS */
.actions-cell {
  display: flex;
  align-items: center;
  gap: 8px;
  justify-content: flex-end;
}

.action-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 6px 12px;
  border-radius: var(--radius-sm, 8px);
  font-size: 0.8rem;
  font-weight: 700;
  text-decoration: none;
  border: none;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-start {
  background: var(--color-gold, #E5A91D);
  color: var(--color-navy-dark, #071522);
}

.btn-start:hover {
  background: var(--color-gold-light, #F0B52A);
  transform: translateY(-1px);
}

.btn-scoreboard {
  background: #ef4444;
  color: #ffffff;
}

.btn-scoreboard:hover {
  background: #dc2626;
  transform: translateY(-1px);
}

.btn-edit {
  background: #f1f5f9;
  color: var(--color-navy-dark, #071522);
  border: 1px solid var(--border-light, rgba(7, 21, 34, 0.15));
}

.btn-edit:hover {
  background: #e2e8f0;
}

.btn-del {
  background: rgba(229, 57, 53, 0.08);
  color: #e53935;
  padding: 6px 10px;
}

.btn-del:hover {
  background: #e53935;
  color: #ffffff;
}

.empty-table {
  text-align: center;
  padding: 32px !important;
  color: #94a3b8;
  font-weight: 600;
}

.text-right {
  text-align: right;
}

.fade-enter-active, .fade-leave-active {
  transition: opacity 0.2s ease;
}
.fade-enter-from, .fade-leave-to {
  opacity: 0;
}

/* RESPONSIVE */
@media (max-width: 868px) {
  .grid-form {
    grid-template-columns: 1fr 1fr;
  }
}

@media (max-width: 580px) {
  .admin-nav-card {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .grid-form {
    grid-template-columns: 1fr;
  }
}
</style>