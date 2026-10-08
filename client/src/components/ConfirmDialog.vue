<template>
  <transition name="modal-fade">
    <div v-if="isOpen" class="modal-backdrop" @click.self="$emit('cancel')">
      <div class="modal-box card">
        <div class="modal-header">
          <span class="modal-icon">⚠️</span>
          <h3>{{ title }}</h3>
        </div>
        
        <div class="modal-body">
          <p>{{ message }}</p>
        </div>

        <div class="modal-actions">
          <button class="action-btn btn-cancel" @click="$emit('cancel')">
            Отмена
          </button>
          <button class="action-btn btn-confirm" @click="$emit('confirm')">
            Подтвердить
          </button>
        </div>
      </div>
    </div>
  </transition>
</template>

<script>
export default {
  props: { 
    isOpen: {
      type: Boolean,
      default: false
    }, 
    title: {
      type: String,
      default: 'Подтверждение'
    }, 
    message: {
      type: String,
      default: 'Вы уверены, что хотите выполнить это действие?'
    } 
  },
  emits: ['confirm', 'cancel'],
};
</script>

<style scoped>
.modal-backdrop {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(7, 21, 34, 0.75);
  backdrop-filter: blur(6px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 16px;
}

.modal-box {
  max-width: 440px;
  width: 100%;
  background: var(--bg-card, #ffffff);
  border: 1px solid var(--border-light, rgba(7, 21, 34, 0.12));
  border-radius: var(--radius-lg, 24px);
  padding: 24px 28px;
  box-shadow: 0 20px 40px rgba(7, 21, 34, 0.3);
  position: relative;
  overflow: hidden;
}

.modal-box::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, var(--color-navy-dark, #071522), var(--color-gold, #E5A91D), var(--color-navy-dark, #071522));
}

.modal-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 14px;
}

.modal-header h3 {
  font-family: var(--font-display, 'Montserrat', sans-serif);
  font-size: 1.15rem;
  font-weight: 800;
  color: var(--color-navy-dark, #071522);
  margin: 0;
}

.modal-icon {
  font-size: 1.3rem;
}

.modal-body p {
  margin: 0;
  font-size: 0.95rem;
  line-height: 1.5;
  color: #475569;
  font-weight: 500;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 24px;
}

.action-btn {
  padding: 10px 20px;
  border-radius: var(--radius-sm, 8px);
  font-family: var(--font-display, 'Montserrat', sans-serif);
  font-weight: 700;
  font-size: 0.85rem;
  border: none;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-cancel {
  background: #f1f5f9;
  color: #64748b;
  border: 1px solid var(--border-light, rgba(7, 21, 34, 0.15));
}

.btn-cancel:hover {
  background: #e2e8f0;
  color: var(--color-navy-dark, #071522);
}

.btn-confirm {
  background: var(--color-gold, #E5A91D);
  color: var(--color-navy-dark, #071522);
  box-shadow: 0 4px 12px rgba(229, 169, 29, 0.25);
}

.btn-confirm:hover {
  background: var(--color-gold-light, #F0B52A);
  transform: translateY(-1px);
  box-shadow: 0 6px 16px rgba(229, 169, 29, 0.35);
}

/* TRANSITION ANIMATION */
.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.25s ease;
}

.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}

.modal-fade-enter-active .modal-box,
.modal-fade-leave-active .modal-box {
  transition: transform 0.25s ease;
}

.modal-fade-enter-from .modal-box,
.modal-fade-leave-to .modal-box {
  transform: scale(0.95) translateY(-10px);
}
</style>