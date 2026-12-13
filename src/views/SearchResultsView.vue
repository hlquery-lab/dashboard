<script setup>
import { useCopy } from "../useCopy.js";
const copy = useCopy();
import { computed, nextTick, ref } from "vue";
import { Search, LayoutGrid, List, ArrowUpRight, ArrowDownUp, Package, X } from "lucide-vue-next";
import { productSeed } from "../commerce/data.js";
import ProductArt from "../commerce/ProductArt.vue";
const emit = defineEmits(["navigate"]);
const props = defineProps({ page: { type: String, required: true } });
const query = ref(""), category = ref("All categories"), sort = ref("featured");
const selectedProduct = ref(null), productDialog = ref(null);
const view = computed(() => props.page === "Search list" ? "list" : "grid");
const categories = ["All categories", ...new Set(productSeed.map(p => p.category))];
const results = computed(() => {
  const term = query.value.trim().toLowerCase();
  const products = productSeed.filter((product) => {
    if (category.value !== "All categories" && product.category !== category.value) return false;
    const { name, sku, category: productCategory, description } = product;
    const searchable = [name, sku, productCategory, description, copy(productCategory), copy(description)];
    return searchable.join(" ").toLowerCase().includes(term);
  });
  if (sort.value === "price-low") products.sort((a, b) => a.price - b.price);
  if (sort.value === "price-high") products.sort((a, b) => b.price - a.price);
  if (sort.value === "name") products.sort((a, b) => a.name.localeCompare(b.name));
  return products;
});
const money = value => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);
const availability = p => p.stock === 0 ? "Out of stock" : p.stock <= 7 ? "Low stock" : "In stock";
const stockClass = p => p.stock === 0 ? "unavailable" : p.stock <= 7 ? "low" : "available";
const categoryCount = item => productSeed.filter(p => item === "All categories" || p.category === item).length;
const resultContext = computed(() => {
  const term = query.value.trim();
  if (term) return copy("for “") + term + copy("”");
  if (category.value === "All categories") return copy("in the collection");
  return copy("in") + " " + copy(category.value);
});
async function openProduct(product) { selectedProduct.value = product; await nextTick(); productDialog.value.showModal(); }
</script>

<template>
  <section class="search-results-view" aria-labelledby="search-results-title">
    <header class="results-heading">
      <div><span class="results-kicker">{{ copy("CATALOG EXPLORER") }}</span><h2 id="search-results-title">{{ copy("Find your next favorite.") }}</h2><p>{{ copy("Explore the collection. Discover the details.") }}</p></div>
      <div class="catalog-summary"><span class="summary-icon"><Package :size="22" /></span><div><strong>{{ productSeed.length }} {{ copy("products") }}</strong><span>{{ copy("One curated collection") }}</span></div></div>
    </header>
    <div class="results-workspace">
      <div class="results-search-panel">
        <label class="results-searchbox"><Search :size="20" aria-hidden="true" /><span class="sr-only">{{ copy("Search products") }}</span><input v-model="query" :aria-label="copy(&quot;Search products&quot;)" type="search" :placeholder="copy(&quot;Search products, categories, or SKU…&quot;)" /><button v-if="query" type="button" :aria-label="copy(&quot;Clear search&quot;)" @click="query = ''"><X :size="16" /></button></label>
        <label class="results-sort"><ArrowDownUp :size="16" aria-hidden="true" /><span class="sr-only">{{ copy("Sort products") }}</span><select v-model="sort" :aria-label="copy(&quot;Sort products&quot;)"><option value="featured">{{ copy("Featured") }}</option><option value="name">{{ copy("Name: A to Z") }}</option><option value="price-low">{{ copy("Price: low to high") }}</option><option value="price-high">{{ copy("Price: high to low") }}</option></select></label>
      </div>
      <nav class="category-tabs" :aria-label="copy(&quot;Product categories&quot;)"><button v-for="item in categories" :key="item" type="button" :class="{ active: category === item }" :aria-pressed="category === item" @click="category = item">{{ copy(item === 'All categories' ? 'All products' : item) }}<span>{{ categoryCount(item) }}</span></button></nav>
      <div class="results-toolbar"><p role="status"><strong>{{ results.length }} {{ copy("results") }}</strong>{{ " " + resultContext }}</p><div class="view-toggle" :aria-label="copy(&quot;Result layout&quot;)"><a href="/search/grid" @click="emit('navigate', 'Search grid', $event)" :class="{ active: view === 'grid' }" :aria-current="view === 'grid' ? 'page' : undefined" :aria-label="copy(&quot;Grid view&quot;)"><LayoutGrid :size="17" /></a><a href="/search/list" @click="emit('navigate', 'Search list', $event)" :class="{ active: view === 'list' }" :aria-current="view === 'list' ? 'page' : undefined" :aria-label="copy(&quot;List view&quot;)"><List :size="19" /></a></div></div>
      <div v-if="results.length" class="product-results" :class="`results-${view}`">
        <div v-if="view === 'list'" class="list-heading" aria-hidden="true"><span>{{ copy("Product") }}</span><span>{{ copy("Availability") }}</span><span>{{ copy("Price") }}</span><span></span></div>
        <article v-for="product in results" :key="product.id" class="result-card" :style="{ '--art-color': product.color }">
          <div class="result-art"><ProductArt :product="product" /><span v-if="product.status === 'Draft'" class="product-status">{{ copy("Draft") }}</span><span v-else-if="product.stock <= 7" class="product-status" :class="stockClass(product)">{{ copy(availability(product)) }}</span></div>
          <div class="result-info"><div class="result-category">{{ copy(product.category) }}</div><h3><button type="button" @click="openProduct(product)">{{ product.name }}</button></h3><p>{{ copy(product.description) }}</p><span class="result-sku">{{ product.sku }}</span></div>
          <div class="result-availability"><span class="stock-label" :class="stockClass(product)"><i></i>{{ copy(availability(product)) }}</span><span class="stock-count">{{ product.stock }} {{ copy("units available") }}</span></div>
          <div class="result-price"><strong>{{ money(product.price) }}</strong><span>USD</span></div>
          <button type="button" class="result-open" :aria-label="`${copy('View')} ${product.name}`" @click="openProduct(product)"><span>{{ copy("View details") }}</span><ArrowUpRight :size="17" /></button>
        </article>
      </div>
      <div v-else class="results-empty"><span class="empty-icon"><Search :size="28" /></span><h3>{{ copy("No matches this time") }}</h3><p>{{ copy("Try a different keyword or explore another category.") }}</p><button type="button" @click="query = ''; category = 'All categories'">{{ copy("Clear filters") }} <ArrowUpRight :size="16" /></button></div>
      <footer class="results-footer"><span>{{ copy("Showing") }} {{ results.length }} {{ copy("of") }} {{ productSeed.length }} {{ copy("products") }}</span><span>{{ copy("The collection · USD") }}</span></footer>
    </div>
    <dialog ref="productDialog" class="product-dialog" aria-labelledby="product-detail-title" @click="event => { if (event.target === productDialog) productDialog.close(); }">
      <template v-if="selectedProduct"><button type="button" class="dialog-close" :aria-label="copy(&quot;Close product details&quot;)" @click="productDialog.close()"><X :size="20" /></button><div class="detail-art" :style="{ '--art-color': selectedProduct.color }"><ProductArt :product="selectedProduct" /></div><div class="detail-content"><span class="result-category">{{ copy(selectedProduct.category) }} · {{ selectedProduct.sku }}</span><h2 id="product-detail-title">{{ selectedProduct.name }}</h2><p>{{ copy(selectedProduct.description) }}</p><div class="detail-meta"><strong>{{ money(selectedProduct.price) }} <small>USD</small></strong><span class="stock-label" :class="stockClass(selectedProduct)">{{ copy(availability(selectedProduct)) }} · {{ selectedProduct.stock }} {{ copy("units") }}</span></div><span class="detail-status">{{ copy("Catalog status:") }} {{ copy(selectedProduct.status) }}</span></div></template>
    </dialog>
  </section>
</template>

<style scoped>
.search-results-view { display:grid; gap:28px; color:var(--text); }
.results-heading { display:flex; align-items:center; justify-content:space-between; gap:24px; padding:5px 0; }
.results-kicker { color:var(--primary); font-size:.65rem; font-weight:750; letter-spacing:.14em; }
.results-heading h2 { margin:9px 0 8px; font-size:clamp(1.45rem,2.4vw,2rem); letter-spacing:-.045em; line-height:1.2; }
.results-heading p { color:var(--muted); font-size:.82rem; }
.catalog-summary { display:flex; align-items:center; gap:12px; padding:14px 20px; background:var(--surface); border:1px solid var(--line); border-radius:12px; }
.summary-icon { display:grid; place-items:center; width:42px; height:42px; color:var(--primary); background:var(--primary-soft); border-radius:10px; }
.catalog-summary strong,.catalog-summary div > span { display:block; }.catalog-summary strong { font-size:.82rem; }.catalog-summary div > span { margin-top:4px; color:var(--muted); font-size:.68rem; }
.results-workspace { min-width:0; padding:24px; border:1px solid var(--line); border-radius:14px; background:var(--surface); }
.results-search-panel { display:flex; gap:14px; }.results-searchbox,.results-sort { display:flex; align-items:center; gap:11px; min-width:0; height:46px; padding:0 14px; border:1px solid var(--line); border-radius:8px; color:var(--muted); background:var(--canvas); }
.results-searchbox { flex:1; }
.results-searchbox,.results-sort { flex-direction:row; margin-bottom:0; }
.results-searchbox input,.results-sort select { padding-block:0; }
.search-results-view .results-search-panel { border:0; border-radius:0; box-shadow:none; background:transparent; }
.search-results-view .results-list { border:0; border-radius:0; box-shadow:none; }
.search-results-view .results-list .result-card { border:0; border-bottom:1px solid var(--line); border-radius:0; box-shadow:none; }.results-searchbox:focus-within { border-color:var(--primary); }.results-searchbox input { width:100%; border:0; outline:0; background:transparent; color:var(--text); font-size:.8rem; }.results-searchbox input::-webkit-search-cancel-button { display:none; }.results-searchbox input::placeholder { color:var(--muted); }.results-searchbox button { display:grid; place-items:center; padding:3px; color:var(--muted); }
.results-sort { background:var(--surface); }.results-sort select { width:165px; border:0; background-color:transparent; color:var(--text); font-size:.75rem; }
.category-tabs { display:flex; gap:24px; margin-top:19px; overflow-x:auto; border-bottom:1px solid var(--line); }.category-tabs button { position:relative; display:flex; align-items:center; gap:8px; flex-shrink:0; padding:15px 0 17px; color:var(--muted); font-size:.75rem; font-weight:600; }.category-tabs button span { padding:2px 6px; border-radius:5px; background:var(--canvas); font-size:.62rem; }.category-tabs button.active { color:var(--primary); }.category-tabs button.active span { color:var(--primary); background:var(--primary-soft); }.category-tabs button.active::after { content:''; position:absolute; inset:auto 0 0; height:3px; border-radius:3px 3px 0 0; background:var(--primary); }
.results-toolbar { display:flex; align-items:center; justify-content:space-between; gap:12px; padding:20px 0; }.results-toolbar p { font-size:.75rem; color:var(--muted); }.results-toolbar strong { color:var(--text); font-weight:650; }
.view-toggle { display:flex; gap:3px; padding:4px; border:1px solid var(--line); border-radius:8px; background:var(--canvas); }.view-toggle a { display:grid; place-items:center; width:33px; height:30px; border-radius:5px; color:var(--muted); }.view-toggle a.active { color:var(--primary); background:var(--surface); box-shadow:0 1px 4px #15223812; }
.results-grid { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:20px; }.result-card { min-width:0; border:1px solid var(--line); border-radius:11px; background:var(--surface); transition:border-color .18s,box-shadow .18s; }.result-card:hover { border-color:color-mix(in srgb,var(--primary) 35%,var(--line)); box-shadow:0 8px 24px #142c4910; }
.result-art,.detail-art { position:relative; display:grid; place-items:center; background:radial-gradient(ellipse at 50% 50%,color-mix(in srgb,var(--art-color) 23%,var(--surface)),color-mix(in srgb,var(--art-color) 8%,var(--surface))); }
.results-grid .result-art { height:210px; margin:8px; border-radius:7px; }.result-art :deep(.product-art) { width:165px; height:165px; transition:transform .2s; }.result-card:hover .result-art :deep(.product-art) { transform:translateY(-4px) rotate(-3deg); }
.product-status { position:absolute; top:12px; left:12px; padding:5px 8px; border-radius:5px; background:var(--surface); color:var(--muted); font-size:.6rem; font-weight:650; }.product-status.low { color:#b57413; }.product-status.unavailable { color:#d05265; }
.result-info { min-width:0; }.results-grid .result-info { padding:12px 18px 0; }.result-category { color:var(--muted); font-size:.65rem; font-weight:550; }.result-info h3 { margin:6px 0 8px; font-size:.85rem; font-weight:650; letter-spacing:-.025em; }.result-info h3 button { padding:0; text-align:left; font-weight:inherit; }.result-info h3 button:hover { color:var(--primary); }.result-info p { color:var(--muted); font-size:.7rem; line-height:1.7; }.results-grid .result-info p { min-height:2.4rem; }.result-sku { display:block; margin-top:9px; color:var(--muted); font-size:.6rem; letter-spacing:.04em; }
.results-grid .result-card { display:grid; grid-template-columns:1fr auto; }.results-grid :is(.result-art,.result-info) { grid-column:1 / -1; }
.result-availability { display:flex; flex-direction:column; gap:6px; }.results-grid .result-availability { align-self:center; padding:16px 0 16px 18px; }.stock-label { display:inline-flex; align-items:center; gap:5px; font-size:.65rem; font-weight:550; color:var(--muted); }.stock-label i { width:6px; height:6px; border-radius:50%; background:currentColor; }.stock-label.available { color:#209b77; }.stock-label.low { color:#b57413; }.stock-label.unavailable { color:#d05265; }.stock-count { color:var(--muted); font-size:.6rem; }.results-grid .stock-count { display:none; }
.result-price strong { font-size:1rem; letter-spacing:-.035em; }.results-grid .result-price { padding:16px 18px 16px 0; text-align:right; }.result-price > span { margin-left:5px; font-size:.55rem; color:var(--muted); }
.result-open { display:flex; align-items:center; justify-content:center; gap:7px; color:var(--primary); font-size:.7rem; font-weight:600; }.results-grid .result-open { grid-column:1 / -1; padding:13px; border-top:1px dashed var(--line); border-radius:0 0 10px 10px; }.result-open:hover { background:var(--primary-soft); }
.results-list { display:grid; }.list-heading { display:grid; grid-template-columns:minmax(0,1fr) 145px 110px 36px; gap:20px; padding:0 18px 13px; border-bottom:1px solid var(--line); color:var(--muted); font-size:.62rem; font-weight:600; text-transform:uppercase; letter-spacing:.06em; }
.results-list .result-card { display:grid; grid-template-columns:88px minmax(0,1fr) 145px 110px 36px; gap:20px; align-items:center; padding:20px 18px; border:0; border-bottom:1px solid var(--line); border-radius:0; }.results-list .result-card:hover { background:var(--canvas); box-shadow:none; }.results-list .result-art { height:88px; border-radius:8px; }.results-list .result-art :deep(.product-art) { width:78px; height:78px; }.results-list .product-status { display:none; }.results-list .result-info h3 { margin:5px 0; }.results-list .result-info p { max-width:340px; }.results-list .result-sku { margin-top:6px; }.results-list .result-open { width:36px; height:36px; border:1px solid var(--line); border-radius:7px; }.results-list .result-open > span { display:none; }
.results-footer { display:flex; justify-content:space-between; gap:16px; margin-top:24px; color:var(--muted); font-size:.65rem; }
.results-empty { display:grid; justify-items:center; gap:12px; padding:65px 20px; text-align:center; }.empty-icon { display:grid; place-items:center; width:68px; height:68px; margin-bottom:6px; border-radius:50%; background:var(--primary-soft); color:var(--primary); }.results-empty h3 { margin:0; font-size:1.05rem; }.results-empty p { color:var(--muted); font-size:.78rem; }.results-empty button { display:flex; align-items:center; gap:10px; margin-top:8px; padding:11px 16px; border-radius:7px; color:var(--primary); background:var(--primary-soft); font-size:.75rem; font-weight:600; }
.product-dialog { width:min(470px,calc(100% - 32px)); max-height:calc(100dvh - 40px); padding:0; border:1px solid var(--line); border-radius:16px; background:var(--surface); color:var(--text); box-shadow:0 24px 90px #0003; }.product-dialog::backdrop { background:#101b2980; backdrop-filter:blur(4px); }.dialog-close { position:absolute; z-index:1; top:14px; right:14px; display:grid; place-items:center; width:34px; height:34px; border-radius:50%; background:var(--surface); }.detail-art { height:240px; }.detail-art :deep(.product-art) { width:200px; height:200px; }.detail-content { padding:26px; }.detail-content h2 { margin:10px 0; font-size:1.35rem; }.detail-content p { color:var(--muted); font-size:.8rem; line-height:1.7; }.detail-meta { display:flex; align-items:center; flex-wrap:wrap; justify-content:space-between; gap:12px; padding:22px 0; }.detail-meta strong { font-size:1.3rem; }.detail-meta small { color:var(--muted); font-size:.65rem; font-weight:500; }.detail-status { display:block; padding-top:15px; border-top:1px solid var(--line); color:var(--muted); font-size:.7rem; }
.sr-only { position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); white-space:nowrap; }.search-results-view :is(button,a,select,input):focus-visible { outline:2px solid var(--primary); outline-offset:3px; }
@media(min-width:1600px) { .results-grid { grid-template-columns:repeat(4,minmax(0,1fr)); } }
@media(max-width:1150px) { .results-grid { grid-template-columns:repeat(2,minmax(0,1fr)); }.results-list .result-card { grid-template-columns:72px minmax(0,1fr) 110px 80px 32px; gap:12px; padding-inline:0; }.list-heading { grid-template-columns:minmax(0,1fr) 110px 80px 32px; gap:12px; padding-inline:0; }.results-list .result-art { height:72px; }.results-list .result-art :deep(.product-art) { width:64px; height:64px; }.results-list .result-price strong { font-size:.85rem; }.results-list .result-price > span { display:block; margin:4px 0 0; } }
@media(max-width:700px) { .search-results-view { gap:20px; }.catalog-summary { display:none; }.results-workspace { padding:16px; }.results-search-panel { flex-wrap:wrap; gap:10px; }.results-searchbox { flex-basis:100%; }.results-sort { width:100%; }.results-sort select { flex:1; }.category-tabs { gap:20px; margin-top:10px; }.results-toolbar p { max-width:calc(100% - 90px); overflow-wrap:anywhere; }.results-grid { gap:14px; }.results-grid .result-art { height:155px; }.result-art :deep(.product-art) { width:125px; height:125px; }.results-grid .result-info { padding-inline:12px; }.results-grid .result-availability { padding-left:12px; }.results-grid .result-price { padding-right:12px; }.result-price > span { display:none; }.results-list .list-heading { display:none; }.results-list .result-card { grid-template-columns:64px minmax(0,1fr) auto; gap:6px 12px; padding-block:16px; }.results-list .result-art { grid-row:1 / 3; height:64px; }.results-list .result-info { grid-column:2; }.results-list .result-info p,.results-list .result-sku,.results-list .stock-count { display:none; }.results-list .result-availability { grid-column:2; grid-row:2; }.results-list .result-price { grid-column:3; grid-row:1; text-align:right; }.results-list .result-open { grid-column:3; grid-row:2; justify-self:end; width:28px; height:28px; }.results-footer > span:last-child { display:none; } }
@media(max-width:460px) { .results-grid { grid-template-columns:1fr; }.results-grid .result-art { height:210px; }.result-art :deep(.product-art) { width:165px; height:165px; }.results-grid .result-info p { min-height:0; } }
@media(prefers-reduced-motion:reduce) { .result-card,.result-art :deep(.product-art) { transition:none; }.result-card:hover .result-art :deep(.product-art) { transform:none; } }
</style>
