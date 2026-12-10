import React, { useEffect, useState } from 'react';
import { useApp } from '../App.jsx';
import { api } from '../api.js';

export default function SolutionsAdmin() {
  const { refresh } = useApp();
  const [items, setItems] = useState([]);
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api('/api/solutions')
      .then(setItems)
      .catch(() => setMessage('Não foi possível carregar as soluções.'));
  }, []);

  const setField = (id, key, value) =>
    setItems((current) => current.map((item) => (item.id === id ? { ...item, [key]: value } : item)));

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      await api('/api/solutions', { method: 'PUT', body: JSON.stringify(items) });
      await refresh();
      setMessage('Soluções atualizadas no site.');
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="panel" onSubmit={save}>
      <h3 style={{ marginBottom: 8 }}>Cards de soluções da home</h3>
      <p className="admin-help">
        Edite o selo, o título, a descrição e a cor de cada card. Desmarque "Mostrar no site" para esconder o card
        sem apagar o conteúdo.
      </p>
      {message && <p className="ok" role="status">{message}</p>}
      {items.map((item, index) => (
        <div key={item.id} style={{ borderTop: '1px solid #e6eaf5', paddingTop: 18, marginTop: 18 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
            <strong style={{ color: item.color || '#18118d' }}>{item.subtitle || `Solução ${index + 1}`}</strong>
            <label className="check" style={{ margin: 0 }}>
              <input
                type="checkbox"
                checked={item.active !== false}
                onChange={(event) => setField(item.id, 'active', event.target.checked)}
              />
              Mostrar no site
            </label>
          </div>
          <div className="row" style={{ marginTop: 12 }}>
            <div className="field">
              <label>Selo (nome curto)</label>
              <input value={item.subtitle || ''} onChange={(event) => setField(item.id, 'subtitle', event.target.value)} />
            </div>
            <div className="field">
              <label>Título</label>
              <input value={item.title || ''} onChange={(event) => setField(item.id, 'title', event.target.value)} />
            </div>
          </div>
          <div className="field" style={{ marginTop: 12 }}>
            <label>Descrição</label>
            <textarea rows={3} value={item.description || ''} onChange={(event) => setField(item.id, 'description', event.target.value)} />
          </div>
          <div className="field" style={{ marginTop: 12, maxWidth: 220 }}>
            <label>Cor do card</label>
            <input
              type="color"
              value={item.color || '#0065ff'}
              onChange={(event) => setField(item.id, 'color', event.target.value)}
              style={{ height: 42, padding: 4 }}
            />
          </div>
        </div>
      ))}
      <button className="btn" style={{ marginTop: 22 }} type="submit" disabled={saving}>
        {saving ? 'Salvando...' : 'Salvar soluções'}
      </button>
    </form>
  );
}
