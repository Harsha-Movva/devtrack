import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, sendJson } from '../api.js';

export default function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState('');

  const loadProjects = useCallback(async () => {
    try {
      const result = await api('/api/projects');
      setProjects(result.items);
    } catch (requestError) {
      setError(requestError.message);
    }
  }, []);

  useEffect(() => { loadProjects(); }, [loadProjects]);

  async function createProject(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const details = Object.fromEntries(new FormData(form).entries());
    try {
      await api('/api/projects', sendJson('POST', details));
      form.reset();
      await loadProjects();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function updateProject(event, id) {
    event.preventDefault();
    const details = Object.fromEntries(new FormData(event.currentTarget).entries());
    try {
      await api(`/api/projects/${id}`, sendJson('PATCH', details));
      setEditing('');
      await loadProjects();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function deleteProject(id) {
    if (!window.confirm('Delete this project and its workspace?')) return;
    try {
      await api(`/api/projects/${id}`, { method: 'DELETE' });
      await loadProjects();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <main className="page-shell">
      <div className="page-heading">
        <div><span className="eyebrow">OVERVIEW</span><h1>Your projects</h1></div>
        <span className="count-pill">{projects.length} projects</span>
      </div>
      {error && <p className="alert" role="alert">{error}</p>}
      <section className="project-grid">
        {projects.map((project) => (
          <article className="panel project-card" key={project._id}>
            {editing === project._id ? (
              <form className="stack" onSubmit={(event) => updateProject(event, project._id)}>
                <label>Name<input name="name" defaultValue={project.name} required maxLength="120" /></label>
                <label>Description<textarea name="description" defaultValue={project.description} maxLength="2000" /></label>
                <div className="button-row">
                  <button className="button button-primary">Save</button>
                  <button className="button button-quiet" type="button" onClick={() => setEditing('')}>Cancel</button>
                </div>
              </form>
            ) : (
              <>
                <span className="project-icon">{project.name.slice(0, 1).toUpperCase()}</span>
                <h2><Link to={`/projects/${project._id}`}>{project.name}</Link></h2>
                <p className="muted">{project.description || 'No description yet.'}</p>
                <div className="button-row">
                  <Link className="button button-secondary" to={`/projects/${project._id}`}>Open project</Link>
                  <button className="button button-quiet" onClick={() => setEditing(project._id)}>Edit</button>
                  <button className="button button-danger" onClick={() => deleteProject(project._id)}>Delete</button>
                </div>
              </>
            )}
          </article>
        ))}
        {projects.length === 0 && <div className="empty-state"><h2>No projects yet</h2><p>Create a project to start tracking work.</p></div>}
      </section>
      <section className="panel create-project">
        <h2>Create a project</h2>
        <form className="form-grid" onSubmit={createProject}>
          <label>Project name<input name="name" required maxLength="120" placeholder="e.g. Mobile app" /></label>
          <label>Description<input name="description" maxLength="2000" placeholder="What are you building?" /></label>
          <button className="button button-primary">Add project</button>
        </form>
      </section>
    </main>
  );
}
