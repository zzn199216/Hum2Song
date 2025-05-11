<template>
  <main>
    <h1>帮助与使用指南</h1>
    
    <div class="help-container">
      <section>
        <h2>什么是Hum2Song?</h2>
        <p>
          Hum2Song是一个创新的音乐创作工具，它可以将您哼唱的旋律转换为完整的乐曲。
          只需录制一段哼唱，AI将自动生成多轨伴奏，让您的创意瞬间成为现实！
        </p>
      </section>
      
      <section>
        <h2>基本使用流程</h2>
        <ol>
          <li><strong>录制哼唱</strong> - 在首页录制您想要的旋律</li>
          <li><strong>生成伴奏</strong> - 选择生成模式，让AI为您创作伴奏</li>
          <li><strong>选择版本</strong> - 试听并选择您喜欢的伴奏版本</li>
          <li><strong>回放与导出</strong> - 回放完整乐曲，导出为MIDI或MP3格式</li>
        </ol>
      </section>
      
      <section>
        <h2>生成模式说明</h2>
        <div class="modes">
          <div class="mode-card follow">
            <h3>跟随模式</h3>
            <p>AI严格遵循您哼唱的旋律，生成和谐的伴奏，保持原始创意</p>
          </div>
          
          <div class="mode-card imagine">
            <h3>想象模式</h3>
            <p>AI根据您的哼唱进行创意发挥，可能产生意想不到的音乐变化</p>
          </div>
          
          <div class="mode-card hybrid">
            <h3>混合模式</h3>
            <p>结合跟随和想象模式的优点，在保持核心旋律的同时增添变化</p>
          </div>
        </div>
      </section>
      
      <section>
        <h2>乐理分数说明</h2>
        <p>
          每个生成的版本都会有一个乐理分数，表示该版本在音乐理论上的质量。
          分数越高，表示伴奏在和声、节奏等方面越符合传统乐理规则。
          但请记住，低分并不一定意味着不好听，有时候打破常规也能创造出独特的音乐！
        </p>
      </section>
      
      <section>
        <h2>常见问题</h2>
        <div class="faq">
          <div class="faq-item">
            <h3>为什么我的录音没有声音？</h3>
            <p>请确保您已授权浏览器访问麦克风，并且麦克风工作正常。</p>
          </div>
          
          <div class="faq-item">
            <h3>生成伴奏需要多长时间？</h3>
            <p>通常需要10-30秒，取决于服务器负载和您录制的时长。</p>
          </div>
          
          <div class="faq-item">
            <h3>如何获得最佳效果？</h3>
            <p>尝试录制清晰的旋律，避免过多背景噪音，并保持稳定的节奏。</p>
          </div>
        </div>
      </section>
    </div>
  </main>
</template>

<style scoped>
main {
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
}

h1 {
  text-align: center;
  margin-bottom: 30px;
  color: #333;
}

.help-container {
  display: flex;
  flex-direction: column;
  gap: 40px;
}

section {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  padding: 20px;
}

h2 {
  color: #333;
  margin-bottom: 15px;
  border-bottom: 1px solid #eee;
  padding-bottom: 10px;
}

ol, ul {
  margin-left: 20px;
}

li {
  margin-bottom: 10px;
}

.modes {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-top: 20px;
}

.mode-card {
  border-radius: 8px;
  padding: 15px;
  color: white;
}

.mode-card h3 {
  margin-bottom: 10px;
}

.mode-card.follow {
  background-color: #2196F3;
}

.mode-card.imagine {
  background-color: #9C27B0;
}

.mode-card.hybrid {
  background-color: #FF9800;
}

.faq {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.faq-item {
  background-color: #f5f5f5;
  border-radius: 8px;
  padding: 15px;
}

.faq-item h3 {
  margin-bottom: 10px;
  color: #333;
}
</style>
