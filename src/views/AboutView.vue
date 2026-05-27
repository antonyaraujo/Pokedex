<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()

function goBack() {
  router.push({ name: 'pokedex' })
}
</script>

<template>
  <div class="about-view">
    <div class="header">
      <button @click="goBack" class="back-btn" title="Back">
        <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
          <path d="M15 19l-7-7 7-7" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </button>
      <h1 class="title">About the Project</h1>
    </div>

    <div class="content-area">
      <div class="info-card">
        <div class="avatar">
          <img src="/avatar.png" alt="Antony Araujo" />
        </div>
        <h2>Antony Araujo</h2>
        <p class="role">Frontend & Backend Developer</p>
        
        <div class="links">
          <a href="https://antonyaraujo.is-a.dev" target="_blank" class="link-btn portfolio">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
            Portfolio
          </a>
          <a href="https://linkedin.com/in/antonyoaraujo" target="_blank" class="link-btn linkedin">
            <svg viewBox="0 0 24 24" fill="currentColor"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path><rect x="2" y="9" width="4" height="12"></rect><circle cx="4" cy="4" r="2"></circle></svg>
            LinkedIn
          </a>
        </div>
      </div>

      <div class="credits-section">
        <h3>About Pokédex</h3>
        <p class="credits-text">
          This interface is part of a project for the visualization and manipulation of a crawler (whose repository is available below) made in Python that extracts all data and images shown here of the Pokémon from Bulbapedia.
        </p>
      </div>

      <div class="credits-section">
        <h3>Repositories</h3>
        <div class="repo-list">
          <a href="https://github.com/antonyaraujo/pokedex-crawler" target="_blank" class="repo-card">
            <div class="repo-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path></svg>
            </div>
            <div>
              <strong>pokedex-crawler</strong>
              <span>View crawler source code on GitHub</span>
            </div>
          </a>
          <a href="https://github.com/antonyaraujo/Pokedex" target="_blank" class="repo-card">
            <div class="repo-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path></svg>
            </div>
            <div>
              <strong>Pokedex (Front-end)</strong>
              <span>View front-end source code on GitHub</span>
            </div>
          </a>
        </div>
      </div>

      <div class="credits-section">
        <h3>Credits</h3>
        <p class="credits-text">
          The detailed data and evolution information of the Pokémon in this project are scraped and extracted directly from 
          <a href="https://bulbapedia.bulbagarden.net/wiki/Main_Page" target="_blank">Bulbapedia</a>, 
          the community-driven Pokémon encyclopedia.
        </p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.about-view {
  display: flex;
  flex-direction: column;
  min-height: 100%;
  background: #F8F9FA;
}

/* Header */
.header {
  padding: 40px 24px 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  background: white;
  border-bottom: 1px solid #EAEAEA;
}

.back-btn {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #F2F2F2;
  border: none;
  cursor: pointer;
  color: #333;
  border-radius: 10px;
  transition: background 0.2s;
  margin-left: -8px;
}

.back-btn:hover {
  background: #E5E5E5;
}

.back-btn svg {
  width: 20px;
  height: 20px;
}

.title {
  font-size: 22px;
  font-weight: 800;
  color: #333;
}

/* Content */
.content-area {
  padding: 24px;
  flex: 1;
}

.info-card {
  background: white;
  border-radius: 20px;
  padding: 32px 24px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  box-shadow: 0 4px 20px rgba(0,0,0,0.03);
  margin-bottom: 24px;
}

.avatar {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: #4F5B93;
  margin-bottom: 16px;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}

.avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.info-card h2 {
  font-size: 20px;
  font-weight: 800;
  color: #333;
  margin-bottom: 4px;
}

.role {
  font-size: 13px;
  color: #888;
  font-weight: 500;
  margin-bottom: 20px;
}

.links {
  display: flex;
  gap: 12px;
  width: 100%;
}

.link-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 10px;
  border-radius: 12px;
  font-size: 13px;
  font-weight: 600;
  text-decoration: none;
  transition: opacity 0.2s;
}

.link-btn:hover {
  opacity: 0.85;
}

.link-btn svg {
  width: 16px;
  height: 16px;
}

.portfolio {
  background: #4F5B93;
  color: white;
}

.linkedin {
  background: #0077B5;
  color: white;
}

/* Credits */
.credits-section {
  margin-bottom: 24px;
}

.credits-section h3 {
  font-size: 14px;
  font-weight: 700;
  color: #999;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 12px;
}

.repo-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.repo-card {
  display: flex;
  align-items: center;
  gap: 16px;
  background: white;
  padding: 16px;
  border-radius: 16px;
  text-decoration: none;
  color: #333;
  box-shadow: 0 4px 20px rgba(0,0,0,0.03);
  transition: transform 0.2s;
}

.repo-card:hover {
  transform: translateY(-2px);
}

.repo-icon {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  background: #F5F5F5;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #333;
}

.repo-icon svg {
  width: 20px;
  height: 20px;
}

.repo-card strong {
  display: block;
  font-size: 14px;
  font-weight: 700;
}

.repo-card span {
  font-size: 11px;
  color: #888;
}

.credits-text {
  font-size: 13px;
  color: #666;
  line-height: 1.6;
  background: white;
  padding: 16px;
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0,0,0,0.03);
}

.credits-text a {
  color: #4F5B93;
  font-weight: 600;
  text-decoration: none;
}

.credits-text a:hover {
  text-decoration: underline;
}
</style>
