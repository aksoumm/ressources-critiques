import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useParams, useNavigate } from 'react-router-dom';
import './App.css';
import data from './data.json';

// Header Component
function Header() {
  return (
    <header className="site-header">
      <Link to="/" className="site-title">
        <h1>{data.config.siteName}</h1>
      </Link>
      <p className="tagline">{data.config.tagline}</p>
    </header>
  );
}

// Contact Box Component
function ContactBox() {
  return (
    <div className="contact-box">
      <p>{data.config.contactText}</p>
    </div>
  );
}

// Card Component
function Card({ item, type, onClick }) {
  const getIcon = () => {
    if (type === 'format') {
      return item.icon;
    }
    if (type === 'post' || type === 'compte') {
      const format = data.formats.find(f => f.id === item.format);
      return format ? format.icon : '📌';
    }
    return '📁';
  };

  const getColor = () => {
    if (type === 'thematique') {
      return item.color;
    }
    if (type === 'post' || type === 'compte') {
      const mainThematique = data.thematiques.find(t => t.id === item.thematiques[0]);
      return mainThematique ? mainThematique.color : '#d4c5b0';
    }
    return '#d4c5b0';
  };

  return (
    <div 
      className="card" 
      style={{ backgroundColor: getColor() }}
      onClick={onClick}
    >
      <div className="card-icon">{getIcon()}</div>
      <h3 className="card-title">{item.name || item.title}</h3>
    </div>
  );
}

// Random Post Card
function RandomPostCard() {
  const navigate = useNavigate();
  
  const handleClick = () => {
    const randomPost = data.posts[Math.floor(Math.random() * data.posts.length)];
    navigate(`/post/${randomPost.id}`);
  };

  return (
    <div className="card card-special" onClick={handleClick}>
      <div className="card-icon">🎲</div>
      <h3 className="card-title">Post au hasard</h3>
    </div>
  );
}

// Homepage
function Homepage() {
  const [viewMode, setViewMode] = useState('thematiques'); // 'thematiques' or 'formats'
  const navigate = useNavigate();

  const items = viewMode === 'thematiques' ? data.thematiques : data.formats;

  return (
    <div className="page">
      <Header />
      
      <div className="view-switch">
        <button 
          className={viewMode === 'thematiques' ? 'active' : ''} 
          onClick={() => setViewMode('thematiques')}
        >
          Thématiques
        </button>
        <button 
          className={viewMode === 'formats' ? 'active' : ''} 
          onClick={() => setViewMode('formats')}
        >
          Formats
        </button>
      </div>

      <div className="cards-grid">
        {items.map(item => (
          <Card 
            key={item.id} 
            item={item} 
            type={viewMode === 'thematiques' ? 'thematique' : 'format'}
            onClick={() => navigate(`/${viewMode === 'thematiques' ? 'thematique' : 'format'}/${item.id}`)}
          />
        ))}
        
        <Card 
          item={{ name: 'FAQ' }} 
          type="special"
          onClick={() => navigate('/faq')}
        />
        
        <Card 
          item={{ name: 'Comptes à suivre' }} 
          type="special"
          onClick={() => navigate('/comptes')}
        />
        
        <RandomPostCard />
      </div>

      <ContactBox />
    </div>
  );
}

// Thematique Page
function ThematiquePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const thematique = data.thematiques.find(t => t.id === id);
  const posts = data.posts.filter(p => p.thematiques.includes(id));

  if (!thematique) return <div>Thématique non trouvée</div>;

  return (
    <div className="page">
      <Header />
      
      <div className="page-title-section">
        <h2 className="page-title">{thematique.name}</h2>
      </div>

      <div className="cards-grid">
        {posts.map(post => (
          <Card 
            key={post.id} 
            item={post} 
            type="post"
            onClick={() => navigate(`/post/${post.id}`)}
          />
        ))}
      </div>

      <ContactBox />
    </div>
  );
}

// Format Page
function FormatPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const format = data.formats.find(f => f.id === id);
  const posts = data.posts.filter(p => p.format === id);
  const comptes = data.comptes.filter(c => c.format === id);

  if (!format) return <div>Format non trouvé</div>;

  return (
    <div className="page">
      <Header />
      
      <div className="page-title-section">
        <h2 className="page-title">{format.icon} {format.name}</h2>
      </div>

      <div className="cards-grid">
        {[...posts, ...comptes].map(item => (
          <Card 
            key={item.id} 
            item={item} 
            type={item.id.startsWith('compte') ? 'compte' : 'post'}
            onClick={() => navigate(item.id.startsWith('compte') ? `/post/${item.id}` : `/post/${item.id}`)}
          />
        ))}
      </div>

      <ContactBox />
    </div>
  );
}

// Post Page
function PostPage() {
  const { id } = useParams();
  const [copied, setCopied] = useState(false);
  const post = [...data.posts, ...data.comptes].find(p => p.id === id);

  if (!post) return <div>Post non trouvé</div>;

  const format = data.formats.find(f => f.id === post.format);
  const thematiques = data.thematiques.filter(t => post.thematiques.includes(t.id));

  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="page post-page">
      <Header />
      
      <article className="post-content">
        <div className="post-meta">
          <span className="post-format">{format?.icon} {format?.name}</span>
          <div className="post-thematiques">
            {thematiques.map(t => (
              <span key={t.id} className="post-tag" style={{ backgroundColor: t.color }}>
                {t.name}
              </span>
            ))}
          </div>
        </div>

        <h1 className="post-title">{post.title}</h1>

        {post.imageUrl && (
          <div className="post-image">
            <img src={post.imageUrl} alt={post.title} />
          </div>
        )}

        {post.embedUrl && (
          <div className="post-embed">
            <iframe 
              src={post.embedUrl} 
              frameBorder="0" 
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
              allowFullScreen
            ></iframe>
          </div>
        )}

        <div 
          className="post-text"
          dangerouslySetInnerHTML={{ __html: post.content.replace(/\n/g, '<br/>').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }}
        />

        <button className="copy-link-btn" onClick={copyLink}>
          {copied ? '✓ Lien copié !' : '🔗 Copier le lien'}
        </button>
      </article>

      <ContactBox />
    </div>
  );
}

// FAQ Page
function FAQPage() {
  const [openFAQ, setOpenFAQ] = useState(null);
  const navigate = useNavigate();

  return (
    <div className="page faq-page">
      <Header />
      
      <h2 className="page-title centered">Questions fréquentes</h2>

      <div className="faq-list">
        {data.faq.map(item => (
          <div key={item.id} className="faq-item">
            <button 
              className={`faq-question ${openFAQ === item.id ? 'open' : ''}`}
              onClick={() => setOpenFAQ(openFAQ === item.id ? null : item.id)}
            >
              <span>{item.question}</span>
              <span className="faq-icon">{openFAQ === item.id ? '−' : '+'}</span>
            </button>
            
            {openFAQ === item.id && (
              <div className="faq-answer">
                <p>{item.answer}</p>
                {item.relatedPosts.length > 0 && (
                  <div className="related-posts">
                    <p><strong>Ressources liées :</strong></p>
                    <div className="mini-cards">
                      {item.relatedPosts.map(postId => {
                        const post = data.posts.find(p => p.id === postId);
                        return post ? (
                          <div 
                            key={post.id} 
                            className="mini-card"
                            onClick={() => navigate(`/post/${post.id}`)}
                          >
                            {post.title}
                          </div>
                        ) : null;
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      <ContactBox />
    </div>
  );
}

// Comptes Page
function ComptesPage() {
  const navigate = useNavigate();

  return (
    <div className="page">
      <Header />
      
      <div className="page-title-section">
        <h2 className="page-title">Comptes à suivre</h2>
      </div>

      <div className="cards-grid">
        {data.comptes.map(compte => (
          <Card 
            key={compte.id} 
            item={compte} 
            type="compte"
            onClick={() => navigate(`/post/${compte.id}`)}
          />
        ))}
      </div>

      <ContactBox />
    </div>
  );
}

// Main App
function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Homepage />} />
        <Route path="/thematique/:id" element={<ThematiquePage />} />
        <Route path="/format/:id" element={<FormatPage />} />
        <Route path="/post/:id" element={<PostPage />} />
        <Route path="/faq" element={<FAQPage />} />
        <Route path="/comptes" element={<ComptesPage />} />
      </Routes>
    </Router>
  );
}

export default App;
