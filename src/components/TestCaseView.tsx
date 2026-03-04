import React, { useState, useContext } from 'react';
import { Plus, Edit3, Trash2, X, ArrowLeft, CheckCircle2, XCircle, AlertTriangle, Circle, Sparkles, Code, Copy, Check } from 'lucide-react';
import { AppContext } from '../context';
import { TestCase, Severity, TestCaseStatus } from '../types';
import { generateTestCases, generateAutomationScript } from '../lib/gemini';
import { modalOverlayStyle, modalBoxStyle, inputStyle, selectStyle, textareaStyle, labelStyle } from '../styles';

const statusIcons: Record<TestCaseStatus, { icon: any; color: string }> = {
	'Not Run': { icon: Circle, color: 'var(--text-muted)' },
	Pass: { icon: CheckCircle2, color: 'var(--severity-low)' },
	Fail: { icon: XCircle, color: 'var(--severity-high)' },
	Blocked: { icon: AlertTriangle, color: 'var(--severity-medium)' },
};

const TCModal = ({ featureId, tc, onClose }: { featureId: string; tc?: TestCase; onClose: () => void }) => {
	const ctx = useContext(AppContext);
	const [title, setTitle] = useState(tc?.title || '');
	const [preconditions, setPreconditions] = useState(tc?.preconditions || '');
	const [steps, setSteps] = useState(tc?.steps || '');
	const [expectedResult, setExpectedResult] = useState(tc?.expectedResult || '');
	const [actualResult, setActualResult] = useState(tc?.actualResult || '');
	const [status, setStatus] = useState<TestCaseStatus>(tc?.status || 'Not Run');
	const [priority, setPriority] = useState<Severity>(tc?.priority || 'Medium');

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		if (!ctx) return;
		if (tc) {
			ctx.updateTestCase({ ...tc, title, preconditions, steps, expectedResult, actualResult, status, priority });
		} else {
			ctx.addTestCase({ featureId, title, preconditions, steps, expectedResult, actualResult, status, priority });
		}
		onClose();
	};

	return (
		<div style={modalOverlayStyle} onClick={onClose}>
			<div className="glass animate-fade" style={{ ...modalBoxStyle, maxWidth: '580px', maxHeight: '85vh', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
				<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
					<h2 style={{ fontSize: '1.25rem' }}>{tc ? 'Edit Test Case' : 'Create Test Case'}</h2>
					<X size={20} style={{ cursor: 'pointer', color: 'var(--text-muted)' }} onClick={onClose} />
				</div>
				<form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
					<div><label style={labelStyle}>Test Case Title</label><input style={inputStyle} value={title} onChange={e => setTitle(e.target.value)} required placeholder="e.g. Verify login with valid credentials" /></div>
					<div><label style={labelStyle}>Preconditions</label><textarea style={textareaStyle} value={preconditions} onChange={e => setPreconditions(e.target.value)} placeholder="Any prerequisites before running..." /></div>
					<div><label style={labelStyle}>Steps to Execute</label><textarea style={{ ...textareaStyle, minHeight: '100px' }} value={steps} onChange={e => setSteps(e.target.value)} required placeholder="1. Open login page&#10;2. Enter email&#10;3. Enter password&#10;4. Click Submit" /></div>
					<div><label style={labelStyle}>Expected Result</label><textarea style={textareaStyle} value={expectedResult} onChange={e => setExpectedResult(e.target.value)} required placeholder="User should be redirected to the dashboard" /></div>
					<div><label style={labelStyle}>Actual Result</label><textarea style={textareaStyle} value={actualResult} onChange={e => setActualResult(e.target.value)} placeholder="Leave blank if not yet executed" /></div>
					<div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
						<div><label style={labelStyle}>Status</label>
							<select style={selectStyle} value={status} onChange={e => setStatus(e.target.value as TestCaseStatus)}>
								<option value="Not Run">Not Run</option><option value="Pass">Pass</option><option value="Fail">Fail</option><option value="Blocked">Blocked</option>
							</select>
						</div>
						<div><label style={labelStyle}>Priority</label>
							<select style={selectStyle} value={priority} onChange={e => setPriority(e.target.value as Severity)}>
								<option value="Low">Low</option><option value="Medium">Medium</option><option value="High">High</option><option value="Critical">Critical</option>
							</select>
						</div>
					</div>
					<button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '0.75rem' }}>{tc ? 'Save Changes' : 'Create Test Case'}</button>
				</form>
			</div>
		</div>
	);
};

const ScriptModal = ({ code, onClose }: { code: string; onClose: () => void }) => {
	const [copied, setCopied] = useState(false);

	const handleCopy = () => {
		navigator.clipboard.writeText(code);
		setCopied(true);
		setTimeout(() => setCopied(false), 2000);
	};

	return (
		<div style={modalOverlayStyle} onClick={onClose}>
			<div className="glass animate-fade" style={{ ...modalBoxStyle, maxWidth: '800px', padding: '2rem' }} onClick={e => e.stopPropagation()}>
				<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
					<h2 style={{ fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
						<Code size={20} color="var(--primary)" /> Automation Script (Playwright)
					</h2>
					<div style={{ display: 'flex', gap: '0.75rem' }}>
						<button className="btn" onClick={handleCopy} style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem', background: 'rgba(255,255,255,0.05)' }}>
							{copied ? <Check size={14} color="var(--severity-low)" /> : <Copy size={14} />} {copied ? 'Copied' : 'Copy Code'}
						</button>
						<X size={20} style={{ cursor: 'pointer', color: 'var(--text-muted)' }} onClick={onClose} />
					</div>
				</div>
				<pre style={{
					background: '#0f172a',
					padding: '1.5rem',
					borderRadius: '12px',
					overflow: 'auto',
					maxHeight: '60vh',
					fontSize: '0.85rem',
					lineHeight: '1.6',
					color: '#e2e8f0',
					border: '1px solid rgba(255,255,255,0.1)',
					fontFamily: 'monospace'
				}}>
					<code>{code}</code>
				</pre>
				<p style={{ marginTop: '1rem', color: 'var(--text-muted)', fontSize: '0.75rem' }}>
					* This script is generated by AI based on your manual test steps. Please review and adjust as needed.
				</p>
			</div>
		</div>
	);
};

const TestCaseView = ({ featureId }: { featureId: string }) => {
	const ctx = useContext(AppContext);
	const [showModal, setShowModal] = useState(false);
	const [editTC, setEditTC] = useState<TestCase | undefined>();
	const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
	const [isGenerating, setIsGenerating] = useState(false);
	const [activeScript, setActiveScript] = useState<string | null>(null);
	const [isGeneratingScript, setIsGeneratingScript] = useState<string | null>(null);
	if (!ctx) return null;

	const feature = ctx.features.find(f => f.id === featureId);
	const testCases = ctx.testCases.filter(tc => tc.featureId === featureId);

	return (
		<div style={{ padding: '2.5rem' }}>
			<button className="btn" style={{ marginBottom: '1.5rem', background: 'transparent', color: 'var(--accent)', padding: 0 }} onClick={() => ctx.setActiveView('features')}>
				<ArrowLeft size={16} /> Back to Features
			</button>
			<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
				<div>
					<h1 style={{ fontSize: '1.8rem', fontWeight: 800 }}>{feature?.name || 'Feature'}</h1>
					<p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.25rem' }}>{feature?.description}</p>
				</div>
				<div style={{ display: 'flex', gap: '1rem' }}>
					{ctx.user?.isAdmin && (
						<>
							<button
								className="btn"
								onClick={async () => {
									if (!feature) return;
									setIsGenerating(true);
									try {
										const aiCases = await generateTestCases(feature.name, feature.description);
										aiCases.forEach((c: any) => {
											ctx.addTestCase({
												featureId: feature.id,
												title: c.title,
												preconditions: 'None',
												steps: c.steps,
												expectedResult: c.expectedResult,
												actualResult: '',
												priority: c.priority,
												status: 'Not Run'
											});
										});
									} catch (err) {
										alert("AI generation failed. Check your API key or connection.");
									} finally {
										setIsGenerating(false);
									}
								}}
								disabled={isGenerating}
								style={{ background: 'rgba(139,92,246,0.1)', color: 'var(--primary)', border: '1px solid var(--primary)' }}
							>
								{isGenerating ? 'Generating...' : <><Sparkles size={18} /> Generate with AI</>}
							</button>
							<button className="btn btn-primary" onClick={() => { setEditTC(undefined); setShowModal(true); }} style={{ padding: '0.7rem 1.5rem' }}><Plus size={18} />Add Test Case</button>
						</>
					)}
				</div>
			</div>

			{/* Summary */}
			<div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.5rem', marginBottom: '2.5rem' }}>
				{(['Not Run', 'Pass', 'Fail', 'Blocked'] as TestCaseStatus[]).map(s => {
					const info = statusIcons[s];
					const Icon = info.icon;
					return (
						<div key={s} className="glass" style={{ padding: '1.25rem', borderLeft: `4px solid ${info.color}`, display: 'flex', alignItems: 'center', gap: '1rem' }}>
							<Icon size={22} color={info.color} />
							<div><div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{testCases.filter(tc => tc.status === s).length}</div><div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{s}</div></div>
						</div>
					);
				})}
			</div>

			{testCases.length === 0 ? (
				<div className="glass" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
					<p>No test cases yet. Click "Add Test Case" to create one.</p>
				</div>
			) : (
				<div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
					{testCases.map((tc, idx) => {
						const info = statusIcons[tc.status];
						const Icon = info.icon;
						return (
							<div key={tc.id} className="glass" style={{ padding: '1.25rem' }}>
								<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
									<div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
										<span style={{ fontWeight: 'bold', color: 'var(--text-muted)', fontSize: '0.8rem' }}>TC-{String(idx + 1).padStart(3, '0')}</span>
										<span style={{ fontWeight: 'bold' }}>{tc.title}</span>
										<span style={{ padding: '2px 8px', borderRadius: '12px', fontSize: '0.7rem', background: `var(--severity-${tc.priority.toLowerCase()})` }}>{tc.priority}</span>
									</div>
									<div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
										<div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: info.color, fontSize: '0.85rem', fontWeight: 600 }}><Icon size={18} />{tc.status}</div>
										<div style={{ display: 'flex', gap: '0.6rem' }}>
											<div
												className="glass"
												title="Generate Automation Script"
												style={{ width: '30px', height: '30px', display: 'grid', placeItems: 'center', borderRadius: '8px', cursor: isGeneratingScript ? 'not-allowed' : 'pointer', opacity: isGeneratingScript === tc.id ? 0.5 : 1 }}
												onClick={async (e) => {
													e.stopPropagation();
													if (isGeneratingScript) return;
													setIsGeneratingScript(tc.id);
													try {
														const script = await generateAutomationScript(tc);
														setActiveScript(script);
													} catch (err) {
														alert("Failed to generate script.");
													} finally {
														setIsGeneratingScript(null);
													}
												}}
											>
												{isGeneratingScript === tc.id ? (
													<div className="pulse" style={{ width: '10px', height: '10px', background: 'var(--primary)', borderRadius: '50%' }} />
												) : (
													<Code size={14} color="var(--primary)" />
												)}
											</div>
											{ctx.user?.isAdmin && (
												<>
													<div className="glass" style={{ width: '30px', height: '30px', display: 'grid', placeItems: 'center', borderRadius: '8px', cursor: 'pointer' }} onClick={(e) => { e.stopPropagation(); setEditTC(tc); setShowModal(true); }}>
														<Edit3 size={14} color="var(--accent)" />
													</div>
													<div className="glass" style={{ width: '30px', height: '30px', display: 'grid', placeItems: 'center', borderRadius: '8px', cursor: 'pointer' }} onClick={(e) => { e.stopPropagation(); setDeleteTarget(tc.id); }}>
														<Trash2 size={14} color="var(--severity-high)" />
													</div>
												</>
											)}
										</div>
									</div>
								</div>
								<div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', fontSize: '0.82rem' }}>
									<div><strong style={{ color: 'var(--text-muted)' }}>Steps:</strong><pre style={{ whiteSpace: 'pre-wrap', marginTop: '0.25rem', color: 'var(--text-muted)', background: 'rgba(255,255,255,0.02)', padding: '0.5rem', borderRadius: '6px' }}>{tc.steps}</pre></div>
									<div><strong style={{ color: 'var(--text-muted)' }}>Expected:</strong><p style={{ marginTop: '0.25rem', color: 'var(--severity-low)' }}>{tc.expectedResult}</p>
										{tc.actualResult && <><strong style={{ color: 'var(--text-muted)', marginTop: '0.5rem', display: 'block' }}>Actual:</strong><p style={{ marginTop: '0.25rem', color: tc.status === 'Fail' ? 'var(--severity-high)' : 'var(--text-muted)' }}>{tc.actualResult}</p></>}
									</div>
								</div>
							</div>
						);
					})}
				</div>
			)}

			{showModal && <TCModal featureId={featureId} tc={editTC} onClose={() => { setShowModal(false); setEditTC(undefined); }} />}
			{deleteTarget && (
				<div style={modalOverlayStyle} onClick={() => setDeleteTarget(null)}>
					<div className="glass animate-fade" style={{ ...modalBoxStyle, maxWidth: '380px', textAlign: 'center' }} onClick={e => e.stopPropagation()}>
						<p>Delete this test case?</p>
						<div style={{ display: 'flex', gap: '1rem' }}>
							<button className="btn" style={{ flex: 1, justifyContent: 'center', background: 'var(--secondary)', color: 'white' }} onClick={() => setDeleteTarget(null)}>Cancel</button>
							<button className="btn" style={{ flex: 1, justifyContent: 'center', background: 'var(--severity-high)', color: 'white' }} onClick={() => { ctx.deleteTestCase(deleteTarget); setDeleteTarget(null); }}>Delete</button>
						</div>
					</div>
				</div>
			)}
			{activeScript && <ScriptModal code={activeScript} onClose={() => setActiveScript(null)} />}
		</div>
	);
};

export default TestCaseView;
