import React, { useState, useEffect } from 'react';
import { supabase } from './supabase';
import './Admin.css';

function Admin() {
  // Auth state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState('');

  // Data state
  const [posts, setPosts] = useState([]);
  const [comptes, setComptes] = useState([]);
  const [faq, setFaq] = useState([]);
  const [config, setConfig] = useState({});
  const [thematiques, setThematiques] = useState([]);
  const [formats, setFormats] = useState([]);

  // UI state
  const [activeTab, setActiveTab] = useState('posts');
  const [editingItem, setEditingItem] = useState(null);
  const [saving, setSaving] = useState(false);

  // Check session on mount
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setUser(session.user);
        loadProfile(session.user.id);
      } else {
        setAuthLoading(false);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setUser(session.user);
        loadProfile(session.user.id);
      } else {
        setUser(null);
        setProfile(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  async function loadProfile(userId) {
    const { data } = await supabase.from('profiles').select('*').eq('id', userId).single();
    setProfile(data);
    setAuthLoading(false);
  }

  // Load all data when authenticated
  useEffect(() => {
    if (user && profile) fetchAllData();
  }, [user, profile]);

  async function fetchAllData() {
    const [
      { data: p }, { data: c }, { data: f },
      { data: cfg }, { data: th }, { data: fm }
    ] = await Promise.all([
      supabase.from('posts').select('*').order('published_at', { ascending: false }),
      supabase.from('comptes').select('*').order('published_at', { ascending: false }),
      supabase.from('faq').select('*').order('ordre'),
      supabase.from('config').select('*'),
      supabase.from('thematiques').select('*').order('ordre'),
      supabase.from('formats').select('*').order('ordre')
    ]);
    setPosts(p || []);
    setComptes(c || []);
    setFaq(f || []);
    setThematiques(th || []);
    setFormats(fm || []);
    const cfgObj = {};
    (cfg || []).forEach(r => { cfgObj[r.key] = r.value; });
    setConfig(cfgObj);
  }

  // Auth handlers
  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setAuthError(error.message);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
  };

  // CRUD: Posts
  const addNewPost = async () => {
    setSaving(true);
    const { data, error } = await supabase.from('posts').insert({
      titre: 'Nouveau post',
      format_id: 'articles',
      thematiques: ['economie'],
      contenu: 'Description du post...',
      image_url: null,
      embed_url: null,
      status: 'draft',
      created_by: user.id
    }).select().single();
    setSaving(false);
    if (!error && data) {
      setPosts([data, ...posts]);
      setEditingItem(data);
    }
  };

  const updatePost = async (id, updates) => {
    const { error } = await supabase.from('posts').update(updates).eq('id', id);
    if (!error) {
      setPosts(posts.map(p => p.id === id ? { ...p, ...updates } : p));
      setEditingItem(prev => prev?.id === id ? { ...prev, ...updates } : prev);
    }
  };

  const deletePost = async (id) => {
    if (!window.confirm('Supprimer ce post ?')) return;
    const { error } = await supabase.from('posts').delete().eq('id', id);
    if (!error) {
      setPosts(posts.filter(p => p.id !== id));
      setEditingItem(null);
    }
  };

  // CRUD: Comptes
  const addNewCompte = async () => {
    setSaving(true);
    const { data, error } = await supabase.from('comptes').insert({
      titre: '@nouveau_compte',
      format_id: 'videos',
      thematiques: ['economie'],
      contenu: 'Description du compte...',
      image_url: null,
      embed_url: null,
      status: 'draft',
      created_by: user.id
    }).select().single();
    setSaving(false);
    if (!error && data) {
      setComptes([data, ...comptes]);
      setEditingItem(data);
    }
  };

  const updateCompte = async (id, updates) => {
    const { error } = await supabase.from('comptes').update(updates).eq('id', id);
    if (!error) {
      setComptes(comptes.map(c => c.id === id ? { ...c, ...updates } : c));
      setEditingItem(prev => prev?.id === id ? { ...prev, ...updates } : prev);
    }
  };

  const deleteCompte = async (id) => {
    if (!window.confirm('Supprimer ce compte ?')) return;
    const { error } = await supabase.from('comptes').delete().eq('id', id);
    if (!error) {
      setComptes(comptes.filter(c => c.id !== id));
      setEditingItem(null);
    }
  };

  // CRUD: FAQ
  const addNewFAQ = async () => {
    setSaving(true);
    const { data, error } = await supabase.from('faq').insert({
      question: 'Nouvelle question ?',
      reponse: 'Réponse...',
      posts_lies: [],
      ordre: faq.length
    }).select().single();
    setSaving(false);
    if (!error && data) {
      setFaq([...faq, data]);
      setEditingItem(data);
    }
  };

  const updateFAQ = async (id, updates) => {
    const { error } = await supabase.from('faq').update(updates).eq('id', id);
    if (!error) {
      setFaq(faq.map(f => f.id === id ? { ...f, ...updates } : f));
      setEditingItem(prev => prev?.id === id ? { ...prev, ...updates } : prev);
    }
  };

  const deleteFAQ = async (id) => {
    if (!window.confirm('Supprimer cette question ?')) return;
    const { error } = await supabase.from('faq').delete().eq('id', id);
    if (!error) {
      setFaq(faq.filter(f => f.id !== id));
      setEditingItem(null);
    }
  };

  // Config
  const updateConfig = async (key, value) => {
    setConfig({ ...config, [key]: value });
    await supabase.from('config').upsert({ key, value });
  };

  // Publish/Unpublish
  const togglePublish = async (table, item) => {
    const isPublished = item.status === 'published';
    const updates = isPublished
      ? { status: 'draft' }
      : { status: 'published', published_at: new Date().toISOString() };

    if (table === 'posts') await updatePost(item.id, updates);
    else await updateCompte(item.id, updates);
  };

  // Loading
  if (authLoading) {
    return (
      <div className="admin-login">
        <div className="login-box"><p>Chargement...</p></div>
      </div>
    );
  }

  // Login screen
  if (!user) {
    return (
      <div className="admin-login">
        <div className="login-box">
          <h1>Back-Office</h1>
          <form onSubmit={handleLogin}>
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <input
              type="password"
              placeholder="Mot de passe"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            {authError && <p className="auth-error">{authError}</p>}
            <button type="submit">Se connecter</button>
          </form>
        </div>
      </div>
    );
  }

  // Access denied
  if (profile && profile.role !== 'admin' && profile.role !== 'contributor') {
    return (
      <div className="admin-login">
        <div className="login-box">
          <h1>Accès refusé</h1>
          <p>Votre compte n'a pas les droits d'accès au back-office.</p>
          <button onClick={handleLogout}>Se déconnecter</button>
        </div>
      </div>
    );
  }

  // Helper to get current list and handlers
  const currentItems = activeTab === 'posts' ? posts : activeTab === 'comptes' ? comptes : faq;

  return (
    <div className="admin-panel">
      <header className="admin-header">
        <h1>Back-Office</h1>
        <div className="admin-header-right">
          <span className="admin-user">{user.email} ({profile?.role})</span>
          <button className="save-btn" onClick={handleLogout}>Déconnexion</button>
        </div>
      </header>

      <div className="admin-tabs">
        <button
          className={activeTab === 'posts' ? 'active' : ''}
          onClick={() => { setActiveTab('posts'); setEditingItem(null); }}
        >
          Posts ({posts.length})
        </button>
        <button
          className={activeTab === 'comptes' ? 'active' : ''}
          onClick={() => { setActiveTab('comptes'); setEditingItem(null); }}
        >
          Comptes ({comptes.length})
        </button>
        <button
          className={activeTab === 'faq' ? 'active' : ''}
          onClick={() => { setActiveTab('faq'); setEditingItem(null); }}
        >
          FAQ ({faq.length})
        </button>
        <button
          className={activeTab === 'config' ? 'active' : ''}
          onClick={() => { setActiveTab('config'); setEditingItem(null); }}
        >
          Configuration
        </button>
      </div>

      <div className="admin-content">
        <div className="items-list">
          {activeTab === 'posts' && (
            <>
              <button className="add-btn" onClick={addNewPost} disabled={saving}>+ Nouveau Post</button>
              {posts.map(post => (
                <div
                  key={post.id}
                  className={`item-card ${editingItem?.id === post.id ? 'active' : ''}`}
                  onClick={() => setEditingItem(post)}
                >
                  <h3>{post.titre}</h3>
                  <span className="item-meta">
                    {post.format_id} • {(post.thematiques || []).join(', ')}
                  </span>
                  <span className={`item-status ${post.status}`}>
                    {post.status === 'published' ? 'Publié' : 'Brouillon'}
                  </span>
                </div>
              ))}
            </>
          )}

          {activeTab === 'comptes' && (
            <>
              <button className="add-btn" onClick={addNewCompte} disabled={saving}>+ Nouveau Compte</button>
              {comptes.map(compte => (
                <div
                  key={compte.id}
                  className={`item-card ${editingItem?.id === compte.id ? 'active' : ''}`}
                  onClick={() => setEditingItem(compte)}
                >
                  <h3>{compte.titre}</h3>
                  <span className="item-meta">
                    {compte.format_id} • {(compte.thematiques || []).join(', ')}
                  </span>
                  <span className={`item-status ${compte.status}`}>
                    {compte.status === 'published' ? 'Publié' : 'Brouillon'}
                  </span>
                </div>
              ))}
            </>
          )}

          {activeTab === 'faq' && (
            <>
              <button className="add-btn" onClick={addNewFAQ} disabled={saving}>+ Nouvelle Question</button>
              {faq.map(item => (
                <div
                  key={item.id}
                  className={`item-card ${editingItem?.id === item.id ? 'active' : ''}`}
                  onClick={() => setEditingItem(item)}
                >
                  <h3>{item.question}</h3>
                </div>
              ))}
            </>
          )}

          {activeTab === 'config' && (
            <div className="config-section">
              <h3>Configuration du site</h3>
              <div className="form-group">
                <label>Nom du site</label>
                <input
                  type="text"
                  value={config.siteName || ''}
                  onChange={(e) => updateConfig('siteName', e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>Tagline</label>
                <input
                  type="text"
                  value={config.tagline || ''}
                  onChange={(e) => updateConfig('tagline', e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>Texte de contact</label>
                <textarea
                  value={config.contactText || ''}
                  onChange={(e) => updateConfig('contactText', e.target.value)}
                />
              </div>
            </div>
          )}
        </div>

        <div className="item-editor">
          {editingItem && (activeTab === 'posts' || activeTab === 'comptes') && (() => {
            const isPost = activeTab === 'posts';
            const update = isPost ? updatePost : updateCompte;
            const remove = isPost ? deletePost : deleteCompte;
            const item = editingItem;

            return (
              <>
                <div className="editor-header">
                  <h2>Édition</h2>
                  <div className="editor-actions">
                    <button
                      className={`publish-btn ${item.status === 'published' ? 'unpublish' : 'publish'}`}
                      onClick={() => togglePublish(activeTab, item)}
                    >
                      {item.status === 'published' ? 'Dépublier' : 'Publier'}
                    </button>
                    <button className="delete-btn" onClick={() => remove(item.id)}>
                      Supprimer
                    </button>
                  </div>
                </div>

                <div className="form-group">
                  <label>Titre</label>
                  <input
                    type="text"
                    value={item.titre || ''}
                    onChange={(e) => update(item.id, { titre: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label>Format</label>
                  <select
                    value={item.format_id || ''}
                    onChange={(e) => update(item.id, { format_id: e.target.value })}
                  >
                    {formats.map(f => (
                      <option key={f.id} value={f.id}>{f.label}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Thématiques (maintenez Ctrl pour sélection multiple)</label>
                  <select
                    multiple
                    value={item.thematiques || []}
                    onChange={(e) => {
                      const selected = Array.from(e.target.selectedOptions, o => o.value);
                      update(item.id, { thematiques: selected });
                    }}
                    style={{ minHeight: '150px' }}
                  >
                    {thematiques.map(t => (
                      <option key={t.id} value={t.id}>{t.label}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Contenu (Markdown supporté: **gras**, liens [texte](url))</label>
                  <textarea
                    value={item.contenu || ''}
                    onChange={(e) => update(item.id, { contenu: e.target.value })}
                    rows="10"
                  />
                </div>

                <div className="form-group">
                  <label>URL Image (optionnel)</label>
                  <input
                    type="text"
                    value={item.image_url || ''}
                    onChange={(e) => update(item.id, { image_url: e.target.value })}
                    placeholder="https://example.com/image.jpg"
                  />
                </div>

                <div className="form-group">
                  <label>URL Embed YouTube/autre (optionnel)</label>
                  <input
                    type="text"
                    value={item.embed_url || ''}
                    onChange={(e) => update(item.id, { embed_url: e.target.value })}
                    placeholder="https://www.youtube.com/embed/VIDEO_ID"
                  />
                </div>
              </>
            );
          })()}

          {editingItem && activeTab === 'faq' && (
            <>
              <div className="editor-header">
                <h2>Édition FAQ</h2>
                <button className="delete-btn" onClick={() => deleteFAQ(editingItem.id)}>
                  Supprimer
                </button>
              </div>

              <div className="form-group">
                <label>Question</label>
                <input
                  type="text"
                  value={editingItem.question || ''}
                  onChange={(e) => updateFAQ(editingItem.id, { question: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Réponse</label>
                <textarea
                  value={editingItem.reponse || ''}
                  onChange={(e) => updateFAQ(editingItem.id, { reponse: e.target.value })}
                  rows="5"
                />
              </div>

              <div className="form-group">
                <label>Posts liés (IDs séparés par virgule)</label>
                <input
                  type="text"
                  value={(editingItem.posts_lies || []).join(', ')}
                  onChange={(e) => {
                    const ids = e.target.value.split(',').map(id => id.trim()).filter(id => id);
                    updateFAQ(editingItem.id, { posts_lies: ids });
                  }}
                  placeholder="1, 2, 3"
                />
              </div>
            </>
          )}

          {!editingItem && activeTab !== 'config' && (
            <div className="empty-editor">
              <p>Sélectionnez un élément à éditer</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Admin;
