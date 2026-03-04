import React, { useState, useContext } from 'react';
import { Plus, Edit3, Trash2, X, FileWarning, Sparkles } from 'lucide-react';
import { AppContext } from '../context';
import { DefectReport, Severity, DefectStatus } from '../types';
import { modalOverlayStyle, modalBoxStyle, inputStyle, selectStyle, textareaStyle, labelStyle } from '../styles';

const defectStatusColors: Record<DefectStatus, string> = {
	Open: 'var(--severity-high)', 'In Progress': 'var(--accent)', Fixed: 'var(--severity-low)', Closed: 'var(--text-muted)', Reopened: 'var(--severity-medium)'
};

const DefectModal = ({ defect, onClose }: { defect?: DefectReport; onClose: () => void }) => {
	const ctx = useContext(AppContext);
	const [title, setTitle] = useState(defect?.title || '');
	const [description, setDescription] = useState(defect?.description || '');
	const [stepsToReproduce, setSteps] = useState(defect?.stepsToReproduce || '');
	const [severity, setSeverity] = useState<Severity>(defect?.severity || 'Medium');
	const [status, setStatus] = useState<DefectStatus>(defect?.status || 'Open');
	const [environment, setEnvironment] = useState(defect?.environment || '');
	const [featureId, setFeatureId] = useState(defect?.featureId || '');
	const [testCaseId, setTestCaseId] = useState(defect?.testCaseId || '');
	const [assigneeId, setAssigneeId] = useState(defect?.assigneeId || '');
	if (!ctx) return null;

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		if (defect) {
			ctx.updateDefect({ ...defect, title, description, stepsToReproduce, severity, status, environment, featureId, testCaseId, assigneeId });
		} else {
			ctx.addDefect({ title, description, stepsToReproduce, severity, status, environment, featureId, testCaseId, assigneeId });
		}
		onClose();
	};

	const relatedTestCases = featureId ? ctx.testCases.filter(tc => tc.featureId === featureId) : [];

	return (
		<div style={modalOverlayStyle} onClick={onClose}>
			<div className="glass animate-fade" style={{ ...modalBoxStyle, maxWidth: '600px', maxHeight: '85vh', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
				<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
					<h2 style={{ fontSize: '1.25rem' }}>{defect ? 'Edit Defect' : 'Log New Defect'}</h2>
					<X size={20} style={{ cursor: 'pointer', color: 'var(--text-muted)' }} onClick={onClose} />
				</div>
				<form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
					<div><label style={labelStyle}>Defect Title</label><input style={inputStyle} value={title} onChange={e => setTitle(e.target.value)} required placeholder="Brief defect summary" /></div>
					<div><label style={labelStyle}>Description</label><textarea style={textareaStyle} value={description} onChange={e => setDescription(e.target.value)} required placeholder="Detailed description of the defect..." /></div>
					<div><label style={labelStyle}>Steps to Reproduce</label><textarea style={{ ...textareaStyle, minHeight: '100px' }} value={stepsToReproduce} onChange={e => setSteps(e.target.value)} required placeholder="1. Navigate to...&#10;2. Click on...&#10;3. Observe..." /></div>
					<div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
						<div><label style={labelStyle}>Severity</label>
							<select style={selectStyle} value={severity} onChange={e => setSeverity(e.target.value as Severity)}><option value="Low">Low</option><option value="Medium">Medium</option><option value="High">High</option><option value="Critical">Critical</option></select>
						</div>
						<div><label style={labelStyle}>Status</label>
							<select style={selectStyle} value={status} onChange={e => setStatus(e.target.value as DefectStatus)}><option value="Open">Open</option><option value="In Progress">In Progress</option><option value="Fixed">Fixed</option><option value="Closed">Closed</option><option value="Reopened">Reopened</option></select>
						</div>
					</div>
					<div><label style={labelStyle}>Environment</label><input style={inputStyle} value={environment} onChange={e => setEnvironment(e.target.value)} placeholder="e.g. Chrome 120 / Windows 11 / Production" /></div>
					<div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
						<div><label style={labelStyle}>Related Feature</label>
							<select style={selectStyle} value={featureId} onChange={e => { setFeatureId(e.target.value); setTestCaseId(''); }}>
								<option value="">None</option>
								{ctx.features.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
							</select>
						</div>
						<div><label style={labelStyle}>Related Test Case</label>
							<select style={selectStyle} value={testCaseId} onChange={e => setTestCaseId(e.target.value)}>
								<option value="">None</option>
								{relatedTestCases.map(tc => <option key={tc.id} value={tc.id}>{tc.title}</option>)}
							</select>
						</div>
					</div>
					<div><label style={labelStyle}>Assigned To</label>
						<select style={selectStyle} value={assigneeId} onChange={e => setAssigneeId(e.target.value)}>
							<option value="">Unassigned</option>
							{ctx.members.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
						</select>
					</div>
					<button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '0.75rem' }}>{defect ? 'Save Changes' : 'Log Defect'}</button>
				</form>
			</div>
		</div>
	);
};

const DefectLog = () => {
	const ctx = useContext(AppContext);
	const [showModal, setShowModal] = useState(false);
	const [editDefect, setEditDefect] = useState<DefectReport | undefined>();
	const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

	if (!ctx) return null;

	const summary = [
		{ label: 'Total', val: ctx.defects.length, color: 'var(--primary)' },
		{ label: 'Open', val: ctx.defects.filter(d => d.status === 'Open').length, color: 'var(--severity-high)' },
		{ label: 'In Progress', val: ctx.defects.filter(d => d.status === 'In Progress').length, color: 'var(--accent)' },
		{ label: 'Fixed', val: ctx.defects.filter(d => d.status === 'Fixed').length, color: 'var(--severity-low)' },
	];

	return (
		<div style={{ padding: '2.5rem' }}>
			<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
				<div>
					<h1 style={{ fontSize: '1.8rem', fontWeight: 800 }}>Defect Log</h1>
					<p style={{ color: 'var(--text-muted)', marginTop: '0.25rem' }}>Track and manage software defects and their resolution status.</p>
				</div>
				<button className="btn btn-primary" onClick={() => { setEditDefect(undefined); setShowModal(true); }} style={{ padding: '0.7rem 1.5rem' }}><Plus size={18} />Log Defect</button>
			</div>

			<div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.5rem', marginBottom: '3rem' }}>
				{summary.map(s => (
					<div key={s.label} className="glass" style={{ padding: '1rem', borderLeft: `3px solid ${s.color}` }}>
						<div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{s.label}</div>
						<div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{s.val}</div>
					</div>
				))}
			</div>

			{ctx.defects.length === 0 ? (
				<div className="glass" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
					<FileWarning size={48} style={{ marginBottom: '1rem', opacity: 0.3 }} /><p>No defects logged yet.</p>
				</div>
			) : (
				<div className="glass" style={{ overflow: 'hidden' }}>
					<table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
						<thead style={{ background: 'rgba(255,255,255,0.05)', color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase' }}>
							<tr>
								<th style={{ padding: '1rem' }}>ID</th>
								<th style={{ padding: '1rem' }}>Title</th>
								<th style={{ padding: '1rem' }}>Feature</th>
								<th style={{ padding: '1rem' }}>Severity</th>
								<th style={{ padding: '1rem' }}>Status</th>
								<th style={{ padding: '1rem' }}>Assignee</th>
								<th style={{ padding: '1rem' }}>Actions</th>
							</tr>
						</thead>
						<tbody>
							{ctx.defects.map((d, idx) => (
								<tr key={d.id} style={{ borderBottom: '1px solid var(--border)' }}
									onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.02)')}
									onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
									<td style={{ padding: '1rem', color: 'var(--text-muted)', fontSize: '0.8rem' }}>DEF-{String(idx + 1).padStart(3, '0')}</td>
									<td style={{ padding: '1rem', fontWeight: 600 }}>{d.title}</td>
									<td style={{ padding: '1rem', fontSize: '0.85rem' }}>{ctx.features.find(f => f.id === d.featureId)?.name || '—'}</td>
									<td style={{ padding: '1rem' }}><span style={{ padding: '3px 10px', borderRadius: '20px', fontSize: '0.7rem', background: `var(--severity-${d.severity.toLowerCase()})`, color: 'white' }}>{d.severity}</span></td>
									<td style={{ padding: '1rem' }}><span style={{ color: defectStatusColors[d.status], fontWeight: 600, fontSize: '0.85rem' }}>{d.status}</span></td>
									<td style={{ padding: '1.25rem', fontSize: '0.85rem' }}>{ctx.members.find(m => m.id === d.assigneeId)?.name || 'Unassigned'}</td>
									<td style={{ padding: '1.25rem' }}>
										<div style={{ display: 'flex', gap: '0.6rem' }}>
											{ctx.user?.isAdmin && (
												<>
													<div className="glass" style={{ width: '32px', height: '32px', display: 'grid', placeItems: 'center', borderRadius: '8px', cursor: 'pointer' }} onClick={() => { setEditDefect(d); setShowModal(true); }}>
														<Edit3 size={15} color="var(--accent)" />
													</div>
													<div className="glass" style={{ width: '32px', height: '32px', display: 'grid', placeItems: 'center', borderRadius: '8px', cursor: 'pointer' }} onClick={() => setDeleteTarget(d.id)}>
														<Trash2 size={15} color="var(--severity-high)" />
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

			{showModal && <DefectModal defect={editDefect} onClose={() => { setShowModal(false); setEditDefect(undefined); }} />}

			{deleteTarget && (
				<div style={modalOverlayStyle} onClick={() => setDeleteTarget(null)}>
					<div className="glass animate-fade" style={{ ...modalBoxStyle, maxWidth: '380px', textAlign: 'center' }} onClick={e => e.stopPropagation()}>
						<p>Delete this defect report?</p>
						<div style={{ display: 'flex', gap: '1rem' }}>
							<button className="btn" style={{ flex: 1, justifyContent: 'center', background: 'var(--secondary)', color: 'white' }} onClick={() => setDeleteTarget(null)}>Cancel</button>
							<button className="btn" style={{ flex: 1, justifyContent: 'center', background: 'var(--severity-high)', color: 'white' }} onClick={() => { ctx.deleteDefect(deleteTarget); setDeleteTarget(null); }}>Delete</button>
						</div>
					</div>
				</div>
			)}
		</div>
	);
};

export default DefectLog;
