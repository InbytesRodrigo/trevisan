import React, { useEffect, useState } from 'react';
import { api } from '../api.js';

const fallbackOptions = {
  categories: [
    { slug: 'impressoras', name: 'Impressoras' },
    { slug: 'multifuncionais', name: 'Multifuncionais' },
    { slug: 'scanners', name: 'Scanners' },
  ],
  formats: ['A4', 'A3'],
  printTypes: ['Colorido', 'Monocromatico'],
};

const slugify = (value) => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const typeLabel = (value) => (value === 'Monocromatico' ? 'Monocromático' : value);
const withCurrent = (list, current) => (current && !list.includes(current) ? [...list, current] : list);

const makeBlank = (options) => ({
  name: '', brand: '', category: options.categories[0]?.slug || 'impressoras', description: '', price: '', oldPrice: '',
  seoTitle: '', seoDescription: '',
  image: '', sku: '', stock: 0, active: true,
  attributes: { tipo_impressao: options.printTypes[0] || 'Colorido', formato: options.formats[0] || 'A4', volume_pagina: '15000' },
});

export default function CatalogAdmin({ section = 'all' } = {}) {
  const showProducts = section !== 'options';
  const showOptions = section !== 'products';
  const [items, setItems] = useState([]);
  const [options, setOptions] = useState(fallbackOptions);
  const [form, setForm] = useState(() => makeBlank(fallbackOptions));
  const [editing, setEditing] = useState(null);
  const [message, setMessage] = useState('');
  const [uploading, setUploading] = useState(false);
  const [newCategory, setNewCategory] = useState('');
  const [newFormat, setNewFormat] = useState('');
  const [newType, setNewType] = useState('');
  const [savingOptions, setSavingOptions] = useState(false);

  const reload = () => api('/api/catalog-products').then(setItems);
  useEffect(() => {
    Promise.all([
      api('/api/catalog-products').then(setItems),
      api('/api/catalog-options').then((value) => {
        const next = { ...fallbackOptions, ...value };
        setOptions(next);
        setForm((current) => (editing === null ? makeBlank(next) : current));
      }),
    ]).catch(() => setMessage('Não foi possível carregar o catálogo.'));
  }, []);
  const setField = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  const setAttribute = (key, value) => setForm((current) => ({ ...current, attributes: { ...current.attributes, [key]: value } }));
  const edit = (product) => {
    setEditing(product.id);
    setForm({ ...makeBlank(options), ...product, attributes: { ...makeBlank(options).attributes, ...product.attributes } });
    setMessage('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const reset = () => { setEditing(null); setForm(makeBlank(options)); };
  const upload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const body = new FormData();
      body.append('file', file);
      body.append('type', 'product');
      const saved = await api('/api/upload', { method: 'POST', body });
      setField('image', saved.url);
    } catch (error) { setMessage(error.message); }
    finally { setUploading(false); event.target.value = ''; }
  };
  const save = async (event) => {
    event.preventDefault();
    const body = { ...form, price: form.price === '' || form.price === null ? null : Number(form.price), oldPrice: form.oldPrice === '' ? null : Number(form.oldPrice), stock: Number(form.stock) };
    try {
      await api(editing === null ? '/api/catalog-products' : `/api/catalog-products/${editing}`, { method: editing === null ? 'POST' : 'PUT', body: JSON.stringify(body) });
      await reload();
      reset();
      setMessage('Produto salvo no catálogo.');
    } catch (error) { setMessage(error.message); }
  };
  const remove = async (product) => {
    if (!window.confirm(`Excluir ${product.name} do catálogo?`)) return;
    try {
      await api(`/api/catalog-products/${product.id}/delete`, { method: 'POST' });
      await reload();
      if (editing === product.id) reset();
      setMessage('Produto excluído.');
    } catch (error) { setMessage(error.message); }
  };
  const toggleActive = async (product) => {
    const active = product.active === false;
    try {
      await api(`/api/catalog-products/${product.id}`, { method: 'PUT', body: JSON.stringify({ ...product, active }) });
      setItems((current) => current.map((item) => (item.id === product.id ? { ...item, active } : item)));
      if (editing === product.id) setForm((current) => ({ ...current, active }));
      setMessage(active ? 'Equipamento visível no site.' : 'Equipamento oculto no site.');
    } catch (error) { setMessage(error.message); }
  };

  const saveOptions = async (next, successMessage) => {
    const previous = options;
    setOptions(next);
    setSavingOptions(true);
    try {
      const saved = await api('/api/catalog-options', { method: 'PUT', body: JSON.stringify(next) });
      setOptions({ ...fallbackOptions, ...saved });
      setMessage(successMessage);
    } catch (error) {
      setOptions(previous);
      setMessage(error.message);
    } finally { setSavingOptions(false); }
  };
  const addCategory = (event) => {
    event.preventDefault();
    const name = newCategory.trim();
    const slug = slugify(name);
    if (!name || !slug) return;
    if (options.categories.some((item) => item.slug === slug)) { setMessage('Essa categoria já existe.'); return; }
    setNewCategory('');
    saveOptions({ ...options, categories: [...options.categories, { slug, name }] }, 'Categoria adicionada.');
  };
  const removeCategory = (slug) => {
    if (!window.confirm('Remover esta categoria da lista? Os equipamentos já cadastrados não serão apagados.')) return;
    saveOptions({ ...options, categories: options.categories.filter((item) => item.slug !== slug) }, 'Categoria removida.');
  };
  const addOption = (key, value, setValue, label) => (event) => {
    event.preventDefault();
    const clean = value.trim();
    if (!clean) return;
    if (options[key].some((item) => item.toLowerCase() === clean.toLowerCase())) { setMessage(`${label} já existe.`); return; }
    setValue('');
    saveOptions({ ...options, [key]: [...options[key], clean] }, `${label} adicionado.`);
  };
  const removeOption = (key, value) => {
    if (!window.confirm('Remover este item da lista? Os equipamentos já cadastrados não serão apagados.')) return;
    saveOptions({ ...options, [key]: options[key].filter((item) => item !== value) }, 'Item removido.');
  };
  const categoryName = (slug) => options.categories.find((item) => item.slug === slug)?.name || slug;

  return <>
    {showProducts && <form className="panel" onSubmit={save}>
      <h3 style={{ marginBottom: 14 }}>{editing === null ? 'Novo equipamento' : 'Editar equipamento'}</h3>
      {message && <p className="ok" role="status" style={{ marginBottom: 12 }}>{message}</p>}
      <div className="row">
        <div className="field"><label>Nome</label><input required value={form.name} onChange={(event) => setField('name', event.target.value)} /></div>
        <div className="field"><label>Marca</label><input value={form.brand} onChange={(event) => setField('brand', event.target.value)} /></div>
        <div className="field"><label>Categoria</label><select value={form.category} onChange={(event) => setField('category', event.target.value)}>{withCurrent(options.categories.map((item) => item.slug), form.category).map((slug) => <option value={slug} key={slug}>{categoryName(slug)}</option>)}</select></div>
      </div>
      <div className="field" style={{ marginTop: 12 }}><label>Descrição</label><textarea required value={form.description} onChange={(event) => setField('description', event.target.value)} /></div>
      <div className="row" style={{ marginTop: 12 }}>
        <div className="field"><label>Título para o Google</label><input placeholder="Opcional: usa o nome do produto" value={form.seoTitle || ''} onChange={(event) => setField('seoTitle', event.target.value)} /></div>
        <div className="field"><label>Descrição para o Google</label><input placeholder="Opcional: usa a descrição do produto" value={form.seoDescription || ''} onChange={(event) => setField('seoDescription', event.target.value)} /></div>
      </div>
      <div className="row" style={{ marginTop: 12 }}>
        <div className="field"><label>Preço (R$)</label><input type="number" min="0" step="0.01" placeholder="Em branco: Consulte valores" value={form.price ?? ''} onChange={(event) => setField('price', event.target.value)} /></div>
        <div className="field"><label>Preço anterior (R$)</label><input type="number" min="0" step="0.01" value={form.oldPrice ?? ''} onChange={(event) => setField('oldPrice', event.target.value)} /></div>
        <div className="field"><label>Estoque</label><input type="number" min="0" required value={form.stock} onChange={(event) => setField('stock', event.target.value)} /></div>
      </div>
      <div className="row" style={{ marginTop: 12 }}>
        <div className="field"><label>Tipo de impressão</label><select value={form.attributes.tipo_impressao} onChange={(event) => setAttribute('tipo_impressao', event.target.value)}>{withCurrent(options.printTypes, form.attributes.tipo_impressao).map((value) => <option value={value} key={value}>{typeLabel(value)}</option>)}</select></div>
        <div className="field"><label>Formato de papel</label><select value={form.attributes.formato} onChange={(event) => setAttribute('formato', event.target.value)}>{withCurrent(options.formats, form.attributes.formato).map((value) => <option value={value} key={value}>{value}</option>)}</select></div>
        <div className="field"><label>Volume de páginas por mês</label><input type="number" min="0" value={form.attributes.volume_pagina} onChange={(event) => setAttribute('volume_pagina', event.target.value)} /></div>
      </div>
      <div className="field" style={{ marginTop: 12 }}><label>URL da imagem</label><input value={form.image} onChange={(event) => setField('image', event.target.value)} /></div>
      <label className="drop" style={{ display: 'block', marginTop: 12 }}>{uploading ? 'Enviando imagem...' : 'Ou enviar imagem'}<input type="file" accept="image/*" hidden onChange={upload} /></label>
      {form.image && <img src={form.image} alt="Prévia do equipamento" style={{ height: 100, objectFit: 'contain', marginTop: 12 }} />}
      <label className="check"><input type="checkbox" checked={form.active !== false} onChange={(event) => setField('active', event.target.checked)} />Produto ativo</label>
      <div className="row" style={{ marginTop: 14 }}><button className="btn" type="submit">Salvar equipamento</button>{editing !== null && <button className="btn ghost" type="button" onClick={reset}>Cancelar edição</button>}</div>
    </form>}
    {showProducts && <div className="panel"><h3 style={{ marginBottom: 14 }}>Equipamentos do catálogo</h3><div style={{ overflowX: 'auto' }}><table className="table"><thead><tr><th>Produto</th><th>Site</th><th>Categoria</th><th>Preço</th><th>Estado</th><th>Ações</th></tr></thead><tbody>{items.map((item) => <tr key={item.id}><td>{item.name}</td><td><button className="btn ghost" type="button" onClick={() => toggleActive(item)} title={item.active === false ? 'Mostrar este equipamento no site' : 'Ocultar este equipamento do site'}>{item.active === false ? 'Visualizar' : 'Ocultar'}</button></td><td>{categoryName(item.category)}</td><td>{item.price === null || item.price === '' || !Number.isFinite(Number(item.price)) ? 'Consulte valores' : Number(item.price).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td><td>{item.active === false ? 'Oculto' : 'Visível'}</td><td><button className="btn ghost" type="button" onClick={() => edit(item)}>Editar</button> <button className="btn ghost" type="button" onClick={() => remove(item)}>Excluir</button></td></tr>)}</tbody></table></div></div>}
    {showOptions && <div className="panel">
      <h3 style={{ marginBottom: 8 }}>Categorias, formatos de papel e tipos de impressão</h3>
      <p className="admin-help">Cadastre as opções que aparecem nos filtros do site e no formulário de equipamento. As mudanças são salvas na hora.</p>
      {savingOptions && <p className="admin-help">Salvando...</p>}
      <div className="row" style={{ marginTop: 12, alignItems: 'flex-start' }}>
        <div className="field">
          <label>Categorias</label>
          <form onSubmit={addCategory} style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
            <input placeholder="Nova categoria" value={newCategory} onChange={(event) => setNewCategory(event.target.value)} />
            <button className="btn ghost" type="submit" disabled={savingOptions}>Adicionar</button>
          </form>
          {options.categories.map((item) => <div key={item.slug} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, padding: '6px 0', borderBottom: '1px solid #e6eaf5' }}><span>{item.name}</span><button className="btn ghost" type="button" onClick={() => removeCategory(item.slug)} disabled={savingOptions}>Remover</button></div>)}
        </div>
        <div className="field">
          <label>Formatos de papel</label>
          <form onSubmit={addOption('formats', newFormat, setNewFormat, 'Formato')} style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
            <input placeholder="Ex.: A5, Ofício" value={newFormat} onChange={(event) => setNewFormat(event.target.value)} />
            <button className="btn ghost" type="submit" disabled={savingOptions}>Adicionar</button>
          </form>
          {options.formats.map((value) => <div key={value} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, padding: '6px 0', borderBottom: '1px solid #e6eaf5' }}><span>{value}</span><button className="btn ghost" type="button" onClick={() => removeOption('formats', value)} disabled={savingOptions}>Remover</button></div>)}
        </div>
        <div className="field">
          <label>Tipos de impressão</label>
          <form onSubmit={addOption('printTypes', newType, setNewType, 'Tipo de impressão')} style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
            <input placeholder="Ex.: Colorido" value={newType} onChange={(event) => setNewType(event.target.value)} />
            <button className="btn ghost" type="submit" disabled={savingOptions}>Adicionar</button>
          </form>
          {options.printTypes.map((value) => <div key={value} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, padding: '6px 0', borderBottom: '1px solid #e6eaf5' }}><span>{typeLabel(value)}</span><button className="btn ghost" type="button" onClick={() => removeOption('printTypes', value)} disabled={savingOptions}>Remover</button></div>)}
        </div>
      </div>
    </div>}
  </>;
}
