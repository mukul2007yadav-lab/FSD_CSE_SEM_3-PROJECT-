import { useCallback, useEffect, useMemo, useState } from "react";
import { BookOpen, CheckCircle2, Circle, Clock3, Plus, Search, Trash2, LogOut, CalendarDays, AlertCircle, X } from "lucide-react";
import { apiRequest, useAuth } from "../context/AuthContext";

const initialTask = { title: "", subject: "", dueDate: "", priority: "medium" };

function formatDate(value) {
  if (!value) return "No due date";
  return new Date(value).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

function isOverdue(task) {
  if (!task.dueDate || task.status === "completed") return false;
  const due = new Date(task.dueDate);
  const today = new Date();
  due.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);
  return due < today;
}

export default function DashboardPage() {
  const { user, setUser, logout } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [summary, setSummary] = useState({ total: 0, completed: 0, pending: 0, inProgress: 0, overdue: 0 });
  const [taskForm, setTaskForm] = useState(initialTask);
  const [subjectName, setSubjectName] = useState("");
  const [subjectColor, setSubjectColor] = useState("#64748b");
  const [filter, setFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [sortBy, setSortBy] = useState("dueDate");
  const [search, setSearch] = useState("");
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [editForm, setEditForm] = useState({ title: "", description: "", subject: "", dueDate: "", priority: "medium", status: "pending" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    setError("");
    try {
      const [taskData, subjectData, summaryData] = await Promise.all([
        apiRequest("/tasks"),
        apiRequest("/subjects"),
        apiRequest("/tasks/summary")
      ]);
      setTasks(taskData.tasks);
      setSubjects(subjectData.subjects);
      setSummary(summaryData.summary);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [me, taskData, subjectData, summaryData] = await Promise.all([
          apiRequest("/auth/me"),
          apiRequest("/tasks"),
          apiRequest("/subjects"),
          apiRequest("/tasks/summary")
        ]);
        if (!active) return;
        setUser(me.user);
        setTasks(taskData.tasks);
        setSubjects(subjectData.subjects);
        setSummary(summaryData.summary);
      } catch (requestError) {
        if (active) setError(requestError.message);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => { active = false; };
  }, [setUser]);

  const visibleTasks = useMemo(() => {
    const filtered = tasks.filter((task) => {
      const matchesFilter = filter === "all" || task.status === filter;
      const matchesPriority = priorityFilter === "all" || task.priority === priorityFilter;
      const matchesSearch = task.title.toLowerCase().includes(search.toLowerCase());
      return matchesFilter && matchesPriority && matchesSearch;
    });

    const priorityRank = { high: 0, medium: 1, low: 2 };
    return filtered.sort((a, b) => {
      if (sortBy === "priority") return priorityRank[a.priority] - priorityRank[b.priority];
      if (sortBy === "newest") return new Date(b.createdAt) - new Date(a.createdAt);
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return new Date(a.dueDate) - new Date(b.dueDate);
    });
  }, [tasks, filter, priorityFilter, search, sortBy]);

  const completionRate = summary.total
    ? Math.round((summary.completed / summary.total) * 100)
    : 0;

  async function createTask(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await apiRequest("/tasks", {
        method: "POST",
        body: JSON.stringify({
          ...taskForm,
          subject: taskForm.subject || null,
          dueDate: taskForm.dueDate || null
        })
      });
      setTaskForm(initialTask);
      setShowTaskForm(false);
      await loadDashboard();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  async function createSubject(event) {
    event.preventDefault();
    if (!subjectName.trim()) return;
    setSaving(true);
    setError("");
    try {
      await apiRequest("/subjects", {
        method: "POST",
        body: JSON.stringify({ name: subjectName.trim(), color: subjectColor })
      });
      setSubjectName("");
      await loadDashboard();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  async function renameSubject(subject) {
    const nextName = window.prompt("Rename subject", subject.name);
    if (nextName === null || !nextName.trim() || nextName.trim() === subject.name) return;
    try {
      await apiRequest(`/subjects/${subject._id}`, {
        method: "PATCH",
        body: JSON.stringify({ name: nextName.trim() })
      });
      await loadDashboard();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function removeSubject(subject) {
    if (!window.confirm(`Delete "${subject.name}"? Its tasks will be kept without a subject.`)) return;
    try {
      await apiRequest(`/subjects/${subject._id}`, { method: "DELETE" });
      await loadDashboard();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  function openEditTask(task) {
    setEditingTask(task);
    setEditForm({
      title: task.title || "",
      description: task.description || "",
      subject: task.subject?._id || "",
      dueDate: task.dueDate ? new Date(task.dueDate).toISOString().slice(0, 10) : "",
      priority: task.priority || "medium",
      status: task.status || "pending"
    });
  }

  async function saveTaskEdit(event) {
    event.preventDefault();
    if (!editingTask) return;
    setSaving(true);
    setError("");
    try {
      await apiRequest(`/tasks/${editingTask._id}`, {
        method: "PATCH",
        body: JSON.stringify({
          ...editForm,
          subject: editForm.subject || null,
          dueDate: editForm.dueDate || null
        })
      });
      setEditingTask(null);
      await loadDashboard();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  async function updateTask(task, updates) {
    setError("");
    try {
      await apiRequest(`/tasks/${task._id}`, {
        method: "PATCH",
        body: JSON.stringify(updates)
      });
      await loadDashboard();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function deleteTask(taskId) {
    if (!window.confirm("Delete this study task?")) return;
    try {
      await apiRequest(`/tasks/${taskId}`, { method: "DELETE" });
      await loadDashboard();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="sidebar-brand" href="/dashboard"><span className="brand-mark"><BookOpen size={20} /></span><span>studyflow</span></a>
        <div className="sidebar-section-label">WORKSPACE</div>
        <div className="sidebar-link active"><span className="sidebar-link-icon">▦</span> Overview</div>
        <div className="sidebar-section-label subject-label">YOUR SUBJECTS</div>
        <div className="subject-list">
          {subjects.map((subject) => <div className="subject-item" key={subject._id}><span className="subject-dot" style={{ background: subject.color }} /><span className="subject-name">{subject.name}</span><span className="subject-actions"><button type="button" onClick={() => renameSubject(subject)} title={`Rename ${subject.name}`} aria-label={`Rename ${subject.name}`}>✎</button><button type="button" onClick={() => removeSubject(subject)} title={`Delete ${subject.name}`} aria-label={`Delete ${subject.name}`}>×</button></span></div>)}
          {!subjects.length && <p className="sidebar-empty">Your subjects will appear here.</p>}
        </div>
        <form className="add-subject-form" onSubmit={createSubject}>
          <input aria-label="New subject name" placeholder="+ Add a subject" value={subjectName} onChange={(event) => setSubjectName(event.target.value)} maxLength="50" />
          <div className="subject-create-row">
            <select aria-label="Subject color" value={subjectColor} onChange={(event) => setSubjectColor(event.target.value)}>
              <option value="#64748b">Slate</option><option value="#6857d9">Purple</option><option value="#3b82f6">Blue</option><option value="#16a34a">Green</option><option value="#e59a36">Amber</option><option value="#e45d77">Pink</option>
            </select>
            <button type="submit" disabled={saving || !subjectName.trim()} aria-label="Create subject">+</button>
          </div>
        </form>
        <div className="sidebar-bottom">
          <div className="user-avatar">{(user?.name || "S").slice(0, 1).toUpperCase()}</div>
          <div className="user-details"><strong>{user?.name || "Student"}</strong><small>{user?.email || "Your account"}</small></div>
          <button className="icon-button logout-button" onClick={logout} title="Sign out" aria-label="Sign out"><LogOut size={17} /></button>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-header">
          <div><p className="eyebrow">STUDENT WORKSPACE</p><h1>Your overview</h1><p className="dashboard-subtitle">A clear view of what matters next.</p></div>
          <button className="button button-primary add-task-button" onClick={() => setShowTaskForm(true)}><Plus size={17} /> New task</button>
        </header>

        {error && <div className="dashboard-error" role="alert"><AlertCircle size={17} />{error}<button onClick={() => setError("")} aria-label="Dismiss error"><X size={16} /></button></div>}

        <section className="stats-grid">
          <article className="stat-card"><span className="stat-icon stat-purple"><BookOpen size={18} /></span><span className="stat-label">Total tasks</span><strong>{summary.total}</strong><small>Across all subjects</small></article>
          <article className="stat-card"><span className="stat-icon stat-green"><CheckCircle2 size={18} /></span><span className="stat-label">Completed</span><strong>{summary.completed}</strong><small>Tasks finished</small></article>
          <article className="stat-card"><span className="stat-icon stat-blue"><Clock3 size={18} /></span><span className="stat-label">In progress</span><strong>{summary.inProgress}</strong><small>Currently underway</small></article>
          <article className="stat-card"><span className="stat-icon stat-orange"><AlertCircle size={18} /></span><span className="stat-label">Overdue</span><strong>{summary.overdue}</strong><small>Need your attention</small></article>
        </section>

        <section className="completion-card">
          <div className="completion-copy"><strong>Overall progress</strong><span>{completionRate}% completed</span></div>
          <div className="completion-track"><span style={{ width: `${completionRate}%` }} /></div>
          <p>{summary.completed} of {summary.total} tasks completed. Keep building your momentum.</p>
        </section>

        <section className="tasks-panel">
          <div className="panel-heading"><div><h2>Your tasks</h2><p>Keep moving forward, one task at a time.</p></div><div className="task-count">{visibleTasks.length} tasks</div></div>
          <div className="task-toolbar">
            <div className="task-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search tasks..." /></div>
            <div className="filter-controls">
              <div className="filter-tabs">
                {["all", "pending", "in-progress", "completed"].map((value) => <button key={value} className={filter === value ? "filter-tab selected" : "filter-tab"} onClick={() => setFilter(value)}>{value === "all" ? "All" : value === "in-progress" ? "In progress" : value[0].toUpperCase() + value.slice(1)}</button>)}
              </div>
              <select className="priority-filter" value={priorityFilter} onChange={(event) => setPriorityFilter(event.target.value)} aria-label="Filter by priority">
                <option value="all">All priorities</option><option value="high">High priority</option><option value="medium">Medium priority</option><option value="low">Low priority</option>
              </select>
              <select className="priority-filter" value={sortBy} onChange={(event) => setSortBy(event.target.value)} aria-label="Sort tasks">
                <option value="dueDate">Due date</option><option value="priority">Priority</option><option value="newest">Newest</option>
              </select>
            </div>
          </div>

          {showTaskForm && (
            <form className="task-create-form" onSubmit={createTask}>
              <div className="task-form-title"><strong>Create a study task</strong><button type="button" className="icon-button" onClick={() => setShowTaskForm(false)} aria-label="Close form"><X size={17} /></button></div>
              <input className="task-title-input" placeholder="What do you need to study?" value={taskForm.title} onChange={(event) => setTaskForm({ ...taskForm, title: event.target.value })} minLength="2" maxLength="120" required />
              <div className="task-form-row">
                <select value={taskForm.subject} onChange={(event) => setTaskForm({ ...taskForm, subject: event.target.value })}><option value="">No subject</option>{subjects.map((subject) => <option value={subject._id} key={subject._id}>{subject.name}</option>)}</select>
                <input type="date" value={taskForm.dueDate} onChange={(event) => setTaskForm({ ...taskForm, dueDate: event.target.value })} />
                <select value={taskForm.priority} onChange={(event) => setTaskForm({ ...taskForm, priority: event.target.value })}><option value="low">Low priority</option><option value="medium">Medium priority</option><option value="high">High priority</option></select>
                <button className="button button-primary" disabled={saving}>{saving ? "Saving..." : "Add task"}</button>
              </div>
            </form>
          )}

          {editingTask && (
            <form className="task-create-form edit-task-form" onSubmit={saveTaskEdit}>
              <div className="task-form-title"><strong>Edit study task</strong><button type="button" className="icon-button" onClick={() => setEditingTask(null)} aria-label="Close edit form"><X size={17} /></button></div>
              <input className="task-title-input" placeholder="Task title" value={editForm.title} onChange={(event) => setEditForm({ ...editForm, title: event.target.value })} minLength="2" maxLength="120" required />
              <textarea className="task-description-input" placeholder="Add a short description (optional)" value={editForm.description} onChange={(event) => setEditForm({ ...editForm, description: event.target.value })} maxLength="1000" />
              <div className="task-form-row">
                <select value={editForm.subject} onChange={(event) => setEditForm({ ...editForm, subject: event.target.value })}><option value="">No subject</option>{subjects.map((subject) => <option value={subject._id} key={subject._id}>{subject.name}</option>)}</select>
                <input type="date" value={editForm.dueDate} onChange={(event) => setEditForm({ ...editForm, dueDate: event.target.value })} />
                <select value={editForm.priority} onChange={(event) => setEditForm({ ...editForm, priority: event.target.value })}><option value="low">Low priority</option><option value="medium">Medium priority</option><option value="high">High priority</option></select>
                <select value={editForm.status} onChange={(event) => setEditForm({ ...editForm, status: event.target.value })}><option value="pending">Pending</option><option value="in-progress">In progress</option><option value="completed">Completed</option></select>
                <button className="button button-primary" disabled={saving}>{saving ? "Saving..." : "Save changes"}</button>
              </div>
            </form>
          )}

          {loading ? <div className="empty-state">Loading your workspace...</div> : visibleTasks.length ? (
            <div className="task-list">
              {visibleTasks.map((task) => (
                <article className={task.status === "completed" ? "task-row task-done" : isOverdue(task) ? "task-row task-overdue" : "task-row"} key={task._id}>
                  <button className="task-status-button" onClick={() => updateTask(task, { status: task.status === "completed" ? "pending" : "completed" })} aria-label={task.status === "completed" ? "Mark task pending" : "Mark task completed"}>
                    {task.status === "completed" ? <CheckCircle2 size={21} /> : <Circle size={21} />}
                  </button>
                  <div className="task-row-content"><strong>{task.title}</strong>{task.description && <p className="task-description-preview">{task.description}</p>}<div className="task-meta"><span>{task.subject?.name || "Unassigned"}</span><span className="meta-separator">·</span><span className={isOverdue(task) ? "due-date overdue-label" : "due-date"}><CalendarDays size={12} />{isOverdue(task) ? "Overdue · " : ""}{formatDate(task.dueDate)}</span></div></div>
                  <span className={`priority-pill priority-${task.priority}`}>{task.priority}</span>
                  <select className="status-select" value={task.status} onChange={(event) => updateTask(task, { status: event.target.value })} aria-label={`Status for ${task.title}`}><option value="pending">Pending</option><option value="in-progress">In progress</option><option value="completed">Completed</option></select>
                  <button className="icon-button edit-task" onClick={() => openEditTask(task)} title="Edit task" aria-label={`Edit ${task.title}`}>✎</button>
                  <button className="icon-button delete-task" onClick={() => deleteTask(task._id)} title="Delete task" aria-label={`Delete ${task.title}`}><Trash2 size={16} /></button>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-state"><div className="empty-icon"><CheckCircle2 size={24} /></div><strong>{search || filter !== "all" || priorityFilter !== "all" ? "No matching tasks" : "A fresh start."}</strong><p>{search || filter !== "all" ? "Try changing your search or filter." : "Add your first task and make a plan for today."}</p>{!search && filter === "all" && priorityFilter === "all" && tasks.length === 0 && <button className="button button-primary" onClick={() => setShowTaskForm(true)}><Plus size={16} /> Create your first task</button>}</div>
          )}
        </section>
        <footer className="dashboard-footer">StudyFlow · Make progress at your own pace.</footer>
      </main>
    </div>
  );
}
