import { useEffect, useState } from 'react';

const COLORS = {
  JavaScript: '#f1e05a', TypeScript: '#3178c6', HTML: '#e34c26', CSS: '#7d5bd6',
  Python: '#3572A5', Java: '#b07219', C: '#555555', 'C++': '#f34b7d', Shell: '#89e051',
};
const dot = (lang) => COLORS[lang] || '#ff8fb8';
const fmt = (iso) =>
  new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

export default function App() {
  const [input, setInput] = useState('');
  const [query, setQuery] = useState(null);
  const [state, setState] = useState({ status: 'idle' });
  const [language, setLanguage] = useState('All');

  useEffect(() => {
    if (!query) return;
    const controller = new AbortController();
    setState({ status: 'loading' });
    setLanguage('All');

    async function load() {
      try {
        const res = await fetch(
          `https://api.github.com/users/${encodeURIComponent(query.name)}/repos?per_page=10&sort=updated`,
          { signal: controller.signal }
        );
        if (res.status === 404) throw new Error(`There is no GitHub user called “${query.name}” (404).`);
        if (res.status === 403 || res.status === 429) throw new Error('GitHub’s request limit was reached. Try again later.');
        if (!res.ok) throw new Error(`Request failed (HTTP ${res.status}).`);
        setState({ status: 'ready', repos: await res.json(), name: query.name });
      } catch (err) {
        if (err.name === 'AbortError') return;
        setState({
          status: 'error',
          message: err instanceof TypeError ? 'Network problem: check your connection.' : err.message,
        });
      }
    }
    load();
    return () => controller.abort(); // a newer search cancels the older one
  }, [query]);

  const search = (e) => {
    e.preventDefault();
    const name = input.trim();
    if (name) setQuery({ name }); // new object, so the same name can be searched again
  };

  const repos = state.repos || [];
  const languages = [...new Set(repos.map((r) => r.language).filter(Boolean))].sort();
  const shown = repos.filter((r) => language === 'All' || r.language === language);

  return (
    <main className="page">
      <section className="win">
        <div className="win-bar">
          <span>✦ git-explorer.exe</span>
          <span className="win-btns" aria-hidden="true"><i>_</i><i>□</i><i>x</i></span>
        </div>
        <div className="win-body">
          <h1>Repository Explorer</h1>
          <p>Type a GitHub username to see their 10 most recently updated repositories.</p>
          <form className="search" onSubmit={search}>
            <label className="sr" htmlFor="user">GitHub username</label>
            <input id="user" value={input} onChange={(e) => setInput(e.target.value)} placeholder="e.g. ps8023724-sys" autoComplete="off" />
            <button className="btn" type="submit">Search</button>
          </form>

          <div aria-live="polite">
            {state.status === 'idle' && <p className="hint">✦ Try “ps8023724-sys”, “gaearon” or your own username.</p>}
            {state.status === 'error' && <p className="error" role="alert">⚠ {state.message}</p>}
            {state.status === 'ready' && repos.length === 0 && <p className="hint">{state.name} has no public repositories yet.</p>}
          </div>

          {state.status === 'ready' && repos.length > 0 && (
            <div className="toolbar">
              <p className="count"><b>{shown.length}</b> of {repos.length} repos by <b>@{state.name}</b></p>
              <label className="lang">
                Language
                <select value={language} onChange={(e) => setLanguage(e.target.value)}>
                  <option value="All">All languages</option>
                  {languages.map((l) => <option key={l} value={l}>{l}</option>)}
                </select>
              </label>
            </div>
          )}
        </div>
      </section>

      {state.status === 'loading' && (
        <div className="grid" aria-busy="true">
          <p className="loading"><span className="spinner" aria-hidden="true" />Loading repositories…</p>
          {Array.from({ length: 6 }, (_, i) => <div key={i} className="repo skeleton" />)}
        </div>
      )}

      {state.status === 'ready' && (
        <div className="grid">
          {shown.map((r) => (
            <a key={r.id} className="repo" href={r.html_url} target="_blank" rel="noopener noreferrer">
              <h2>{r.name}<span aria-hidden="true"> ↗</span></h2>
              <p>{r.description || 'No description yet.'}</p>
              <div className="meta">
                <span className="lang-badge">
                  <i className="dot" style={{ background: dot(r.language) }} />
                  {r.language || 'No language'}
                </span>
                <span>★ {r.stargazers_count}</span>
                <span>Updated {fmt(r.updated_at)}</span>
              </div>
            </a>
          ))}
        </div>
      )}
    </main>
  );
}