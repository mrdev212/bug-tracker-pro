import React, { useState, useContext, useEffect, useRef } from 'react';
import {
	LayoutDashboard, Trello, Bug, Users, Bell, Plus, Search, FileText,
	ChevronRight, LogOut, ShieldCheck, X, Edit3, Trash2, Layers, FileWarning, Target, Lock
} from 'lucide-react';

import Auth from './components/Auth';
import FeatureView from './components/FeatureView';
import TestCaseView from './components/TestCaseView';
import DefectLog from './components/DefectLog';
import { supabase } from './lib/supabase';
import { AppContext } from './context';
import { modalOverlayStyle, modalBoxStyle, inputStyle, selectStyle, textareaStyle, labelStyle } from './styles';
import { Severity, Status, TeamMember, User, BugTask, Feature, TestCase, DefectReport, Attachment, Project } from './types';

// --- Member Modal ---

const MemberModal = ({ member, onClose }: { member?: TeamMember; onClose: () => void }) => {
	const ctx = useContext(AppContext);
	const [name, setName] = useState(member?.name || '');
	const [email, setEmail] = useState(member?.email || '');
	const [role, setRole] = useState(member?.role || 'Developer');

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		if (!ctx) return;
		if (member) ctx.updateMember({ ...member, name, email, role, avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=random` });
		else ctx.addMember({ name, email, role });
		onClose();
	};

	return (
		<div style={modalOverlayStyle} onClick={onClose}>
			<div className="glass animate-fade" style={modalBoxStyle} onClick={e => e.stopPropagation()}>
				<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
					<h2 style={{ fontSize: '1.25rem' }}>{member ? 'Edit Member' : 'Add Member'}</h2>
					<X size={20} style={{ cursor: 'pointer', color: 'var(--text-muted)' }} onClick={onClose} />
				</div>
				<form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
					<div><label style={labelStyle}>Full Name</label><input style={inputStyle} value={name} onChange={e => setName(e.target.value)} required placeholder="John Doe" /></div>
					<div><label style={labelStyle}>Email</label><input style={inputStyle} type="email" value={email} onChange={e => setEmail(e.target.value)} required placeholder="john@company.com" /></div>
					<div><label style={labelStyle}>Role</label>
						<select style={selectStyle} value={role} onChange={e => setRole(e.target.value)}>
							<option value="Developer">Developer</option>
							<option value="QA Tester">QA Tester</option>
							<option value="Designer">Designer</option>
							<option value="Manager">Manager</option>
							<option value="DevOps">DevOps</option>
							<option value="Customer Success Team">Customer Success Team</option>
						</select>
					</div>
					<button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '0.75rem' }}>{member ? 'Save Changes' : 'Add Member'}</button>
				</form>
			</div>
		</div>
	);
};

// --- Task Modal (formerly Bug Modal) ---

const TaskModal = ({ task, onClose }: { task?: BugTask; onClose: () => void }) => {
	const ctx = useContext(AppContext);
	const [title, setTitle] = useState(task?.title || '');
	const [description, setDescription] = useState(task?.description || '');
	const [status, setStatus] = useState<Status>(task?.status || 'Todo');
	const [severity, setSeverity] = useState<Severity>(task?.severity || 'Medium');
	const [assigneeId, setAssigneeId] = useState(task?.assigneeId || '');
	const [featureId, setFeatureId] = useState(task?.featureId || '');
	const [type, setType] = useState<'bug' | 'feature' | 'task' | 'story'>(task?.type || 'bug');
	const [projectId, setProjectId] = useState(task?.projectId || ctx?.activeProject?.id || '');
	const [priority, setPriority] = useState<'Highest' | 'High' | 'Medium' | 'Low' | 'Lowest'>(task?.priority || 'Medium');
	const [labels, setLabels] = useState(task?.labels?.join(', ') || '');
	const [newComment, setNewComment] = useState('');
	const [attachments, setAttachments] = useState<Attachment[]>(task?.attachments || []);
	const [isPrivate, setIsPrivate] = useState(task?.isPrivate || false);

	const fileInputRef = useRef<HTMLInputElement>(null);
	const [uploadingType, setUploadingType] = useState<'image' | 'video' | 'file'>('file');

	if (!ctx) return null;

	const handleAddAttachment = (type: 'image' | 'video' | 'file') => {
		setUploadingType(type);
		fileInputRef.current?.click();
	};

	const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		if (!file) return;

		const newAtt: Attachment = {
			id: `att-${Date.now()}`,
			type: uploadingType,
			url: URL.createObjectURL(file),
			name: file.name
		};
		setAttachments([...attachments, newAtt]);
		e.target.value = '';
	};

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		const labelsArray = labels.split(',').map(l => l.trim()).filter(l => l !== '');
		const taskData = {
			title, description, status, severity, assigneeId, featureId, type,
			attachments, isPrivate, projectId, priority, labels: labelsArray
		};

		if (task?.id) ctx.updateTask({ ...task, ...taskData });
		else ctx.addTask(taskData);
		onClose();
	};

	const handleAddComment = () => {
		if (task?.id && newComment.trim()) {
			ctx.addComment(task.id, newComment);
			setNewComment('');
		}
	};

	return (
		<div style={modalOverlayStyle} onClick={onClose}>
			<div className="glass animate-fade" style={{ ...modalBoxStyle, maxWidth: '600px' }} onClick={e => e.stopPropagation()}>
				<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
					<h2 style={{ fontSize: '1.25rem' }}>{task?.id ? 'Edit Task' : 'Create New Task'}</h2>
					<X size={20} style={{ cursor: 'pointer', color: 'var(--text-muted)' }} onClick={onClose} />
				</div>
				<form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
					<div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
						<div><label style={labelStyle}>Title</label><input style={inputStyle} value={title} onChange={e => setTitle(e.target.value)} required placeholder="Task title..." /></div>
						<div><label style={labelStyle}>Type</label>
							<select style={selectStyle} value={type} onChange={e => setType(e.target.value as any)}>
								<option value="bug">Bug 🐛</option>
								<option value="feature">Feature ✨</option>
								<option value="story">User Story 📖</option>
								<option value="task">General Task 📋</option>
							</select>
						</div>
					</div>
					<div>
						<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
							<label style={{ ...labelStyle, marginBottom: 0 }}>Description</label>
						</div>
						<textarea style={{ ...textareaStyle, minHeight: '120px' }} value={description} onChange={e => setDescription(e.target.value)} placeholder="Provide context, steps, or requirements..." />
					</div>

					<div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
						<div><label style={labelStyle}>Severity</label><select style={selectStyle} value={severity} onChange={e => setSeverity(e.target.value as Severity)}><option value="Low">Low</option><option value="Medium">Medium</option><option value="High">High</option><option value="Critical">Critical</option></select></div>
						<div><label style={labelStyle}>Status</label><select style={selectStyle} value={status} onChange={e => setStatus(e.target.value as Status)}><option value="Todo">Todo</option><option value="Development">Development</option><option value="Testing">Testing</option><option value="Completed">Completed</option></select></div>
					</div>

					<div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
						<div><label style={labelStyle}>Assign To</label><select style={selectStyle} value={assigneeId} onChange={e => setAssigneeId(e.target.value)}><option value="">Unassigned</option>{ctx.members.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}</select></div>
						<div><label style={labelStyle}>Feature Pipeline</label><select style={selectStyle} value={featureId} onChange={e => setFeatureId(e.target.value)}><option value="">None</option>{ctx.features.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}</select></div>
					</div>

					<div className="glass" style={{ padding: '0.75rem', borderRadius: '8px', background: 'rgba(255,255,255,0.03)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
						<label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.9rem' }}>
							<input
								type="radio"
								name="visibility"
								checked={!isPrivate}
								onChange={() => setIsPrivate(false)}
							/>
							<Users size={16} /> Shared Task
						</label>
						<label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.9rem' }}>
							<input
								type="radio"
								name="visibility"
								checked={isPrivate}
								onChange={() => setIsPrivate(true)}
							/>
							<Lock size={16} /> Private Todo
						</label>
					</div>

					<div>
						<label style={labelStyle}>Attachments (Media & Files)</label>
						<input
							type="file"
							ref={fileInputRef}
							style={{ display: 'none' }}
							onChange={handleFileChange}
							accept={uploadingType === 'image' ? 'image/*' : uploadingType === 'video' ? 'video/*' : '*/*'}
						/>
						<div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
							<button type="button" className="btn glass" onClick={() => handleAddAttachment('image')} style={{ fontSize: '0.75rem', padding: '0.4rem 0.8rem' }}><FileStyleIcon type="image" /> Photo</button>
							<button type="button" className="btn glass" onClick={() => handleAddAttachment('video')} style={{ fontSize: '0.75rem', padding: '0.4rem 0.8rem' }}><FileStyleIcon type="video" /> Video</button>
							<button type="button" className="btn glass" onClick={() => handleAddAttachment('file')} style={{ fontSize: '0.75rem', padding: '0.4rem 0.8rem' }}><FileStyleIcon type="file" /> File</button>
						</div>
						<div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
							{attachments.map(att => (
								<div key={att.id} className="glass" style={{ padding: '0.4rem 0.8rem', fontSize: '0.7rem', display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(255,255,255,0.05)' }}>
									<FileStyleIcon type={att.type} />
									<a href={att.url} target="_blank" rel="noreferrer" style={{ textDecoration: 'none', color: 'inherit', maxWidth: '100px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{att.name}</a>
									<X size={12} style={{ cursor: 'pointer', color: 'var(--severity-high)' }} onClick={() => setAttachments(attachments.filter(a => a.id !== att.id))} />
								</div>
							))}
						</div>
					</div>

					<button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '0.75rem' }}>{task?.id ? 'Update Task' : 'Create Task'}</button>
				</form>
			</div>
		</div>
	);
};

const FileStyleIcon = ({ type }: { type: 'image' | 'video' | 'file' }) => {
	switch (type) {
		case 'image': return <Plus size={14} color="var(--severity-low)" />;
		case 'video': return <Plus size={14} color="var(--accent)" />;
		case 'file': return <FileText size={14} color="var(--text-muted)" />;
	}
};

// --- Confirm Dialog ---

const ConfirmDialog = ({ message, onConfirm, onCancel }: { message: string; onConfirm: () => void; onCancel: () => void }) => (
	<div style={modalOverlayStyle} onClick={onCancel}>
		<div className="glass animate-fade" style={{ ...modalBoxStyle, maxWidth: '380px', textAlign: 'center' }} onClick={e => e.stopPropagation()}>
			<p style={{ fontSize: '1rem', lineHeight: '1.6' }}>{message}</p>
			<div style={{ display: 'flex', gap: '1rem' }}>
				<button className="btn" style={{ flex: 1, justifyContent: 'center', background: 'var(--secondary)', color: 'white' }} onClick={onCancel}>Cancel</button>
				<button className="btn" style={{ flex: 1, justifyContent: 'center', background: 'var(--severity-high)', color: 'white' }} onClick={onConfirm}>Delete</button>
			</div>
		</div>
	</div>
);

// --- Sidebar ---

const Sidebar = () => {
	const ctx = useContext(AppContext);
	if (!ctx) return null;
	const menuItems = [
		{ id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
		{ id: 'features', label: 'Features', icon: Layers },
		{ id: 'board', label: 'Kanban Board', icon: Trello },
		{ id: 'bugs', label: 'Task List', icon: Bug },
		{ id: 'defects', label: 'Defect Log', icon: FileWarning },
		{ id: 'members', label: 'Member Hub', icon: Users },
		{ id: 'team', label: 'Team Mgmt', icon: ShieldCheck },
	];
	return (
		<div className="sidebar glass" style={{ width: '280px', minWidth: '280px', flexShrink: 0, height: '100vh', padding: '2rem 1rem', display: 'flex', flexDirection: 'column', gap: '2rem', borderRight: '1px solid var(--border)' }}>
			<div className="logo" style={{ fontSize: '1.4rem', fontWeight: 'bold', color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0 0.5rem' }}>
				<div style={{ width: '36px', height: '36px', background: 'var(--primary)', borderRadius: '10px', display: 'grid', placeItems: 'center', color: 'white', fontSize: '1.2rem', boxShadow: '0 4px 12px rgba(139, 92, 246, 0.4)' }}>B</div>
				<span>BugTrack Pro</span>
			</div>
			<nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
				{menuItems.map(item => (
					<button key={item.id} onClick={() => ctx.setActiveView(item.id)} className={`btn ${ctx.activeView === item.id ? 'btn-primary' : ''}`}
						style={{
							width: '100%',
							justifyContent: 'flex-start',
							padding: '0.8rem 1rem',
							background: ctx.activeView === item.id ? 'var(--primary)' : 'transparent',
							color: ctx.activeView === item.id ? 'white' : 'var(--text-muted)',
							opacity: ctx.activeView === item.id ? 1 : 0.8
						}}>
						<item.icon size={20} />{item.label}
					</button>
				))}
			</nav>
			<div className="user-profile glass" style={{ padding: '1rem', display: 'flex', alignItems: 'center', gap: '0.75rem', marginTop: 'auto' }}>
				<div style={{ position: 'relative' }}>
					<img src={`https://ui-avatars.com/api/?name=${encodeURIComponent(ctx.user?.name || '')}&background=random`} alt="User" style={{ width: '40px', borderRadius: '50%' }} />
					{ctx.user?.isAdmin && <div style={{ position: 'absolute', bottom: '-2px', right: '-2px', background: 'var(--severity-low)', borderRadius: '50%', padding: '2px', display: 'flex' }}><ShieldCheck size={10} color="white" /></div>}
				</div>
				<div style={{ flex: 1, minWidth: 0 }}>
					<div style={{ fontSize: '0.9rem', fontWeight: 'bold', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{ctx.user?.name}</div>
					<div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{ctx.user?.isAdmin ? 'Super Admin' : 'Team Member'}</div>
					{ctx.user?.currentTaskId && (
						<div style={{ fontSize: '0.65rem', color: 'var(--severity-low)', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '3px' }}>
							<div className="pulse" style={{ width: '6px', height: '6px', background: 'var(--severity-low)', borderRadius: '50%' }} />
							Working on {ctx.tasks.find(t => t.id === ctx.user?.currentTaskId)?.title.substring(0, 15)}...
						</div>
					)}
				</div>
				<LogOut size={16} style={{ cursor: 'pointer', color: 'var(--text-muted)' }} onClick={() => ctx.setUser(null)} />
			</div>
		</div>
	);
};

// --- Header ---

const Header = ({ onReportBug }: { onReportBug: () => void }) => (
	<header style={{ padding: '0.85rem 2.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border)', background: 'rgba(15, 23, 42, 0.6)', backdropFilter: 'blur(10px)', sticky: 'top', zIndex: 100 }}>
		<div className="search-bar glass" style={{
			display: 'flex',
			alignItems: 'center',
			gap: '0.75rem',
			padding: '0.4rem 1.25rem',
			width: '420px',
			background: 'rgba(255, 255, 255, 0.03)',
			border: '1px solid rgba(255, 255, 255, 0.08)'
		}}>
			<Search size={18} color="var(--text-muted)" />
			<input type="text" placeholder="Search bugs, tasks, or members..." style={{ background: 'none', border: 'none', color: 'white', width: '100%', outline: 'none', fontSize: '0.85rem' }} />
		</div>
		<div style={{ display: 'flex', gap: '1.25rem', alignItems: 'center' }}>
			<div className="glass" style={{ width: '38px', height: '38px', display: 'grid', placeItems: 'center', borderRadius: '10px', cursor: 'pointer', border: '1px solid rgba(255,255,255,0.08)' }}><Bell size={19} color="var(--text-muted)" /></div>
			<button className="btn btn-primary" onClick={onReportBug} style={{ padding: '0.6rem 1.25rem' }}><Plus size={18} />Report Bug</button>
		</div>
	</header>
);

// --- Dashboard ---

const Dashboard = () => {
	const ctx = useContext(AppContext);
	if (!ctx) return null;
	const stats = [
		{ label: 'Features', val: ctx.features.length, color: 'var(--primary)' },
		{ label: 'Test Cases', val: ctx.testCases.length, color: 'var(--accent)' },
		{ label: 'Bugs', val: ctx.tasks.length, color: 'var(--severity-medium)' },
		{ label: 'Defects', val: ctx.defects.length, color: 'var(--severity-high)' },
	];
	return (
		<div style={{ padding: '2.5rem' }}>
			<div style={{ marginBottom: '2.5rem' }}>
				<h1 style={{ fontSize: '2rem', fontWeight: 800 }}>Welcome Back{ctx.user?.name ? `, ${ctx.user.name}` : ''}</h1>
				<p style={{ color: 'var(--text-muted)', marginTop: '0.25rem' }}>Here is what's happening in your projects today.</p>
			</div>
			<div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.5rem', marginBottom: '3rem' }}>
				{stats.map(s => (<div key={s.label} className="glass" style={{ padding: '1.5rem', borderLeft: `4px solid ${s.color}` }}><div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{s.label}</div><div style={{ fontSize: '2rem', fontWeight: 'bold' }}>{s.val}</div></div>))}
			</div>
			<div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
				<div className="glass" style={{ padding: '1.5rem', borderLeft: '4px solid var(--accent)' }}>
					<h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
						<div className="pulse" style={{ width: '10px', height: '10px', background: 'var(--severity-low)', borderRadius: '50%' }} />
						Lead QA Focus (Live)
					</h3>
					{ctx.user?.currentTaskId ? (
						<div style={{ padding: '1rem', background: 'rgba(139,92,246,0.1)', borderRadius: '12px' }}>
							<div style={{ color: 'var(--primary)', fontSize: '0.8rem', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Currently Working On</div>
							<div style={{ fontSize: '1.1rem', fontWeight: 'bold' }}>{ctx.tasks.find(t => t.id === ctx.user?.currentTaskId)?.title}</div>
							<div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
								Assignee: You | Priority: {ctx.tasks.find(t => t.id === ctx.user?.currentTaskId)?.severity}
							</div>
						</div>
					) : (
						<div style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '1rem' }}>You are not currently focused on any task. Go to Kanban Board to pick one!</div>
					)}
					<div style={{ marginTop: '1.5rem' }}>
						<div style={{ fontSize: '0.85rem', fontWeight: 'bold', marginBottom: '0.75rem' }}>Team Online ({ctx.members.length})</div>
						<div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
							{ctx.members.length === 0 ? (
								<div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>No members added yet.</div>
							) : (
								ctx.members.slice(0, 8).map((m) => (
									<img key={m.id} src={m.avatar} title={m.name} style={{ width: '32px', height: '32px', borderRadius: '50%', border: '2px solid var(--bg-dark)' }} />
								))
							)}
							{ctx.members.length > 8 && (
								<div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--secondary)', color: 'white', fontSize: '0.7rem', display: 'grid', placeItems: 'center', border: '2px solid var(--bg-dark)' }}>+{ctx.members.length - 8}</div>
							)}
						</div>
					</div>
				</div>
				<div className="glass" style={{ padding: '1.5rem' }}>
					<h3 style={{ marginBottom: '1rem' }}>Recent Bugs</h3>
					{ctx.tasks.length === 0 ? <div style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem 0' }}>No bugs reported yet.</div> :
						ctx.tasks.slice(-5).reverse().map(t => (
							<div key={t.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem', background: 'rgba(255,255,255,0.03)', borderRadius: '8px', marginBottom: '0.5rem' }}>
								<span style={{ fontWeight: 600 }}>{t.title}</span>
								<span style={{ padding: '2px 8px', borderRadius: '12px', fontSize: '0.7rem', background: `var(--severity-${t.severity.toLowerCase()})` }}>{t.severity}</span>
							</div>))}
				</div>
			</div>
		</div>
	);
};

// --- Team List ---

const TeamList = () => {
	const ctx = useContext(AppContext);
	const [showModal, setShowModal] = useState(false);
	const [editMember, setEditMember] = useState<TeamMember | undefined>();
	const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
	if (!ctx) return null;
	return (
		<div className="animate-fade" style={{ padding: '2rem' }}>
			<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
				<h1>Team Members ({ctx.members.length})</h1>
				<button className="btn btn-primary" onClick={() => { setEditMember(undefined); setShowModal(true); }}><Plus size={18} />Add Member</button>
			</div>
			{ctx.members.length === 0 ? (
				<div className="glass" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}><Users size={48} style={{ marginBottom: '1rem', opacity: 0.3 }} /><p>No team members yet.</p></div>
			) : (
				<div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
					{ctx.members.map(m => (
						<div key={m.id} className="glass" style={{ padding: '1.5rem', display: 'flex', gap: '1rem', alignItems: 'center' }}>
							<img src={m.avatar} alt={m.name} style={{ width: '60px', height: '60px', borderRadius: '12px' }} />
							<div style={{ flex: 1 }}>
								<div style={{ fontWeight: 'bold' }}>{m.name}</div>
								<div style={{ fontSize: '0.8rem', color: 'var(--accent)' }}>{m.role}</div>
								<div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{m.email}</div>
							</div>
							<div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
								<Edit3 size={15} style={{ cursor: 'pointer', color: 'var(--accent)' }} onClick={() => { setEditMember(m); setShowModal(true); }} />
								<Trash2 size={15} style={{ cursor: 'pointer', color: 'var(--severity-high)' }} onClick={() => setDeleteTarget(m.id)} />
							</div>
						</div>
					))}
				</div>
			)}
			{showModal && <MemberModal member={editMember} onClose={() => setShowModal(false)} />}
			{deleteTarget && <ConfirmDialog message="Remove this team member?" onConfirm={() => { ctx.deleteMember(deleteTarget); setDeleteTarget(null); }} onCancel={() => setDeleteTarget(null)} />}
		</div>
	);
};

// --- Kanban Board ---

const KanbanBoard = () => {
	const ctx = useContext(AppContext);
	const [showTaskModal, setShowTaskModal] = useState(false);
	const [editTask, setEditTask] = useState<BugTask | undefined>();
	const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
	const [defaultStatus, setDefaultStatus] = useState<Status>('Todo');

	if (!ctx) return null;
	const columns: Status[] = ['Todo', 'Development', 'Testing', 'Completed'];

	const handleDragStart = (e: React.DragEvent, taskId: string) => {
		e.dataTransfer.setData('taskId', taskId);
	};

	const handleDragOver = (e: React.DragEvent) => {
		e.preventDefault();
	};

	const handleDrop = (e: React.DragEvent, newStatus: Status) => {
		const taskId = e.dataTransfer.getData('taskId');
		if (taskId) {
			ctx.moveTask(taskId, newStatus);
		}
	};

	return (
		<div style={{ padding: '2.5rem', height: 'calc(100vh - 64px)', display: 'flex', flexDirection: 'column' }}>
			<div style={{ marginBottom: '2rem' }}>
				<h1 style={{ fontSize: '1.8rem', fontWeight: 800 }}>Pipeline Management</h1>
				<p style={{ color: 'var(--text-muted)', marginTop: '0.25rem' }}>Drag and drop items to update their status in real-time.</p>
			</div>
			<div style={{ display: 'flex', gap: '1.5rem', flex: 1, overflowX: 'auto', paddingBottom: '1rem' }}>
				{columns.map(col => (
					<div
						key={col}
						onDragOver={handleDragOver}
						onDrop={(e) => handleDrop(e, col)}
						style={{ minWidth: '300px', flex: 1, display: 'flex', flexDirection: 'column', gap: '1rem' }}
					>
						<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 0.5rem' }}>
							<span style={{ fontWeight: 700, textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '1.5px', color: 'var(--text-muted)' }}>{col}</span>
							<span className="glass" style={{ padding: '2px 10px', fontSize: '0.7rem', fontWeight: 600 }}>{ctx.tasks.filter(t => t.status === col).length}</span>
						</div>
						<div className="column-body glass" style={{ flex: 1, padding: '1.25rem', background: 'rgba(15, 23, 42, 0.4)', display: 'flex', flexDirection: 'column', gap: '1rem', overflowY: 'auto', border: '1px solid rgba(255,255,255,0.03)' }}>
							{ctx.tasks.filter(t => t.status === col).map(task => (
								<div
									key={task.id}
									draggable
									onDragStart={(e) => handleDragStart(e, task.id)}
									className="glass"
									style={{ padding: '1rem', background: 'var(--bg-dark)', cursor: 'grab' }}
								>
									<div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
										<span style={{ fontSize: '0.6rem', background: `var(--severity-${task.severity.toLowerCase()})`, padding: '2px 6px', borderRadius: '4px' }}>{task.severity}</span>
										<div style={{ display: 'flex', gap: '0.5rem' }}>
											<Target
												size={14}
												style={{ cursor: 'pointer', color: ctx.user?.currentTaskId === task.id ? 'var(--severity-low)' : 'var(--text-muted)' }}
												onClick={(e) => { e.stopPropagation(); ctx.setCurrentTask(ctx.user?.currentTaskId === task.id ? null : task.id); }}
											/>
											{ctx.user?.isAdmin && (
												<div style={{ display: 'flex', gap: '0.4rem' }}>
													<Edit3 size={14} style={{ cursor: 'pointer', color: 'var(--accent)' }} onClick={() => { setEditTask(task); setShowTaskModal(true); }} />
													<Trash2 size={14} style={{ cursor: 'pointer', color: 'var(--severity-high)' }} onClick={() => setDeleteTarget(task.id)} />
												</div>
											)}
											{col !== 'Completed' && (
												<ChevronRight
													size={14}
													style={{ cursor: 'pointer', color: 'var(--accent)' }}
													onClick={() => {
														const next = columns.indexOf(col) + 1;
														if (next < columns.length) ctx.moveTask(task.id, columns[next]);
													}}
												/>
											)}
										</div>
									</div>
									<div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
										{ctx.user?.currentTaskId === task.id && <div className="pulse" style={{ width: '6px', height: '6px', background: 'var(--severity-low)', borderRadius: '50%' }} />}
										<div style={{ fontWeight: 'bold', fontSize: '0.9rem', marginBottom: '0.5rem' }}>
											{task.type === 'bug' ? '🐛' : task.type === 'feature' ? '✨' : task.type === 'story' ? '📖' : '📋'} {task.title}
										</div>
									</div>
									{task.attachments && task.attachments.length > 0 && (
										<div style={{ display: 'flex', gap: '4px', marginBottom: '0.5rem' }}>
											{task.attachments.slice(0, 3).map(att => (
												<div key={att.id} style={{ opacity: 0.6 }} title={att.name}><FileStyleIcon type={att.type} /></div>
											))}
											{task.attachments.length > 3 && <span style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>+{task.attachments.length - 3}</span>}
										</div>
									)}
									<span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{ctx.members.find(m => m.id === task.assigneeId)?.name || 'Unassigned'}</span>
								</div>
							))}
							<button className="btn" onClick={() => { setDefaultStatus(col); setEditTask(undefined); setShowTaskModal(true); }} style={{ width: '100%', justifyContent: 'center', border: '1px dashed var(--border)', background: 'transparent' }}>+ Add Item</button>
						</div>
					</div>
				))}
			</div>
			{showTaskModal && (
				<TaskModal
					onClose={() => { setShowTaskModal(false); setEditTask(undefined); }}
					task={editTask || { id: '', title: '', description: '', status: defaultStatus, severity: 'Medium', assigneeId: '', attachments: [], createdAt: '', type: 'task', isPrivate: false } as any}
				/>
			)}
			{deleteTarget && (
				<ConfirmDialog
					message="Are you sure you want to delete this task/item?"
					onConfirm={() => { ctx.deleteTask(deleteTarget); setDeleteTarget(null); }}
					onCancel={() => setDeleteTarget(null)}
				/>
			)}
		</div>
	);
};

// --- Task List View ---

const TaskListView = () => {
	const ctx = useContext(AppContext);
	const [showModal, setShowModal] = useState(false);
	const [editTask, setEditTask] = useState<BugTask | undefined>();
	const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
	if (!ctx) return null;
	return (
		<div style={{ padding: '2.5rem' }}>
			<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
				<div>
					<h1 style={{ fontSize: '1.8rem', fontWeight: 800 }}>Activity & Task List ({ctx.tasks.length})</h1>
					<p style={{ color: 'var(--text-muted)', marginTop: '0.25rem' }}>Comprehensive view of all planned and active items.</p>
				</div>
				<button className="btn btn-primary" onClick={() => { setEditTask(undefined); setShowModal(true); }} style={{ padding: '0.7rem 1.5rem' }}><Plus size={16} /> New Task/Bug</button>
			</div>
			{ctx.tasks.length === 0 ? (
				<div className="glass" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}><Layers size={48} style={{ marginBottom: '1rem', opacity: 0.3 }} /><p>No tasks reported yet.</p></div>
			) : (
				<div className="glass" style={{ overflow: 'hidden', border: '1px solid rgba(255,255,255,0.05)' }}>
					<table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
						<thead style={{ background: 'rgba(255,255,255,0.05)', color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase' }}>
							<tr><th style={{ padding: '1rem' }}>Title</th><th style={{ padding: '1rem' }}>Feature</th><th style={{ padding: '1rem' }}>Severity</th><th style={{ padding: '1rem' }}>Status</th><th style={{ padding: '1rem' }}>Assignee</th><th style={{ padding: '1rem' }}>Actions</th></tr>
						</thead>
						<tbody>
							{ctx.tasks.map(task => (
								<tr key={task.id} style={{ borderBottom: '1px solid var(--border)', background: ctx.user?.currentTaskId === task.id ? 'rgba(16, 185, 129, 0.05)' : 'transparent' }} onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.02)')} onMouseLeave={e => (e.currentTarget.style.background = task.id === ctx.user?.currentTaskId ? 'rgba(16, 185, 129, 0.05)' : 'transparent')}>
									<td style={{ padding: '1rem', fontWeight: 600 }}>
										<div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
											{ctx.user?.currentTaskId === task.id && <div className="pulse" style={{ width: '8px', height: '8px', background: 'var(--severity-low)', borderRadius: '50%' }} />}
											{task.title}
										</div>
									</td>
									<td style={{ padding: '1rem', fontSize: '0.85rem' }}>{ctx.features.find(f => f.id === task.featureId)?.name || '—'}</td>
									<td style={{ padding: '1rem' }}><span style={{ padding: '3px 10px', borderRadius: '20px', fontSize: '0.7rem', background: `var(--severity-${task.severity.toLowerCase()})`, color: 'white' }}>{task.severity}</span></td>
									<td style={{ padding: '1rem' }}>
										<select value={task.status} onChange={e => ctx.moveTask(task.id, e.target.value as Status)} style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', borderRadius: '6px', color: 'white', padding: '4px 8px', fontSize: '0.8rem', cursor: 'pointer' }}>
											<option value="Todo">Todo</option><option value="Development">Development</option><option value="Testing">Testing</option><option value="Completed">Completed</option>
										</select>
									</td>
									<td style={{ padding: '1rem', fontSize: '0.85rem' }}>{ctx.members.find(m => m.id === task.assigneeId)?.name || 'Unassigned'}</td>
									<td style={{ padding: '1.25rem' }}>
										<div style={{ display: 'flex', gap: '0.8rem', alignItems: 'center' }}>
											<div className="glass" style={{ width: '32px', height: '32px', display: 'grid', placeItems: 'center', borderRadius: '8px', cursor: 'pointer' }} onClick={() => ctx.setCurrentTask(ctx.user?.currentTaskId === task.id ? null : task.id)}>
												<Target size={16} color={ctx.user?.currentTaskId === task.id ? 'var(--severity-low)' : 'var(--text-muted)'} />
											</div>
											{ctx.user?.isAdmin && (
												<>
													<div className="glass" style={{ width: '32px', height: '32px', display: 'grid', placeItems: 'center', borderRadius: '8px', cursor: 'pointer' }} onClick={() => { setEditTask(task); setShowModal(true); }}>
														<Edit3 size={16} color="var(--accent)" />
													</div>
													<div className="glass" style={{ width: '32px', height: '32px', display: 'grid', placeItems: 'center', borderRadius: '8px', cursor: 'pointer' }} onClick={() => setDeleteTarget(task.id)}>
														<Trash2 size={16} color="var(--severity-high)" />
													</div>
												</>
											)}
										</div>
									</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
			)}
			{showModal && <TaskModal task={editTask} onClose={() => { setShowModal(false); setEditTask(undefined); }} />}
			{deleteTarget && <ConfirmDialog message="Delete this item?" onConfirm={() => { ctx.deleteTask(deleteTarget); setDeleteTarget(null); }} onCancel={() => setDeleteTarget(null)} />}
		</div>
	);
};

// --- Member Hub (Team View) ---

const MemberHub = () => {
	const ctx = useContext(AppContext);
	if (!ctx) return null;

	const currentTask = ctx.tasks.find(t => t.id === ctx.user?.currentTaskId);

	return (
		<div className="animate-fade" style={{ padding: '2rem' }}>
			<div style={{ marginBottom: '2.5rem' }}>
				<h1 style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
					<Users color="var(--accent)" /> Member Hub
				</h1>
				<p style={{ color: 'var(--text-muted)' }}>Real-time coordination for your {ctx.members.length === 0 ? 'growing' : `${ctx.members.length}-member`} team.</p>
			</div>

			<div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '2rem', alignItems: 'start' }}>
				<div className="glass" style={{ padding: '2rem', borderLeft: '4px solid var(--severity-low)' }}>
					<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
						<h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
							<div className="pulse" style={{ width: '12px', height: '12px', background: 'var(--severity-low)', borderRadius: '50%' }} />
							Live: Lead QA Focus
						</h2>
						{currentTask && <span style={{ padding: '4px 12px', background: `var(--severity-${currentTask.severity.toLowerCase()})`, borderRadius: '20px', fontSize: '0.75rem' }}>{currentTask.severity} Priority</span>}
					</div>

					{currentTask ? (
						<div style={{ background: 'rgba(255,255,255,0.02)', padding: '1.5rem', borderRadius: '16px', border: '1px solid var(--border)' }}>
							<div style={{ color: 'var(--accent)', fontSize: '0.8rem', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
								{currentTask.type === 'bug' ? '🐛 Bug Fix in Progress' : currentTask.type === 'feature' ? '✨ Feature Verification' : '📋 Task Coordination'}
							</div>
							<h3 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>{currentTask.title}</h3>
							<p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', lineHeight: '1.6' }}>{currentTask.description}</p>

							{currentTask.attachments.length > 0 && (
								<div style={{ borderTop: '1px solid var(--border)', paddingTop: '1rem' }}>
									<div style={{ fontSize: '0.85rem', fontWeight: 'bold', marginBottom: '1rem' }}>Attached Evidence ({currentTask.attachments.length})</div>
									<div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: '1rem' }}>
										{currentTask.attachments.map(att => (
											<a key={att.id} href={att.url} target="_blank" rel="noreferrer" className="glass" style={{ textAlign: 'center', padding: '0.75rem', position: 'relative', display: 'block', textDecoration: 'none', color: 'inherit' }}>
												{att.type === 'image' && <div style={{ height: '80px', backgroundImage: `url(${att.url})`, backgroundSize: 'cover', backgroundPosition: 'center', borderRadius: '4px', marginBottom: '0.5rem' }} />}
												{att.type === 'video' && <div style={{ height: '80px', background: '#000', borderRadius: '4px', marginBottom: '0.5rem', display: 'grid', placeItems: 'center' }}><ChevronRight color="white" /></div>}
												{att.type === 'file' && <div style={{ height: '80px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', marginBottom: '0.5rem', display: 'grid', placeItems: 'center' }}><FileText color="var(--text-muted)" /></div>}
												<div style={{ fontSize: '0.65rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{att.name}</div>
											</a>
										))}
									</div>
								</div>
							)}
						</div>
					) : (
						<div style={{ textAlign: 'center', padding: '4rem 2rem', color: 'var(--text-muted)' }}>
							<Target size={48} style={{ opacity: 0.2, marginBottom: '1rem' }} />
							<p>Lead QA is not currently highlighting a specific task.</p>
						</div>
					)}
				</div>

				<div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
					<div className="glass" style={{ padding: '1.5rem' }}>
						<h3 style={{ marginBottom: '1rem', fontSize: '1rem' }}>Team Members ({ctx.members.length})</h3>
						<div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '0.75rem' }}>
							{ctx.members.map((m) => (
								<div key={m.id} title={`${m.name} (${m.role})`} style={{ position: 'relative' }}>
									<img src={m.avatar} style={{ width: '40px', height: '40px', borderRadius: '50%', border: '2px solid var(--bg-dark)' }} />
									<div style={{ position: 'absolute', bottom: '0', right: '0', width: '10px', height: '10px', background: 'var(--severity-low)', borderRadius: '50%', border: '2px solid var(--bg-dark)' }} />
								</div>
							))}
							{ctx.members.length === 0 && (
								<div style={{ gridColumn: 'span 5', textAlign: 'center', py: '1rem', color: 'var(--text-muted)', fontSize: '0.8rem' }}>No team members found.</div>
							)}
						</div>
						<button className="btn" style={{ width: '100%', marginTop: '1.5rem', fontSize: '0.8rem', justifyContent: 'center' }}>Ping Active Team</button>
					</div>

					<div className="glass" style={{ padding: '1.5rem' }}>
						<h3 style={{ marginBottom: '1rem', fontSize: '1rem' }}>Pipeline Shortcut</h3>
						<div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
							{['Todo', 'Development', 'Testing'].map(s => (
								<div key={s} className="glass" style={{ padding: '0.75rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.85rem' }}>
									<span>{s}</span>
									<span style={{ opacity: 0.5 }}>{ctx.tasks.filter(t => t.status === s).length} items</span>
								</div>
							))}
						</div>
						<button className="btn btn-primary" onClick={() => ctx.setActiveView('board')} style={{ width: '100%', marginTop: '1rem', justifyContent: 'center', fontSize: '0.8rem' }}>Go to Pipeline</button>
					</div>
				</div>
			</div>
		</div>
	);
};

// --- Main App ---

const App = () => {
	const [activeView, setActiveView] = useState<string>('dashboard');
	const [tasks, setTasks] = useState<BugTask[]>([]);
	const [members, setMembers] = useState<TeamMember[]>([]);
	const [features, setFeatures] = useState<Feature[]>([]);
	const [testCases, setTestCases] = useState<TestCase[]>([]);
	const [defects, setDefects] = useState<DefectReport[]>([]);
	const [projects, setProjects] = useState<Project[]>([
		{ id: 'p-1', name: 'Software Development', key: 'SD', description: 'Main development project', icon: '🚀' },
		{ id: 'p-2', name: 'Quality Assurance', key: 'QA', description: 'Internal testing project', icon: '🛡️' }
	]);
	const [activeProject, setActiveProject] = useState<Project | null>(projects[0]);
	const [user, setUser] = useState<User | null>(null);
	const [loading, setLoading] = useState(true);
	const [showTaskModal, setShowTaskModal] = useState(false);

	useEffect(() => {
		const checkSession = async () => {
			const { data: { session } } = await supabase.auth.getSession();
			if (session?.user) {
				const savedRole = localStorage.getItem('bt_role');
				const isAdmin = savedRole === 'admin' && session.user.email === 'devvrat.gupta@lineupx.com';
				const role = isAdmin ? 'Super Admin' : (session.user.user_metadata.role || 'Team Member');
				setUser({
					email: session.user.email!,
					name: session.user.user_metadata.full_name || 'Team Member',
					isAdmin,
					role
				});
			}
			setLoading(false);
		};
		checkSession();
		const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
			if (session?.user) {
				const savedRole = localStorage.getItem('bt_role');
				const isAdmin = savedRole === 'admin' && session.user.email === 'devvrat.gupta@lineupx.com';
				const role = isAdmin ? 'Super Admin' : (session.user.user_metadata.role || 'Team Member');
				setUser({
					email: session.user.email!,
					name: session.user.user_metadata.full_name || 'Team Member',
					isAdmin,
					role
				});
			} else setUser(null);
		});
		return () => subscription.unsubscribe();
	}, []);

	const handleLogout = async () => { await supabase.auth.signOut(); setUser(null); };

	const addProject = (p: Omit<Project, 'id'>) => setProjects(prev => [...prev, { ...p, id: `p-${Date.now()}` }]);

	// CRUD functions
	const addTask = (t: Omit<BugTask, 'id' | 'createdAt' | 'creatorEmail' | 'issueKey' | 'comments'>) => {
		const project = projects.find(p => p.id === t.projectId) || activeProject;
		const projectKey = project?.key || 'TASK';
		const projectTasks = tasks.filter(x => x.projectId === t.projectId);
		const issueNumber = projectTasks.length + 1;
		const issueKey = `${projectKey}-${issueNumber}`;

		setTasks(p => [...p, {
			...t,
			id: `t-${Date.now()}`,
			issueKey,
			comments: [],
			creatorEmail: user?.email || '',
			createdAt: new Date().toISOString()
		} as BugTask]);
	};
	const updateTask = (t: BugTask) => setTasks(p => p.map(x => x.id === t.id ? t : x));
	const deleteTask = (id: string) => setTasks(p => p.filter(x => x.id !== id));
	const moveTask = (id: string, s: Status) => setTasks(p => p.map(x => x.id === id ? { ...x, status: s } : x));

	const addComment = (taskId: string, text: string) => {
		if (!user) return;
		const newComment: Comment = {
			id: `c-${Date.now()}`,
			text,
			authorEmail: user.email,
			authorName: user.name,
			createdAt: new Date().toISOString()
		};
		setTasks(prev => prev.map(t => t.id === taskId ? { ...t, comments: [...(t.comments || []), newComment] } : t));
	};

	const addMember = (m: Omit<TeamMember, 'id' | 'avatar'>) => setMembers(p => [...p, { ...m, id: `m-${Date.now()}`, avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(m.name)}&background=random` }]);
	const updateMember = (m: TeamMember) => setMembers(p => p.map(x => x.id === m.id ? m : x));
	const deleteMember = (id: string) => setMembers(p => p.filter(x => x.id !== id));

	const addFeature = (f: Omit<Feature, 'id' | 'createdAt'>) => setFeatures(p => [...p, { ...f, id: `f-${Date.now()}`, createdAt: new Date().toISOString() }]);
	const updateFeature = (f: Feature) => setFeatures(p => p.map(x => x.id === f.id ? f : x));
	const deleteFeature = (id: string) => { setFeatures(p => p.filter(x => x.id !== id)); setTestCases(p => p.filter(x => x.featureId !== id)); setDefects(p => p.filter(x => x.featureId !== id)); };

	const addTestCase = (tc: Omit<TestCase, 'id' | 'createdAt'>) => setTestCases(p => [...p, { ...tc, id: `tc-${Date.now()}`, createdAt: new Date().toISOString() }]);
	const updateTestCase = (tc: TestCase) => setTestCases(p => p.map(x => x.id === tc.id ? tc : x));
	const deleteTestCase = (id: string) => setTestCases(p => p.filter(x => x.id !== id));

	const addDefect = (d: Omit<DefectReport, 'id' | 'createdAt'>) => setDefects(p => [...p, { ...d, id: `d-${Date.now()}`, createdAt: new Date().toISOString() }]);
	const updateDefect = (d: DefectReport) => setDefects(p => p.map(x => x.id === d.id ? d : x));
	const deleteDefect = (id: string) => setDefects(p => p.filter(x => x.id !== id));

	useEffect(() => {
		if (user && !members.find(m => m.email === user.email)) {
			setMembers(prev => [...prev, {
				id: `m-${Date.now()}`,
				name: user.name,
				email: user.email,
				role: user.role || 'Team Member',
				avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=random`
			}]);
		}
	}, [user, members]);

	const setCurrentTask = (taskId: string | null) => {
		if (user) {
			setUser({ ...user, currentTaskId: taskId || undefined });
		}
	};

	if (loading) return <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--bg-dark)', color: 'var(--text-muted)', fontSize: '1.2rem' }}>Loading...</div>;
	if (!user) return <Auth onLogin={setUser} />;

	const renderView = () => {
		if (activeView.startsWith('feature-')) return <TestCaseView featureId={activeView.replace('feature-', '')} />;
		switch (activeView) {
			case 'dashboard': return <Dashboard />;
			case 'features': return <FeatureView />;
			case 'board': return <KanbanBoard />;
			case 'bugs': return <TaskListView />;
			case 'defects': return <DefectLog />;
			case 'members': return <MemberHub />;
			case 'team': return <TeamList />;
			default: return <Dashboard />;
		}
	};

	const visibleTasks = tasks.filter(t => !t.isPrivate || t.creatorEmail === user?.email);

	return (
		<AppContext.Provider value={{
			tasks: visibleTasks, members, features, testCases, defects, projects, activeProject,
			activeView, setActiveView, setActiveProject, addProject, addTask, updateTask, deleteTask,
			moveTask, addComment, addMember, updateMember, deleteMember, addFeature, updateFeature,
			deleteFeature, addTestCase, updateTestCase, deleteTestCase, addDefect, updateDefect, deleteDefect,
			user, setUser: u => { if (!u) handleLogout(); else setUser(u); }, setCurrentTask
		}}>
			<div className="app-container" style={{ background: 'var(--bg-dark)', height: '100vh', width: '100vw', overflow: 'hidden' }}>
				<Sidebar />
				<main style={{ flex: 1, minWidth: 0, height: '100vh', display: 'flex', flexDirection: 'column', position: 'relative' }}>
					<Header onReportBug={() => setShowTaskModal(true)} />
					<div style={{ flex: 1, overflowY: 'auto', position: 'relative' }} className="main-content-scroll">
						{renderView()}
					</div>
				</main>
			</div>
			{showTaskModal && (
				<TaskModal
					onClose={() => setShowTaskModal(false)}
					task={{ id: '', title: '', description: '', status: 'Todo', severity: 'Medium', assigneeId: '', attachments: [], createdAt: '', type: 'bug', isPrivate: false } as any}
				/>
			)}
		</AppContext.Provider>
	);
};

export default App;
