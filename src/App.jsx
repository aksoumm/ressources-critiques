import React, { useState, useEffect, useMemo, createContext, useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useParams, useNavigate, useLocation } from 'react-router-dom';
import { supabase } from './supabase';
import './App.css';


// ── Context Supabase ────────────────────────────────────────────────────────
const DataContext = createContext(null);
function useData() { return useContext(DataContext); }

function DataProvider({ children }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchAll() {
      const [
        { data: thematiques },
        { data: formats },
        { data: posts },
        { data: comptes },
        { data: faq },
        { data: configRows },
        { data: marqueeRows },
        { data: citationRows }
      ] = await Promise.all([
        supabase.from('thematiques').select('*').order('ordre'),
        supabase.from('formats').select('*').order('ordre'),
        supabase.from('posts').select('*').eq('status', 'published').order('published_at', { ascending: false }),
        supabase.from('comptes').select('*').order('published_at', { ascending: false }),
        supabase.from('faq').select('*').order('ordre'),
        supabase.from('config').select('*'),
        supabase.from('marquee_items').select('contenu').eq('actif', true).order('ordre'),
        supabase.from('citations').select('contenu').eq('actif', true).order('ordre')
      ]);

      const config = {};
      (configRows || []).forEach(r => { config[r.key] = r.value; });

      setData({
        config,
        marquee: (marqueeRows || []).map(m => m.contenu),
        citations: (citationRows || []).map(c => c.contenu),
        thematiques: (thematiques || []).map(t => ({ id: t.id, name: t.label, description: t.description || '' })),
        formats: (formats || []).map(f => ({ id: f.id, name: f.label })),
        posts: (posts || []).map(p => ({
          id: String(p.id),
          slug: p.slug || null,
          title: p.titre,
          content: p.contenu || '',
          format: p.format_id,
          thematiques: p.thematiques || [],
          imageUrl: p.image_url,
          embedUrl: p.embed_url,
          author: p.auteur || '',
          duration: p.duree || '',
          year: p.annee || '',
        })),
        comptes: (comptes || []).map(c => ({
          id: 'compte-' + c.id,
          slug: c.slug || null,
          title: c.titre,
          content: c.contenu || '',
          format: c.format_id,
          thematiques: c.thematiques || [],
          imageUrl: c.image_url,
          embedUrl: c.embed_url,
        })),
        faq: (faq || []).map(f => ({
          id: String(f.id),
          question: f.question,
          answer: f.reponse || '',
          relatedPosts: f.posts_lies || []
        }))
      });
      setLoading(false);
    }
    fetchAll();
  }, []);

  if (loading) return <div className="loading">Chargement…</div>;
  return <DataContext.Provider value={data}>{children}</DataContext.Provider>;
}

// ── Shared: Icons SVG ───────────────────────────────────────────────────────
const ICON_MAP = {
  economy: (
    <svg width="28" height="28" viewBox="-1 -1 26 26" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" strokeLinejoin="miter" style={{overflow:'visible'}}>
      <path d="M3 20h18" /><rect x="5" y="13" width="3" height="7" /><rect x="10.5" y="9" width="3" height="11" /><rect x="16" y="5" width="3" height="15" />
    </svg>
  ),
  imperialism: (
    <svg width="28" height="28" viewBox="-1 -1 26 26" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" strokeLinejoin="miter" style={{overflow:'visible'}}>
      <circle cx="12" cy="12" r="8" /><path d="M4 12h16M12 4c3 3 3 13 0 16M12 4c-3 3-3 13 0 16" /><path d="M19 6l2-2M5 18l-2 2" />
    </svg>
  ),
  power: (
    <svg width="28" height="28" viewBox="-1 -1 26 26" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" strokeLinejoin="miter" style={{overflow:'visible'}}>
      <path d="M3 20h18" /><path d="M12 4l-8 16h16L12 4z" /><path d="M8 12h8M10 16h4" />
    </svg>
  ),
  inequality: (
    <svg width="28" height="28" viewBox="-1 -1 26 26" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" strokeLinejoin="miter" style={{overflow:'visible'}}>
      <path d="M12 4v16M4 8h16M6 8l-2 5h4l-2-5zM18 8l-2 7h4l-2-7z" />
    </svg>
  ),
  feminism: (
    <svg width="28" height="28" viewBox="-1 -1 26 26" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" strokeLinejoin="miter" style={{overflow:'visible'}}>
      <circle cx="9" cy="12" r="5" /><circle cx="15" cy="12" r="5" /><path d="M12 17v3M10 20h4" />
    </svg>
  ),
  fascism: (
    <svg width="28" height="28" viewBox="-1 -1 26 26" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" strokeLinejoin="miter" style={{overflow:'visible'}}>
      <path d="M3 6h18M3 12h18M3 18h18" /><path d="M8 3v18M16 3v18" />
    </svg>
  ),
  ecology: (
    <svg width="28" height="28" viewBox="-1 -1 26 26" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" strokeLinejoin="miter" style={{overflow:'visible'}}>
      <path d="M5 19c0-7 6-13 14-13 0 8-6 14-14 14z" /><path d="M5 19c4-4 8-7 13-9" />
    </svg>
  ),
  communism: (
    <svg width="28" height="28" viewBox="-1 -1 26 26" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" strokeLinejoin="miter" style={{overflow:'visible'}}>
      <path d="M12 4l2.4 5 5.6.6-4.2 3.8 1.2 5.6L12 16l-5 3 1.2-5.6L4 9.6 9.6 9 12 4z" />
    </svg>
  ),
  faq: (
    <svg width="28" height="28" viewBox="-1 -1 26 26" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" strokeLinejoin="miter" style={{overflow:'visible'}}>
      <rect x="4" y="4" width="16" height="16" /><path d="M9 10c0-2 1.5-3 3-3s3 1 3 3-3 2-3 4M12 18v.01" strokeLinecap="round" />
    </svg>
  ),
  accounts: (
    <svg width="28" height="28" viewBox="-1 -1 26 26" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" strokeLinejoin="miter" style={{overflow:'visible'}}>
      <circle cx="12" cy="11" r="3.5" /><path d="M19 19a7 7 0 1 0-7-7c0 1.5.5 2.5 2 2.5s2-1 2-2.5V8" />
    </svg>
  ),
  default: (
    <svg width="28" height="28" viewBox="-1 -1 26 26" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" strokeLinejoin="miter" style={{overflow:'visible'}}>
      <rect x="4" y="4" width="16" height="16" /><path d="M4 4l16 16M20 4L4 20" />
    </svg>
  ),
  history: (
    <svg width="28" height="28" viewBox="-1 -1 26 26" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" strokeLinejoin="miter" style={{overflow:'visible'}}>
      <circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 3" /><path d="M3 12h2M19 12h2M12 3v2M12 19v2" />
    </svg>
  ),
  // Formats
  bd: (
    <svg width="28" height="28" viewBox="-1 -1 26 26" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" strokeLinejoin="miter" style={{overflow:'visible'}}>
      <rect x="3" y="4" width="7" height="16" /><rect x="14" y="4" width="7" height="16" /><path d="M3 12h7M14 10h7" />
    </svg>
  ),
  videos: (
    <svg width="28" height="28" viewBox="-1 -1 26 26" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" strokeLinejoin="miter" style={{overflow:'visible'}}>
      <rect x="3" y="5" width="18" height="14" /><path d="M10 9l5 3-5 3V9z" />
    </svg>
  ),
  films: (
    <svg width="28" height="28" viewBox="-1 -1 26 26" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" strokeLinejoin="miter" style={{overflow:'visible'}}>
      <rect x="4" y="6" width="16" height="12" /><path d="M4 6l3-3h10l3 3M8 6V3M16 6V3" /><circle cx="12" cy="12" r="3" />
    </svg>
  ),
  podcasts: (
    <svg width="28" height="28" viewBox="-1 -1 26 26" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" strokeLinejoin="miter" style={{overflow:'visible'}}>
      <path d="M12 3a4 4 0 0 1 4 4v4a4 4 0 0 1-8 0V7a4 4 0 0 1 4-4z" /><path d="M5 11a7 7 0 0 0 14 0" /><path d="M12 18v3M9 21h6" />
    </svg>
  ),
  articles: (
    <svg width="28" height="28" viewBox="-1 -1 26 26" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" strokeLinejoin="miter" style={{overflow:'visible'}}>
      <rect x="5" y="3" width="14" height="18" /><path d="M8 7h8M8 11h8M8 15h5" />
    </svg>
  ),
};

// Mapping centralisé : label DB → titre court affiché + intro + icône
const THEMA_MAP = [
  {
    match: n => /économie|capitalisme/i.test(n),
    short: 'Économie',
    intro: "Si tu veux en savoir plus sur notre système économique, le capitalisme, le néo-libéralisme, c'est par là.",
    icon: 'economy',
  },
  {
    match: n => /pouvoir|média|media|justice/i.test(n),
    short: 'Le monde à venir',
    intro: "Si tu veux savoir quelles peuvent être les solutions, à quoi peut ressembler demain, c'est par là.",
    icon: 'power',
  },
  {
    match: n => /impérialisme|imperialisme|colonisation/i.test(n),
    short: 'Impérialisme',
    intro: "Si tu veux en savoir plus sur les dominations impérialistes, les guerres, la colonisation, le néo-colonialisme, la pensée décoloniale, c'est par là.",
    icon: 'imperialism',
  },
  {
    match: n => /inégalité|inegalite|luttes sociales/i.test(n),
    short: 'Inégalités',
    intro: "Si tu veux en savoir plus sur les classes et luttes sociales, le travail, la concentration des richesses, la pauvreté, c'est par là.",
    icon: 'inequality',
  },
  {
    match: n => /racisme|féminisme|feminisme|lgbtqia/i.test(n),
    short: 'Minorités',
    intro: "Si tu veux en savoir plus sur l'antiracisme, le féminisme, les luttes LGBTQIA+, c'est par là.",
    icon: 'feminism',
  },
  {
    match: n => /nationalisme|fascisme|culture/i.test(n),
    short: 'Antifascisme',
    intro: "Si tu veux en savoir plus sur le nationalisme, le suprémacisme, le fascisme (pour mieux lutter contre tout ça), c'est par là.",
    icon: 'fascism',
  },
  {
    match: n => /écologie|ecologie|climat/i.test(n),
    short: 'Écologie',
    intro: "Si tu veux en savoir plus sur l'impact de l'homme sur le dérèglement climatique, les pollutions, la condition animale, l'extractivisme, l'agriculture, c'est par là.",
    icon: 'ecology',
  },
  {
    match: n => /communisme|justice sociale/i.test(n),
    short: 'Le monde à venir',
    intro: "Si tu veux savoir quelles peuvent être les solutions, à quoi peut ressembler demain, c'est par là.",
    icon: 'communism',
  },
  {
    match: n => /histoire/i.test(n),
    short: 'Histoire',
    intro: "Si tu veux en savoir plus sur des périodes clés de l'Histoire c'est par là.",
    icon: 'history',
  },
];

function getThemaDisplay(name) {
  return THEMA_MAP.find(e => e.match(name)) || { short: name, intro: '', icon: 'default' };
}

// ── Shared: LiveDot ─────────────────────────────────────────────────────────
function LiveDot() {
  return (
    <span className="livedot" aria-hidden="true">
      <i /><i /><i />
    </span>
  );
}

// ── Shared: Topbar ──────────────────────────────────────────────────────────
function Topbar() {
  const [time, setTime] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  const pad = (n) => String(n).padStart(2, '0');
  const paris = new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).formatToParts(time);
  const get = (type) => paris.find(p => p.type === type)?.value || '00';
  const hh = get('hour');
  const mm = get('minute');
  const ss = get('second');

  return (
    <div className="topbar">
      <div className="topbar-l">
        <LiveDot />
        <Link to="/">LA-SOURCE.FR</Link>
        <span className="sep">·</span>
        <span>v.04 — 2026</span>
      </div>
      <div className="topbar-c">
      </div>
      <div className="topbar-r">
        <span>PARIS</span>
        <span className="sep">·</span>
        <span className="mono-tab">{hh}:{mm}:{ss}</span>
      </div>
    </div>
  );
}

// ── Shared: Breadcrumb ──────────────────────────────────────────────────────
function Breadcrumb({ items }) {
  return (
    <nav className="breadcrumb">
      <Link to="/">la source</Link>
      {items.map((item, i) => (
        <React.Fragment key={i}>
          <span className="crumb-sep">/</span>
          {item.to ? <Link to={item.to}>{item.label}</Link> : <b>{item.label}</b>}
        </React.Fragment>
      ))}
    </nav>
  );
}

// ── Shared: Marquee ─────────────────────────────────────────────────────────
function Marquee() {
  const data = useData();
  const items = data.marquee;
  if (!items || items.length === 0) return null;
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee-track">
        {[...items, ...items, ...items].map((t, i) => (
          <span key={i}>{t}<i>✱</i></span>
        ))}
      </div>
    </div>
  );
}

// ── Shared: Footer ──────────────────────────────────────────────────────────
function Footer() {
  return (
    <footer className="foot">
      <div>la source · une ressource pour comprendre & agir ·
        <a href="mailto:contact@ressources-critiques.fr"> contact@ressources-critiques.fr</a>
      </div>
      <div>v.04 — 2026</div>
    </footer>
  );
}

// ── Homepage: Cell ──────────────────────────────────────────────────────────
function Cell({ num, total, title, sub, tags, count, iconKey, onClick }) {
  const [hover, setHover] = useState(false);
  const icon = ICON_MAP[iconKey] || ICON_MAP.default;

  return (
    <a href="#" className="cell"
       data-hover={hover ? '1' : '0'}
       onClick={(e) => { e.preventDefault(); onClick(); }}
       onMouseEnter={() => setHover(true)}
       onMouseLeave={() => setHover(false)}>
      <div className="cell-head">
        <div className="cell-num">
          <span>{num}</span>
          <span className="cell-tot">/ {String(total).padStart(2, '0')}</span>
        </div>
        <div className="cell-icon">{icon}</div>
      </div>
      <div className="cell-body">
        <h3 className="cell-title">
          {title}
          <span className="cell-arrow" aria-hidden="true">→</span>
        </h3>
        <p className="cell-sub">{sub}</p>
        {tags && tags.length > 0 && (
          <div className="cell-tags">
            {tags.map(t => <span key={t}>{t}</span>)}
          </div>
        )}
      </div>
      <div className="cell-meta">
        {count != null
          ? <span>{String(count).padStart(3, '0')} <em>réf.</em></span>
          : <span>—</span>}
      </div>
    </a>
  );
}

// ── Hero: Rotating Citation ──────────────────────────────────────────────────
function HeroCitation({ citations }) {
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (citations.length <= 1) return;
    const timer = setInterval(() => {
      setVisible(false);
      setTimeout(() => {
        setIndex(i => (i + 1) % citations.length);
        setVisible(true);
      }, 500);
    }, 8000);
    return () => clearInterval(timer);
  }, [citations.length]);

  return (
    <div className="hero-citation">
      <span className="hero-citation-label">[ chiffre clé ]</span>
      <p className={`hero-citation-text ${visible ? 'visible' : ''}`}>
        {citations[index]}
      </p>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// HOMEPAGE
// ══════════════════════════════════════════════════════════════════════════════
function Homepage() {
  const data = useData();
  const navigate = useNavigate();
  const [viewMode, setViewMode] = useState('thematiques');

  const items = viewMode === 'thematiques' ? data.thematiques : data.formats;
  const totalPosts = data.posts.length;

  // Count posts per thematique or format
  function countPosts(item) {
    if (viewMode === 'thematiques') {
      return data.posts.filter(p => p.thematiques.includes(item.id)).length;
    }
    return data.posts.filter(p => p.format === item.id).length;
  }

  const handleRandom = () => {
    if (data.posts.length === 0) return;
    const randomPost = data.posts[Math.floor(Math.random() * data.posts.length)];
    navigate(`/post/${randomPost.slug || randomPost.id}`);
  };

  // Build cells: dynamic items + Comptes
  const totalCells = items.length;

  return (
    <div className="page-root">
      <Topbar />
      <main className="main">
        {/* HERO */}
        <header className="hero">
          <div className="hero-tag">
            <span className="bracket">[</span>
            <span>boîte à outils</span>
            <span className="bracket">]</span>
          </div>
          <div className="hero-title-row">
            <h1 className="h1 hero-underline">
              <span className="ul-art">la</span>
              <span className="ul-word">
                source
                <span className="ul-line" aria-hidden="true" />
              </span>
            </h1>
            {data.citations && data.citations.length > 0 && <HeroCitation citations={data.citations} />}
          </div>
          <div className="hero-meta">
            <div className="hero-meta-row">
              <span className="key">méthode —</span>
              <span className="val">On te fait une sélection de ressources simples d'accès pour comprendre le système dans lequel on vit et lutter pour un monde meilleur : livres, docu, films, podcasts, articles, archives, comptes à suivre.</span>
            </div>
          </div>
        </header>

        {/* TOOLBAR */}
        <section className="toolbar">
          <div className="toolbar-l">
            <span className="toolbar-label">Index —</span>
            <span>{items.length} {viewMode === 'thematiques' ? 'thématiques' : 'formats'} · {totalPosts} ressources</span>
          </div>
          <div className="toolbar-r">
            <span className="toolbar-label">Tri</span>
            <div className="segmented">
              <button data-on={viewMode === 'thematiques' ? '1' : '0'}
                      onClick={() => setViewMode('thematiques')}>Thématique</button>
              <button data-on={viewMode === 'formats' ? '1' : '0'}
                      onClick={() => setViewMode('formats')}>Format</button>
            </div>
          </div>
        </section>

        {/* GRID */}
        <section className="grid">
          {items.map((item, i) => {
            const thema = viewMode === 'thematiques' ? getThemaDisplay(item.name) : null;
            return (
              <Cell
                key={item.id}
                num={String(i + 1).padStart(2, '0')}
                total={totalCells}
                title={thema ? thema.short : item.name}
                sub={item.description || ''}
                tags={[]}
                count={countPosts(item)}
                iconKey={thema ? thema.icon : (item.id || 'default')}
                onClick={() => navigate(viewMode === 'thematiques' ? `/thematique/${item.id}` : `/format/${item.id}`)}
              />
            );
          })}
        </section>

        {/* COMPTES BANNER */}
        <a href="/comptes" className="comptes-banner" onClick={(e) => { e.preventDefault(); navigate('/comptes'); }}>
          <div className="comptes-banner-l">
            <span className="comptes-banner-tag">{String(items.length + 2).padStart(2, '0')} / {totalCells + 1} · comptes</span>
            <h3 className="comptes-banner-title">
              comptes à suivre
              <span className="comptes-banner-arrow" aria-hidden="true">↗</span>
            </h3>
            <p className="comptes-banner-sub">Voix · Médias · Penseurs — {data.comptes.length} comptes référencés.</p>
          </div>
        </a>

        {/* RANDOM BANNER */}
        <a href="#" className="random" onClick={(e) => { e.preventDefault(); handleRandom(); }}>
          <div className="random-l">
            <span className="random-tag">★ / aléatoire</span>
            <h3 className="random-title">
              au hasard
              <span className="random-arrow" aria-hidden="true">↗</span>
            </h3>
            <p className="random-sub">Une ressource tirée au sort dans tout le corpus.</p>
          </div>
          <div className="random-shuffle" aria-hidden="true">
            <span>SHUFFLE</span><span>RANDOM</span><span>HASARD</span>
            <span>SHUFFLE</span><span>RANDOM</span><span>HASARD</span>
          </div>
        </a>

      </main>
      <Marquee />
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// THEMATIQUE PAGE
// ══════════════════════════════════════════════════════════════════════════════
function ThematiquePage() {
  const data = useData();
  const { id } = useParams();
  const navigate = useNavigate();
  const [formatFilter, setFormatFilter] = useState('Tout');

  const thematique = data.thematiques.find(t => t.id === id);
  if (!thematique) return <div className="loading">Thématique non trouvée</div>;

  const allPosts = data.posts.filter(p => p.thematiques.includes(id));
  const themaIndex = data.thematiques.indexOf(thematique);
  const themaDisplay = getThemaDisplay(thematique.name);

  // Count by format
  const formatCounts = {};
  data.formats.forEach(f => {
    formatCounts[f.name] = allPosts.filter(p => p.format === f.id).length;
  });

  // Filter
  const filteredPosts = useMemo(() => {
    if (formatFilter === 'Tout') return allPosts;
    const fmt = data.formats.find(f => f.name === formatFilter);
    return fmt ? allPosts.filter(p => p.format === fmt.id) : allPosts;
  }, [formatFilter, allPosts, data.formats]);

  // Unique format names present (with counts)
  const availableFormats = ['Tout', ...data.formats.filter(f => formatCounts[f.name] > 0).map(f => f.name)];

  return (
    <div className="page-root">
      <Topbar />
      <Breadcrumb items={[
        { label: 'catégories', to: '/' },
        { label: `${String(themaIndex + 1).padStart(2, '0')} — ${themaDisplay.short.toLowerCase()}` }
      ]} />

      {/* HERO */}
      <section className="thema-hero">
        <div className="thema-hero-meta">
          <span><b>№ {String(themaIndex + 1).padStart(2, '0')}</b></span>
          <span className="sep">/</span>
          <span>Catégorie</span>
          <span className="sep">/</span>
          <span>{allPosts.length} ressources</span>
        </div>
        <h1 className="thema-hero-title">{themaDisplay.short.toLowerCase()}</h1>
        {themaDisplay.intro && (
          <p className="thema-hero-desc">{themaDisplay.intro}</p>
        )}
      </section>

      {/* TOOLBAR */}
      <div className="thema-toolbar">
        <div className="tb-group">
          <span className="tb-label">Format</span>
          <div className="tb-pills">
            {availableFormats.map(f => (
              <button key={f}
                      className={'tb-pill' + (formatFilter === f ? ' on' : '')}
                      onClick={() => setFormatFilter(f)}>
                {f === 'Tout' ? `Tout (${allPosts.length})` : `${f} (${formatCounts[f] || 0})`}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* RESULTS */}
      <div className="thema-results-head">
        <div><b>{String(filteredPosts.length).padStart(2, '0')}</b> ressources affichées</div>
      </div>

      {/* LIST */}
      <div className="thema-list">
        {filteredPosts.map((post, i) => {
          const format = data.formats.find(f => f.id === post.format);
          const fmtName = format ? format.name.toLowerCase() : '';
          return (
            <article key={post.id} className="row" onClick={() => navigate(`/post/${post.slug || post.id}`)}>
              <div className="row-num">{String(i + 1).padStart(3, '0')}</div>
              <div className="row-main">
                <h3 className="row-title">{post.title}</h3>
                {post.author && <p className="row-byline">par <b>{post.author}</b></p>}
                <div className="row-meta-mobile">
                  {format && <span>{format.name}</span>}
                  {post.duration && <><span>·</span><span>{post.duration}</span></>}
                  {post.year && <><span>·</span><span>{post.year}</span></>}
                </div>
              </div>
              {format && <div className="row-format" data-fmt={fmtName}>{format.name}</div>}
              <div className="row-duration">{post.duration}</div>
              <div className="row-year">{post.year}</div>
              <div className="row-arrow">→</div>
            </article>
          );
        })}
        {filteredPosts.length === 0 && (
          <div style={{ padding: '48px 0', color: 'var(--muted)', fontSize: '13px', textAlign: 'center' }}>
            Aucune ressource pour ce format.
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// FORMAT PAGE
// ══════════════════════════════════════════════════════════════════════════════
function FormatPage() {
  const data = useData();
  const { id } = useParams();
  const navigate = useNavigate();

  const format = data.formats.find(f => f.id === id);
  if (!format) return <div className="loading">Format non trouvé</div>;

  const posts = data.posts.filter(p => p.format === id);
  const comptes = data.comptes.filter(c => c.format === id);
  const allItems = [...posts, ...comptes];

  return (
    <div className="page-root">
      <Topbar />
      <Breadcrumb items={[
        { label: 'formats', to: '/' },
        { label: format.name.toLowerCase() }
      ]} />

      <section className="thema-hero">
        <div className="thema-hero-meta">
          <span><b>Format</b></span>
          <span className="sep">/</span>
          <span>{allItems.length} ressources</span>
        </div>
        <h1 className="thema-hero-title">{format.name.toLowerCase()}</h1>
      </section>

      <div className="thema-results-head">
        <div><b>{String(allItems.length).padStart(2, '0')}</b> ressources affichées</div>
      </div>

      <div className="thema-list">
        {allItems.map((post, i) => {
          const fmt = data.formats.find(f => f.id === post.format);
          return (
            <article key={post.id} className="row" onClick={() => navigate(`/post/${post.slug || post.id}`)}>
              <div className="row-num">{String(i + 1).padStart(3, '0')}</div>
              <div className="row-main">
                <h3 className="row-title">{post.title}</h3>
                {post.author && <p className="row-byline">par <b>{post.author}</b></p>}
                <div className="row-meta-mobile">
                  {fmt && <span>{fmt.name}</span>}
                  {post.duration && <><span>·</span><span>{post.duration}</span></>}
                  {post.year && <><span>·</span><span>{post.year}</span></>}
                </div>
              </div>
              {fmt && <div className="row-format">{fmt.name}</div>}
              <div className="row-duration">{post.duration || ''}</div>
              <div className="row-year">{post.year || ''}</div>
              <div className="row-arrow">→</div>
            </article>
          );
        })}
      </div>

      <Footer />
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// POST PAGE (Article)
// ══════════════════════════════════════════════════════════════════════════════
function PostPage() {
  const data = useData();
  const { slug } = useParams();

  const post = [...data.posts, ...data.comptes].find(p => p.slug === slug || p.id === slug);
  if (!post) return <div className="loading">Publication non trouvée</div>;

  const format = data.formats.find(f => f.id === post.format);
  const thematiques = data.thematiques.filter(t => post.thematiques.includes(t.id));
  const postIndex = data.posts.indexOf(post);

  // Build breadcrumb from first thematique
  const firstThema = thematiques[0];
  const crumbItems = [];
  if (firstThema) {
    const ti = data.thematiques.indexOf(firstThema);
    crumbItems.push({
      label: `${String(ti + 1).padStart(2, '0')} ${firstThema.name.toLowerCase()}`,
      to: `/thematique/${firstThema.id}`
    });
  }
  crumbItems.push({ label: (post.title || '').toLowerCase().slice(0, 50) });

  return (
    <div className="page-root">
      <Topbar />
      <Breadcrumb items={crumbItems} />

      <article className="article-wrap">
        <div className="article-meta">
          {postIndex >= 0 && <span><b>№ {String(postIndex + 1).padStart(3, '0')}</b></span>}
          {format && (
            <>
              <span className="sep">/</span>
              <span className="article-fmt">{format.name}{post.duration ? ` · ${post.duration}` : ''}</span>
            </>
          )}
          {post.year && (
            <>
              <span className="sep">/</span>
              <span>{post.year}</span>
            </>
          )}
        </div>

        <h1 className="article-title">{post.title}</h1>

        {post.author && (
          <p className="article-byline">par <b>{post.author}</b></p>
        )}

        {post.embedUrl && (
          <div className="article-video">
            <iframe
              src={post.embedUrl}
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              title={post.title}
            />
          </div>
        )}

        {post.imageUrl && !post.embedUrl && (
          <div className="article-image">
            <img src={post.imageUrl} alt={post.title} />
          </div>
        )}

        <div
          className="article-body"
          dangerouslySetInnerHTML={{ __html: post.content || '' }}
        />

        {thematiques.length > 0 && (
          <div className="article-tags">
            {thematiques.map(t => (
              <Link key={t.id} to={`/thematique/${t.id}`} className="article-tag">
                #{t.name.toLowerCase()}
              </Link>
            ))}
          </div>
        )}
      </article>

      <Footer />
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// FAQ PAGE
// ══════════════════════════════════════════════════════════════════════════════
function FAQPage() {
  const data = useData();

  return (
    <div className="page-root">
      <Topbar />
      <Breadcrumb items={[{ label: 'f.a.q.' }]} />

      <main className="faq-wrap">
        <div className="faq-meta">
          <span><b>№ {String(data.thematiques.length + 1).padStart(2, '0')}</b></span>
          <span className="sep">/</span>
          <span>questions fréquentes</span>
        </div>
        <h1 className="faq-title">f.a.q.</h1>
        <p className="faq-intro">
          Quelques questions qui reviennent souvent — sur le projet, son fonctionnement,
          ses partis pris. Cliquez pour déplier.
        </p>

        <ul className="faq-list">
          {data.faq.map((item, i) => (
            <li key={item.id}>
              <details className="faq-item">
                <summary>
                  <span className="faq-num">{String(i + 1).padStart(3, '0')}</span>
                  <span className="faq-q">{item.question}</span>
                  <span className="faq-toggle">+</span>
                </summary>
                <div className="faq-a">
                  <p>{item.answer}</p>
                </div>
              </details>
            </li>
          ))}
        </ul>
      </main>

      <Footer />
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// COMPTES PAGE
// ══════════════════════════════════════════════════════════════════════════════
function ComptesPage() {
  const data = useData();
  const navigate = useNavigate();

  return (
    <div className="page-root">
      <Topbar />
      <Breadcrumb items={[{ label: 'comptes à suivre' }]} />

      <section className="thema-hero">
        <div className="thema-hero-meta">
          <span><b>№ {String(data.thematiques.length + 2).padStart(2, '0')}</b></span>
          <span className="sep">/</span>
          <span>{data.comptes.length} comptes</span>
        </div>
        <h1 className="thema-hero-title">comptes à suivre</h1>
        <p className="thema-hero-desc">
          Voix, médias, penseurs — des comptes à suivre pour rester informé et nourrir sa réflexion.
        </p>
      </section>

      <div className="thema-results-head">
        <div><b>{String(data.comptes.length).padStart(2, '0')}</b> comptes référencés</div>
      </div>

      <div className="thema-list">
        {data.comptes.map((compte, i) => (
          <article key={compte.id} className="row" onClick={() => navigate(`/post/${compte.slug || compte.id}`)}>
            <div className="row-num">{String(i + 1).padStart(3, '0')}</div>
            <div className="row-main">
              <h3 className="row-title">{compte.title}</h3>
            </div>
            <div className="row-arrow">→</div>
          </article>
        ))}
      </div>

      <Footer />
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// SCROLL TO TOP on route change
// ══════════════════════════════════════════════════════════════════════════════
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

// ══════════════════════════════════════════════════════════════════════════════
// APP
// ══════════════════════════════════════════════════════════════════════════════
function App() {
  return (
    <Router>
      <DataProvider>
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<Homepage />} />
          <Route path="/thematique/:id" element={<ThematiquePage />} />
          <Route path="/format/:id" element={<FormatPage />} />
          <Route path="/post/:slug" element={<PostPage />} />
          <Route path="/faq" element={<FAQPage />} />
          <Route path="/comptes" element={<ComptesPage />} />
        </Routes>
      </DataProvider>
    </Router>
  );
}

export default App;
