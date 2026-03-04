import React, { useState, useContext } from 'react';
import { Plus, Edit3, Trash2, X, ChevronRight, Layers } from 'lucide-react';
import { AppContext } from '../context';
import { Feature } from '../types';
import { modalOverlayStyle, modalBoxStyle, inputStyle, selectStyle, textareaStyle, labelStyle } from '../styles';

const FeatureModal = ({ feature, onClose }: { feature?: Feature; onClose: () => void }) => {
	const ctx = useContext(AppContext);
	const [name, setName] = useState(feature?.name || '');
	const [description, setDescription] = useState(feature?.description || '');
	const [status, setStatus] = useState<Feature['status']>(feature?.status || 'Planning');

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		if (!ctx) return;
		if (feature) {
			ctx.updateFeature({ ...feature, name, description, status: status as Feature['status'] });
		} else {
			ctx.addFeature({ name, description, status: status as Feature['status'] });
		}
		onClose();
	};

	return (
		<div style={modalOverlayStyle} onClick={onClose}>
			<div className="glass animate-fade" style={modalBoxStyle} onClick={e => e.stopPropagation()}>
				<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
					<h2 style={{ fontSize: '1.25rem' }}>{feature ? 'Edit Feature' : 'Add Feature'}</h2>
					<X size={20} style={{ cursor: 'pointer', color: 'var(--text-muted)' }} onClick={onClose} />
				</div>
				<form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
					<div><label style={labelStyle}>Feature Name</label><input style={inputStyle} value={name} onChange={e => setName(e.target.value)} required placeholder="e.g. User Authentication" /></div>
					<div><label style={labelStyle}>Description</label><textarea style={textareaStyle} value={description} onChange={e => setDescription(e.target.value)} placeholder="Describe the feature..." /></div>
					<div><label style={labelStyle}>Status</label>
						<select style={selectStyle} value={status} onChange={e => setStatus(e.target.value as Feature['status'])}>
							<option value="Planning">Planning</option><option value="In Progress">In Progress</option><option value="Review">Review</option><option value="Done">Done</option>
						</select>
					</div>
					<button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '0.75rem' }}>{feature ? 'Save Changes' : 'Add Feature'}</button>
				</form>
			</div>
		</div>
	);
};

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

const statusColors: Record<string, string> = { Planning: 'var(--text-muted)', 'In Progress': 'var(--accent)', Review: 'var(--severity-medium)', Done: 'var(--severity-low)' };

const FeatureView = () => {
	const ctx = useContext(AppContext);
	const [showModal, setShowModal] = useState(false);
	const [editFeature, setEditFeature] = useState<Feature | undefined>();
	const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
	if (!ctx) return null;

	return (
		<div style={{ padding: '2.5rem' }}>
			<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
				<div>
					<h1 style={{ fontSize: '1.8rem', fontWeight: 800 }}>Features ({ctx.features.length})</h1>
					<p style={{ color: 'var(--text-muted)', marginTop: '0.25rem' }}>Organize your project into logical modules and features.</p>
				</div>
				{ctx.user?.isAdmin && <button className="btn btn-primary" onClick={() => { setEditFeature(undefined); setShowModal(true); }} style={{ padding: '0.7rem 1.5rem' }}><Plus size={18} />Add Feature</button>}
			</div>

			{ctx.features.length === 0 ? (
				<div className="glass" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
					<Layers size={48} style={{ marginBottom: '1rem', opacity: 0.3 }} /><p>No features yet. Add a feature to start creating test cases.</p>
				</div>
			) : (
				<div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
					{ctx.features.map(f => {
						const tcCount = ctx.testCases.filter(tc => tc.featureId === f.id).length;
						const defectCount = ctx.defects.filter(d => d.featureId === f.id).length;
						const passCount = ctx.testCases.filter(tc => tc.featureId === f.id && tc.status === 'Pass').length;
						return (
							<div key={f.id} className="glass animate-fade" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.5rem', cursor: 'pointer', border: '1px solid rgba(255,255,255,0.05)' }}
								onClick={() => ctx.setActiveView(`feature-${f.id}`)}>
								<div style={{ width: '56px', height: '56px', borderRadius: '14px', background: 'rgba(139,92,246,0.1)', display: 'grid', placeItems: 'center', border: '1px solid rgba(139,92,246,0.2)' }}>
									<Layers size={26} color="var(--primary)" />
								</div>
								<div style={{ flex: 1 }}>
									<div style={{ fontWeight: 700, fontSize: '1.15rem', color: 'white' }}>{f.name}</div>
									<div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.35rem', lineHeight: '1.5' }}>{f.description || 'No description provided for this feature.'}</div>
									<div style={{ display: 'flex', gap: '1.5rem', marginTop: '0.75rem', fontSize: '0.8rem', fontWeight: 500 }}>
										<span style={{ color: 'var(--accent)', display: 'flex', alignItems: 'center', gap: '4px' }}><div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--accent)' }} />{tcCount} Test Cases</span>
										<span style={{ color: 'var(--severity-low)', display: 'flex', alignItems: 'center', gap: '4px' }}><div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--severity-low)' }} />{passCount} Passed</span>
										<span style={{ color: 'var(--severity-high)', display: 'flex', alignItems: 'center', gap: '4px' }}><div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--severity-high)' }} />{defectCount} Defects</span>
									</div>
								</div>
								<div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
									<span style={{ padding: '5px 14px', borderRadius: '10px', fontSize: '0.75rem', fontWeight: 600, background: `${statusColors[f.status]}15`, color: statusColors[f.status], border: `1px solid ${statusColors[f.status]}30`, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{f.status}</span>
									<div style={{ display: 'flex', gap: '0.6rem' }} onClick={e => e.stopPropagation()}>
										{ctx.user?.isAdmin && (
											<>
												<div className="glass" style={{ width: '32px', height: '32px', display: 'grid', placeItems: 'center', borderRadius: '8px', cursor: 'pointer' }} onClick={() => { setEditFeature(f); setShowModal(true); }}>
													<Edit3 size={15} color="var(--accent)" />
												</div>
												<div className="glass" style={{ width: '32px', height: '32px', display: 'grid', placeItems: 'center', borderRadius: '8px', cursor: 'pointer' }} onClick={() => setDeleteTarget(f.id)}>
													<Trash2 size={15} color="var(--severity-high)" />
												</div>
											</>
										)}
									</div>
									<ChevronRight size={20} color="var(--text-muted)" style={{ opacity: 0.5 }} />
								</div>
							</div>
						);
					})}
				</div>
			)}

			{showModal && <FeatureModal feature={editFeature} onClose={() => setShowModal(false)} />}
			{deleteTarget && <ConfirmDialog message="Delete this feature and all its test cases and defects?" onConfirm={() => { ctx.deleteFeature(deleteTarget); setDeleteTarget(null); }} onCancel={() => setDeleteTarget(null)} />}
		</div>
	);
};

export default FeatureView;
