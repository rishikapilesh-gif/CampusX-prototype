import React, { useCallback, useEffect, useState } from 'react';
import { Calendar, Check, Edit2, Flag, Plus, Search, Trash2, Users, X } from 'lucide-react';
import { apiRequest, ApiError } from '../lib/api';
import { ProjectItem } from '../types';
import { PROJECT_CATEGORIES, SKILLS_LIST } from '../constants/domain';
import { Avatar, ConfirmDialog, EmptyState, Modal, SkeletonBlock } from '../components/ui/Common';
import { useToast } from '../context/ToastContext';

interface IncomingApp {
  id: string;
  projectId: string;
  projectTitle: string;
  applicantId: string;
  applicantName: string;
  applicantDepartment: string;
  applicantSkills: string[];
  applicantHue: number;
  roleName: string;
  message: string;
  status: 'Pending' | 'Accepted' | 'Rejected' | 'Waitlisted';
  createdAt: string;
}

interface MyApp {
  id: string;
  projectId: string;
  projectTitle: string;
  roleName: string;
  message: string;
  status: 'Pending' | 'Accepted' | 'Rejected' | 'Waitlisted';
  createdAt: string;
}

export const CollaborationHubPage: React.FC = () => {
  const { addToast } = useToast();

  const [tab, setTab] = useState<'browse' | 'mine' | 'applications'>('browse');
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [incomingApps, setIncomingApps] = useState<IncomingApp[]>([]);
  const [myApps, setMyApps] = useState<MyApp[]>([]);
  const [loading, setLoading] = useState(true);

  const [q, setQ] = useState('');
  const [skillFilter, setSkillFilter] = useState('');
  const [catFilter, setCatFilter] = useState('');

  // Create / Edit Project Modal
  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [problemStatement, setProblemStatement] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<string>(PROJECT_CATEGORIES[0]);
  const [deadline, setDeadline] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 30);
    return d.toISOString().slice(0, 10);
  });
  const [requiredSkills, setRequiredSkills] = useState<string[]>([]);
  const [roles, setRoles] = useState<{ name: string; requiredCount: number; skillsText: string }[]>([
    { name: 'Frontend Developer', requiredCount: 1, skillsText: 'React, HTML/CSS' },
  ]);

  // Apply Modal
  const [applyTarget, setApplyTarget] = useState<{ project: ProjectItem; roleName: string } | null>(null);
  const [applyMessage, setApplyMessage] = useState('');

  // Delete Confirm
  const [deleteTarget, setDeleteTarget] = useState<ProjectItem | null>(null);

  const loadProjects = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ q, skill: skillFilter, category: catFilter });
      const res = await apiRequest<{
        projects: ProjectItem[];
        incomingApplications: IncomingApp[];
        myApplications: MyApp[];
      }>(`/projects?${params.toString()}`);
      setProjects(res.projects);
      setIncomingApps(res.incomingApplications);
      setMyApps(res.myApplications);
    } catch (err) {
      addToast(err instanceof ApiError ? err.message : 'Failed to load projects.', 'error');
    } finally {
      setLoading(false);
    }
  }, [q, skillFilter, catFilter, addToast]);

  useEffect(() => {
    const timer = setTimeout(loadProjects, 180);
    return () => clearTimeout(timer);
  }, [loadProjects]);

  const openCreateModal = () => {
    setEditingId(null);
    setTitle('');
    setProblemStatement('');
    setDescription('');
    setCategory(PROJECT_CATEGORIES[0]);
    const d = new Date();
    d.setDate(d.getDate() + 30);
    setDeadline(d.toISOString().slice(0, 10));
    setRequiredSkills([]);
    setRoles([{ name: '', requiredCount: 1, skillsText: '' }]);
    setProjectModalOpen(true);
  };

  const openEditModal = (proj: ProjectItem) => {
    setEditingId(proj.id);
    setTitle(proj.title);
    setProblemStatement(proj.problemStatement);
    setDescription(proj.description);
    setCategory(proj.category);
    setDeadline(new Date(proj.deadline).toISOString().slice(0, 10));
    setRequiredSkills(proj.requiredSkills);
    setRoles(
      proj.roles.map((r) => ({
        name: r.name,
        requiredCount: r.requiredCount,
        skillsText: r.skills.join(', '),
      }))
    );
    setProjectModalOpen(true);
  };

  const saveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedRoles = roles
      .filter((r) => r.name.trim())
      .map((r) => ({
        name: r.name.trim(),
        requiredCount: Math.max(1, Number(r.requiredCount) || 1),
        skills: r.skillsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      }));

    if (cleanedRoles.length === 0) {
      addToast('Add at least one team role.', 'error');
      return;
    }

    const payload = {
      title,
      problemStatement,
      description,
      category,
      deadline,
      requiredSkills,
      roles: cleanedRoles,
    };

    try {
      if (editingId) {
        await apiRequest(`/projects/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        addToast('Project updated');
      } else {
        await apiRequest('/projects', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        addToast('Project created — students can now apply!');
        setTab('mine');
      }
      setProjectModalOpen(false);
      loadProjects();
    } catch (err) {
      addToast(err instanceof ApiError ? err.message : 'Failed to save project.', 'error');
    }
  };

  const handleDeleteProject = async () => {
    if (!deleteTarget) return;
    try {
      await apiRequest(`/projects/${deleteTarget.id}`, { method: 'DELETE' });
      addToast('Project deleted', 'info');
      setDeleteTarget(null);
      loadProjects();
    } catch (err) {
      addToast(err instanceof ApiError ? err.message : 'Failed to delete project.', 'error');
    }
  };

  const handleStatusChange = async (projectId: string, recruitmentStatus: string) => {
    try {
      await apiRequest(`/projects/${projectId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ recruitmentStatus }),
      });
      addToast(`Status updated to ${recruitmentStatus}`);
      loadProjects();
    } catch (err) {
      addToast(err instanceof ApiError ? err.message : 'Failed to update status.', 'error');
    }
  };

  const submitApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!applyTarget) return;
    try {
      await apiRequest(`/projects/${applyTarget.project.id}/apply`, {
        method: 'POST',
        body: JSON.stringify({
          roleName: applyTarget.roleName,
          message: applyMessage,
        }),
      });
      addToast('Application sent!');
      setApplyTarget(null);
      setApplyMessage('');
      loadProjects();
    } catch (err) {
      addToast(err instanceof ApiError ? err.message : 'Failed to submit application.', 'error');
    }
  };

  const updateApplicationStatus = async (
    appId: string,
    status: 'Accepted' | 'Rejected' | 'Waitlisted'
  ) => {
    try {
      await apiRequest(`/projects/applications/${appId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      addToast(`Application marked as ${status}`);
      loadProjects();
    } catch (err) {
      addToast(err instanceof ApiError ? err.message : 'Failed to update application.', 'error');
    }
  };

  const withdrawApplication = async (appId: string) => {
    try {
      await apiRequest(`/projects/applications/${appId}`, { method: 'DELETE' });
      addToast('Application withdrawn', 'info');
      loadProjects();
    } catch (err) {
      addToast(err instanceof ApiError ? err.message : 'Failed to withdraw application.', 'error');
    }
  };

  const removeMember = async (projectId: string, memberUserId: string) => {
    try {
      await apiRequest(`/projects/${projectId}/members/${memberUserId}`, { method: 'DELETE' });
      addToast('Team member removed', 'info');
      loadProjects();
    } catch (err) {
      addToast(err instanceof ApiError ? err.message : 'Failed to remove member.', 'error');
    }
  };

  const myProjects = projects.filter((p) => p.isOwner);
  const pendingIncomingCount = incomingApps.filter((a) => a.status === 'Pending').length;

  const renderProjectCard = (proj: ProjectItem) => (
    <div key={proj.id} className="cx-card p-5 flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-sky-500/15 text-sky-300">
          {proj.category}
        </span>
        <span
          className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
            proj.recruitmentStatus === 'Recruiting'
              ? 'bg-emerald-500/15 text-emerald-400'
              : proj.recruitmentStatus === 'In progress'
              ? 'bg-amber-500/15 text-amber-400'
              : 'bg-slate-500/20 text-slate-300'
          }`}
        >
          {proj.recruitmentStatus}
        </span>
      </div>

      <div>
        <h3 className="text-lg font-bold">{proj.title}</h3>
        <p className="text-xs mt-1" style={{ color: 'var(--cx-muted)' }}>
          <strong style={{ color: 'var(--cx-text)' }}>Problem:</strong> {proj.problemStatement}
        </p>
        <p className="text-xs mt-1.5 line-clamp-2" style={{ color: 'var(--cx-muted)' }}>
          {proj.description}
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {proj.requiredSkills.map((sk) => (
          <span
            key={sk}
            className="text-xs px-2.5 py-0.5 rounded-full"
            style={{ backgroundColor: 'var(--cx-card-secondary)', color: 'var(--cx-muted)' }}
          >
            {sk}
          </span>
        ))}
      </div>

      <div className="flex items-center gap-2 pt-1">
        <div className="flex -space-x-1.5">
          {proj.members.slice(0, 4).map((m) => (
            <Avatar key={m.userId} name={m.fullName} hue={m.avatarHue} size={28} />
          ))}
        </div>
        <span className="text-xs" style={{ color: 'var(--cx-muted)' }}>
          {proj.members.length} member{proj.members.length === 1 ? '' : 's'} · Led by {proj.ownerName}
        </span>
      </div>

      <div className="space-y-2 pt-2 border-t" style={{ borderColor: 'var(--cx-border)' }}>
        <div className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--cx-muted)' }}>
          Team Roles
        </div>
        {proj.roles.map((r) => (
          <div
            key={r.name}
            className="cx-card-flat p-2.5 flex items-center justify-between gap-2"
          >
            <div className="min-w-0">
              <div className="text-xs font-semibold">
                {r.name}{' '}
                <span style={{ color: 'var(--cx-muted)' }}>
                  ({r.openSlots} open / {r.requiredCount})
                </span>
              </div>
              {r.skills.length > 0 && (
                <div className="text-[11px] truncate" style={{ color: 'var(--cx-muted)' }}>
                  {r.skills.join(', ')}
                </div>
              )}
            </div>
            {!proj.isOwner &&
              (r.myApplicationStatus ? (
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-400">
                  {r.myApplicationStatus}
                </span>
              ) : proj.isMember ? (
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400">
                  On team
                </span>
              ) : r.openSlots > 0 && proj.recruitmentStatus !== 'Completed' ? (
                <button
                  type="button"
                  onClick={() => setApplyTarget({ project: proj, roleName: r.name })}
                  className="cx-btn-primary px-3 py-1 rounded-lg text-xs font-semibold shrink-0"
                >
                  Apply
                </button>
              ) : (
                <span className="text-[11px]" style={{ color: 'var(--cx-muted)' }}>
                  Filled
                </span>
              ))}
          </div>
        ))}
      </div>

      {proj.isOwner && proj.members.length > 1 && (
        <div className="space-y-1.5 pt-2 border-t" style={{ borderColor: 'var(--cx-border)' }}>
          <div className="text-[11px] font-bold uppercase" style={{ color: 'var(--cx-muted)' }}>
            Manage Members
          </div>
          {proj.members
            .filter((m) => m.userId !== proj.ownerId)
            .map((m) => (
              <div key={m.userId} className="flex items-center justify-between text-xs">
                <span>
                  {m.fullName} ({m.role})
                </span>
                <button
                  type="button"
                  onClick={() => removeMember(proj.id, m.userId)}
                  className="text-red-400 hover:underline"
                >
                  Remove
                </button>
              </div>
            ))}
        </div>
      )}

      <div className="mt-auto pt-3 border-t flex items-center justify-between gap-2" style={{ borderColor: 'var(--cx-border)' }}>
        <span className="text-xs inline-flex items-center gap-1" style={{ color: 'var(--cx-muted)' }}>
          <Calendar className="w-3.5 h-3.5" />
          Deadline{' '}
          {new Date(proj.deadline).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
          })}
        </span>

        {proj.isOwner && (
          <div className="flex items-center gap-2">
            <select
              value={proj.recruitmentStatus}
              onChange={(e) => handleStatusChange(proj.id, e.target.value)}
              aria-label="Project recruitment status"
              className="text-xs px-2 py-1 rounded-lg border"
              style={{
                borderColor: 'var(--cx-border)',
                backgroundColor: 'var(--cx-card-secondary)',
              }}
            >
              <option value="Recruiting">Recruiting</option>
              <option value="In progress">In progress</option>
              <option value="Completed">Completed</option>
            </select>
            <button
              type="button"
              onClick={() => openEditModal(proj)}
              aria-label="Edit project"
              className="p-1.5 rounded-lg border"
              style={{ borderColor: 'var(--cx-border)' }}
            >
              <Edit2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setDeleteTarget(proj)}
              aria-label="Delete project"
              className="p-1.5 rounded-lg border border-red-400/30 text-red-400"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Collaboration Hub</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--cx-muted)' }}>
            Find teammates across departments for hackathons, research, and student builds.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div
            role="tablist"
            className="inline-flex p-1 rounded-xl border"
            style={{
              borderColor: 'var(--cx-border)',
              backgroundColor: 'var(--cx-card-secondary)',
            }}
          >
            {[
              { key: 'browse', label: 'Browse', count: projects.length },
              { key: 'mine', label: 'My Projects', count: myProjects.length },
              { key: 'applications', label: 'Applications', count: pendingIncomingCount },
            ].map((t) => (
              <button
                key={t.key}
                type="button"
                role="tab"
                aria-selected={tab === t.key}
                onClick={() => setTab(t.key as typeof tab)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 ${
                  tab === t.key ? 'bg-[var(--cx-card)] shadow' : 'text-[var(--cx-muted)]'
                }`}
              >
                {t.label}
                {t.count > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-violet-500/20 text-violet-300">
                    {t.count}
                  </span>
                )}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="cx-btn-primary px-4 py-2 rounded-xl text-sm font-semibold inline-flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> New Project
          </button>
        </div>
      </div>

      {tab === 'browse' && (
        <div className="cx-card p-4 grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="relative">
            <Search
              className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2"
              style={{ color: 'var(--cx-muted)' }}
            />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search projects..."
              className="cx-input pl-10"
            />
          </div>
          <select
            value={skillFilter}
            onChange={(e) => setSkillFilter(e.target.value)}
            aria-label="Filter projects by skill"
            className="cx-input"
          >
            <option value="">All skills</option>
            {SKILLS_LIST.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            aria-label="Filter projects by category"
            className="cx-input"
          >
            <option value="">All categories</option>
            {PROJECT_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <SkeletonBlock className="h-72" />
          <SkeletonBlock className="h-72" />
        </div>
      ) : tab === 'browse' ? (
        projects.length === 0 ? (
          <div className="cx-card p-6">
            <EmptyState
              icon={Flag}
              title="No matching projects"
              description="Try different filters or launch your own project."
              action={
                <button
                  type="button"
                  onClick={openCreateModal}
                  className="cx-btn-primary px-4 py-2 rounded-xl text-sm font-semibold"
                >
                  Create Project
                </button>
              }
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {projects.map(renderProjectCard)}
          </div>
        )
      ) : tab === 'mine' ? (
        myProjects.length === 0 ? (
          <div className="cx-card p-6">
            <EmptyState
              icon={Flag}
              title="You haven’t created a project yet"
              description="Share a problem statement and open roles to recruit teammates."
              action={
                <button
                  type="button"
                  onClick={openCreateModal}
                  className="cx-btn-primary px-4 py-2 rounded-xl text-sm font-semibold"
                >
                  Create Project
                </button>
              }
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {myProjects.map(renderProjectCard)}
          </div>
        )
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="cx-card p-6 space-y-4">
            <h2 className="text-lg font-bold">Applications to My Projects ({incomingApps.length})</h2>
            {incomingApps.length === 0 ? (
              <EmptyState
                icon={Users}
                title="No incoming applications"
                description="Applicants who apply to your open project roles appear here."
              />
            ) : (
              <div className="space-y-3">
                {incomingApps.map((a) => (
                  <div key={a.id} className="cx-card-flat p-4 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <Avatar name={a.applicantName} hue={a.applicantHue} size={36} />
                        <div>
                          <div className="text-sm font-bold">{a.applicantName}</div>
                          <div className="text-xs" style={{ color: 'var(--cx-muted)' }}>
                            {a.projectTitle} · Role: <strong>{a.roleName}</strong>
                          </div>
                        </div>
                      </div>
                      <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-violet-500/20 text-violet-300">
                        {a.status}
                      </span>
                    </div>
                    <p className="text-xs" style={{ color: 'var(--cx-muted)' }}>
                      {a.message}
                    </p>
                    <div className="flex flex-wrap gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => updateApplicationStatus(a.id, 'Accepted')}
                        className="cx-btn-primary px-3 py-1 rounded-lg text-xs font-semibold inline-flex items-center gap-1"
                      >
                        <Check className="w-3.5 h-3.5" /> Accept
                      </button>
                      <button
                        type="button"
                        onClick={() => updateApplicationStatus(a.id, 'Waitlisted')}
                        className="px-3 py-1 rounded-lg border text-xs font-semibold"
                        style={{ borderColor: 'var(--cx-border)' }}
                      >
                        Waitlist
                      </button>
                      <button
                        type="button"
                        onClick={() => updateApplicationStatus(a.id, 'Rejected')}
                        className="px-3 py-1 rounded-lg border border-red-400/30 text-red-400 text-xs font-semibold inline-flex items-center gap-1"
                      >
                        <X className="w-3.5 h-3.5" /> Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="cx-card p-6 space-y-4">
            <h2 className="text-lg font-bold">My Applications ({myApps.length})</h2>
            {myApps.length === 0 ? (
              <EmptyState
                icon={Flag}
                title="No applications submitted"
                description="Browse recruiting projects and apply to an open role."
              />
            ) : (
              <div className="space-y-3">
                {myApps.map((a) => (
                  <div key={a.id} className="cx-card-flat p-4 flex items-start justify-between gap-3">
                    <div>
                      <div className="text-sm font-bold">{a.projectTitle}</div>
                      <div className="text-xs" style={{ color: 'var(--cx-muted)' }}>
                        Role: {a.roleName}
                      </div>
                      <p className="text-xs mt-1.5" style={{ color: 'var(--cx-muted)' }}>
                        {a.message}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-2 shrink-0">
                      <span
                        className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                          a.status === 'Accepted'
                            ? 'bg-emerald-500/15 text-emerald-400'
                            : a.status === 'Rejected'
                            ? 'bg-red-500/15 text-red-400'
                            : a.status === 'Waitlisted'
                            ? 'bg-sky-500/15 text-sky-400'
                            : 'bg-amber-500/15 text-amber-400'
                        }`}
                      >
                        {a.status}
                      </span>
                      {(a.status === 'Pending' || a.status === 'Waitlisted') && (
                        <button
                          type="button"
                          onClick={() => withdrawApplication(a.id)}
                          className="text-xs text-red-400 hover:underline"
                        >
                          Withdraw
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Create / Edit Project Modal */}
      <Modal
        open={projectModalOpen}
        title={editingId ? 'Edit Project' : 'Create Collaboration Project'}
        wide
        onClose={() => setProjectModalOpen(false)}
      >
        <form onSubmit={saveProject} className="space-y-4">
          <div>
            <label htmlFor="proj-title" className="block text-sm font-semibold mb-1">
              Project title
            </label>
            <input
              id="proj-title"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="cx-input"
            />
          </div>
          <div>
            <label htmlFor="proj-prob" className="block text-sm font-semibold mb-1">
              Problem statement
            </label>
            <textarea
              id="proj-prob"
              required
              rows={2}
              value={problemStatement}
              onChange={(e) => setProblemStatement(e.target.value)}
              className="cx-input"
            />
          </div>
          <div>
            <label htmlFor="proj-desc" className="block text-sm font-semibold mb-1">
              Description
            </label>
            <textarea
              id="proj-desc"
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="cx-input"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="proj-cat" className="block text-sm font-semibold mb-1">
                Category
              </label>
              <select
                id="proj-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="cx-input"
              >
                {PROJECT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="proj-dl" className="block text-sm font-semibold mb-1">
                Target deadline
              </label>
              <input
                id="proj-dl"
                type="date"
                required
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="cx-input"
              />
            </div>
          </div>

          <div>
            <span className="block text-sm font-semibold mb-1.5">Required skills</span>
            <div className="flex flex-wrap gap-1.5">
              {SKILLS_LIST.map((sk) => {
                const active = requiredSkills.includes(sk);
                return (
                  <button
                    key={sk}
                    type="button"
                    onClick={() =>
                      setRequiredSkills((prev) =>
                        prev.includes(sk) ? prev.filter((x) => x !== sk) : [...prev, sk]
                      )
                    }
                    className={`px-2.5 py-1 rounded-full text-xs border ${
                      active
                        ? 'bg-violet-500/20 border-violet-500 text-[var(--cx-text)]'
                        : 'border-[var(--cx-border)] text-[var(--cx-muted)]'
                    }`}
                  >
                    {sk}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold">Team Roles Needed</span>
              <button
                type="button"
                onClick={() =>
                  setRoles((r) => [...r, { name: '', requiredCount: 1, skillsText: '' }])
                }
                className="text-xs font-semibold cx-grad-text"
              >
                + Add role
              </button>
            </div>
            {roles.map((r, idx) => (
              <div key={idx} className="grid grid-cols-1 sm:grid-cols-6 gap-2">
                <input
                  placeholder="Role name (e.g. ML Engineer)"
                  value={r.name}
                  onChange={(e) => {
                    const copy = [...roles];
                    copy[idx].name = e.target.value;
                    setRoles(copy);
                  }}
                  className="cx-input sm:col-span-2"
                />
                <input
                  type="number"
                  min={1}
                  placeholder="Count"
                  value={r.requiredCount}
                  onChange={(e) => {
                    const copy = [...roles];
                    copy[idx].requiredCount = Number(e.target.value);
                    setRoles(copy);
                  }}
                  className="cx-input"
                />
                <input
                  placeholder="Skills (comma separated)"
                  value={r.skillsText}
                  onChange={(e) => {
                    const copy = [...roles];
                    copy[idx].skillsText = e.target.value;
                    setRoles(copy);
                  }}
                  className="cx-input sm:col-span-3"
                />
              </div>
            ))}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setProjectModalOpen(false)}
              className="px-4 py-2 rounded-xl border text-sm"
              style={{ borderColor: 'var(--cx-border)' }}
            >
              Cancel
            </button>
            <button type="submit" className="cx-btn-primary px-5 py-2 rounded-xl text-sm font-semibold">
              {editingId ? 'Save changes' : 'Publish project'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Apply Modal */}
      <Modal
        open={Boolean(applyTarget)}
        title={`Apply as ${applyTarget?.roleName || ''}`}
        onClose={() => setApplyTarget(null)}
      >
        <form onSubmit={submitApplication} className="space-y-4">
          <p className="text-xs" style={{ color: 'var(--cx-muted)' }}>
            Project: <strong>{applyTarget?.project.title}</strong>
          </p>
          <div>
            <label htmlFor="apply-msg" className="block text-sm font-semibold mb-1">
              Why are you a good fit for this role?
            </label>
            <textarea
              id="apply-msg"
              required
              rows={3}
              value={applyMessage}
              onChange={(e) => setApplyMessage(e.target.value)}
              placeholder="Share your relevant skills or motivation..."
              className="cx-input"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setApplyTarget(null)}
              className="px-4 py-2 rounded-xl border text-sm"
              style={{ borderColor: 'var(--cx-border)' }}
            >
              Cancel
            </button>
            <button type="submit" className="cx-btn-primary px-4 py-2 rounded-xl text-sm font-semibold">
              Send application
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete project?"
        message={`Delete "${deleteTarget?.title || ''}" and all its applications?`}
        confirmLabel="Delete"
        onConfirm={handleDeleteProject}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
