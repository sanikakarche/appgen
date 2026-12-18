'use client';
import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useLang } from '@/context/LangContext';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { Plus, LogOut, Layers, Trash2, Clock, Code2, Zap, X, ChevronRight } from 'lucide-react';

const DEFAULT_CONFIG = {
  pages: [{ id: "home", title: "Dashboard", components: [
    { type: "heading", text: "Welcome to My App", size: "xl" },
    { type: "paragraph", text: "This app was generated from a JSON config." },
    { type: "form", title: "Add Contact", collection: "contacts", submitLabel: "Save Contact",
      fields: [
        { name: "name", label: "Full Name", type: "text", required: true },
        { name: "email", label: "Email Address", type: "email", required: true },
        { name: "phone", label: "Phone", type: "text" },
        { name: "message", label: "Message", type: "textarea" }
      ]},
    { type: "table", title: "Contacts List", collection: "contacts", columns: ["name", "email", "phone"] }
  ]}]
};

export default function Dashboard() {
  const { user, loading, logout } = useAuth();
  const { lang, setLang, t } = useLang();
  const router = useRouter();
  const [apps, setApps] = useState<any[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState('');
  const [configJson, setConfigJson] = useState(JSON.stringify(DEFAULT_CONFIG, null, 2));
  const [jsonError, setJsonError] = useState('');
  const [creating, setCreating] = useState(false);

  useEffect(() => { if (!loading && user) fetchApps(); }, [user, loading]);
  useEffect(() => { if (!loading && !user) router.push('/login'); }, [user, loading, router]);

  const fetchApps = async () => {
    try { const { data } = await api.get('/apps'); setApps(data); } catch {}
  };

  const validateJson = (val: string) => {
    try { JSON.parse(val); setJsonError(''); return true; }
    catch (e: any) { setJsonError(e.message); return false; }
  };

  const createApp = async () => {
    if (!validateJson(configJson)) return toast.error('Fix JSON errors first');
    setCreating(true);
    try {
      const config = JSON.parse(configJson);
      await api.post('/apps', { name: newName || 'Untitled App', config });
      toast.success('App created!');
      setShowCreate(false);
      setNewName('');
      fetchApps();
    } catch (e: any) {
      toast.error(e.response?.data?.error || 'Failed to create');
    } finally { setCreating(false); }
  };

  const deleteApp = async (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('Delete this app?')) return;
    try {
      await api.delete(`/apps/${id}`);
      fetchApps();
      toast.success('Deleted');
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to delete');
    }
  };

  if (loading || !user) return (
    <div style={{ minHeight: '100vh', background: '#0a0a0f', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ width: '40px', height: '40px', border: '3px solid #2a2a3a', borderTop: '3px solid #6366f1', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 1rem' }} />
        <p style={{ color: '#6b7280' }}>Loading AppGen...</p>
      </div>