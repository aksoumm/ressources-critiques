import React, { useState, useEffect } from 'react';
import { supabase } from './supabase';
import RichTextEditor from './RichTextEditor';
import './Admin.css';

function generateSlug(title) {
  return (title || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function Admin() {
  // Auth state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState('');

  // Invite callback state
  const [isInviteCallback, setIsInviteCallback] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [passwordSaving, setPasswordSaving] = useState(false);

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
  const [dataLoading, setDataLoading] = useState(true);
  const [deleteModal, setDeleteModal] = useState(null);
  const [faqDropdownOpen, setFaqDropdownOpen] = useState(false);
  const [faqSearchQuery, setFaqSearchQuery] = useState('');
  const [navHidden, setNavHidden] = useState(false);
  const [listHidden, setListHidden] = useState(false);

  // Filter state
  const [filterThematiques, setFilterThematiques] = useState([]);
  const [filterFormats, setFilterFormats] = useState([]);
  const [filterDropdown, setFilterDropdown] = useState(null);

  // Config local state (manual save)
  const [configDraft, setConfigDraft] = useState({});

  // Slug editing state
  const [slugDraft, setSlugDraft] = useState('');
  const [slugError, setSlugError] = useState('');

  // Marquee state
  const [marqueeItems, setMarqueeItems] = useState([]);
  const [marqueeNewText, setMarqueeNewText] = useState('');
  const [citations, setCitations] = useState([]);
  const [citationNewText, setCitationNewText] = useState('');

  // Users management state (admin only)
  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [inviteModal, setInviteModal] = useState(null);
  const [toast, setToast] = useState(null);

  // Check session on mount
  useEffect(() => {
    // Detect invite/recovery token in URL hash or query params
    const hash = window.location.hash;
    const search = window.location.search;
    const hasInviteToken = hash.includes('type=invite') || hash.includes('type=recovery') || hash.includes('access_token') || search.includes('code=');
    if (hasInviteToken) {
      setIsInviteCallback(true);
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setUser(session.user);
        loadProfile(session.user.id);
      } else if (!hasInviteToken) {
        // Only show login if there's no pending invite token to process
        setAuthLoading(false);
      }
      // If hasInviteToken but no session yet, keep loading — onAuthStateChange will handle it
    });

    // Auto-logout after 12h of inactivity
    const INACTIVITY_TIMEOUT = 12 * 60 * 60 * 1000; // 12 hours
    const ACTIVITY_KEY = 'admin_last_activity';
    const updateActivity = () => localStorage.setItem(ACTIVITY_KEY, Date.now().toString());
    const checkInactivity = () => {
      const last = parseInt(localStorage.getItem(ACTIVITY_KEY) || '0', 10);
      if (last && Date.now() - last > INACTIVITY_TIMEOUT) {
        supabase.auth.signOut();
        localStorage.removeItem(ACTIVITY_KEY);
      }
    };
    updateActivity();
    checkInactivity();
    const activityEvents = ['mousedown', 'keydown', 'scroll', 'touchstart'];
    activityEvents.forEach(e => window.addEventListener(e, updateActivity));
    const inactivityInterval = setInterval(checkInactivity, 60 * 1000); // check every minute

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      console.log('[onAuthStateChange] event:', event, 'session user:', session?.user?.id);
      if (event === 'PASSWORD_RECOVERY' || event === 'SIGNED_IN') {
        // Detect invite callback from URL hash
        const currentHash = window.location.hash;
        if (currentHash.includes('type=invite') || currentHash.includes('type=recovery')) {
          setIsInviteCallback(true);
        }
      }
      if (session?.user) {
        setUser(session.user);
        loadProfile(session.user.id);
      } else {
        setUser(null);
        setProfile(null);
        // If we were waiting for an invite token but got no session, stop loading
        setAuthLoading(false);
      }
    });

    return () => {
      subscription.unsubscribe();
      activityEvents.forEach(e => window.removeEventListener(e, updateActivity));
      clearInterval(inactivityInterval);
    };
  }, []);

  async function loadProfile(userId) {
    // Retry logic: newly invited users may not have their profile row visible immediately
    console.log('[loadProfile] Starting for userId:', userId);
    let data = null;
    for (let attempt = 0; attempt < 5; attempt++) {
      const res = await supabase.from('profiles').select('*').eq('id', userId).single();
      console.log(`[loadProfile] Attempt ${attempt + 1}:`, { userId, data: res.data, error: res.error?.message });
      data = res.data;
      if (data) break;
      await new Promise(r => setTimeout(r, 1500));
    }
    if (!data) {
      console.warn('[loadProfile] No profile found after 5 attempts for userId:', userId);
    }
    setProfile(data);
    setAuthLoading(false);
    // Sync email into profiles for user listing (requires `email` column in profiles table)
    const { data: { user: authUser } } = await supabase.auth.getUser();
    if (authUser?.email) {
      supabase.from('profiles').update({ email: authUser.email }).eq('id', userId).then(() => {});
    }
  }

  // Load all data when authenticated
  useEffect(() => {
    if (user && profile) fetchAllData();
  }, [user, profile]);

  // Sync slug draft when the selected item changes
  useEffect(() => {
    setSlugDraft(editingItem?.slug || '');
    setSlugError('');
  }, [editingItem?.id]);

  async function fetchAllData() {
    setDataLoading(true);
    const [
      { data: p }, { data: c }, { data: f },
      { data: cfg }, { data: th }, { data: fm }, { data: mq }, { data: cit }
    ] = await Promise.all([
      supabase.from('posts').select('*').order('published_at', { ascending: false }),
      supabase.from('comptes').select('*').order('published_at', { ascending: false }),
      supabase.from('faq').select('*').order('ordre'),
      supabase.from('config').select('*'),
      supabase.from('thematiques').select('*').order('ordre'),
      supabase.from('formats').select('*').order('ordre'),
      supabase.from('marquee_items').select('*').order('ordre'),
      supabase.from('citations').select('*').order('ordre')
    ]);
    setPosts(p || []);
    setComptes(c || []);
    setFaq(f || []);
    setThematiques(th || []);
    setFormats(fm || []);
    setMarqueeItems(mq || []);
    setCitations(cit || []);
    const cfgObj = {};
    (cfg || []).forEach(r => { cfgObj[r.key] = r.value; });
    setConfig(cfgObj);
    setConfigDraft(cfgObj);
    setDataLoading(false);
  }

  // Filter query
  const applyFilters = async () => {
    const table = activeTab; // 'posts' ou 'comptes'
    let query = supabase.from(table).select('*').order('published_at', { ascending: false });

    if (filterThematiques.length > 0) {
      query = query.contains('thematiques', filterThematiques);
    }
    if (filterFormats.length > 0) {
      query = query.in('format_id', filterFormats);
    }

    const { data } = await query;
    if (table === 'posts') setPosts(data || []);
    else setComptes(data || []);
    setEditingItem(null);
  };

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
    const { data: deleted, error } = await supabase.from('faq').delete().eq('id', id).select();
    if (error) {
      showToast('Erreur lors de la suppression : ' + error.message, 'error');
      return false;
    }
    if (!deleted || deleted.length === 0) {
      showToast('Suppression refusée — droits insuffisants (RLS).', 'error');
      return false;
    }
    setFaq(faq.filter(f => f.id !== id));
    setEditingItem(null);
    return true;
  };

  // Toast helper
  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Users management (admin only)
  const fetchUsers = async () => {
    setUsersLoading(true);
    // Use Edge Function to bypass RLS and list all users
    const { data: { session } } = await supabase.auth.getSession();
    if (session) {
      const { data, error } = await supabase.functions.invoke('admin-list-users', {
        headers: { Authorization: `Bearer ${session.access_token}` },
      });
      console.log('[fetchUsers] Edge Function response:', { data, error });
      if (!error && data?.users) {
        setUsers(data.users);
        setUsersLoading(false);
        return;
      }
    }
    // Fallback: direct query (limited by RLS)
    console.log('[fetchUsers] Falling back to direct query');
    const { data, error } = await supabase.from('profiles').select('*');
    console.log('[fetchUsers] Direct query result:', { data, error });
    if (error) {
      showToast('Erreur lors du chargement des utilisateurs', 'error');
    } else {
      setUsers(data || []);
    }
    setUsersLoading(false);
  };

  const inviteUser = async (inviteEmail, role) => {
    // Try edge function first
    const { data: { session } } = await supabase.auth.getSession();
    if (session) {
      const { data, error } = await supabase.functions.invoke('admin-invite-user', {
        headers: { Authorization: `Bearer ${session.access_token}` },
        body: { email: inviteEmail, role },
      });
      if (!error && !data?.error) {
        showToast(`Invitation envoyée à ${inviteEmail}`);
        setInviteModal(null);
        fetchUsers();
        return;
      }
    }
    // Fallback: signUp with random password + create profile
    const tempPassword = crypto.randomUUID();
    const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
      email: inviteEmail,
      password: tempPassword,
      options: { emailRedirectTo: window.location.origin + '/reugny.html' },
    });
    if (signUpError) {
      showToast(signUpError.message, 'error');
      return;
    }
    if (signUpData?.user) {
      await supabase.from('profiles').upsert({
        id: signUpData.user.id,
        email: inviteEmail,
        role,
      });
      showToast(`Compte créé pour ${inviteEmail} — un email de confirmation a été envoyé`);
      setInviteModal(null);
      fetchUsers();
    }
  };

  const resetUserPassword = async (targetEmail) => {
    // Try edge function first
    const { data: { session } } = await supabase.auth.getSession();
    if (session) {
      const { data, error } = await supabase.functions.invoke('admin-reset-password', {
        headers: { Authorization: `Bearer ${session.access_token}` },
        body: { email: targetEmail },
      });
      if (!error && !data?.error) {
        showToast(`Lien de réinitialisation envoyé à ${targetEmail}`);
        return;
      }
    }
    // Fallback: resetPasswordForEmail
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(targetEmail, {
      redirectTo: window.location.origin + '/reugny.html',
    });
    if (resetError) {
      showToast(resetError.message, 'error');
    } else {
      showToast(`Lien de réinitialisation envoyé à ${targetEmail}`);
    }
  };

  const deleteUser = async (userId) => {
    // Try edge function first, fallback to direct profile delete
    const { data: { session } } = await supabase.auth.getSession();
    if (session) {
      const { data, error } = await supabase.functions.invoke('admin-delete-user', {
        headers: { Authorization: `Bearer ${session.access_token}` },
        body: { userId },
      });
      if (!error && !data?.error) {
        showToast('Utilisateur supprimé');
        setUsers(users.filter(u => u.id !== userId));
        setEditingItem(null);
        setDeleteModal(null);
        return;
      }
    }
    // Fallback: delete profile row only
    const { error: profileError } = await supabase.from('profiles').delete().eq('id', userId);
    if (profileError) {
      showToast('Erreur lors de la suppression', 'error');
    } else {
      showToast('Profil supprimé (le compte auth reste actif — déployez les Edge Functions pour suppression complète)');
      setUsers(users.filter(u => u.id !== userId));
      setEditingItem(null);
      setDeleteModal(null);
    }
  };

  const updateUserRole = async (userId, newRole) => {
    const { error } = await supabase.from('profiles').update({ role: newRole }).eq('id', userId);
    if (!error) {
      setUsers(users.map(u => u.id === userId ? { ...u, role: newRole } : u));
      setEditingItem(prev => prev?.id === userId ? { ...prev, role: newRole } : prev);
      showToast('Rôle mis à jour');
    } else {
      showToast('Erreur lors de la mise à jour du rôle', 'error');
    }
  };

  // Load users when switching to users tab
  useEffect(() => {
    if (activeTab === 'users' && profile?.role === 'admin' && users.length === 0) {
      fetchUsers();
    }
  }, [activeTab]);

  // CRUD: Marquee items
  const addMarqueeItem = async () => {
    const text = marqueeNewText.trim();
    if (!text) return;
    const maxOrdre = marqueeItems.reduce((m, i) => Math.max(m, i.ordre ?? 0), -1);
    const { data, error } = await supabase.from('marquee_items').insert({
      contenu: text, ordre: maxOrdre + 1, actif: true,
    }).select().single();
    if (!error && data) {
      setMarqueeItems([...marqueeItems, data]);
      setMarqueeNewText('');
    }
  };

  const updateMarqueeItem = async (id, updates) => {
    const { error } = await supabase.from('marquee_items').update(updates).eq('id', id);
    if (!error) setMarqueeItems(marqueeItems.map(m => m.id === id ? { ...m, ...updates } : m));
  };

  const deleteMarqueeItem = async (id) => {
    const { error } = await supabase.from('marquee_items').delete().eq('id', id);
    if (!error) setMarqueeItems(marqueeItems.filter(m => m.id !== id));
  };

  // CRUD: Citations
  const addCitation = async () => {
    const text = citationNewText.trim();
    if (!text) return;
    const maxOrdre = citations.reduce((m, i) => Math.max(m, i.ordre ?? 0), -1);
    const { data, error } = await supabase.from('citations').insert({
      contenu: text, ordre: maxOrdre + 1, actif: true,
    }).select().single();
    if (!error && data) {
      setCitations([...citations, data]);
      setCitationNewText('');
    }
  };

  const updateCitation = async (id, updates) => {
    const { error } = await supabase.from('citations').update(updates).eq('id', id);
    if (!error) setCitations(citations.map(c => c.id === id ? { ...c, ...updates } : c));
  };

  const deleteCitation = async (id) => {
    const { error } = await supabase.from('citations').delete().eq('id', id);
    if (!error) setCitations(citations.filter(c => c.id !== id));
  };

  // Config — manual save
  const saveConfigKey = async (key) => {
    const value = configDraft[key];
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

  // Delete modal
  const confirmDelete = (type, id, label) => setDeleteModal({ type, id, label });
  const executeDelete = async () => {
    if (!deleteModal) return;
    if (deleteModal.type === 'posts') await deletePost(deleteModal.id);
    else if (deleteModal.type === 'comptes') await deleteCompte(deleteModal.id);
    else if (deleteModal.type === 'faq') await deleteFAQ(deleteModal.id);
    else if (deleteModal.type === 'users') await deleteUser(deleteModal.id);
    if (deleteModal.type !== 'users') setDeleteModal(null);
  };

  // SVG Icons (matching front brutalist style)
  const icons = {
    fileText: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" strokeLinejoin="miter" style={{overflow:'visible'}}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M16 13H8M16 17H8M10 9H8"/></svg>,
    users: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" strokeLinejoin="miter" style={{overflow:'visible'}}><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
    helpCircle: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" strokeLinejoin="miter" style={{overflow:'visible'}}><rect x="4" y="4" width="16" height="16"/><path d="M9 10c0-2 1.5-3 3-3s3 1 3 3-3 2-3 4M12 18v.01"/></svg>,
    settings: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" strokeLinejoin="miter" style={{overflow:'visible'}}><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>,
    pointer: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" strokeLinejoin="miter" style={{overflow:'visible'}}><path d="M9 2l-1 14 4-3 3 6 3-1.5-3-6 5-1L9 2z"/></svg>,
    chevronDown: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" strokeLinejoin="miter" style={{width: 14, height: 14}}><polyline points="6 9 12 15 18 9"/></svg>,
    userPlus: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" strokeLinejoin="miter" style={{overflow:'visible'}}><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="20" y1="8" x2="20" y2="14"/><line x1="23" y1="11" x2="17" y2="11"/></svg>,
    mail: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" strokeLinejoin="miter" style={{overflow:'visible'}}><rect x="2" y="4" width="20" height="16"/><polyline points="22 4 12 13 2 4"/></svg>,
    key: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" strokeLinejoin="miter" style={{overflow:'visible'}}><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/></svg>,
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
          <h1>La Source · Back-Office</h1>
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

  // Invite callback — set password screen
  if (user && isInviteCallback) {
    const handleSetPassword = async (e) => {
      e.preventDefault();
      setPasswordError('');
      if (newPassword.length < 6) {
        setPasswordError('Le mot de passe doit contenir au moins 6 caractères.');
        return;
      }
      if (newPassword !== confirmPassword) {
        setPasswordError('Les mots de passe ne correspondent pas.');
        return;
      }
      setPasswordSaving(true);
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      setPasswordSaving(false);
      if (error) {
        setPasswordError(error.message);
      } else {
        setIsInviteCallback(false);
        // Clear hash from URL
        window.history.replaceState(null, '', window.location.pathname);
      }
    };

    return (
      <div className="admin-login">
        <div className="login-box">
          <h1>Définir votre mot de passe</h1>
          <form onSubmit={handleSetPassword}>
            <input
              type="password"
              placeholder="Nouveau mot de passe"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              autoFocus
            />
            <input
              type="password"
              placeholder="Confirmer le mot de passe"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
            {passwordError && <p className="auth-error">{passwordError}</p>}
            <button type="submit" disabled={passwordSaving}>
              {passwordSaving ? 'Enregistrement...' : 'Enregistrer'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Access denied
  if (profile && profile.role !== 'admin' && profile.role !== 'contributeur') {
    console.warn('[Access denied] profile:', profile);
    return (
      <div className="admin-login">
        <div className="login-box">
          <h1>Accès refusé</h1>
          <p>Votre compte n'a pas les droits d'accès au back-office.</p>
          <p style={{ fontSize: '11px', color: 'var(--cafe-muted)', marginTop: '0.5rem' }}>
            Debug — role: "{profile.role || 'null'}" / id: {profile.id}
          </p>
          <button onClick={handleLogout}>Se déconnecter</button>
        </div>
      </div>
    );
  }

  // No profile found at all (RLS blocking or profile row missing)
  if (user && !authLoading && !profile) {
    console.warn('[No profile] user.id:', user.id);
    return (
      <div className="admin-login">
        <div className="login-box">
          <h1>Profil introuvable</h1>
          <p>Aucun profil n'a été trouvé pour votre compte. Contactez un administrateur.</p>
          <p style={{ fontSize: '11px', color: 'var(--cafe-muted)', marginTop: '0.5rem' }}>
            Debug — user.id: {user.id}
          </p>
          <button onClick={handleLogout}>Se déconnecter</button>
        </div>
      </div>
    );
  }

  // Skeletons while data loads
  const renderSkeletons = () => (
    <div className="admin-main">
      <div className="items-list">
        <div className="skeleton-list">
          {[1,2,3,4,5].map(i => <div key={i} className="skeleton-card" />)}
        </div>
      </div>
      <div className="item-editor">
        <div className="skeleton-editor">
          <div className="skeleton-line w-40" />
          <div className="skeleton-line w-80" />
          <div className="skeleton-line w-60" />
          <div className="skeleton-line w-full" />
          <div className="skeleton-line w-40" />
        </div>
      </div>
    </div>
  );

  // Posts liés dropdown for FAQ
  const renderPostsDropdown = (item) => {
    const selectedIds = item.posts_lies || [];
    const filteredPosts = posts.filter(p =>
      p.titre.toLowerCase().includes(faqSearchQuery.toLowerCase())
    );

    const togglePostLie = (postId) => {
      const current = item.posts_lies || [];
      const updated = current.includes(postId)
        ? current.filter(id => id !== postId)
        : [...current, postId];
      updateFAQ(item.id, { posts_lies: updated });
    };

    return (
      <div className="posts-dropdown">
        <button
          type="button"
          className="posts-dropdown-trigger"
          onClick={() => setFaqDropdownOpen(!faqDropdownOpen)}
        >
          <span>{selectedIds.length ? `${selectedIds.length} post(s) sélectionné(s)` : 'Sélectionner des posts...'}</span>
          {icons.chevronDown}
        </button>

        {faqDropdownOpen && (
          <div className="posts-dropdown-menu">
            <input
              className="posts-dropdown-search"
              type="text"
              placeholder="Rechercher un post..."
              value={faqSearchQuery}
              onChange={(e) => setFaqSearchQuery(e.target.value)}
              autoFocus
            />
            {filteredPosts.map(p => (
              <label key={p.id} className="posts-dropdown-option">
                <input
                  type="checkbox"
                  checked={selectedIds.includes(p.id)}
                  onChange={() => togglePostLie(p.id)}
                />
                {p.titre}
              </label>
            ))}
            {filteredPosts.length === 0 && (
              <div style={{ padding: '0.75rem', fontSize: '0.85rem', opacity: 0.5 }}>Aucun résultat</div>
            )}
          </div>
        )}

        {selectedIds.length > 0 && (
          <div className="selected-posts-tags">
            {selectedIds.map(id => {
              const post = posts.find(p => p.id === id);
              return (
                <span key={id} className="selected-post-tag">
                  {post ? post.titre : id}
                  <button type="button" onClick={() => togglePostLie(id)}>×</button>
                </span>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  // Filter dropdown component
  const FilterDropdown = ({ label, options, selected, setSelected, dropdownKey }) => {
    const isOpen = filterDropdown === dropdownKey;
    return (
      <div className="filter-row">
        <div style={{ position: 'relative', flex: 1 }}>
          <button
            type="button"
            className="filter-trigger"
            onClick={() => setFilterDropdown(isOpen ? null : dropdownKey)}
          >
            <span>{label}{selected.length > 0 ? ` (${selected.length})` : ''}</span>
            {icons.chevronDown}
          </button>
          {isOpen && (
            <div className="filter-menu">
              {options.map(opt => (
                <label key={opt.id} className="filter-option">
                  <input
                    type="checkbox"
                    checked={selected.includes(opt.id)}
                    onChange={() => {
                      setSelected(
                        selected.includes(opt.id)
                          ? selected.filter(id => id !== opt.id)
                          : [...selected, opt.id]
                      );
                    }}
                  />
                  {opt.label}
                </label>
              ))}
            </div>
          )}
        </div>
        <button
          type="button"
          className={`filter-clear ${selected.length > 0 ? 'visible' : ''}`}
          onClick={() => setSelected([])}
        >
          ×
        </button>
      </div>
    );
  };

  // Filters section for posts & comptes
  const renderFilters = () => {
    const items = activeTab === 'posts' ? posts : comptes;
    return (
      <div className="filters-section">
        <FilterDropdown
          label="Thématiques"
          options={thematiques}
          selected={filterThematiques}
          setSelected={setFilterThematiques}
          dropdownKey="thematiques"
        />
        <FilterDropdown
          label="Formats"
          options={formats}
          selected={filterFormats}
          setSelected={setFilterFormats}
          dropdownKey="formats"
        />
        <button className="btn btn-outline filter-btn" onClick={applyFilters}>
          Filtrer
        </button>
        <div className="filter-count">{items.length} résultat{items.length !== 1 ? 's' : ''}</div>
      </div>
    );
  };

  // Editor for Posts / Comptes
  const renderPostEditor = () => {
    if (!editingItem) return null;
    const isPost = activeTab === 'posts';
    const update = isPost ? updatePost : updateCompte;
    const item = editingItem;
    const table = isPost ? 'posts' : 'comptes';

    const saveSlug = async (value) => {
      const trimmed = (value || '').trim();
      if (!trimmed) { setSlugError('Le slug est requis.'); return; }
      if (!/^[a-z0-9][a-z0-9-]*$/.test(trimmed)) {
        setSlugError('Lettres minuscules, chiffres et tirets uniquement.');
        return;
      }
      if (trimmed === item.slug) { setSlugError(''); return; }
      const { data: existing } = await supabase
        .from(table).select('id').eq('slug', trimmed).neq('id', item.id).maybeSingle();
      if (existing) { setSlugError('Ce slug est déjà utilisé par une autre ressource.'); return; }
      setSlugError('');
      setSlugDraft(trimmed);
      update(item.id, { slug: trimmed });
    };

    return (
      <>
        <div className="editor-header">
          <h2>Édition</h2>
        </div>

        <div className="form-group">
          <label>Titre</label>
          <input
            type="text"
            value={item.titre || ''}
            onChange={(e) => {
              const newTitre = e.target.value;
              update(item.id, { titre: newTitre });
              if (!slugDraft) {
                setSlugDraft(generateSlug(newTitre));
              }
            }}
            onBlur={async (e) => {
              if (!item.slug) {
                const generated = generateSlug(e.target.value);
                if (!generated) return;
                const { data: existing } = await supabase
                  .from(table).select('id').eq('slug', generated).neq('id', item.id).maybeSingle();
                if (!existing) {
                  setSlugDraft(generated);
                  update(item.id, { slug: generated });
                }
              }
            }}
          />
        </div>

        <div className="form-group">
          <label>URL (slug)</label>
          <div className="slug-input-wrap">
            <span className="slug-prefix">/post/</span>
            <input
              type="text"
              value={slugDraft}
              onChange={(e) => {
                setSlugDraft(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''));
                setSlugError('');
              }}
              onBlur={() => saveSlug(slugDraft)}
              placeholder="mon-titre-de-ressource"
            />
          </div>
          {slugError && <p className="field-error">{slugError}</p>}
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
          <label>Thématiques</label>
          <div className="thematiques-badges">
            {thematiques.map(t => {
              const isSelected = (item.thematiques || []).includes(t.id);
              return (
                <label
                  key={t.id}
                  className={`thematique-badge ${isSelected ? 'selected' : ''}`}
                  onClick={() => {
                    const current = item.thematiques || [];
                    const updated = isSelected
                      ? current.filter(id => id !== t.id)
                      : [...current, t.id];
                    update(item.id, { thematiques: updated });
                  }}
                >
                  <input type="checkbox" checked={isSelected} readOnly />
                  {t.label}
                </label>
              );
            })}
          </div>
        </div>

        <div className="form-group">
          <label>Contenu</label>
          <RichTextEditor
            key={item.id}
            value={item.contenu || ''}
            onChange={(html) => update(item.id, { contenu: html })}
          />
        </div>


        <div className="editor-actions-bar">
          <button
            className={`btn ${item.status === 'published' ? 'btn-warning' : 'btn-success'}`}
            onClick={() => togglePublish(activeTab, item)}
          >
            {item.status === 'published' ? 'Dépublier' : 'Publier'}
          </button>
          <button
            className="btn btn-danger"
            onClick={() => confirmDelete(activeTab, item.id, item.titre)}
          >
            Supprimer
          </button>
        </div>
      </>
    );
  };

  // Editor for FAQ
  const renderFaqEditor = () => {
    if (!editingItem) return null;
    const item = editingItem;

    return (
      <>
        <div className="editor-header">
          <h2>Édition FAQ</h2>
        </div>

        <div className="form-group">
          <label>Question</label>
          <input
            type="text"
            value={item.question || ''}
            onChange={(e) => updateFAQ(item.id, { question: e.target.value })}
          />
        </div>

        <div className="form-group">
          <label>Réponse</label>
          <textarea
            value={item.reponse || ''}
            onChange={(e) => updateFAQ(item.id, { reponse: e.target.value })}
            rows="5"
          />
        </div>

        <div className="form-group">
          <label>Posts liés</label>
          {renderPostsDropdown(item)}
        </div>

        <div className="form-group">
          <label>Ordre</label>
          <div className="ordre-stepper">
            <button type="button" onClick={() => updateFAQ(item.id, { ordre: Math.max(0, (item.ordre || 0) - 1) })}>−</button>
            <span className="ordre-value">{item.ordre ?? 0}</span>
            <button type="button" onClick={() => updateFAQ(item.id, { ordre: (item.ordre || 0) + 1 })}>+</button>
          </div>
        </div>

        <div className="editor-actions-bar">
          <button
            className="btn btn-danger"
            onClick={() => confirmDelete('faq', item.id, item.question)}
          >
            Supprimer
          </button>
        </div>
      </>
    );
  };

  // Config section
  const renderConfig = () => (
    <div className="item-editor">
      <div className="editor-header">
        <h2>Configuration</h2>
      </div>
      <div className="config-grid">
        <div className="config-card">
          <h3>Nom du site</h3>
          <div className="form-group">
            <label>Nom affiché</label>
            <input
              type="text"
              value={configDraft.siteName || ''}
              onChange={(e) => setConfigDraft({ ...configDraft, siteName: e.target.value })}
            />
          </div>
          <button
            className="btn btn-outline"
            onClick={() => saveConfigKey('siteName')}
            disabled={configDraft.siteName === config.siteName}
          >
            Enregistrer
          </button>
        </div>

        <div className="config-card">
          <h3>Tagline</h3>
          <div className="form-group">
            <label>Slogan du site</label>
            <input
              type="text"
              value={configDraft.tagline || ''}
              onChange={(e) => setConfigDraft({ ...configDraft, tagline: e.target.value })}
            />
          </div>
          <button
            className="btn btn-outline"
            onClick={() => saveConfigKey('tagline')}
            disabled={configDraft.tagline === config.tagline}
          >
            Enregistrer
          </button>
        </div>

        <div className="config-card">
          <h3>Texte de contact</h3>
          <div className="form-group">
            <label>Message de contact</label>
            <textarea
              value={configDraft.contactText || ''}
              onChange={(e) => setConfigDraft({ ...configDraft, contactText: e.target.value })}
              rows="4"
            />
          </div>
          <button
            className="btn btn-outline"
            onClick={() => saveConfigKey('contactText')}
            disabled={configDraft.contactText === config.contactText}
          >
            Enregistrer
          </button>
        </div>

        <div className="config-card config-card--wide">
          <h3>Bandeau défilant</h3>
          <div className="marquee-editor">
            {[...marqueeItems].sort((a, b) => (a.ordre ?? 0) - (b.ordre ?? 0)).map(item => (
              <div key={item.id} className="marquee-row">
                <div className="ordre-stepper">
                  <button type="button" onClick={() => updateMarqueeItem(item.id, { ordre: Math.max(0, (item.ordre ?? 0) - 1) })}>−</button>
                  <span className="ordre-value">{item.ordre ?? 0}</span>
                  <button type="button" onClick={() => updateMarqueeItem(item.id, { ordre: (item.ordre ?? 0) + 1 })}>+</button>
                </div>
                <input
                  type="text"
                  className="marquee-item-input"
                  defaultValue={item.contenu}
                  onBlur={(e) => {
                    if (e.target.value.trim() !== item.contenu) {
                      updateMarqueeItem(item.id, { contenu: e.target.value.trim() });
                    }
                  }}
                />
                <button
                  type="button"
                  className={`btn ${item.actif ? 'btn-warning' : 'btn-success'}`}
                  onClick={() => updateMarqueeItem(item.id, { actif: !item.actif })}
                  title={item.actif ? 'Désactiver' : 'Activer'}
                >
                  {item.actif ? 'ON' : 'OFF'}
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={() => deleteMarqueeItem(item.id)}
                  title="Supprimer"
                >
                  ×
                </button>
              </div>
            ))}
            {marqueeItems.length === 0 && (
              <p className="marquee-empty">Aucun message — ajoutez-en un ci-dessous.</p>
            )}
            <div className="marquee-add">
              <input
                type="text"
                placeholder="Nouveau message..."
                value={marqueeNewText}
                onChange={(e) => setMarqueeNewText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addMarqueeItem()}
              />
              <button
                type="button"
                className="btn btn-outline"
                onClick={addMarqueeItem}
                disabled={!marqueeNewText.trim()}
              >
                + Ajouter
              </button>
            </div>
          </div>
        </div>

        <div className="config-card config-card--wide">
          <h3>Citations Hero</h3>
          <div className="marquee-editor">
            {[...citations].sort((a, b) => (a.ordre ?? 0) - (b.ordre ?? 0)).map(item => (
              <div key={item.id} className="marquee-row">
                <div className="ordre-stepper">
                  <button type="button" onClick={() => updateCitation(item.id, { ordre: Math.max(0, (item.ordre ?? 0) - 1) })}>−</button>
                  <span className="ordre-value">{item.ordre ?? 0}</span>
                  <button type="button" onClick={() => updateCitation(item.id, { ordre: (item.ordre ?? 0) + 1 })}>+</button>
                </div>
                <input
                  type="text"
                  className="marquee-item-input"
                  defaultValue={item.contenu}
                  onBlur={(e) => {
                    if (e.target.value.trim() !== item.contenu) {
                      updateCitation(item.id, { contenu: e.target.value.trim() });
                    }
                  }}
                />
                <button
                  type="button"
                  className={`btn ${item.actif ? 'btn-warning' : 'btn-success'}`}
                  onClick={() => updateCitation(item.id, { actif: !item.actif })}
                  title={item.actif ? 'Désactiver' : 'Activer'}
                >
                  {item.actif ? 'ON' : 'OFF'}
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={() => deleteCitation(item.id)}
                  title="Supprimer"
                >
                  ×
                </button>
              </div>
            ))}
            {citations.length === 0 && (
              <p className="marquee-empty">Aucune citation — ajoutez-en une ci-dessous.</p>
            )}
            <div className="marquee-add">
              <input
                type="text"
                placeholder="Nouvelle citation..."
                value={citationNewText}
                onChange={(e) => setCitationNewText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addCitation()}
              />
              <button
                type="button"
                className="btn btn-outline"
                onClick={addCitation}
                disabled={!citationNewText.trim()}
              >
                + Ajouter
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // Users detail editor
  const renderUserEditor = () => {
    if (!editingItem) return null;
    const u = editingItem;
    const isSelf = u.id === user.id;

    return (
      <>
        <div className="editor-header">
          <h2>Détail utilisateur</h2>
        </div>

        <div className="form-group">
          <label>Email</label>
          <input type="text" value={u.email || ''} readOnly style={{ opacity: 0.6, cursor: 'not-allowed' }} />
        </div>

        <div className="form-group">
          <label>Rôle</label>
          <select
            value={u.role || 'contributeur'}
            onChange={(e) => updateUserRole(u.id, e.target.value)}
            disabled={isSelf}
          >
            <option value="admin">Admin</option>
            <option value="contributeur">Contributor</option>
          </select>
          {isSelf && <p style={{ fontSize: '11px', color: 'var(--cafe-muted)', marginTop: '4px' }}>Vous ne pouvez pas modifier votre propre rôle</p>}
        </div>

        <div className="form-group">
          <label>ID</label>
          <input type="text" value={u.id} readOnly style={{ opacity: 0.6, cursor: 'not-allowed', fontSize: '11px' }} />
        </div>

        <div className="editor-actions-bar">
          <button
            className="btn btn-outline"
            onClick={() => resetUserPassword(u.email)}
            title="Envoie un email de réinitialisation"
          >
            Reset mot de passe
          </button>
          {!isSelf && (
            <button
              className="btn btn-danger"
              onClick={() => confirmDelete('users', u.id, u.email)}
            >
              Supprimer
            </button>
          )}
        </div>
      </>
    );
  };

  const navItems = [
    { id: 'posts', label: 'Posts', icon: icons.fileText },
    { id: 'comptes', label: 'Comptes', icon: icons.users },
    { id: 'faq', label: 'FAQ', icon: icons.helpCircle },
    ...(profile?.role === 'admin' ? [{ id: 'users', label: 'Utilisateurs', icon: icons.userPlus }] : []),
    { id: 'config', label: 'Config', icon: icons.settings },
  ];

  return (
    <div className="admin-panel">
      {/* NAV SIDEBAR */}
      <nav className={`admin-nav${navHidden ? ' admin-nav--hidden' : ''}`}>
        <div className="nav-logo">La Source</div>
        {navItems.map(item => (
          <button
            key={item.id}
            className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
            onClick={() => { setActiveTab(item.id); setEditingItem(null); setFaqDropdownOpen(false); setFilterThematiques([]); setFilterFormats([]); setFilterDropdown(null); }}
          >
            {item.icon}
            {item.label}
          </button>
        ))}
      </nav>

      {/* HEADER */}
      <header className="admin-header">
        <h1>La Source · Back-Office</h1>
        <div className="admin-header-right">
          <button className="toggle-panel-btn" onClick={() => setNavHidden(v => !v)} title="Masquer/afficher le menu">
            {navHidden ? '▶ Nav' : '◀ Nav'}
          </button>
          <button className="toggle-panel-btn" onClick={() => setListHidden(v => !v)} title="Masquer/afficher la liste">
            {listHidden ? '▶ Liste' : '◀ Liste'}
          </button>
          <span className="admin-user">{user.email}</span>
          <span className="role-badge">{profile?.role}</span>
          <button className="logout-btn" onClick={handleLogout}>Déconnexion</button>
        </div>
      </header>

      {/* MAIN */}
      {dataLoading ? renderSkeletons() : (
        activeTab === 'config' ? renderConfig() : (
          <div className={`admin-main${listHidden ? ' admin-main--no-list' : ''}`}>
            {/* LIST */}
            <div className={`items-list${listHidden ? ' items-list--hidden' : ''}`}>
              {activeTab === 'posts' && (
                <>
                  <button className="add-btn" onClick={addNewPost} disabled={saving}>+ Nouveau Post</button>
                  {renderFilters()}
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
                  {renderFilters()}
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
                      onClick={() => { setEditingItem(item); setFaqDropdownOpen(false); setFaqSearchQuery(''); }}
                    >
                      <h3>{item.question}</h3>
                      <span className="item-meta">Ordre : {item.ordre}</span>
                    </div>
                  ))}
                </>
              )}

              {activeTab === 'users' && (
                <>
                  <button className="add-btn" onClick={() => setInviteModal({ email: '', role: 'contributeur' })}>+ Inviter un utilisateur</button>
                  {usersLoading ? (
                    <div className="skeleton-list">
                      {[1,2,3].map(i => <div key={i} className="skeleton-card" />)}
                    </div>
                  ) : (
                    users.map(u => (
                      <div
                        key={u.id}
                        className={`item-card ${editingItem?.id === u.id ? 'active' : ''}`}
                        onClick={() => setEditingItem(u)}
                      >
                        <h3>{u.email || u.id.slice(0, 8) + '…'}</h3>
                        <span className={`item-status ${u.role === 'admin' ? 'published' : 'draft'}`}>
                          {u.role || 'unknown'}
                        </span>
                      </div>
                    ))
                  )}
                </>
              )}
            </div>

            {/* EDITOR */}
            <div className="item-editor">
              {editingItem && (activeTab === 'posts' || activeTab === 'comptes') && renderPostEditor()}
              {editingItem && activeTab === 'faq' && renderFaqEditor()}
              {editingItem && activeTab === 'users' && renderUserEditor()}
              {!editingItem && (
                <div className="empty-editor">
                  {icons.pointer}
                  <p>Sélectionnez un élément</p>
                </div>
              )}
            </div>
          </div>
        )
      )}

      {/* DELETE MODAL */}
      {deleteModal && (
        <div className="modal-overlay" onClick={() => setDeleteModal(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h3>Confirmer la suppression</h3>
            <p>Supprimer « {deleteModal.label} » ? Cette action est irréversible.</p>
            <div className="modal-actions">
              <button className="btn btn-outline" onClick={() => setDeleteModal(null)}>Annuler</button>
              <button className="btn btn-danger" onClick={executeDelete} style={{ background: 'var(--cafe-danger)', color: '#fff' }}>Supprimer</button>
            </div>
          </div>
        </div>
      )}

      {/* INVITE MODAL */}
      {inviteModal && (
        <div className="modal-overlay" onClick={() => setInviteModal(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h3>Inviter un utilisateur</h3>
            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                value={inviteModal.email}
                onChange={(e) => setInviteModal({ ...inviteModal, email: e.target.value })}
                placeholder="utilisateur@exemple.com"
                autoFocus
              />
            </div>
            <div className="form-group">
              <label>Rôle</label>
              <select
                value={inviteModal.role}
                onChange={(e) => setInviteModal({ ...inviteModal, role: e.target.value })}
              >
                <option value="contributeur">Contributor</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div className="modal-actions">
              <button className="btn btn-outline" onClick={() => setInviteModal(null)}>Annuler</button>
              <button
                className="btn btn-success"
                onClick={() => inviteUser(inviteModal.email, inviteModal.role)}
                disabled={!inviteModal.email}
              >
                Envoyer l'invitation
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TOAST */}
      {toast && (
        <div className={`toast toast-${toast.type}`}>
          {toast.message}
        </div>
      )}
    </div>
  );
}

export default Admin;
