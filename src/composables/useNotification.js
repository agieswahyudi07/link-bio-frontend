import { ref } from 'vue';

const notifications = ref([]);

export function useNotification() {
  const add = (message, type = 'success', duration = 3000) => {
    const id = Date.now() + Math.random().toString(36).substr(2, 9);
    const notification = { id, message, type };
    notifications.value.push(notification);

    setTimeout(() => {
      remove(id);
    }, duration);
  };

  const remove = (id) => {
    notifications.value = notifications.value.filter(n => n.id !== id);
  };

  const success = (message, duration) => add(message, 'success', duration);
  const error = (message, duration) => add(message, 'error', duration);
  const info = (message, duration) => add(message, 'info', duration);

  return {
    notifications,
    success,
    error,
    info,
    remove,
  };
}
