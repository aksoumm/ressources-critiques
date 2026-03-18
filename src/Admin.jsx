import React, { useState } from 'react';
import './Admin.css';
import data from './data.json';

function Admin() {
  const [password, setPassword] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentData, setCurrentData] = useState(data);
  const [activeTab, setActiveTab] = useState('posts');
  const [editingItem, setEditingItem] = useState(null);

  // Simple password protection (in production, use proper auth)
  const ADMIN_PASSWORD = 'admin123'; // CHANGE THIS!

  const handleLogin = (e) => {
    e.preventDefault();
    if (password === ADMIN_PASSWORD) {
      setIsAuthenticated(true);
    } else {
      alert('Mot de passe incorrect');
    }
  };

  const handleSave = () => {
    const dataStr = JSON.stringify(currentData, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'data.json';
    a.click();
    URL.revokeObjectURL(url);
    alert('Fichier data.json téléchargé ! Remplacez le fichier dans votre projet.');
  };

  const addNewPost = () => {
    const newPost = {
      id: `post-${Date.now()}`,
      title: 'Nouveau post',
      format: 'articles',
      thematiques: ['economie'],
      content: 'Description du post...',
      imageUrl: null,
      embedUrl: null
    };
    setCurrentData({
      ...currentData,
      posts: [...currentData.posts, newPost]
    });
    setEditingItem(newPost);
  };

  const addNewCompte = () => {
    const newCompte = {
      id: `compte-${Date.now()}`,
      title: '@nouveau_compte',
      format: 'videos',
      thematiques: ['economie'],
      content: 'Description du compte...',
      imageUrl: null,
      embedUrl: null
    };
    setCurrentData({
      ...currentData,
      comptes: [...currentData.comptes, newCompte]
    });
    setEditingItem(newCompte);
  };

  const addNewFAQ = () => {
    const newFAQ = {
      id: `faq-${Date.now()}`,
      question: 'Nouvelle question ?',
      answer: 'Réponse...',
      relatedPosts: []
    };
    setCurrentData({
      ...currentData,
      faq: [...currentData.faq, newFAQ]
    });
    setEditingItem(newFAQ);
  };

  const deleteItem = (type, id) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer cet élément ?')) return;
    
    const newData = { ...currentData };
    if (type === 'posts') {
      newData.posts = newData.posts.filter(p => p.id !== id);
    } else if (type === 'comptes') {
      newData.comptes = newData.comptes.filter(c => c.id !== id);
    } else if (type === 'faq') {
      newData.faq = newData.faq.filter(f => f.id !== id);
    }
    setCurrentData(newData);
    setEditingItem(null);
  };

  const updateItem = (type, id, updates) => {
    const newData = { ...currentData };
    if (type === 'posts') {
      const index = newData.posts.findIndex(p => p.id === id);
      newData.posts[index] = { ...newData.posts[index], ...updates };
    } else if (type === 'comptes') {
      const index = newData.comptes.findIndex(c => c.id === id);
      newData.comptes[index] = { ...newData.comptes[index], ...updates };
    } else if (type === 'faq') {
      const index = newData.faq.findIndex(f => f.id === id);
      newData.faq[index] = { ...newData.faq[index], ...updates };
    }
    setCurrentData(newData);
  };

  if (!isAuthenticated) {
    return (
      <div className="admin-login">
        <div className="login-box">
          <h1>Back-Office</h1>
          <form onSubmit={handleLogin}>
            <input
              type="password"
              placeholder="Mot de passe"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button type="submit">Se connecter</button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-panel">
      <header className="admin-header">
        <h1>Back-Office - Gestion du contenu</h1>
        <button className="save-btn" onClick={handleSave}>
          💾 Télécharger data.json
        </button>
      </header>

      <div className="admin-tabs">
        <button 
          className={activeTab === 'posts' ? 'active' : ''} 
          onClick={() => setActiveTab('posts')}
        >
          Posts ({currentData.posts.length})
        </button>
        <button 
          className={activeTab === 'comptes' ? 'active' : ''} 
          onClick={() => setActiveTab('comptes')}
        >
          Comptes ({currentData.comptes.length})
        </button>
        <button 
          className={activeTab === 'faq' ? 'active' : ''} 
          onClick={() => setActiveTab('faq')}
        >
          FAQ ({currentData.faq.length})
        </button>
        <button 
          className={activeTab === 'config' ? 'active' : ''} 
          onClick={() => setActiveTab('config')}
        >
          Configuration
        </button>
      </div>

      <div className="admin-content">
        <div className="items-list">
          {activeTab === 'posts' && (
            <>
              <button className="add-btn" onClick={addNewPost}>+ Nouveau Post</button>
              {currentData.posts.map(post => (
                <div 
                  key={post.id} 
                  className={`item-card ${editingItem?.id === post.id ? 'active' : ''}`}
                  onClick={() => setEditingItem(post)}
                >
                  <h3>{post.title}</h3>
                  <span className="item-meta">{post.format} • {post.thematiques.join(', ')}</span>
                </div>
              ))}
            </>
          )}

          {activeTab === 'comptes' && (
            <>
              <button className="add-btn" onClick={addNewCompte}>+ Nouveau Compte</button>
              {currentData.comptes.map(compte => (
                <div 
                  key={compte.id} 
                  className={`item-card ${editingItem?.id === compte.id ? 'active' : ''}`}
                  onClick={() => setEditingItem(compte)}
                >
                  <h3>{compte.title}</h3>
                  <span className="item-meta">{compte.format} • {compte.thematiques.join(', ')}</span>
                </div>
              ))}
            </>
          )}

          {activeTab === 'faq' && (
            <>
              <button className="add-btn" onClick={addNewFAQ}>+ Nouvelle Question</button>
              {currentData.faq.map(faq => (
                <div 
                  key={faq.id} 
                  className={`item-card ${editingItem?.id === faq.id ? 'active' : ''}`}
                  onClick={() => setEditingItem(faq)}
                >
                  <h3>{faq.question}</h3>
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
                  value={currentData.config.siteName}
                  onChange={(e) => setCurrentData({
                    ...currentData,
                    config: { ...currentData.config, siteName: e.target.value }
                  })}
                />
              </div>
              <div className="form-group">
                <label>Tagline</label>
                <input
                  type="text"
                  value={currentData.config.tagline}
                  onChange={(e) => setCurrentData({
                    ...currentData,
                    config: { ...currentData.config, tagline: e.target.value }
                  })}
                />
              </div>
              <div className="form-group">
                <label>Texte de contact</label>
                <textarea
                  value={currentData.config.contactText}
                  onChange={(e) => setCurrentData({
                    ...currentData,
                    config: { ...currentData.config, contactText: e.target.value }
                  })}
                />
              </div>
            </div>
          )}
        </div>

        <div className="item-editor">
          {editingItem && (activeTab === 'posts' || activeTab === 'comptes') && (
            <>
              <div className="editor-header">
                <h2>Édition</h2>
                <button 
                  className="delete-btn"
                  onClick={() => deleteItem(activeTab, editingItem.id)}
                >
                  🗑️ Supprimer
                </button>
              </div>

              <div className="form-group">
                <label>Titre</label>
                <input
                  type="text"
                  value={editingItem.title}
                  onChange={(e) => updateItem(activeTab, editingItem.id, { title: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Format</label>
                <select
                  value={editingItem.format}
                  onChange={(e) => updateItem(activeTab, editingItem.id, { format: e.target.value })}
                >
                  {currentData.formats.map(f => (
                    <option key={f.id} value={f.id}>{f.name}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Thématiques (maintenez Ctrl pour sélection multiple)</label>
                <select
                  multiple
                  value={editingItem.thematiques}
                  onChange={(e) => {
                    const selected = Array.from(e.target.selectedOptions, option => option.value);
                    updateItem(activeTab, editingItem.id, { thematiques: selected });
                  }}
                  style={{ minHeight: '150px' }}
                >
                  {currentData.thematiques.map(t => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Contenu (Markdown supporté: **gras**, liens [texte](url))</label>
                <textarea
                  value={editingItem.content}
                  onChange={(e) => updateItem(activeTab, editingItem.id, { content: e.target.value })}
                  rows="10"
                />
              </div>

              <div className="form-group">
                <label>URL Image (optionnel)</label>
                <input
                  type="text"
                  value={editingItem.imageUrl || ''}
                  onChange={(e) => updateItem(activeTab, editingItem.id, { imageUrl: e.target.value })}
                  placeholder="https://example.com/image.jpg"
                />
              </div>

              <div className="form-group">
                <label>URL Embed YouTube/autre (optionnel)</label>
                <input
                  type="text"
                  value={editingItem.embedUrl || ''}
                  onChange={(e) => updateItem(activeTab, editingItem.id, { embedUrl: e.target.value })}
                  placeholder="https://www.youtube.com/embed/VIDEO_ID"
                />
              </div>
            </>
          )}

          {editingItem && activeTab === 'faq' && (
            <>
              <div className="editor-header">
                <h2>Édition FAQ</h2>
                <button 
                  className="delete-btn"
                  onClick={() => deleteItem('faq', editingItem.id)}
                >
                  🗑️ Supprimer
                </button>
              </div>

              <div className="form-group">
                <label>Question</label>
                <input
                  type="text"
                  value={editingItem.question}
                  onChange={(e) => updateItem('faq', editingItem.id, { question: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Réponse</label>
                <textarea
                  value={editingItem.answer}
                  onChange={(e) => updateItem('faq', editingItem.id, { answer: e.target.value })}
                  rows="5"
                />
              </div>

              <div className="form-group">
                <label>Posts liés (IDs séparés par virgule)</label>
                <input
                  type="text"
                  value={editingItem.relatedPosts.join(', ')}
                  onChange={(e) => {
                    const ids = e.target.value.split(',').map(id => id.trim()).filter(id => id);
                    updateItem('faq', editingItem.id, { relatedPosts: ids });
                  }}
                  placeholder="post-001, post-002"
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

      <div className="admin-instructions">
        <h3>📝 Instructions</h3>
        <ol>
          <li>Éditez vos posts, comptes et FAQ dans ce back-office</li>
          <li>Cliquez sur "Télécharger data.json" quand vous avez terminé</li>
          <li>Remplacez le fichier data.json dans votre projet</li>
          <li>Déployez votre site (Netlify/Vercel détecte automatiquement les changements)</li>
        </ol>
      </div>
    </div>
  );
}

export default Admin;
