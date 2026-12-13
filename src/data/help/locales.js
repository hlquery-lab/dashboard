import { articles as englishArticles, faqs as englishFaqs } from '../helpCenter.js';
import * as es from './es.js';
import * as fr from './fr.js';

export const helpLocales = {
  en: {
    ui: {
      label: 'Help center', eyebrow: 'HLQUERY HELP CENTER', title: 'How can we help you?',
      intro: 'Step-by-step guides, practical answers, and troubleshooting for your everyday store workflows.',
      topics: 'topics', quickAnswers: 'quick answers', search: 'Search help articles', placeholder: 'Search orders, products, payments…', clear: 'Clear search', popular: 'Popular:',
      explore: 'EXPLORE THE KNOWLEDGE BASE', browse: 'Browse by topic', allTopics: 'View all topics', guide: 'guide', guides: 'guides',
      results: 'Search results', gettingGoing: 'Guides to get you going', availableOne: 'available', available: 'available', matching: 'matching', readTime: 'min read',
      empty: 'No guides found', emptyHint: 'Try a different keyword or browse all topics.', allGuides: 'Show all guides',
      quick: 'QUICK ANSWERS', faq: 'Frequently asked questions', answer: 'answer', answers: 'answers', common: 'to common questions', fullGuide: 'Read the full guide',
      tourTitle: 'New here? Start with a quick tour.', tourDescription: 'Get familiar with the workspace and try your first store workflow.', tourAction: 'Read the guide',
      docsTitle: 'Need the bigger picture?', docsDescription: 'Browse HLQuery docs for product guides, setup, and deeper workflows.', docsAction: 'Explore documentation',
      back: 'Back to help center', steps: 'Follow these steps', note: 'Good to know', related: 'Keep exploring',
    },
    categories: {
      start: { name: 'Getting started', description: 'Your first steps in the store.' },
      orders: { name: 'Orders & shipping', description: 'From a new order to delivery.' },
      catalog: { name: 'Products & inventory', description: 'Keep your catalog and stock in shape.' },
      customers: { name: 'Customers', description: 'Find customer details and purchases.' },
      finance: { name: 'Payments & reports', description: 'Understand sales, invoices, and totals.' },
      settings: { name: 'Store settings', description: 'Make the workspace your own.' },
    },
    articles: englishArticles,
    faqs: englishFaqs,
  },
  es: {
    ui: {
      label: 'Centro de ayuda', eyebrow: 'CENTRO DE AYUDA DE HLQUERY', title: '¿Cómo podemos ayudarte?',
      intro: 'Guías paso a paso, respuestas prácticas y soluciones para el trabajo diario de tu tienda.',
      topics: 'temas', quickAnswers: 'respuestas rápidas', search: 'Buscar artículos de ayuda', placeholder: 'Buscar pedidos, productos, pagos…', clear: 'Borrar búsqueda', popular: 'Guías populares:',
      explore: 'EXPLORA LA BASE DE CONOCIMIENTOS', browse: 'Explorar por tema', allTopics: 'Ver todos los temas', guide: 'guía', guides: 'guías',
      results: 'Resultados de búsqueda', gettingGoing: 'Guías para comenzar', availableOne: 'disponible', available: 'disponibles', matching: 'que coinciden con', readTime: 'min de lectura',
      empty: 'No se encontraron guías', emptyHint: 'Prueba otra palabra o explora todos los temas.', allGuides: 'Mostrar todas las guías',
      quick: 'RESPUESTAS RÁPIDAS', faq: 'Preguntas frecuentes', answer: 'respuesta', answers: 'respuestas', common: 'a preguntas habituales', fullGuide: 'Leer la guía completa',
      tourTitle: '¿Primera vez aquí? Empieza con un recorrido.', tourDescription: 'Conoce el espacio de trabajo y prueba tu primer proceso en la tienda.', tourAction: 'Leer la guía',
      docsTitle: '¿Quieres profundizar?', docsDescription: 'Explora la documentación de HLQuery: guías de producto, configuración y flujos de trabajo.', docsAction: 'Ver documentación',
      back: 'Volver al centro de ayuda', steps: 'Sigue estos pasos', note: 'Ten en cuenta', related: 'Sigue explorando',
    },
    categories: {
      start: { name: 'Primeros pasos', description: 'Tus primeros pasos en la tienda.' },
      orders: { name: 'Pedidos y envíos', description: 'Desde un pedido nuevo hasta su entrega.' },
      catalog: { name: 'Productos e inventario', description: 'Mantén tu catálogo y existencias al día.' },
      customers: { name: 'Clientes', description: 'Encuentra datos de clientes y sus compras.' },
      finance: { name: 'Pagos e informes', description: 'Entiende las ventas, facturas y totales.' },
      settings: { name: 'Configuración de la tienda', description: 'Adapta el espacio de trabajo a tu gusto.' },
    },
    articles: englishArticles.map(article => ({ ...article, ...es.articles[article.id] })),
    faqs: englishFaqs.map(faq => ({ ...faq, ...es.faqs[faq.id] })),
  },
  fr: {
    ui: {
      label: 'Centre d’aide', eyebrow: 'CENTRE D’AIDE HLQUERY', title: 'Comment pouvons-nous vous aider ?',
      intro: 'Des guides pas à pas, des réponses pratiques et des solutions pour gérer votre boutique au quotidien.',
      topics: 'thèmes', quickAnswers: 'réponses rapides', search: 'Rechercher des articles d’aide', placeholder: 'Rechercher commandes, produits, paiements…', clear: 'Effacer la recherche', popular: 'Populaire :',
      explore: 'EXPLOREZ LA BASE DE CONNAISSANCES', browse: 'Parcourir par thème', allTopics: 'Voir tous les thèmes', guide: 'guide', guides: 'guides',
      results: 'Résultats de recherche', gettingGoing: 'Des guides pour commencer', availableOne: 'disponible', available: 'disponibles', matching: 'correspondant à', readTime: 'min de lecture',
      empty: 'Aucun guide trouvé', emptyHint: 'Essayez un autre mot-clé ou parcourez tous les thèmes.', allGuides: 'Afficher tous les guides',
      quick: 'RÉPONSES RAPIDES', faq: 'Questions fréquentes', answer: 'réponse', answers: 'réponses', common: 'aux questions courantes', fullGuide: 'Lire le guide complet',
      tourTitle: 'Vous débutez ? Commencez par une visite.', tourDescription: 'Découvrez l’espace de travail et essayez votre premier parcours en boutique.', tourAction: 'Lire le guide',
      docsTitle: 'Envie d’aller plus loin ?', docsDescription: 'Consultez la documentation HLQuery : guides produit, configuration et processus détaillés.', docsAction: 'Explorer la documentation',
      back: 'Retour au centre d’aide', steps: 'Suivez ces étapes', note: 'Bon à savoir', related: 'Continuez à explorer',
    },
    categories: {
      start: { name: 'Premiers pas', description: 'Vos premiers pas dans la boutique.' },
      orders: { name: 'Commandes et livraison', description: 'De la nouvelle commande à la livraison.' },
      catalog: { name: 'Produits et stock', description: 'Gardez votre catalogue et vos stocks à jour.' },
      customers: { name: 'Clients', description: 'Retrouvez les coordonnées et les achats des clients.' },
      finance: { name: 'Paiements et rapports', description: 'Comprenez les ventes, les factures et les totaux.' },
      settings: { name: 'Paramètres de la boutique', description: 'Personnalisez votre espace de travail.' },
    },
    articles: englishArticles.map(article => ({ ...article, ...fr.articles[article.id] })),
    faqs: englishFaqs.map(faq => ({ ...faq, ...fr.faqs[faq.id] })),
  },
};
