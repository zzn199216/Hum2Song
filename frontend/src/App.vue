<template>
  <header>
    <div class="logo">
      <router-link to="/">Hum2Song</router-link>
    </div>
    <nav>
      <router-link to="/">录制</router-link>
      <router-link to="/playback">回放</router-link>
      <router-link to="/help">帮助</router-link>
    </nav>
  </header>

  <RouterView />
  
  <footer>
    <p>&copy; 2025 Hum2Song - 将哼唱变为音乐</p>
  </footer>
</template>

<style scoped>
header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 30px;
  background-color: #fff;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.logo a {
  font-size: 24px;
  font-weight: bold;
  color: #333;
  text-decoration: none;
}

nav {
  display: flex;
  gap: 20px;
}

nav a {
  color: #555;
  text-decoration: none;
  padding: 5px 10px;
  border-radius: 4px;
  transition: background-color 0.3s;
}

nav a:hover {
  background-color: #f5f5f5;
}

nav a.router-link-active {
  color: #2196F3;
  font-weight: bold;
}

footer {
  margin-top: 50px;
  text-align: center;
  padding: 20px;
  color: #777;
  border-top: 1px solid #eee;
}
</style>
