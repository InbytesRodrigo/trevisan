import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../App.jsx';
import { api } from '../api.js';
import Testimonials from '../components/Testimonials.jsx';
import { themeColor } from '../theme.js';

const SEG_IMG = {
  Logistica: '/img/logistica.jpg',
  Educacao: '/img/educacao.jpg',
  Saude: '/img/saude.jpg',
  Varejo: '/img/varejo.jpg',
  Industria: '/img/industria.jpg',
  Governo: '/img/governo.jpg',
};

const DEFAULT_PILLARS = `Impressoras e Multifuncionais
Notebooks e Desktops
Smartphones e Tablets
Impressoras Termicas e Coletores
Videoconferencia`;

const PRICE_ON_REQUEST = 'Consulte valores';
const hasPrice = (value) => value !== null && value !== undefined && value !== '' && Number.isFinite(Number(value));
const formatPrice = (value) => Number(value).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export default function Home() {
  const { settings, products, solutions, segments } = useApp();
  const s = settings || {};
  const [menu, setMenu] = useState(false);
  const [activeMenu, setActiveMenu] = useState('');
  const [sent, setSent] = useState(false);
  const [catalogHighlights, setCatalogHighlights] = useState([]);
  const [expandedProducts, setExpandedProducts] = useState([]);
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    company: '',
    cnpj: '',
    phone: '',
    email: '',
    pillar: '',
    message: '',
    consent: false,
  });

  useEffect(() => {
    document.title = `${s.brandName || 'GrupoTrevisan'} | ${s.tagline || 'Outsourcing de Equipamentos de TI'}`;
  }, [s]);

  useEffect(() => {
    api('/api/catalog-products').then((items) => setCatalogHighlights(items.filter((item) => item.active !== false).slice(0, 4))).catch(() => {});
  }, []);

  const onChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
  };

  const toggleProductDesc = (id) => setExpandedProducts((current) => (
    current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
  ));

  const closeMenu = () => { setMenu(false); setActiveMenu(''); };
  const toggleMenuGroup = (name) => setActiveMenu((current) => current === name ? '' : name);

  const submit = async (e) => {
    e.preventDefault();
    await api('/api/leads', { method: 'POST', body: JSON.stringify(form) });
    setSent(true);
  };

  const heroUrl = s.heroImage || '/img/hero.jpg';
  const heroStyle = {
    backgroundImage: `linear-gradient(90deg, rgba(6,8,40,.92) 0%, rgba(10,20,70,.55) 42%, rgba(20,30,90,.15) 70%), url(${heroUrl})`,
    backgroundSize: 'cover',
    backgroundPosition: 'center right',
  };
  const themeStyle = {
    ...themeColor(s.toolbarColor, '--toolbar-bg', '--toolbar-text'),
    ...themeColor(s.headerColor, '--header-bg', '--header-text'),
    ...themeColor(s.footerColor, '--footer-bg', '--footer-text'),
  };
  const instagramHandle = String(s.instagramHandle || '').trim().replace(/^@/, '');
  const instagramUrl = /^[A-Za-z0-9._]{1,30}$/.test(instagramHandle)
    ? `https://www.instagram.com/${instagramHandle}/`
    : '';
  const pillars = String(s.textFormPillars || DEFAULT_PILLARS).split('\n').map((item) => item.trim()).filter(Boolean);

  return (
    <div style={themeStyle}>
      <div className="toolbar">
        <div className="toolbar-inner">
          <a href="#contato">{s.textToolbarContact || 'Fale conosco'}</a>
          <a href={`tel:${(s.phone || '(11) 99510-6569').replace(/\D/g, '')}`}>{s.phone || '(11) 99510-6569'}</a>
          {instagramUrl && (
            <a className="toolbar-instagram" href={instagramUrl} target="_blank" rel="noopener noreferrer" aria-label={`Instagram @${instagramHandle}`} title={`Instagram @${instagramHandle}`}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="2.5" y="2.5" width="19" height="19" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r=".75" fill="currentColor" stroke="none" />
              </svg>
            </a>
          )}
        </div>
      </div>

      <header className="header">
        <div className="container nav">
          <a className={`logo site-header-logo ${themeStyle['--header-text'] === '#000000' ? 'home-logo-on-light' : ''}`} href="/" style={{ '--site-logo-width': `${Number(s.logoWidth) || 220}px` }}>
            {s.logo ? <img src={s.logo} alt={s.brandName} /> : (
              <>
                <span className="logo-mark" />
                {s.brandName || 'GrupoTrevisan'}
              </>
            )}
          </a>
          <button className="burger" type="button" onClick={() => { setMenu((value) => !value); setActiveMenu(''); }} aria-label={menu ? 'Fechar menu' : 'Abrir menu'} aria-expanded={menu} aria-controls="site-menu">
            {menu ? <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19" /></svg> : <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" /></svg>}
          </button>
          <ul id="site-menu" className={`menu ${menu ? 'open' : ''}`}>
            <li className={activeMenu === 'solutions' ? 'open' : ''}>
              <button type="button" onClick={() => toggleMenuGroup('solutions')} aria-expanded={activeMenu === 'solutions'}>{s.textMenuSolutions || 'Soluções'} <span className="menu-chevron">⌄</span></button>
              <div className="dropdown">
                {(solutions || []).map((x) => (
                  <a key={x.id} href="#solucoes" onClick={closeMenu}>{x.subtitle} - {x.title}</a>
                ))}
              </div>
            </li>
            <li>
              <Link to="/equipamentos" onClick={closeMenu}>{s.textMenuEquipment || 'Equipamentos'}</Link>
              <div className="dropdown">
                <Link to="/equipamentos?categoria=impressoras">Impressoras</Link>
                <Link to="/equipamentos?categoria=multifuncionais">Multifuncionais</Link>
                <Link to="/equipamentos?categoria=scanners">Scanners</Link>
                <Link to="/equipamentos?categoria=largo-formato">Largo Formato</Link>
              </div>
            </li>
            <li className={activeMenu === 'segments' ? 'open' : ''}>
              <button type="button" onClick={() => toggleMenuGroup('segments')} aria-expanded={activeMenu === 'segments'}>{s.textMenuSegments || 'Para sua empresa'} <span className="menu-chevron">⌄</span></button>
              <div className="dropdown">
                {(segments || []).map((x) => (
                  <a key={x.id} href="#segmentos" onClick={closeMenu}>{x.title}</a>
                ))}
              </div>
            </li>
            <li className={activeMenu === 'institutional' ? 'open' : ''}>
              <button type="button" onClick={() => toggleMenuGroup('institutional')} aria-expanded={activeMenu === 'institutional'}>{s.textMenuInstitutional || 'Institucional'} <span className="menu-chevron">⌄</span></button>
              <div className="dropdown">
                <a href="#contato" onClick={closeMenu}>{s.textAbout || 'Quem somos'}</a>
                <a href="#contato" onClick={closeMenu}>{s.textCareers || 'Trabalhe conosco'}</a>
                <a href="#contato" onClick={closeMenu}>{s.textEsg || 'ESG'}</a>
                <a href="#avaliacoes" onClick={closeMenu}>{s.textReviews || 'Avaliações'}</a>
              </div>
            </li>
            <li><a href="#contato" onClick={closeMenu}>{s.textMenuContact || 'Contato'}</a></li>
            <li><Link to="/login" className="btn-client" onClick={closeMenu}>{s.textMenuClient || 'Já sou cliente'}</Link></li>
          </ul>
        </div>
      </header>

      <section className="hero" style={heroStyle}>
        <div className="container hero-content">
          <h1>{s.heroTitle || 'Há 10 anos, líder em outsourcing de equipamentos de TI'}</h1>
          <p>{s.heroSubtitle}</p>
          <div className="hero-actions">
            <a className="btn-cta" href="#contato">
              {s.heroCta || 'Conte com nossas solucoes'}
              <span>→</span>
            </a>
            <div className="hero-seal" role="img" aria-label="Empresa desde 2009">
              <span className="hero-seal-top">Empresa</span>
              <span className="hero-seal-line" aria-hidden="true" />
              <span className="hero-seal-from">desde</span>
              <strong className="hero-seal-year">2009</strong>
            </div>
          </div>
        </div>
      </section>

      <div className="container">
        <div className="solutions" id="solucoes">
          {(solutions || []).map((x) => (
            <a key={x.id} className="sol-card" href="#produtos" data-track={`Solução: ${x.title}`} style={{ background: x.color }}>
              <div className="kicker">{x.subtitle}</div>
              <h3>{x.title}</h3>
              <p>{x.description}</p>
              <div className="more">{s.textSolutionMore || 'Saiba mais'} →</div>
            </a>
          ))}
        </div>
      </div>

      <section className="section" id="segmentos">
        <div className="container">
          <p className="lead">{s.textSegmentsLead || 'Solucoes completas para sua empresa, seja qual for a area de atuacao'}</p>
          <h2>{s.textSegmentsTitle || 'Segmentos'}</h2>
          <div className="segments">
            {(segments || []).map((x) => (
              <article key={x.id} className="seg-card">
                <div className="seg-photo">
                  <img src={x.image || SEG_IMG[x.title]} alt={x.title} />
                </div>
                <h3>{x.title}</h3>
                <p>{x.description}</p>
                <a className="link-more" href="#contato" data-track={`Segmento: ${x.title}`}>{s.textReadMore || 'Saiba mais'}</a>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="produtos" style={{ background: '#f7f9ff' }}>
        <div className="container">
          <h2>{s.textProductsTitle || 'Equipamentos em destaque'}</h2>
          <p className="lead">{s.textProductsLead || 'Equipamentos prontos para a operacao da sua empresa, com suporte e gestao incluidos.'}</p>
          <div className="products">
            {(catalogHighlights.length ? catalogHighlights : (products || []).filter((p) => p.featured !== false)).map((p) => {
              const description = String(p.description || '').trim();
              const expanded = expandedProducts.includes(p.id);
              const canExpand = description.length > 150;
              return (
                <article key={p.id} className="prod-card">
                  <div className={`prod-img ${catalogHighlights.length ? 'catalog-highlight' : ''}`}>
                    {p.image ? <img src={p.image} alt={p.name} /> : p.category}
                  </div>
                  <div className="prod-body">
                    <h3>{p.name}</h3>
                    <div className={`prod-desc ${canExpand && !expanded ? 'clamped' : ''}`}>
                      <p>{description || ' '}</p>
                    </div>
                    {canExpand && (
                      <button type="button" className="prod-toggle" onClick={() => toggleProductDesc(p.id)} aria-expanded={expanded}>
                        {expanded ? 'Ler menos' : 'Ler mais'}
                      </button>
                    )}
                    <div className="prod-foot">
                      <div className="prod-meta">{hasPrice(p.price) ? formatPrice(p.price) : (s.textPriceFallback || PRICE_ON_REQUEST)}</div>
                      <Link className="link-more" data-track={`Produto em destaque: ${p.name}`} to={catalogHighlights.length ? `/equipamentos/${encodeURIComponent(p.id)}` : '/equipamentos'}>{s.textProductMore || 'Ver equipamento'} →</Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
          <Link className="btn-cta" to="/equipamentos" style={{ marginTop: 28 }}>{s.textProductsCta || 'Ver catálogo completo'} <span>→</span></Link>
        </div>
      </section>

      <Testimonials />

      <section className="section" id="contato">
        <div className="container contact-wrap">
          <div>
            <h2>{s.textContactTitle || 'Conheca nossas solucoes e fale com nossos especialistas'}</h2>
            <p className="lead">
              {s.textContactLead || 'Queremos te ajudar a solucionar os desafios na gestao de equipamentos de TI e tornar o seu dia a dia ainda mais simples. Vamos conversar?'}
            </p>
            <img src="/img/meeting.jpg" alt="Reuniao" className="contact-side" />
          </div>
          <form className="box-form" onSubmit={submit}>
            <div className="form-grid">
              <div className="field"><label>{s.textFormName || 'Seu nome'} *</label><input name="firstName" required value={form.firstName} onChange={onChange} /></div>
              <div className="field"><label>{s.textFormLastName || 'Sobrenome'} *</label><input name="lastName" required value={form.lastName} onChange={onChange} /></div>
              <div className="field"><label>{s.textFormCompany || 'Empresa'} *</label><input name="company" required value={form.company} onChange={onChange} /></div>
              <div className="field"><label>{s.textFormCnpj || 'CNPJ'} *</label><input name="cnpj" required value={form.cnpj} onChange={onChange} /></div>
              <div className="field"><label>{s.textFormPhone || 'Telefone'} *</label><input name="phone" required value={form.phone} onChange={onChange} /></div>
              <div className="field"><label>{s.textFormEmail || 'E-mail corporativo'} *</label><input type="email" name="email" required value={form.email} onChange={onChange} /></div>
              <div className="field full">
                <label>{s.textFormPillar || 'Sobre qual pilar deseja falar?'} *</label>
                <select name="pillar" required value={form.pillar} onChange={onChange}>
                  <option value="">{s.textFormPillarPlaceholder || 'Selecione'}</option>
                  {pillars.map((pillar) => <option key={pillar}>{pillar}</option>)}
                </select>
              </div>
              <div className="field full">
                <label>{s.textFormMessage || 'Como podemos ajudar'}</label>
                <textarea name="message" value={form.message} onChange={onChange} />
              </div>
            </div>
            <label className="check">
              <input type="checkbox" name="consent" checked={form.consent} onChange={onChange} />
              {s.textFormConsent || 'Concordo em receber conteudo educacional e promocional relacionado aos produtos e servicos.'}
            </label>
            <button className="btn-cta" type="submit">{s.textFormSubmit || 'Enviar'} <span>→</span></button>
            {sent && <div className="ok">{s.textFormSuccess || 'Recebemos seu contato. Um especialista vai retornar em breve.'}</div>}
          </form>
        </div>
      </section>

      <footer className="footer">
        <div className="container foot-grid">
          <div>
            {(s.footerLogo || s.logo) ? <Link to="/" className="footer-brand"><img src={s.footerLogo || s.logo} alt={s.brandName || 'GrupoTrevisan'} /></Link> : <h4>{s.brandName || 'GrupoTrevisan'}</h4>}
            <p>{s.tagline}</p>
            {s.address && <address className="footer-address"><a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.address)}`} target="_blank" rel="noreferrer">{s.address}</a></address>}
            <p>{s.phone}</p>
            {s.email && <p>{s.email}</p>}
          </div>
          <div>
            <h4>{s.textFooterInstitutional || 'Institucional'}</h4>
            <ul>
              <li><a href="#contato">{s.textAbout || 'Quem somos'}</a></li>
              <li><a href="#contato">{s.textPrivacy || 'Politica de privacidade'}</a></li>
              <li><a href="#contato">{s.textCareers || 'Trabalhe conosco'}</a></li>
              <li><a href="#avaliacoes">{s.textReviews || 'Avaliações'}</a></li>
            </ul>
          </div>
          <div>
            <h4>{s.textFooterSolutions || 'Solucoes'}</h4>
            <ul>
              {(solutions || []).map((x) => <li key={x.id}><a href="#solucoes">{x.title}</a></li>)}
            </ul>
          </div>
          <div>
            <h4>{s.textFooterService || 'Atendimento'}</h4>
            <ul>
              <li><a href="#contato">{s.textQuote || 'Solicite um orcamento'}</a></li>
              <li><Link to="/login">{s.textSellerArea || 'Area do vendedor'}</Link></li>
              <li><Link to="/login">{s.textAdminLink || 'Admin'}</Link></li>
            </ul>
          </div>
        </div>
        <div className="container copy">© {new Date().getFullYear()} {s.footerText || 'GrupoTrevisan. Todos os Direitos Reservados.'}</div>
      </footer>

    </div>
  );
}
