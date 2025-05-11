import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useUserStore = defineStore('user', () => {
  const userId = ref<string>('temp-user-id') // 临时用户ID，后续可以通过登录获取
  const isLoggedIn = ref(false)
  
  function login(id: string) {
    userId.value = id
    isLoggedIn.value = true
  }
  
  function logout() {
    userId.value = ''
    isLoggedIn.value = false
  }
  
  return {
    userId,
    isLoggedIn,
    login,
    logout
  }
})
