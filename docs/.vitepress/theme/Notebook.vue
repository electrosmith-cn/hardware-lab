<script setup>
import { computed } from 'vue'
import { data as allNotes } from './notes.data.mjs'
import { withBase } from 'vitepress'

const props = defineProps({ section: String })
const notes = computed(() => props.section
  ? allNotes.filter(note => note.section === props.section)
  : allNotes)
</script>

<template>
  <main class="lab">
    <header v-if="section" class="section-header">
      <a :href="withBase('/#notes')">← 全部笔记</a>
      <h1>{{ section }} <small>{{ notes.length }} 篇</small></h1>
    </header>
    <section v-else class="intro">
      <div>
        <span class="label">LAB NOTEBOOK &nbsp; / &nbsp; 电子技术</span>
        <slot />
        <a v-if="notes.length" class="read" :href="withBase(notes[0].url)">读最新一篇　→</a>
      </div>
      <img :src="withBase('/images/divider.svg')" alt="两个等值电阻将 3.3 V 分压为 1.65 V 的电路示意图" />
    </section>
    <section id="notes">
      <h2 v-if="!section">全部笔记 <small>{{ notes.length }} 篇</small></h2>
      <a class="entry" v-for="note in notes" :key="note.url" :href="withBase(note.url)">
        <time>{{ note.date }}</time>
        <div class="summary">
          <strong>{{ note.title }}</strong>
          <p v-if="section && note.description">{{ note.description }}</p>
        </div>
        <span>{{ section ? note.category : note.section || note.category }}</span><b>↗</b>
      </a>
      <p v-if="!notes.length">还没有笔记。</p>
    </section>
  </main>
</template>
<style scoped>
.lab{max-width:1100px;margin:0 auto;padding:6vh 32px 100px}
.intro{display:grid;grid-template-columns:1.35fr 1fr;align-items:center;gap:32px}
.label, time, small{font: 14px/1.5 Consolas,monospace;color:var(--vp-c-text-2)}
.label{letter-spacing:2px;color:var(--vp-c-brand-1)}
.intro :deep(h1){font-size:clamp(32px,4.4vw,58px);line-height:1.25;letter-spacing:-.04em;font-weight:750;margin:20px 0 16px}
.intro :deep(p){font-size:17px;line-height:1.85;color:var(--vp-c-text-2)}
.read{display:inline-block;margin-top:28px;background:var(--vp-c-brand-3);color:white;padding:11px 22px;border-radius:8px;font-weight:600}
.read:hover{background:var(--vp-c-brand-2)}
img{width:100%;border-radius:16px}
#notes{margin-top:8vh;scroll-margin-top:88px}
.section-header a{color:var(--vp-c-brand-1);font-size:14px}
.section-header a:hover{text-decoration:underline}
.section-header h1{margin-top:22px;font-size:clamp(26px,4vw,42px);font-weight:750;line-height:1.3}
.section-header + #notes{margin-top:32px}
.section-header + #notes .entry{align-items:baseline}
.summary p{margin-top:8px;line-height:1.8;font-size:15px;color:var(--vp-c-text-2)}
h2{font-size:23px;font-weight:650;margin:0 0 22px}small{margin-left:10px}
.entry{display:grid;grid-template-columns:110px 1fr auto auto;align-items:center;gap:20px;padding:24px 0;border-top:1px solid var(--vp-c-divider)}
.entry:last-child{border-bottom:1px solid var(--vp-c-divider)}
.entry:hover strong,b{color:var(--vp-c-brand-1)}
strong{font-size:18px;line-height:1.6}
.entry span{color:var(--vp-c-brand-1);background:var(--vp-c-brand-soft);font-size:13px;border-radius:6px;padding:3px 10px}
@media(max-width:760px){
.lab{padding:32px 22px 64px}.intro{grid-template-columns:1fr}.intro img{max-width:390px;margin:auto}
.entry{grid-template-columns:1fr auto;gap:8px}.summary{grid-row:2;grid-column:1/3}.entry b{display:none}
#notes{margin-top:40px}}
</style>
