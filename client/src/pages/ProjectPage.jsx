import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, sendJson } from '../api.js';

const sections = {
  tasks: { title: 'Tasks', endpoint: 'tasks', states: ['todo', 'in-progress', 'done'] },
  bugs: { title: 'Bugs', endpoint: 'bugs', states: ['open', 'in-progress', 'resolved', 'closed'] },
};

function WorkSection({ projectId, type, setError }) {
  const section = sections[type];
  const [items, setItems] = useState([]);
  const [editingId, setEditingId] = useState('');

  const load = useCallback(async () => {
    try {
      const result = await api(`/api/projects/${projectId}/${section.endpoint}`);
      setItems(result.items);
    } catch (error) {
      setError(error.message);
    }
  }, [projectId, section.endpoint, setError]);

  useEffect(() => { load(); }, [load]);

  async function create(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const details = Object.fromEntries(new FormData(form).entries());
    try {
      await api(`/api/projects/${projectId}/${section.endpoint}`, sendJson('POST', details));
      form.reset();
      await load();
    } catch (error) {
      setError(error.message);
    }
  }

  async function saveEdit(event, item) {
    event.preventDefault();
    const details = Object.fromEntries(new FormData(event.currentTarget).entries());
    try {
      await api(`/api/${type}/${item._id}`, sendJson('PATCH', details));
      setEditingId('');
      await load();
    } catch (error) {
      setError(error.message);
    }
  }

  async function update(item, patch) {
    try {
      await api(`/api/${type}/${item._id}`, sendJson('PATCH', patch));
      await load();
    } catch (error) {
      setError(error.message);
    }
  }

  async function remove(item) {
    try {
      await api(`/api/${type}/${item._id}`, { method: 'DELETE' });
      await load();
    } catch (error) {
      setError(error.message);
    }
  }

  return (
    <section className="work-section">
      <div className="section-heading"><h2>{section.title}</h2><span className="count-pill">{items.length}</span></div>
      <form className="work-create" onSubmit={create}>
        <input aria-label={`${section.title} title`} name="title" placeholder={`Add a ${type === 'bug' ? 'bug' : 'task'}…`} required maxLength="200" />
        <input aria-label={`${section.title} description`} name="description" placeholder="Description (optional)" maxLength="5000" />
        <label>Priority
          <select name="priority" defaultValue="medium">
            {['low', 'medium', 'high'].map((priority) => <option key={priority} value={priority}>{priority}</option>)}
          </select>
        </label>
        {type === 'bugs' && <label>Severity
          <select name="severity" defaultValue="medium">
            {['low', 'medium', 'high', 'critical'].map((severity) => <option key={severity} value={severity}>{severity}</option>)}
          </select>
        </label>}
        <button className="button button-primary">Add</button>
      </form>
      {items.length === 0 ? <p className="muted">Nothing here yet. Add the first {type === 'bug' ? 'bug' : 'task'} above.</p> : (
        <ul className="work-list">
          {items.map((item) => (
            <li className="work-item" key={item._id}>
              {editingId === item._id ? (
                <form className="work-edit" onSubmit={(event) => saveEdit(event, item)}>
                  <label>Title<input name="title" defaultValue={item.title} required maxLength="200" /></label>
                  <label>Description<textarea name="description" defaultValue={item.description} maxLength="5000" /></label>
                  <label>Priority
                    <select name="priority" defaultValue={item.priority}>
                      {['low', 'medium', 'high'].map((priority) => <option key={priority} value={priority}>{priority}</option>)}
                    </select>
                  </label>
                  {type === 'bugs' && <label>Severity
                    <select name="severity" defaultValue={item.severity}>
                      {['low', 'medium', 'high', 'critical'].map((severity) => <option key={severity} value={severity}>{severity}</option>)}
                    </select>
                  </label>}
                  <div className="button-row">
                    <button className="button button-primary">Save</button>
                    <button className="button button-quiet" type="button" onClick={() => setEditingId('')}>Cancel</button>
                  </div>
                </form>
              ) : (
                <div><strong>{item.title}</strong><p className="muted">{item.description || 'No description'}</p></div>
              )}
              <select aria-label={`${item.title} status`} value={item.status} onChange={(event) => update(item, { status: event.target.value })}>
                {section.states.map((state) => <option key={state} value={state}>{state.replace('-', ' ')}</option>)}
              </select>
              <span className={`priority priority-${item.priority}`}>{item.priority}</span>
              <button className="button button-quiet" onClick={() => setEditingId(item._id)}>Edit</button>
              <button className="button button-danger" onClick={() => remove(item)}>Delete</button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default function ProjectPage() {
  const { projectId } = useParams();
  const [project, setProject] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const loadProject = useCallback(async () => {
    try {
      const result = await api(`/api/projects/${projectId}`);
      setProject(result.project);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => { loadProject(); }, [loadProject]);

  if (loading) return <main className="page-shell"><p role="status">Loading project…</p></main>;
  if (!project) return <main className="page-shell"><p className="alert" role="alert">{error || 'Project not found'}</p><Link to="/">Back to projects</Link></main>;

  return (
    <main className="page-shell">
      <Link className="back-link" to="/">← All projects</Link>
      <div className="page-heading"><div><span className="eyebrow">PROJECT WORKSPACE</span><h1>{project.name}</h1><p className="muted">{project.description}</p></div></div>
      {error && <p className="alert" role="alert">{error}</p>}
      <div className="work-grid">
        <WorkSection projectId={projectId} type="tasks" setError={setError} />
        <WorkSection projectId={projectId} type="bugs" setError={setError} />
      </div>
    </main>
  );
}
