import { ref } from 'vue';

interface Notification {
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
  id: number;
}

export function useNotification() {
  const notifications = ref<Notification[]>([]);
  let nextId = 0;

  const showNotification = (message: string, type: 'success' | 'error' | 'info' | 'warning' = 'info') => {
    const id = nextId++;
    notifications.value.push({ message, type, id });
    
    // 自动移除通知
    setTimeout(() => {
      removeNotification(id);
    }, 3000);
    
    return id;
  };

  const removeNotification = (id: number) => {
    const index = notifications.value.findIndex(n => n.id === id);
    if (index !== -1) {
      notifications.value.splice(index, 1);
    }
  };

  return {
    notifications,
    showNotification,
    removeNotification
  };
}