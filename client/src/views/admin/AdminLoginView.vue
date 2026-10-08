<template>
  <div class="login-page">
    <div class="login-card">
      <div class="card-header">
        <div class="badge-tag">
          <span class="lock-icon">🔒</span> SECURE ACCESS
        </div>
        <h2 class="title">
          <span class="vball">🏐</span> Админ-панель
        </h2>
        <p class="subtitle">Управление турнирами и матчами</p>
      </div>

      <form @submit.prevent="handleLogin" class="login-form">
        <div class="form-group">
          <label for="admin-login">Логин</label>
          <div class="input-wrapper">
            <input 
              id="admin-login"
              v-model="login" 
              type="text" 
              placeholder="Введите логин"
              required 
              autocomplete="username"
            />
          </div>
        </div>

        <div class="form-group">
          <label for="admin-password">Пароль</label>
          <div class="input-wrapper">
            <input 
              id="admin-password"
              v-model="password" 
              type="password" 
              placeholder="••••••••"
              required 
              autocomplete="current-password"
            />
          </div>
        </div>

        <transition name="fade">
          <div v-if="error" class="error-banner">
            <span class="error-icon">⚠️</span>
            <span class="error-text">{{ error }}</span>
          </div>
        </transition>

        <button 
          class="submit-btn" 
          type="submit" 
          :disabled="isSubmitting"
        >
          <span v-if="!isSubmitting">Войти в панель →</span>
          <span v-else class="btn-loader">Авторизация...</span>
        </button>
      </form>
    </div>
  </div>
</template>

<script>
import api from '../../services/api.js';

export default {
  data() {
    return {
      login: '',
      password: '',
      error: '',
      isSubmitting: false,
    };
  },
  methods: {
    async handleLogin() {
      this.error = '';
      this.isSubmitting = true;
      try {
        await api.post('/admin/login', { login: this.login, password: this.password });
        this.$router.push('/admin');
      } catch (e) {
        this.error = e.response?.data?.error || 'Неверные данные для входа';
      } finally {
        this.isSubmitting = false;
      }
    },
  },
};
</script>

<style scoped>
.login-page {
  min-height: calc(100vh - 120px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px 16px;
  background: radial-gradient(circle at top, rgba(77, 59, 145, 0.15) 0%, transparent 60%),
              radial-gradient(circle at bottom, rgba(229, 169, 29, 0.08) 0%, transparent 50%);
}

.login-card {
  width: 100%;
  max-width: 420px;
  background: linear-gradient(135deg, var(--color-navy-dark, #071522) 0%, var(--color-navy, #0B1B2B) 100%);
  border: 1px solid var(--border-gold, rgba(229, 169, 29, 0.35));
  border-radius: var(--radius-lg, 24px);
  padding: 40px 32px;
  box-shadow: var(--shadow-card, 0 12px 40px rgba(7, 21, 34, 0.35)),
              0 0 30px rgba(229, 169, 29, 0.08);
  position: relative;
  overflow: hidden;
}

.login-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, var(--color-gold, #E5A91D), var(--color-gold-light, #F0B52A), var(--color-gold, #E5A91D));
}

.card-header {
  text-align: center;
  margin-bottom: 32px;
}

.badge-tag {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.7rem;
  font-weight: 800;
  letter-spacing: 1.5px;
  text-transform: uppercase;
  color: var(--color-gold, #E5A91D);
  background: rgba(229, 169, 29, 0.1);
  padding: 4px 12px;
  border-radius: 20px;
  border: 1px solid rgba(229, 169, 29, 0.25);
  margin-bottom: 12px;
}

.lock-icon {
  font-size: 0.75rem;
}

.title {
  font-family: var(--font-display, 'Montserrat', sans-serif);
  font-size: 1.8rem;
  font-weight: 900;
  color: var(--color-cream-light, #FFF6E5);
  margin: 0 0 6px 0;
  letter-spacing: -0.5px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
}

.vball {
  font-size: 1.6rem;
}

.subtitle {
  color: var(--color-cream-muted, #E9DCC1);
  font-size: 0.85rem;
  margin: 0;
  opacity: 0.8;
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.form-group label {
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1px;
  color: var(--color-cream-muted, #E9DCC1);
}

.input-wrapper input {
  width: 100%;
  padding: 12px 16px;
  background: rgba(16, 31, 46, 0.8);
  border: 1px solid rgba(229, 169, 29, 0.25);
  border-radius: var(--radius-sm, 8px);
  color: #ffffff;
  font-family: var(--font-body, inherit);
  font-size: 0.95rem;
  outline: none;
  box-sizing: border-box;
  transition: all 0.2s ease;
}

.input-wrapper input:focus {
  border-color: var(--color-gold, #E5A91D);
  box-shadow: 0 0 12px rgba(229, 169, 29, 0.25);
  background: rgba(16, 31, 46, 0.95);
}

.input-wrapper input::placeholder {
  color: rgba(233, 220, 193, 0.35);
}

.error-banner {
  display: flex;
  align-items: center;
  gap: 10px;
  background: rgba(229, 57, 53, 0.12);
  border: 1px solid rgba(229, 57, 53, 0.4);
  padding: 10px 14px;
  border-radius: var(--radius-sm, 8px);
  color: #ff8a80;
  font-size: 0.85rem;
  font-weight: 600;
}

.error-icon {
  font-size: 1rem;
}

.submit-btn {
  width: 100%;
  margin-top: 8px;
  padding: 14px 20px;
  background: var(--color-gold, #E5A91D);
  color: var(--color-navy-dark, #071522);
  border: none;
  border-radius: var(--radius-sm, 8px);
  font-family: var(--font-display, 'Montserrat', sans-serif);
  font-size: 0.95rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 4px 15px rgba(229, 169, 29, 0.25);
}

.submit-btn:hover:not(:disabled) {
  background: var(--color-gold-light, #F0B52A);
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(229, 169, 29, 0.4);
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

@media (max-width: 480px) {
  .login-card {
    padding: 28px 20px;
  }
  
  .title {
    font-size: 1.5rem;
  }
}
</style>