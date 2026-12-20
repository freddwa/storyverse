import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen, Compass, Sparkles, Settings, Plus, Search, ChevronRight,
  ChevronLeft, ArrowLeft, MoreHorizontal, WandSparkles, Users, MapPin,
  ScrollText, Trash2, Download, Menu, X, Save, Eye, Globe2, Feather,
  LayoutDashboard, PanelLeftClose, Check, CircleHelp, LockKeyhole
} from 'lucide-react';
import { supabase } from './supabase';

const starter = {
  worlds: [{
    id: crypto.randomUUID(), name: 'As Crônicas de Eldoria', genre: 'Fantasia',
    description: 'Um reino antigo onde a magia nasce das memórias esquecidas.',
    rules: 'A magia exige uma lembrança como preço. Ninguém pode ressuscitar os mortos.',
    createdAt: new Date().toISOString(),
    characters: [
      { id: crypto.randomUUID(), name: 'Lyra Vento-prateado', role: 'Protagonista', description: 'Uma cartógrafa que ouve ecos de lugares que ainda não existem.' },
      { id: crypto.randomUUID(), name: 'Kael', role: 'Aliado', description: 'Um ex-guarda real que esconde o passado.' }
    ],
    locations: [{ id: crypto.randomUUID(), name: 'Porto das Brumas', description: 'Uma cidade costeira coberta por neblina.' }],
    stories: [{
      id: crypto.randomUUID(), title: 'O mapa das coisas perdidas', summary: 'Uma jornada em busca de uma cidade apagada da memória coletiva.',
      chapters: [{ id: crypto.randomUUID(), title: 'Capítulo 1 — A carta', content: 'A chuva caía sobre os telhados de Porto das Brumas quando Lyra encontrou uma carta sem remetente.\\n\\nO papel estava seco, embora tivesse sido deixado na rua. No centro, havia apenas uma frase: “Você já esteve no lugar que ainda não existe.”', choices: [{ id: crypto.randomUUID(), text: 'Abrir o mapa antigo', consequence: 'Lyra encontra uma rota que muda a cada leitura.' }, { id: crypto.randomUUID(), text: 'Procurar Kael', consequence: 'Kael revela que reconhece o símbolo da carta.' }] }]
    }]
  }]
};

const loadData = () => {
  try {
    const saved = localStorage.getItem('storyverse-data');
    return saved ? JSON.parse(saved) : starter;
  } catch { return starter; }
};

function App() {
  const [data, setData] = useState(loadData);
  const [page, setPage] = useState('home');
  const [activeWorldId, setActiveWorldId] = useState(data.worlds[0]?.id || null);
  const [activeStoryId, setActiveStoryId] = useState(null);
  const [activeChapterId, setActiveChapterId] = useState(null);
  const [query, setQuery] = useState('');
  const [modal, setModal] = useState(null);
  const [mobileNav, setMobileNav] = useState(false);
  const [toast, setToast] = useState('');
  const [theme, setTheme] = useState('gold');
  const [assistantPrompt, setAssistantPrompt] = useState('');
  const [assistantResult, setAssistantResult] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [user, setUser] = useState(null);

  useEffect(() => { localStorage.setItem('storyverse-data', JSON.stringify(data)); }, [data]);
  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data: { session } }) => setUser(session?.user || null));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => setUser(session?.user || null));
    return () => subscription.unsubscribe();
  }, []);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const world = data.worlds.find(w => w.id === activeWorldId) || null;
  const story = world?.stories.find(s => s.id === activeStoryId) || null;
  const chapter = story?.chapters.find(c => c.id === activeChapterId) || story?.chapters[0] || null;
  const allStories = data.worlds.flatMap(w => w.stories.map(s => ({ ...s, worldName: w.name, worldId: w.id })));
  const filteredWorlds = data.worlds.filter(w => `${w.name} ${w.genre} ${w.description}`.toLowerCase().includes(query.toLowerCase()));

  function updateWorld(fn) {
    setData(prev => ({ ...prev, worlds: prev.worlds.map(w => w.id === activeWorldId ? fn(w) : w) }));
  }
  function notify(msg) { setToast(msg); }
  function createWorld(values) {
    const w = { id: crypto.randomUUID(), name: values.name, genre: values.genre || 'Personalizado', description: values.description || '', rules: '', createdAt: new Date().toISOString(), characters: [], locations: [], stories: [] };
    setData(prev => ({ ...prev, worlds: [w, ...prev.worlds] }));
    setActiveWorldId(w.id); setPage('world'); setModal(null); notify('Universo criado!');
  }
  function createStory(values) {
    if (!world) return;
    const s = { id: crypto.randomUUID(), title: values.title, summary: values.summary || '', chapters: [{ id: crypto.randomUUID(), title: 'Capítulo 1', content: '', choices: [] }] };
    updateWorld(w => ({ ...w, stories: [s, ...w.stories] }));
    setActiveStoryId(s.id); setActiveChapterId(s.chapters[0].id); setPage('editor'); setModal(null); notify('História criada!');
  }
  function createCharacter(values) {
    const c = { id: crypto.randomUUID(), name: values.name, role: values.role || 'Personagem', description: values.description || '' };
    updateWorld(w => ({ ...w, characters: [c, ...w.characters] }));
    setModal(null); notify('Personagem adicionado!');
  }
  function createLocation(values) {
    const l = { id: crypto.randomUUID(), name: values.name, description: values.description || '' };
    updateWorld(w => ({ ...w, locations: [l, ...w.locations] }));
    setModal(null); notify('Local adicionado!');
  }
  function addChapter() {
    if (!story) return;
    const c = { id: crypto.randomUUID(), title: `Capítulo ${story.chapters.length + 1}`, content: '', choices: [] };
    updateWorld(w => ({ ...w, stories: w.stories.map(s => s.id === story.id ? { ...s, chapters: [...s.chapters, c] } : s) }));
    setActiveChapterId(c.id); notify('Capítulo criado!');
  }
  function updateChapter(field, value) {
    if (!story || !chapter) return;
    updateWorld(w => ({ ...w, stories: w.stories.map(s => s.id === story.id ? { ...s, chapters: s.chapters.map(c => c.id === chapter.id ? { ...c, [field]: value } : c) } : s) }));
  }
  function addChoice() {
    if (!story || !chapter) return;
    const choices = [...(chapter.choices || []), { id: crypto.randomUUID(), text: 'Nova escolha', consequence: '' }];
    updateChapter('choices', choices);
  }
  function updateChoice(id, field, value) {
    updateChapter('choices', (chapter.choices || []).map(c => c.id === id ? { ...c, [field]: value } : c));
  }
  function removeWorld(id) {
    if (!confirm('Excluir este universo e todo o seu conteúdo?')) return;
    setData(prev => ({ ...prev, worlds: prev.worlds.filter(w => w.id !== id) }));
    if (activeWorldId === id) { setActiveWorldId(null); setPage('home'); }
    notify('Universo excluído.');
  }
  function exportStory(s) {
    const w = data.worlds.find(x => x.stories.some(st => st.id === s.id));
    const content = [`# ${s.title}`, `## Universo: ${w?.name || ''}`, s.summary || '', ...(s.chapters || []).flatMap(c => [`\\n# ${c.title}`, c.content || '', ...(c.choices || []).map(ch => `\\n**Escolha:** ${ch.text}\\nConsequência: ${ch.consequence}`)])].join('\\n\\n');
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob); const a = document.createElement('a');
    a.href = url; a.download = `${s.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'historia'}.md`; a.click(); URL.revokeObjectURL(url);
    notify('História exportada em Markdown.');
  }
  async function auth(mode) {
    if (!supabase) { notify('Configure o Supabase para ativar contas.'); return; }
    const fn = mode === 'signup' ? supabase.auth.signUp : supabase.auth.signInWithPassword;
    const { error } = await fn({ email: authEmail, password: authPassword });
    if (error) notify(error.message); else { notify(mode === 'signup' ? 'Verifique seu e-mail para confirmar o cadastro.' : 'Login realizado!'); setModal(null); }
  }
  async function askAssistant() {
    if (!assistantPrompt.trim()) return;
    if (!supabase) {
      setAssistantResult('O assistente de IA está preparado para integração, mas ainda não está conectado. Configure o Supabase e a função segura de IA seguindo o README.\\n\\nEnquanto isso, uma boa técnica: peça à IA para sugerir 3 caminhos diferentes, mantendo as regras do seu universo, e escolha o que combina com sua história.');
      return;
    }
    setAssistantResult('Conecte a função story-assistant no Supabase para habilitar esta ação.');
  }
  function openWorld(id) { setActiveWorldId(id); setPage('world'); setMobileNav(false); }
  function openStory(s, wid) { setActiveWorldId(wid); setActiveStoryId(s.id); setActiveChapterId(s.chapters[0]?.id || null); setPage('editor'); }

  const nav = [
    ['home', LayoutDashboard, 'Visão geral'],
    ['worlds', Globe2, 'Meus universos'],
    ['stories', BookOpen, 'Minhas histórias'],
    ['assistant', Sparkles, 'Assistente IA'],
    ['settings', Settings, 'Personalização']
  ];

  return <div className={`app theme-${theme}`}>
    <aside className={`sidebar ${mobileNav ? 'mobile-open' : ''}`}>
      <div className="brand"><div className="brand-mark"><Sparkles size={20}/></div><span>STORY<span>VERSE</span></span><button className="icon-btn close-nav" onClick={() => setMobileNav(false)}><X size={18}/></button></div>
      <div className="workspace-label">SEU ESPAÇO CRIATIVO</div>
      <nav>{nav.map(([id, Icon, label]) => <button key={id} className={`nav-item ${page === id ? 'active' : ''}`} onClick={() => { setPage(id); setMobileNav(false); }}><Icon size={18}/><span>{label}</span>{id === 'assistant' && <span className="nav-new">BETA</span>}</button>)}</nav>
      <div className="sidebar-bottom">
        <div className="plan-card"><div className="plan-icon"><Feather size={17}/></div><div><strong>Seu universo, suas regras</strong><small>Crie sem limites de imaginação.</small></div></div>
        <button className="profile-row" onClick={() => setModal('auth')}><div className="avatar">{user?.email?.[0]?.toUpperCase() || 'V'}</div><div className="profile-info"><strong>{user?.email || 'Visitante'}</strong><small>{user ? 'Conta conectada' : 'Dados salvos neste dispositivo'}</small></div><MoreHorizontal size={18}/></button>
      </div>
    </aside>
    {mobileNav && <div className="scrim" onClick={() => setMobileNav(false)} />}
    <main className="main">
      <header className="topbar">
        <button className="icon-btn menu-btn" onClick={() => setMobileNav(true)}><Menu size={20}/></button>
        <div className="breadcrumbs"><span>Storyverse</span><ChevronRight size={14}/><strong>{nav.find(n => n[0] === page)?.[2] || (page === 'world' ? world?.name : page === 'editor' ? 'Editor de histórias' : 'Storyverse')}</strong></div>
        <div className="top-actions"><button className="icon-btn" title="Pesquisar" onClick={() => { setPage('worlds'); document.getElementById('global-search')?.focus(); }}><Search size={18}/></button><button className="avatar top-avatar" onClick={() => setModal('auth')}>{user?.email?.[0]?.toUpperCase() || 'V'}</button></div>
      </header>

      {page === 'home' && <section className="content">
        <div className="welcome-row"><div><div className="eyebrow"><Sparkles size={14}/> SEU PRÓXIMO MUNDO COMEÇA AQUI</div><h1>Olá, criador<span className="gold">.</span></h1><p className="muted">Toda grande história começa com uma ideia. Vamos dar vida à sua?</p></div><button className="primary-btn" onClick={() => setModal('world')}><Plus size={17}/> Criar universo</button></div>
        <div className="hero-card"><div className="hero-glow"/><div className="hero-copy"><span className="pill"><Sparkles size={13}/> UM ESPAÇO SÓ SEU</span><h2>Imagine além<br/>dos limites.</h2><p>Construa mundos, dê vida a personagens e escreva histórias que só você poderia criar.</p><button className="hero-btn" onClick={() => setModal('world')}>Começar a criar <ChevronRight size={16}/></button></div><div className="hero-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="planet"><div className="planet-ring"/></div><div className="spark s1">✦</div><div className="spark s2">✧</div><div className="spark s3">✦</div></div></div>
        <div className="section-heading"><div><h2>Seu espaço criativo</h2><p>Continue de onde sua imaginação parou.</p></div><button className="text-btn" onClick={() => setPage('worlds')}>Ver todos <ChevronRight size={15}/></button></div>
        <div className="stats-grid"><Stat icon={Globe2} label="Universos" value={data.worlds.length}/><Stat icon={BookOpen} label="Histórias" value={allStories.length}/><Stat icon={Users} label="Personagens" value={data.worlds.reduce((a,w)=>a+w.characters.length,0)}/><Stat icon={ScrollText} label="Capítulos" value={data.worlds.reduce((a,w)=>a+w.stories.reduce((b,s)=>b+s.chapters.length,0),0)}/></div>
        <div className="world-grid">{data.worlds.slice(0,3).map(w => <WorldCard key={w.id} world={w} onClick={() => openWorld(w.id)} />)}<button className="create-card" onClick={() => setModal('world')}><div className="plus-circle"><Plus size={22}/></div><strong>Criar novo universo</strong><span>Comece com uma tela em branco.</span></button></div>
        {allStories.length > 0 && <><div className="section-heading space-top"><div><h2>Continue escrevendo</h2><p>Suas histórias mais recentes.</p></div><button className="text-btn" onClick={() => setPage('stories')}>Todas as histórias <ChevronRight size={15}/></button></div><div className="story-list">{allStories.slice(0,3).map(s => <button className="story-row" key={s.id} onClick={() => openStory(s,s.worldId)}><div className="story-icon"><BookOpen size={19}/></div><div className="story-row-info"><strong>{s.title}</strong><small>{s.worldName} · {s.chapters.length} capítulo(s)</small></div><ChevronRight size={17}/></button>)}</div></>}
      </section>}

      {page === 'worlds' && <section className="content"><div className="page-title-row"><div><div className="eyebrow">BIBLIOTECA CRIATIVA</div><h1>Meus universos</h1><p className="muted">Cada universo é um mundo esperando para ser descoberto.</p></div><button className="primary-btn" onClick={() => setModal('world')}><Plus size={17}/> Novo universo</button></div><div className="search-box"><Search size={17}/><input id="global-search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Buscar universos..."/></div><div className="world-grid">{filteredWorlds.map(w => <WorldCard key={w.id} world={w} onClick={() => openWorld(w.id)}/>)}</div>{filteredWorlds.length===0 && <Empty icon={Globe2} title="Nenhum universo encontrado" text="Tente outra busca ou crie um novo universo." action="Criar universo" onAction={()=>setModal('world')}/>}</section>}

      {page === 'world' && world && <section className="content">
        <button className="back-link" onClick={()=>setPage('worlds')}><ArrowLeft size={15}/> Voltar aos universos</button>
        <div className="world-cover"><div className="cover-orb"/><div className="cover-content"><span className="pill">{world.genre}</span><h1>{world.name}</h1><p>{world.description || 'Este universo ainda está esperando por sua primeira ideia.'}</p></div><button className="cover-menu icon-btn" title="Excluir universo" onClick={()=>removeWorld(world.id)}><Trash2 size={17}/></button></div>
        <div className="world-tabs"><button className="tab active"><Globe2 size={15}/> Visão geral</button><button className="tab" onClick={()=>setModal('character')}><Users size={15}/> Personagens</button><button className="tab" onClick={()=>setModal('location')}><MapPin size={15}/> Locais</button></div>
        <div className="world-overview"><div className="world-main-col"><div className="section-heading"><div><h2>Histórias deste universo</h2><p>Transforme suas ideias em narrativas.</p></div><button className="primary-btn small" onClick={()=>setModal('story')}><Plus size={16}/> Nova história</button></div>
        {world.stories.length ? <div className="story-cards">{world.stories.map(s=><div className="story-card" key={s.id}><div className="story-card-top"><div className="story-icon"><BookOpen size={19}/></div><button className="icon-btn" onClick={()=>exportStory(s)} title="Exportar"><Download size={16}/></button></div><h3>{s.title}</h3><p>{s.summary || 'Uma história que ainda está sendo escrita.'}</p><div className="story-card-foot"><span>{s.chapters.length} capítulo(s)</span><button className="text-btn" onClick={()=>openStory(s,world.id)}>Abrir editor <ChevronRight size={14}/></button></div></div>)}</div> : <Empty icon={BookOpen} title="Sua primeira história começa aqui" text="Crie uma história para explorar este universo." action="Criar história" onAction={()=>setModal('story')}/>}
        <div className="section-heading space-top"><div><h2>Regras do universo</h2><p>Defina o que é possível — e impossível — neste mundo.</p></div><button className="text-btn" onClick={()=>setModal('rules')}>Editar regras</button></div><div className="rules-card"><ScrollText size={18}/><p>{world.rules || 'Nenhuma regra definida ainda. Adicione detalhes para manter a consistência da sua história.'}</p></div></div>
        <aside className="world-side-col"><div className="side-panel"><div className="side-panel-head"><h3>Personagens</h3><button className="icon-btn" onClick={()=>setModal('character')}><Plus size={17}/></button></div>{world.characters.length ? world.characters.slice(0,5).map(c=><div className="mini-item" key={c.id}><div className="mini-avatar">{c.name[0]?.toUpperCase()}</div><div><strong>{c.name}</strong><small>{c.role}</small></div></div>) : <p className="empty-small">Adicione personagens ao seu universo.</p>}</div><div className="side-panel"><div className="side-panel-head"><h3>Locais</h3><button className="icon-btn" onClick={()=>setModal('location')}><Plus size={17}/></button></div>{world.locations.length ? world.locations.slice(0,5).map(l=><div className="mini-item" key={l.id}><div className="mini-location"><MapPin size={15}/></div><div><strong>{l.name}</strong><small>{l.description || 'Sem descrição'}</small></div></div>) : <p className="empty-small">Registre lugares importantes.</p>}</div></aside></div>
      </section>}
      {page === 'world' && !world && <section className="content"><Empty icon={Globe2} title="Selecione um universo" text="Escolha um universo na biblioteca ou crie um novo." action="Ver universos" onAction={()=>setPage('worlds')}/></section>}

      {page === 'editor' && story && world && <section className="editor-page">
        <div className="editor-top"><button className="back-link" onClick={()=>openWorld(world.id)}><ArrowLeft size={15}/> {world.name}</button><div className="save-state"><span className="save-dot"/> Salvo neste dispositivo</div><button className="outline-btn" onClick={()=>exportStory(story)}><Download size={15}/> Exportar</button></div>
        <div className="editor-layout"><aside className="chapter-panel"><div className="chapter-panel-head"><span>ESTRUTURA</span><button className="icon-btn" onClick={addChapter} title="Adicionar capítulo"><Plus size={17}/></button></div><div className="chapter-list">{story.chapters.map((c,i)=><button key={c.id} className={`chapter-item ${chapter?.id===c.id?'selected':''}`} onClick={()=>setActiveChapterId(c.id)}><span className="chapter-number">{String(i+1).padStart(2,'0')}</span><span>{c.title}</span></button>)}</div><button className="add-chapter" onClick={addChapter}><Plus size={15}/> Adicionar capítulo</button><div className="context-box"><span>CONTEXTO DO UNIVERSO</span><p>{world.description || 'Adicione uma descrição ao universo.'}</p><div className="context-tags"><span>{world.characters.length} personagens</span><span>{world.locations.length} locais</span></div></div></aside>
        <div className="writing-area"><div className="writing-meta"><span className="pill">{world.genre}</span><span>·</span><span>{story.title}</span></div><input className="chapter-title-input" value={chapter?.title || ''} onChange={e=>updateChapter('title',e.target.value)} placeholder="Título do capítulo"/><textarea className="writing-input" value={chapter?.content || ''} onChange={e=>updateChapter('content',e.target.value)} placeholder="Era uma vez...\\n\\nComece a escrever sua história aqui. Não existe jeito errado de começar."/><div className="writing-footer"><span>{(chapter?.content || '').trim().split(/\\s+/).filter(Boolean).length} palavras</span><span>Salvamento automático ativo</span></div>
        <div className="choices-section"><div className="section-heading"><div><h3>Escolhas interativas</h3><p>Crie caminhos que mudam o rumo da história.</p></div><button className="outline-btn" onClick={addChoice}><Plus size={15}/> Adicionar escolha</button></div>{(chapter?.choices || []).map((c,i)=><div className="choice-editor" key={c.id}><div className="choice-number">{i+1}</div><div className="choice-fields"><input value={c.text} onChange={e=>updateChoice(c.id,'text',e.target.value)} placeholder="Texto que o leitor verá"/><input value={c.consequence} onChange={e=>updateChoice(c.id,'consequence',e.target.value)} placeholder="Consequência desta escolha (opcional)"/></div><button className="icon-btn danger" onClick={()=>updateChapter('choices',chapter.choices.filter(x=>x.id!==c.id))}><Trash2 size={16}/></button></div>)}{!chapter?.choices?.length && <div className="choices-empty">Nenhuma escolha adicionada. Você pode transformar este capítulo em uma experiência interativa.</div>}</div></div>
        <aside className="assistant-panel"><div className="assistant-heading"><div className="ai-icon"><Sparkles size={17}/></div><div><strong>Parceiro criativo</strong><small>Assistente de escrita</small></div></div><p className="assistant-intro">Precisa de uma ideia? Peça sugestões para desenvolver sua narrativa.</p><div className="prompt-chips"><button onClick={()=>setAssistantPrompt('Sugira três maneiras de continuar esta cena, respeitando as regras do universo.')}>Continuar a cena</button><button onClick={()=>setAssistantPrompt('Ajude a desenvolver a personalidade deste personagem.')}>Desenvolver personagem</button><button onClick={()=>setAssistantPrompt('Encontre possíveis inconsistências nesta história.')}>Verificar consistência</button></div><textarea className="assistant-input" value={assistantPrompt} onChange={e=>setAssistantPrompt(e.target.value)} placeholder="O que vamos criar hoje?"/><button className="primary-btn assistant-send" onClick={askAssistant}><Sparkles size={15}/> Gerar ideia</button>{assistantResult && <div className="assistant-result">{assistantResult}</div>}<div className="ai-note"><LockKeyhole size={13}/> Sua história permanece privada. A IA só será ativada após configurar a integração.</div></aside></div>
      </section>}

      {page === 'editor' && !story && <section className="content"><Empty icon={BookOpen} title="História não encontrada" text="Volte ao universo para abrir uma história." action="Voltar" onAction={()=>setPage('worlds')}/></section>}

      {page === 'stories' && <section className="content"><div className="page-title-row"><div><div className="eyebrow">SUA BIBLIOTECA</div><h1>Minhas histórias</h1><p className="muted">Todas as narrativas que você começou a construir.</p></div></div>{allStories.length ? <div className="story-cards">{allStories.map(s=><div className="story-card" key={s.id}><div className="story-card-top"><div className="story-icon"><BookOpen size={19}/></div><button className="icon-btn" onClick={()=>exportStory(s)}><Download size={16}/></button></div><h3>{s.title}</h3><p>{s.summary || 'Uma história que ainda está sendo escrita.'}</p><small className="muted">{s.worldName} · {s.chapters.length} capítulo(s)</small><div className="story-card-foot"><span>Rascunho privado</span><button className="text-btn" onClick={()=>openStory(s,s.worldId)}>Continuar <ChevronRight size={14}/></button></div></div>)}</div> : <Empty icon={BookOpen} title="Ainda não há histórias" text="Crie um universo e comece sua primeira narrativa." action="Criar universo" onAction={()=>setModal('world')}/>}</section>}

      {page === 'assistant' && <section className="content assistant-page"><div className="eyebrow"><Sparkles size={14}/> LABORATÓRIO DE IDEIAS</div><h1>Seu parceiro criativo<span className="gold">.</span></h1><p className="muted">Uma IA que ajuda a expandir suas ideias sem tirar de você o controle da história.</p><div className="assistant-large"><div className="ai-orb"><Sparkles size={27}/></div><h2>O que vamos imaginar hoje?</h2><p>Peça ideias de enredo, personagens, conflitos ou desenvolvimento de mundo.</p><textarea value={assistantPrompt} onChange={e=>setAssistantPrompt(e.target.value)} placeholder="Ex.: Crie três conflitos interessantes para um reino onde ninguém pode mentir..."/><button className="primary-btn" onClick={askAssistant}><WandSparkles size={16}/> Criar com IA</button>{assistantResult && <div className="assistant-result">{assistantResult}</div>}<div className="ai-note"><LockKeyhole size={13}/> Integração de IA ainda não conectada. Configure as variáveis e a função no Supabase.</div></div></section>}

      {page === 'settings' && <section className="content"><div className="eyebrow">PREFERÊNCIAS</div><h1>Personalização</h1><p className="muted">Deixe o Storyverse com a sua identidade.</p><div className="settings-card"><h3>Cor de destaque</h3><p>Escolha o tom que acompanha sua jornada criativa.</p><div className="theme-options">{[['gold','Dourado','#d4af62'],['violet','Violeta','#a78bfa'],['blue','Azul','#7aa7e8'],['rose','Rosé','#e69ab0']].map(([id,label,color])=><button key={id} className={`theme-option ${theme===id?'chosen':''}`} onClick={()=>setTheme(id)}><span style={{background:color}}/><strong>{label}</strong>{theme===id && <Check size={15}/>}</button>)}</div></div><div className="settings-card"><h3>Privacidade e armazenamento</h3><p>Por enquanto, seus dados ficam salvos localmente neste navegador e dispositivo.</p><div className="privacy-line"><LockKeyhole size={17}/><div><strong>Modo privado</strong><small>Não há publicação pública nesta versão.</small></div><span className="status-tag">ATIVO</span></div><div className="privacy-line"><Save size={17}/><div><strong>Salvamento automático</strong><small>As alterações são guardadas no armazenamento local.</small></div><span className="status-tag">ATIVO</span></div></div><div className="settings-card"><h3>Conta</h3><p>{user ? `Conectado como ${user.email}` : 'Conecte uma conta para preparar a sincronização na nuvem.'}</p><button className="outline-btn" onClick={()=>setModal('auth')}>{user ? 'Gerenciar sessão' : 'Entrar ou criar conta'}</button></div><button className="danger-text" onClick={()=>{if(confirm('Apagar todos os dados locais do Storyverse neste navegador?')){localStorage.removeItem('storyverse-data');setData({worlds:[]});notify('Dados locais apagados.')}}}><Trash2 size={15}/> Apagar todos os dados locais</button></section>}
    </main>

    {modal && <Modal title={modal==='world'?'Criar universo':modal==='story'?'Nova história':modal==='character'?'Adicionar personagem':modal==='location'?'Adicionar local':modal==='rules'?'Regras do universo':'Conta Storyverse'} onClose={()=>setModal(null)}>
      {modal==='world' && <EntityForm fields={[['name','Nome do universo','Ex.: Reino das Cinzas'],['genre','Gênero','Fantasia, ficção científica, terror...'],['description','Descrição','Qual é a essência deste mundo?','textarea']]} submit="Criar universo" onSubmit={createWorld}/>}
      {modal==='story' && <EntityForm fields={[['title','Título da história','Ex.: O último guardião'],['summary','Sinopse','Sobre o que será esta história?','textarea']]} submit="Criar história" onSubmit={createStory}/>}
      {modal==='character' && <EntityForm fields={[['name','Nome do personagem','Nome'],['role','Papel na história','Protagonista, antagonista, aliado...'],['description','Descrição','Personalidade, aparência, passado...','textarea']]} submit="Adicionar personagem" onSubmit={createCharacter}/>}
      {modal==='location' && <EntityForm fields={[['name','Nome do local','Nome do lugar'],['description','Descrição','Como é este lugar?','textarea']]} submit="Adicionar local" onSubmit={createLocation}/>}
      {modal==='rules' && <div className="form-stack"><label>Regras e fatos deste universo<textarea defaultValue={world?.rules || ''} placeholder="Descreva as leis da magia, tecnologia, sociedade..." id="world-rules"/></label><button className="primary-btn full" onClick={()=>{updateWorld(w=>({...w,rules:document.getElementById('world-rules').value}));setModal(null);notify('Regras atualizadas!')}}>Salvar regras</button></div>}
      {modal==='auth' && <div className="form-stack"><p className="muted small-text">A autenticação exige configurar um projeto Supabase. Você pode continuar usando o modo local sem criar conta.</p><label>E-mail<input type="email" value={authEmail} onChange={e=>setAuthEmail(e.target.value)} placeholder="voce@email.com"/></label><label>Senha<input type="password" value={authPassword} onChange={e=>setAuthPassword(e.target.value)} placeholder="Mínimo de 6 caracteres"/></label><button className="primary-btn full" onClick={()=>auth('signin')}>Entrar</button><button className="outline-btn full" onClick={()=>auth('signup')}>Criar conta</button>{!supabase && <div className="inline-warning">Supabase ainda não configurado. Os dados continuam salvos neste dispositivo.</div>}</div>}
    </Modal>}
    {toast && <div className="toast"><Check size={16}/>{toast}</div>}
  </div>;
}

function Stat({icon:Icon,label,value}) { return <div className="stat-card"><div className="stat-icon"><Icon size={18}/></div><div><strong>{value}</strong><span>{label}</span></div></div>; }
function WorldCard({world,onClick}) { return <button className="world-card" onClick={onClick}><div className="world-card-art"><div className="art-moon"/><div className="art-mountain m1"/><div className="art-mountain m2"/><span className="world-genre">{world.genre}</span></div><div className="world-card-info"><h3>{world.name}</h3><p>{world.description || 'Um universo em construção.'}</p><div className="world-card-meta"><span><Users size={13}/> {world.characters.length} personagens</span><span><BookOpen size={13}/> {world.stories.length} histórias</span></div></div></button>; }
function Empty({icon:Icon,title,text,action,onAction}) { return <div className="empty-state"><div className="empty-icon"><Icon size={24}/></div><h3>{title}</h3><p>{text}</p>{action && <button className="outline-btn" onClick={onAction}>{action}</button>}</div>; }
function Modal({title,onClose,children}) { return <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)onClose()}}><div className="modal"><div className="modal-head"><h2>{title}</h2><button className="icon-btn" onClick={onClose}><X size={19}/></button></div>{children}</div></div>; }
function EntityForm({fields,submit,onSubmit}) {
  const [values,setValues] = useState({});
  return <form className="form-stack" onSubmit={e=>{e.preventDefault();if(values.name || values.title)onSubmit(values)}}>{fields.map(([key,label,placeholder,type])=><label key={key}>{label}{type==='textarea'?<textarea value={values[key]||''} onChange={e=>setValues(v=>({...v,[key]:e.target.value}))} placeholder={placeholder}/>:<input required={key==='name'||key==='title'} value={values[key]||''} onChange={e=>setValues(v=>({...v,[key]:e.target.value}))} placeholder={placeholder}/>}</label>)}<button className="primary-btn full" type="submit"><Plus size={16}/>{submit}</button></form>;
}
