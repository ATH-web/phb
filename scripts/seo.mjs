// Générateur SEO du site PHB70 — à lancer avec : node scripts/seo.mjs
//
// C'est le SEUL endroit où figure l'URL de base du site. Le script :
//   - génère public/sitemap.xml, public/robots.txt et public/site.webmanifest ;
//   - réécrit, dans chaque page, le bloc compris entre <!-- SEO:start --> et <!-- SEO:end -->
//     (description, canonical, hreflang, Open Graph, Twitter, JSON-LD) à partir de la liste PAGES
//     ci-dessous, ainsi que le <title> ;
//   - réécrit, dans TOUTES les pages (404 comprises), le bloc <!-- ICONS:start --> … <!-- ICONS:end -->
//     (theme-color, favicons, manifeste).
// Après avoir changé SITE_URL ou un titre / une description, relancer le script.

import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

export const SITE_URL = 'https://www.phb70.com';

// Image de partage par défaut (réseaux sociaux, messageries) — 1200 × 630
const OG_IMAGE = '/assets/og-image.jpg';

// Couleur de la barre du navigateur sur mobile = fond crème du site (style.css)
const THEME_COLOR = '#F7F5EF';

// path : URL publique (Cloudflare Pages sert contact.html à l'adresse /contact)
// en / pt : versions anglaise (public/en/) et portugaise (public/pt/) de la page, reliées entre elles par des balises hreflang
// Titres : « [Nom de la page] – PHB70 » ; descriptions : 140 à 160 caractères (vérifié en fin de script)
const PAGES = [
  {
    file: 'index.html',
    path: '/',
    title: 'PHB70 – Global Design & Communication',
    description:
      'PHB70 conçoit mobilier et aménagements sur mesure pour l’hôtellerie, la restauration et l’immobilier de prestige, de l’étude technique à la livraison.',
    jsonLd: true,
    en: {
      file: 'en/index.html',
      path: '/en/',
      // Même titre que la page française : c'est la signature de la marque, déjà en anglais
      title: 'PHB70 – Global Design & Communication',
      description:
        'PHB70 designs and manufactures bespoke furniture and interiors for luxury hotels, restaurants and residences, from technical design through to delivery.',
      jsonLd: true,
    },
    pt: {
      file: 'pt/index.html',
      path: '/pt/',
      title: 'PHB70 – Global Design & Communication',
      description:
        'A PHB70 concebe mobiliário e interiores por medida para a hotelaria, a restauração e o imobiliário de prestígio, do estudo técnico até à entrega final.',
      jsonLd: true,
    },
  },
  {
    file: 'equipe.html',
    path: '/equipe',
    title: 'Notre équipe – PHB70',
    description:
      'Rencontrez l’équipe PHB70 : Philippe Boccara, fondateur, nos chefs de projet et notre architecte d’intérieur, qui suivent votre mobilier sur mesure.',
    en: {
      file: 'en/team.html',
      path: '/en/team',
      title: 'Our team – PHB70',
      description:
        'Meet the PHB70 team: founder Philippe Boccara, our project managers and our interior architect, who follow your bespoke furniture from start to finish.',
    },
    pt: {
      file: 'pt/equipa.html',
      path: '/pt/equipa',
      title: 'A nossa equipa – PHB70',
      description:
        'Conheça a equipa PHB70: Philippe Boccara, fundador, os nossos gestores de projeto e a nossa arquiteta de interiores, que acompanham o seu mobiliário por medida.',
    },
  },
  {
    file: 'methode.html',
    path: '/methode',
    title: 'Notre méthode – PHB70',
    description:
      'Faisabilité, prototype, production, contrôle et livraison : les quatre étapes de PHB70 pour concevoir et fabriquer votre mobilier sur mesure.',
    en: {
      file: 'en/method.html',
      path: '/en/method',
      title: 'Our method – PHB70',
      description:
        'Feasibility, prototype, production, inspection and delivery: the four steps PHB70 follows to design and manufacture your own bespoke furniture.',
    },
    pt: {
      file: 'pt/metodo.html',
      path: '/pt/metodo',
      title: 'O nosso método – PHB70',
      description:
        'Viabilidade, protótipo, produção, controlo e entrega: as quatro etapas da PHB70 para conceber e fabricar o seu mobiliário por medida, com um só interlocutor.',
    },
  },
  {
    file: 'realisations.html',
    path: '/realisations',
    title: 'Réalisations – PHB70',
    description:
      'Feuilletez les réalisations de PHB70 : mobilier sur mesure conçu et fabriqué pour des hôtels, des restaurants et des résidences de prestige.',
    en: {
      file: 'en/projects.html',
      path: '/en/projects',
      title: 'Projects – PHB70',
      description:
        'Leaf through PHB70’s projects: bespoke furniture designed and manufactured for luxury hotels, restaurants and private residences around the world.',
    },
    pt: {
      file: 'pt/projetos.html',
      path: '/pt/projetos',
      title: 'Projetos – PHB70',
      description:
        'Folheie os livros de projetos da PHB70: mobiliário por medida concebido e fabricado para hotéis, restaurantes e residências privadas de prestígio.',
    },
  },
  {
    file: 'sur-mesure.html',
    path: '/sur-mesure',
    title: 'Sur mesure – PHB70',
    description:
      'Dimensions, essences de bois, tissus, finitions : découvrez des pièces uniques dessinées et fabriquées par PHB70 selon les envies de chaque client.',
    en: {
      file: 'en/bespoke.html',
      path: '/en/bespoke',
      title: 'Bespoke – PHB70',
      description:
        'Dimensions, wood species, fabrics and finishes: discover one-of-a-kind pieces designed and made by PHB70 to match each client’s wishes and spaces.',
    },
    pt: {
      file: 'pt/por-medida.html',
      path: '/pt/por-medida',
      title: 'Por medida – PHB70',
      description:
        'Dimensões, madeiras, tecidos e acabamentos: descubra peças únicas desenhadas e fabricadas pela PHB70 de acordo com os desejos de cada cliente.',
    },
  },
  {
    file: 'contact.html',
    path: '/contact',
    title: 'Contact – PHB70',
    description:
      'Un projet d’hôtel, de restaurant ou de résidence ? Écrivez à PHB70 pour étudier votre mobilier sur mesure. Nous vous répondons sous 48 heures.',
    en: {
      file: 'en/contact.html',
      path: '/en/contact',
      title: 'Contact us – PHB70',
      description:
        'A hotel, restaurant or residential project? Write to PHB70 to discuss your bespoke furniture with our team. We will get back to you within 48 hours.',
    },
    pt: {
      file: 'pt/contacto.html',
      path: '/pt/contacto',
      title: 'Contacto – PHB70',
      description:
        'Um projeto de hotel, restaurante ou residência? Escreva à PHB70 para estudarmos o seu mobiliário por medida. Respondemos no prazo de 48 horas.',
    },
  },
  {
    file: 'mentions-legales.html',
    path: '/mentions-legales',
    title: 'Mentions légales – PHB70',
    description:
      'Mentions légales du site PHB70 : informations sur l’éditeur, le directeur de la publication, l’hébergeur du site et la propriété intellectuelle des contenus.',
    en: {
      file: 'en/legal-notice.html',
      path: '/en/legal-notice',
      title: 'Legal notice – PHB70',
      description:
        'Legal notice of the PHB70 website: information about the publisher, the publication director, the website host and the intellectual property of content.',
    },
    pt: {
      file: 'pt/aviso-legal.html',
      path: '/pt/aviso-legal',
      title: 'Aviso legal – PHB70',
      description:
        'Aviso legal do site PHB70: informações sobre o editor, o diretor da publicação, o fornecedor de alojamento do site e a propriedade intelectual dos conteúdos.',
    },
  },
  {
    file: 'confidentialite.html',
    path: '/confidentialite',
    title: 'Politique de confidentialité – PHB70',
    description:
      'Comment PHB70 traite les données personnelles transmises via son site et son formulaire de contact : finalités, destinataires, durées et droits.',
    en: {
      file: 'en/privacy.html',
      path: '/en/privacy',
      title: 'Privacy policy – PHB70',
      description:
        'How PHB70 processes the personal data sent through its website and contact form: purposes, recipients, retention periods and how to exercise your rights.',
    },
    pt: {
      file: 'pt/privacidade.html',
      path: '/pt/privacidade',
      title: 'Política de privacidade – PHB70',
      description:
        'Como a PHB70 trata os dados pessoais enviados através do seu site e do formulário de contacto: finalidades, destinatários, prazos de conservação e direitos.',
    },
  },
];

// Données structurées (page d'accueil) : uniquement des informations publiées sur le site
// (pied de page « Nos agences » et mentions légales). Aucun réseau social n'y figure pour l'instant :
// pour en ajouter, renseigner SAME_AS avec les URL des profils officiels.
const SAME_AS = [];
const CONTACT_EMAIL = 'laure.phb70@gmail.com';
const OFFICES = [
  { name: 'PHB70 Paris', street: '53 bis rue de Passy', postalCode: '75016', city: 'Paris', country: 'FR', tel: '+33682840308' },
  { name: 'PHB70 New York', street: '40 East 94th Street', postalCode: '10128', city: 'New York', region: 'NY', country: 'US', tel: '+19173014228' },
  { name: 'PHB70 Luxembourg', street: '4 place de Paris', postalCode: 'L-2314', city: 'Luxembourg', country: 'LU', tel: '+3522021182203' },
  { name: 'PHB70 Portugal', street: '14 avenida 20 de Maio', postalCode: '4590-182', city: 'Paços de Ferreira', country: 'PT', tel: '+351910302959' },
];

// Dossier publié par Cloudflare Pages (Build output directory = public)
const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'public');
const today = new Date().toISOString().slice(0, 10);
const abs = (p) => SITE_URL.replace(/\/$/, '') + p;
const attr = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

// Chaque page existe en français, en anglais et en portugais : on aplatit la liste
const LOCALES = { fr: 'fr_FR', en: 'en_US', pt: 'pt_PT' };
const HREFLANG = { fr: 'fr', en: 'en', pt: 'pt' };
const VERSIONS = PAGES.flatMap((p) => {
  const group = { fr: p, en: p.en, pt: p.pt };
  return Object.entries(group)
    .filter(([, v]) => v)
    .map(([lang, v]) => ({ ...v, lang, group }));
});

const alternates = (v) => {
  const langs = Object.entries(v.group).filter(([, x]) => x);
  if (langs.length < 2) return [];
  return [...langs.map(([l, x]) => [HREFLANG[l], x.path]), ['x-default', v.group.fr.path]];
};

// sitemap.xml (avec les versions linguistiques de chaque page)
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${VERSIONS.map(
  (v) =>
    `  <url>\n    <loc>${abs(v.path)}</loc>\n${alternates(v)
      .map(([l, h]) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${abs(h)}"/>\n`)
      .join('')}    <lastmod>${today}</lastmod>\n  </url>`
).join('\n')}
</urlset>
`;
writeFileSync(join(root, 'sitemap.xml'), sitemap);

// robots.txt
writeFileSync(join(root, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${abs('/sitemap.xml')}\n`);

// site.webmanifest (icônes Android / écran d'accueil)
writeFileSync(
  join(root, 'site.webmanifest'),
  JSON.stringify(
    {
      name: 'PHB70',
      short_name: 'PHB70',
      lang: 'fr',
      start_url: '/',
      display: 'browser',
      background_color: THEME_COLOR,
      theme_color: THEME_COLOR,
      icons: [
        { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
        { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      ],
    },
    null,
    2
  ) + '\n'
);

// JSON-LD WebSite + Organization
const jsonLd = (v) => {
  const org = {
    '@type': 'Organization',
    '@id': abs('/#organization'),
    name: 'PHB70',
    legalName: 'PHB 70',
    url: abs('/'),
    logo: abs('/icon-512.png'),
    image: abs(OG_IMAGE),
    telephone: OFFICES[0].tel,
    email: CONTACT_EMAIL,
    address: {
      '@type': 'PostalAddress',
      streetAddress: '6 boulevard des Grands Horizons, Villa Jaye',
      postalCode: '83120',
      addressLocality: 'Sainte-Maxime',
      addressCountry: 'FR',
    },
    location: OFFICES.map((o) => ({
      '@type': 'Place',
      name: o.name,
      telephone: o.tel,
      address: {
        '@type': 'PostalAddress',
        streetAddress: o.street,
        postalCode: o.postalCode,
        addressLocality: o.city,
        ...(o.region ? { addressRegion: o.region } : {}),
        addressCountry: o.country,
      },
    })),
    ...(SAME_AS.length ? { sameAs: SAME_AS } : {}),
  };
  const site = {
    '@type': 'WebSite',
    '@id': abs('/#website'),
    name: 'PHB70',
    url: abs('/'),
    inLanguage: { fr: 'fr-FR', en: 'en', pt: 'pt-PT' }[v.lang],
    publisher: { '@id': abs('/#organization') },
  };
  const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': [site, org] }, null, 2)
    .replace(/</g, '\\u003c')
    .split('\n')
    .join('\n  ');
  return `<script type="application/ld+json">\n  ${json}\n  </script>`;
};

// Balises <head> de chaque page (seulement si la page contient les marqueurs SEO)
for (const v of VERSIONS) {
  const file = join(root, v.file);
  let html = readFileSync(file, 'utf8');
  if (!html.includes('<!-- SEO:start -->')) continue;
  const bloc = [
    '<!-- SEO:start -->',
    `<meta name="description" content="${attr(v.description)}">`,
    `<link rel="canonical" href="${abs(v.path)}">`,
    ...alternates(v).map(([l, h]) => `<link rel="alternate" hreflang="${l}" href="${abs(h)}">`),
    '<meta property="og:type" content="website">',
    `<meta property="og:locale" content="${LOCALES[v.lang]}">`,
    ...Object.keys(v.group)
      .filter((l) => l !== v.lang && v.group[l])
      .map((l) => `<meta property="og:locale:alternate" content="${LOCALES[l]}">`),
    '<meta property="og:site_name" content="PHB70">',
    `<meta property="og:title" content="${attr(v.title)}">`,
    `<meta property="og:description" content="${attr(v.description)}">`,
    `<meta property="og:url" content="${abs(v.path)}">`,
    `<meta property="og:image" content="${abs(OG_IMAGE)}">`,
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    '<meta name="twitter:card" content="summary_large_image">',
    ...(v.jsonLd ? [jsonLd(v)] : []),
    '<!-- SEO:end -->',
  ].join('\n  ');
  html = html
    .replace(/<!-- SEO:start -->[\s\S]*?<!-- SEO:end -->/, bloc)
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${attr(v.title)}</title>`);
  writeFileSync(file, html);
}

// Favicons, manifeste et theme-color sur toutes les pages HTML (404 comprises)
const icons = [
  '<!-- ICONS:start -->',
  `<meta name="theme-color" content="${THEME_COLOR}">`,
  '<link rel="icon" href="/favicon.ico" sizes="32x32">',
  '<link rel="icon" href="/favicon.svg" type="image/svg+xml">',
  '<link rel="apple-touch-icon" href="/apple-touch-icon.png">',
  '<link rel="manifest" href="/site.webmanifest">',
  '<!-- ICONS:end -->',
].join('\n  ');
const OLD_ICONS = /<link rel="icon" type="image\/png" sizes="32x32" href="\/assets\/favicon-32\.png">\s*<link rel="apple-touch-icon" href="\/assets\/favicon-180\.png">/;
const htmlFiles = ['', 'en/', 'pt/'].flatMap((d) =>
  readdirSync(join(root, d)).filter((f) => f.endsWith('.html')).map((f) => d + f)
);
for (const f of htmlFiles) {
  const file = join(root, f);
  let html = readFileSync(file, 'utf8');
  if (html.includes('<!-- ICONS:start -->')) html = html.replace(/<!-- ICONS:start -->[\s\S]*?<!-- ICONS:end -->/, icons);
  else if (OLD_ICONS.test(html)) html = html.replace(OLD_ICONS, icons);
  else html = html.replace(/(\n\s*)<\/head>/, `$1  ${icons}$1</head>`);
  writeFileSync(file, html);
}

// Contrôles : longueur des descriptions, doublons de titres et de descriptions
console.log(`sitemap.xml, robots.txt et site.webmanifest générés pour ${SITE_URL} (${VERSIONS.length} pages)`);
let ok = true;
for (const v of VERSIONS) {
  const n = v.description.length;
  const warn = n < 140 || n > 160 ? '  ⚠ description hors 140-160' : '';
  if (warn) ok = false;
  console.log(`  ${v.path.padEnd(18)} titre ${String(v.title.length).padStart(2)} car. · description ${n} car.${warn}`);
}
for (const key of ['title', 'description']) {
  const seen = new Map();
  for (const v of VERSIONS) seen.set(v[key], [...(seen.get(v[key]) || []), v.path]);
  for (const [val, paths] of seen) if (paths.length > 1) console.log(`  ⚠ ${key} identique sur ${paths.join(', ')} : ${val}`);
}
if (!ok) process.exitCode = 1;
