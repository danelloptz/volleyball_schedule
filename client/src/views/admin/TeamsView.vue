<template>
  <div class="page-container container">
    <!-- ADMIN NAV HEADER -->
    <div class="admin-nav-card">
      <router-link to="/admin" class="back-link">
        <span class="arrow">←</span> Dashboard
      </router-link>
      <h2 class="nav-title">Управление Командами</h2>
    </div>

    <!-- ADD TEAM CARD -->
    <div class="form-card card">
      <div class="card-header-title">
        <span class="icon">🛡️</span>
        <h3>Добавить команду</h3>
      </div>

      <form @submit.prevent="addTeam" class="inline-form">
        <div class="input-wrapper">
          <input 
            v-model="newTeamName" 
            type="text" 
            placeholder="Название команды" 
            class="form-input" 
            required 
          />
        </div>
        <button class="submit-btn" type="submit">
          <span>Добавить</span>
        </button>
      </form>

      <transition name="fade">
        <div v-if="error" class="error-banner">
          <span class="error-icon">⚠️</span>
          <span>{{ error }}</span>
        </div>
      </transition>
    </div>

    <!-- TEAMS LIST CARD -->
    <div class="card teams-card">
      <div class="card-header-title">
        <span class="icon">👥</span>
        <h3>Список команд <span class="count-badge">{{ teams.length }}</span></h3>
      </div>

      <ul v-if="teams.length > 0" class="teams-list">
        <li v-for="t in teams" :key="t.id" class="team-item">
          <div class="team-info">
            <template v-if="editingId === t.id">
              <input 
                v-model="editName" 
                type="text" 
                class="form-input edit-input" 
                @keyup.enter="saveEdit(t.id)"
                @keyup.esc="editingId = null"
                autofocus
              />
            </template>
            <template v-else>
              <span class="team-badge-icon">🛡️</span>
              <span class="team-name">{{ t.name }}</span>
            </template>
          </div>

          <div class="actions">
            <template v-if="editingId === t.id">
              <button class="action-btn btn-save" @click="saveEdit(t.id)">Сохранить</button>
              <button class="action-btn btn-cancel" @click="editingId = null">Отмена</button>
            </template>
            <template v-else>
              <button class="action-btn btn-edit" @click="startEdit(t)">✏️ Изм.</button>
              <button class="action-btn btn-del" @click="deleteTeam(t.id)">🗑️ Удалить</button>
            </template>
          </div>
        </li>
      </ul>

      <div v-else class="empty-list">
        Команды пока не добавлены
      </div>
    </div>
  </div>
</template>

<script>
import api from '../../services/api.js';

export default {
  data() {
    return { teams: [], newTeamName: '', editingId: null, editName: '', error: '' };
  },
  mounted() { this.fetchTeams(); },
  methods: {
    async fetchTeams() {
      const res = await api.get('/teams');
      this.teams = res.data;
    },
    async addTeam() {
      this.error = '';
      try {
        await api.post('/teams', { name: this.newTeamName });
        this.newTeamName = '';
        this.fetchTeams();
      } catch (e) {
        this.error = e.response?.data?.error || 'Ошибка создания команды';
      }
    },
    startEdit(t) { this.editingId = t.id; this.editName = t.name; },
    async saveEdit(id) {
      try {
        await api.put(`/teams/${id}`, { name: this.editName });
        this.editingId = null;
        this.fetchTeams();
      } catch (e) {
        alert(e.response?.data?.error || 'Ошибка обновления');
      }
    },
    async deleteTeam(id) {
      if (!confirm('Удалить команду?')) return;
      try {
        await api.delete(`/teams/${id}`);
        this.fetchTeams();
      } catch (e) {
        alert(e.response?.data?.error || 'Ошибка удаления');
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
  display: flex;
  align-items: center;
  gap: 8px;
}

.card-header-title .icon {
  font-size: 1.2rem;
}

.count-badge {
  background: linear-gradient(135deg, var(--color-navy-dark, #071522) 0%, var(--color-navy, #0B1B2B) 100%);
  color: var(--color-gold, #E5A91D);
  border: 1px solid rgba(229, 169, 29, 0.3);
  font-size: 0.75rem;
  padding: 2px 8px;
  border-radius: 12px;
}

/* INLINE FORM */
.inline-form {
  display: flex;
  gap: 12px;
}

.input-wrapper {
  flex: 1;
}

.form-input {
  width: 100%;
  padding: 12px 16px;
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

.form-input:focus {
  border-color: var(--color-gold, #E5A91D);
  background: #ffffff;
  box-shadow: 0 0 10px rgba(229, 169, 29, 0.2);
}

.edit-input {
  background: #ffffff;
  border-color: var(--color-gold, #E5A91D);
  padding: 8px 12px;
}

.submit-btn {
  padding: 12px 24px;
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
  white-space: nowrap;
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

/* TEAMS LIST */
.teams-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.team-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 12px;
  border-bottom: 1px solid var(--border-light, rgba(7, 21, 34, 0.08));
  transition: background 0.15s ease;
}

.team-item:last-child {
  border-bottom: none;
}

.team-item:hover {
  background: #f8fafc;
  border-radius: var(--radius-sm, 8px);
}

.team-info {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1;
}

.team-badge-icon {
  font-size: 1.1rem;
  opacity: 0.8;
}

.team-name {
  font-weight: 700;
  color: var(--color-navy-dark, #071522);
  font-size: 1rem;
}

/* ACTIONS */
.actions {
  display: flex;
  gap: 8px;
  align-items: center;
}

.action-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 7px 14px;
  border-radius: var(--radius-sm, 8px);
  font-size: 0.82rem;
  font-weight: 700;
  border: none;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-save {
  background: var(--color-gold, #E5A91D);
  color: var(--color-navy-dark, #071522);
}

.btn-save:hover {
  background: var(--color-gold-light, #F0B52A);
}

.btn-cancel {
  background: #f1f5f9;
  color: #64748b;
  border: 1px solid var(--border-light, rgba(7, 21, 34, 0.15));
}

.btn-cancel:hover {
  background: #e2e8f0;
}

.btn-edit {
  background: #f1f5f9;
  color: var(--color-navy-dark, #071522);
  border: 1px solid var(--border-light, rgba(7, 21, 34, 0.15));
}

.btn-edit:hover {
  background: #e2e8f0;
  transform: translateY(-1px);
}

.btn-del {
  background: rgba(229, 57, 53, 0.08);
  color: #e53935;
}

.btn-del:hover {
  background: #e53935;
  color: #ffffff;
  transform: translateY(-1px);
}

.empty-list {
  text-align: center;
  padding: 32px 0;
  color: #94a3b8;
  font-weight: 600;
}

.fade-enter-active, .fade-leave-active {
  transition: opacity 0.2s ease;
}
.fade-enter-from, .fade-leave-to {
  opacity: 0;
}

/* RESPONSIVE */
@media (max-width: 580px) {
  .admin-nav-card {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .inline-form {
    flex-direction: column;
  }

  .submit-btn {
    width: 100%;
  }

  .team-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .actions {
    width: 100%;
    justify-content: flex-end;
  }
}
</style>