<script setup>
import { computed, nextTick, ref } from 'vue';
import { Search, BookOpen, ArrowLeft, ArrowUpRight, ChevronRight, Rocket, ShoppingBag, Package, Users, Wallet, Settings2, X } from 'lucide-vue-next';

import { useI18n } from 'vue-i18n';
import { helpLocales } from '../data/help/locales.js';

const emit = defineEmits(['navigate']);
const query = ref('');
const category = ref('all');
const { locale } = useI18n();
const docsUrl = import.meta.env.DEV ? 'http://localhost:5176/' : 'https://docs.hlquery.com/';
const content = computed(() => helpLocales[locale.value] || helpLocales.en);
const ui = computed(() => content.value.ui);
const articles = computed(() => content.value.articles);
const faqs = computed(() => content.value.faqs);
const selectedId = ref(null);
const selected = computed(() => articles.value.find(article => article.id === selectedId.value));
const articleHeading = ref(null);
const searchInput = ref(null);
const topicIcons = { start: Rocket, orders: ShoppingBag, catalog: Package, customers: Users, finance: Wallet, settings: Settings2 };
const categories = computed(() => Object.entries(content.value.categories).map(([id, topic]) => ({ id, ...topic, icon: topicIcons[id] })));
const normalize = text => text.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase(locale.value);
const terms = computed(() => normalize(query.value).trim().split(/\s+/).filter(Boolean));
const matches = text => terms.value.every(term => normalize(text).includes(term));
const filteredFaqs = computed(() => faqs.value.filter(faq => (category.value === 'all' || faq.category === category.value) && matches(`${faq.question} ${faq.answer} ${categoryName(faq.category)}`)));
const results = computed(() => {
  return articles.value.filter(article => (category.value === 'all' || article.category === category.value) && matches([article.title, article.description, article.intro, ...article.steps, article.note, ...(article.sections || []).flatMap(section => [section.title, ...section.items]), categories.value.find(c => c.id === article.category).name].join(' ')));
});
const categoryName = id => categories.value.find(item => item.id === id)?.name;
const popularArticles = computed(() => ['create-order', 'restock', 'preferences'].map(id => articles.value.find(article => article.id === id)));
const guideCount = id => articles.value.filter(article => article.category === id).length;
async function openArticle(article) {
  selectedId.value = article.id;
  await nextTick();
  articleHeading.value?.focus();
}
async function closeArticle() {
  selectedId.value = null;
  await nextTick();
  searchInput.value?.focus();
}
function clearFilters() { query.value = ''; category.value = 'all'; }
</script>

<template>
  <section class="help-center" :aria-label="ui.label">
    <template v-if="!selected">
      <div class="help-hero">
        <span class="help-eyebrow"><BookOpen :size="16" /> {{ ui.eyebrow }}</span>
        <h2>{{ ui.title }}</h2>
        <p>{{ ui.intro }}</p>
        <span class="help-library-size">{{ articles.length }} {{ ui.guides }} · {{ categories.length }} {{ ui.topics }} · {{ faqs.length }} {{ ui.quickAnswers }}</span>
        <div class="help-search">
          <Search :size="20" aria-hidden="true" />
          <input ref="searchInput" v-model="query" type="search" :aria-label="ui.search" :placeholder="ui.placeholder" />
          <button v-if="query" class="icon-button" :aria-label="ui.clear" @click="query = ''; searchInput?.focus()"><X :size="16" /></button>
        </div>
        <div class="help-popular"><span>{{ ui.popular }}</span><button v-for="article in popularArticles" :key="article.id" @click="openArticle(article)">{{ article.title }}</button></div>
      </div>

      <div class="help-section-heading"><div><span class="panel-kicker">{{ ui.explore }}</span><h2>{{ ui.browse }}</h2></div><button v-if="category !== 'all'" class="text-button" @click="category = 'all'">{{ ui.allTopics }}</button></div>
      <div class="help-topics">
        <button v-for="topic in categories" :key="topic.id" class="card help-topic" :class="{ selected: category === topic.id }" :aria-pressed="category === topic.id" @click="category = category === topic.id ? 'all' : topic.id">
          <span class="help-topic-icon"><component :is="topic.icon" :size="21" /></span>
          <h3>{{ topic.name }}</h3><p>{{ topic.description }}</p>
          <span class="help-topic-footer">{{ guideCount(topic.id) }} {{ guideCount(topic.id) === 1 ? ui.guide : ui.guides }} <ChevronRight :size="15" /></span>
        </button>
      </div>

      <div class="help-section-heading"><div><h2>{{ query.trim() ? ui.results : category === 'all' ? ui.gettingGoing : categoryName(category) }}</h2><p role="status">{{ results.length }} {{ results.length === 1 ? ui.guide : ui.guides }} {{ query.trim() ? `${ui.matching} “${query.trim()}”` : results.length === 1 ? ui.availableOne : ui.available }}</p></div></div>
      <div v-if="results.length" class="card help-articles">
        <button v-for="article in results" :key="article.id" class="help-article-row" @click="openArticle(article)">
          <BookOpen :size="19" class="help-row-icon" /><span class="help-article-copy"><span class="help-article-category">{{ categoryName(article.category) }}</span><strong>{{ article.title }}</strong><span>{{ article.description }}</span></span><span class="help-read-time">{{ article.time }} {{ ui.readTime }}</span><ChevronRight :size="17" />
        </button>
      </div>
      <div v-else-if="!filteredFaqs.length" class="card help-empty"><Search :size="28" /><h3>{{ ui.empty }}</h3><p>{{ ui.emptyHint }}</p><button class="button" @click="clearFilters">{{ ui.allGuides }}</button></div>
      <section v-if="filteredFaqs.length" class="help-faqs" aria-labelledby="help-faq-title">
        <div class="help-section-heading"><div><span class="panel-kicker">{{ ui.quick }}</span><h2 id="help-faq-title">{{ ui.faq }}</h2><p role="status">{{ filteredFaqs.length }} {{ filteredFaqs.length === 1 ? ui.answer : ui.answers }} {{ query.trim() ? `${ui.matching} “${query.trim()}”` : ui.common }}</p></div></div>
        <div class="card help-faq-list">
          <details v-for="faq in filteredFaqs" :key="faq.id" :open="!!query.trim()">
            <summary>{{ faq.question }}<ChevronRight :size="17" aria-hidden="true" /></summary>
            <p>{{ faq.answer }}</p>
            <button class="text-button" @click="openArticle(articles.find(article => article.id === faq.article))">{{ ui.fullGuide }} <ArrowUpRight :size="14" /></button>
          </details>
        </div>
      </section>
      <aside class="help-start"><span class="help-topic-icon"><Rocket :size="21" /></span><div><h3>{{ ui.tourTitle }}</h3><p>{{ ui.tourDescription }}</p></div><button class="button" @click="openArticle(articles[0])">{{ ui.tourAction }} <ArrowUpRight :size="16" /></button></aside>
      <a class="help-docs-link" :href="docsUrl" target="_blank" rel="noopener noreferrer"><span class="help-docs-icon"><BookOpen :size="19" /></span><span class="help-docs-copy"><strong>{{ ui.docsTitle }}</strong><small>{{ ui.docsDescription }}</small></span><span class="help-docs-action">{{ ui.docsAction }} <ArrowUpRight :size="15" /></span></a>
    </template>

    <template v-else>
      <button class="text-button help-back" @click="closeArticle"><ArrowLeft :size="16" /> {{ ui.back }}</button>
      <article class="card help-guide">
        <span class="help-eyebrow">{{ categoryName(selected.category) }} <span>· {{ selected.time }} {{ ui.readTime }}</span></span>
        <h2 ref="articleHeading" tabindex="-1">{{ selected.title }}</h2><p class="help-guide-intro">{{ selected.intro }}</p>
        <h3>{{ ui.steps }}</h3><ol><li v-for="step in selected.steps" :key="step">{{ step }}</li></ol>
        <section v-for="section in selected.sections || []" :key="section.title" class="help-guide-section">
          <h3>{{ section.title }}</h3><ul><li v-for="item in section.items" :key="item">{{ item }}</li></ul>
        </section>
        <aside class="help-guide-note"><BookOpen :size="19" /><div><strong>{{ ui.note }}</strong><p>{{ selected.note }}</p></div></aside>
        <button class="button primary" @click="emit('navigate', selected.page)">{{ selected.action }} <ArrowUpRight :size="16" /></button>
      </article>
      <div class="help-section-heading"><h2>{{ ui.related }}</h2></div>
      <div class="card help-articles"><button v-for="article in articles.filter(item => item.id !== selected.id && (item.category === selected.category || item.category === 'start')).slice(0, 3)" :key="article.id" class="help-article-row" @click="openArticle(article)"><BookOpen :size="19" class="help-row-icon" /><span class="help-article-copy"><strong>{{ article.title }}</strong><span>{{ article.description }}</span></span><ChevronRight :size="17" /></button></div>
    </template>
  </section>
</template>

<style scoped>
.help-center { max-width: 1120px; margin-inline: auto; }
.help-hero { padding: 42px 32px 30px; border: 1px solid var(--line); border-radius: var(--workspace-card-radius, 12px); background: radial-gradient(ellipse at top right, color-mix(in srgb, var(--primary) 12%, transparent), transparent 65%), var(--surface); text-align: center; }
.help-eyebrow { display: flex; align-items: center; justify-content: center; gap: 9px; color: var(--primary); font-size: 0.625rem; font-weight: 650; letter-spacing: .08em; }
.help-hero h2 { margin: 15px 0 10px; font-size: clamp(1.5625rem, 3vw, 2.1875rem); letter-spacing: -.04em; font-weight: 650; }
.help-library-size { display: block; margin-top: 12px; color: var(--muted); font-size: 0.6875rem; }
.help-hero > p { color: var(--muted); font-size: 0.8125rem; line-height: 1.7; }
.help-search { display: flex; align-items: center; gap: 12px; max-width: 560px; margin: 24px auto 16px; padding: 6px 14px; border: 1px solid var(--line); border-radius: 10px; background: var(--surface); color: var(--muted); box-shadow: 0 5px 16px #0a254008; }
.help-search:focus-within { outline: 2px solid var(--primary); outline-offset: 2px; }
.help-search input { width: 100%; height: 38px; padding: 0; border: 0; background: transparent; color: var(--text); font-size: 0.8125rem; outline: none !important; }
.help-search input::placeholder { color: var(--muted); }
.help-popular { display: flex; justify-content: center; flex-wrap: wrap; gap: 8px 14px; color: var(--muted); font-size: 0.6875rem; }
.help-popular button { color: var(--primary); padding: 0; font-size: inherit; }
.help-popular button:hover { text-decoration: underline; }
.help-section-heading { display: flex; align-items: center; justify-content: space-between; gap: 14px; margin: 30px 0 16px; }
.help-section-heading h2 { font-size: 1.0625rem; letter-spacing: -.025em; font-weight: 650; }
.help-section-heading .panel-kicker { display: block; margin-bottom: 8px; }
.help-section-heading p { margin-top: 6px; color: var(--muted); font-size: 0.75rem; overflow-wrap: anywhere; }
.help-topics { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; }
.help-topic { display: flex; flex-direction: column; align-items: flex-start; min-width: 0; padding: 22px; text-align: left; transition: border-color .15s, background .15s; }
.help-topic:hover, .help-topic.selected { border-color: var(--primary); background: color-mix(in srgb, var(--primary) 4%, var(--surface)); }
.help-topic-icon { display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; width: 40px; height: 40px; border-radius: 11px; background: var(--primary-soft); color: var(--primary); }
.help-topic h3 { margin: 16px 0 7px; font-size: 0.8125rem; font-weight: 650; }
.help-topic p { color: var(--muted); font-size: 0.75rem; line-height: 1.7; }
.help-topic-footer { display: flex; justify-content: space-between; align-items: center; width: 100%; padding-top: 20px; margin-top: auto; color: var(--muted); font-size: 0.6875rem; }
.help-articles { overflow: hidden; }
.help-article-row { display: flex; align-items: center; gap: 16px; width: 100%; padding: 20px 22px; text-align: left; color: var(--muted); }
.help-article-row + .help-article-row { border-top: 1px solid var(--line); }
.help-article-row:hover { background: var(--hover); }
.help-row-icon { color: var(--primary); }
.help-article-copy { display: flex; flex: 1; flex-direction: column; gap: 6px; min-width: 0; font-size: 0.75rem; line-height: 1.6; }
.help-article-copy strong { color: var(--text); font-size: 0.8125rem; font-weight: 600; }
.help-article-category { color: var(--primary); font-size: 0.625rem; }
.help-read-time { white-space: nowrap; font-size: 0.625rem; }
.help-start { display: flex; align-items: center; gap: 18px; margin-top: 24px; padding: 24px; border: 1px solid var(--line); border-radius: var(--workspace-card-radius, 12px); }
.help-docs-link { display:flex; align-items:center; gap:16px; margin-top:12px; padding:19px 21px; border:1px solid color-mix(in srgb,var(--primary) 19%,var(--line)); border-radius:var(--workspace-card-radius,12px); background:linear-gradient(110deg,color-mix(in srgb,var(--primary) 7%,var(--surface)),var(--surface)); transition:border-color .18s ease,transform .18s ease,box-shadow .18s ease; }
.help-docs-link:hover { transform:translateY(-2px); border-color:color-mix(in srgb,var(--primary) 38%,var(--line)); box-shadow:0 10px 24px #0a25400d; }
.help-docs-icon { display:grid; width:40px; height:40px; flex:0 0 auto; place-items:center; border-radius:11px; color:var(--primary); background:var(--primary-soft); }
.help-docs-copy { display:grid; flex:1; gap:4px; min-width:0; }
.help-docs-copy strong { color:var(--text); font-size:.8rem; font-weight:650; }
.help-docs-copy small { color:var(--muted); font-size:.7rem; line-height:1.5; }
.help-docs-action { display:flex; align-items:center; gap:7px; color:var(--primary); font-size:.68rem; font-weight:650; white-space:nowrap; }
.help-start > div { flex: 1; }
.help-start h3, .help-empty h3 { font-size: 0.875rem; font-weight: 600; }
.help-start p, .help-empty p { margin-top: 7px; font-size: 0.75rem; line-height: 1.7; color: var(--muted); }
.help-empty { padding: 40px 20px; text-align: center; }
.help-empty > svg { color: var(--muted); margin-bottom: 14px; }
.help-empty .button { margin-top: 20px; }
.help-back { display: inline-flex; align-items: center; gap: 8px; margin-bottom: 20px; }
.help-guide { padding: 36px; }
.help-guide .help-eyebrow { justify-content: flex-start; flex-wrap: wrap; letter-spacing: 0; font-size: 0.75rem; }
.help-guide .help-eyebrow > span { color: var(--muted); font-weight: 400; }
.help-guide h2 { margin: 16px 0; font-size: clamp(1.4375rem, 3vw, 1.875rem); line-height: 1.3; letter-spacing: -.035em; }
.help-guide-intro { max-width: 740px; font-size: 0.875rem; color: var(--muted); line-height: 1.9; }
.help-guide h3 { margin-top: 30px; font-size: 0.9375rem; font-weight: 600; }
.help-guide ol { padding-left: 23px; margin: 18px 0 26px; }
.help-guide li { padding-left: 8px; margin-bottom: 16px; font-size: 0.8125rem; line-height: 1.9; }
.help-guide li::marker { color: var(--primary); font-weight: 650; }
.help-guide-note { display: flex; align-items: flex-start; gap: 14px; margin-bottom: 26px; padding: 20px; background: var(--primary-soft); border-radius: 9px; }
.help-guide-note > svg { color: var(--primary); margin-top: 2px; }
.help-guide-note strong { font-size: 0.75rem; font-weight: 650; }
.help-guide-note p { margin-top: 7px; color: var(--muted); font-size: 0.75rem; line-height: 1.9; }
.help-faq-list details + details { border-top: 1px solid var(--line); }
.help-faq-list details { padding: 0 22px 18px; }
.help-faq-list details:not([open]) { padding-bottom: 0; }
.help-faq-list summary { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 20px 0; cursor: pointer; font-size: 0.8125rem; font-weight: 600; list-style: none; }
.help-faq-list summary::-webkit-details-marker { display: none; }
.help-faq-list summary svg { flex-shrink: 0; color: var(--muted); transition: transform .15s; }
.help-faq-list details[open] summary svg { transform: rotate(90deg); }
.help-faq-list p { max-width: 800px; font-size: 0.8125rem; line-height: 1.9; color: var(--muted); }
.help-faq-list .text-button { display: inline-flex; align-items: center; gap: 6px; margin-top: 14px; }
.help-guide-section ul { margin: 16px 0 26px; padding-left: 23px; }
.help-guide-section + .help-guide-note { margin-top: 26px; }
.help-center { overflow-wrap: anywhere; }
@media (max-width: 900px) {
  .help-topics { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .help-start { flex-wrap: wrap; }
}
@media (max-width: 520px) {
  .help-hero { padding: 28px 17px 24px; }
  .help-hero > p { font-size: 0.75rem; }
  .help-search { padding-inline: 10px; gap: 8px; }
  .help-search input { font-size: 0.75rem; }
  .help-topics { grid-template-columns: 1fr; gap: 10px; }
  .help-topic { padding: 19px; }
  .help-read-time { display: none; }
  .help-article-row { padding: 18px 15px; gap: 12px; }
  .help-start { padding: 20px; }
  .help-start > div { min-width: 160px; }
  .help-docs-link { align-items:flex-start; flex-wrap:wrap; padding:17px; }
  .help-docs-copy { flex-basis:calc(100% - 60px); }
  .help-docs-action { margin-left:56px; }
  .help-guide { padding: 23px 19px; }
  .help-guide-note { padding: 15px; gap: 10px; }
}
</style>
