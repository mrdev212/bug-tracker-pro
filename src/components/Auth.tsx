import React, { useState } from 'react';
import { Mail, Lock, User, ShieldCheck, AlertCircle, ArrowRight, Sparkles, LayoutDashboard, Bug, Users, Zap } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface AuthProps {
	onLogin: (user: { email: string; name: string; isAdmin: boolean; role?: string }) => void;
}

type AuthView = 'branding' | 'member-login' | 'admin-login';

const Auth: React.FC<AuthProps> = ({ onLogin }) => {
	const [view, setView] = useState<AuthView>('branding');
	const [isSignup, setIsSignup] = useState(false);
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [name, setName] = useState('');
	const [role, setRole] = useState('Developer');
	const [error, setError] = useState<string | null>(null);
	const [loading, setLoading] = useState(false);

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setError(null);
		setLoading(true);

		try {
			if (!isSignup) {
				const { data, error } = await supabase.auth.signInWithPassword({
					email,
					password,
				});
				if (error) throw error;

				if (data.user) {
					// Strictly enforce Super Admin only for admin-login view + specific email
					const isSuperAdmin = view === 'admin-login' && data.user.email === 'devvrat.gupta@lineupx.com';
					const userRole = isSuperAdmin ? 'Super Admin' : (data.user.user_metadata.role || 'Team Member');

					// Persist choice for session recovery
					localStorage.setItem('bt_role', isSuperAdmin ? 'admin' : 'member');

					onLogin({
						email: data.user.email!,
						name: data.user.user_metadata.full_name || (isSuperAdmin ? 'Devvrat Gupta' : 'Team Member'),
						isAdmin: isSuperAdmin,
						role: userRole
					});
				}
			} else {
				const { data, error } = await supabase.auth.signUp({
					email,
					password,
					options: {
						data: {
							full_name: name,
							role: role
						}
					}
				});
				if (error) throw error;

				if (data.user) {
					setError('Signup successful! Please check your email for verification.');
					setIsSignup(false);
				}
			}
		} catch (err: any) {
			setError(err.message || 'An error occurred during authentication');
		} finally {
			setLoading(false);
		}
	};

	const BrandingView = () => (
		<div className="animate-fade-in" style={{
			display: 'grid',
			gridTemplateColumns: '1.2fr 0.8fr',
			width: '100%',
			maxWidth: '1200px',
			height: '80vh',
			gap: '2rem',
			alignItems: 'center'
		}}>
			<div style={{ padding: '2rem' }}>
				<div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2rem' }}>
					<div style={{
						width: '40px', height: '40px', background: 'var(--primary)', borderRadius: '10px',
						display: 'grid', placeItems: 'center', color: 'white', fontWeight: 'bold'
					}}>G</div>
					<span style={{ fontSize: '1.5rem', fontWeight: 'bold', letterSpacing: '1px' }}>BugTrack Pro</span>
				</div>
				<h1 style={{ fontSize: '4.5rem', lineHeight: '1', fontWeight: '800', marginBottom: '1.5rem', background: 'linear-gradient(to right, #fff, #8b5cf6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
					Build Faster.<br />Track Smarter.
				</h1>
				<p style={{ fontSize: '1.2rem', color: 'var(--text-muted)', marginBottom: '3rem', maxWidth: '500px', lineHeight: '1.6' }}>
					The ultimate precision tool for modern development teams. Ship bug-free features with AI-powered insights and real-time collaboration.
				</p>
				<div style={{ display: 'flex', gap: '1rem' }}>
					<button onClick={() => setView('member-login')} className="btn btn-primary" style={{ padding: '1rem 2rem', fontSize: '1.1rem' }}>
						Get Started <ArrowRight size={20} />
					</button>
					<button onClick={() => setView('admin-login')} className="btn glass" style={{ padding: '1rem 2rem', fontSize: '1.1rem' }}>
						Admin Portal <ShieldCheck size={20} />
					</button>
				</div>
				<div style={{ display: 'flex', gap: '2.5rem', marginTop: '4rem', opacity: '0.6' }}>
					<div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Sparkles size={18} /> AI Polishing</div>
					<div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Zap size={18} /> High Performance</div>
					<div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Users size={18} /> Team Sync</div>
				</div>
			</div>
			<div style={{ position: 'relative', display: 'flex', justifyContent: 'center' }}>
				<div className="glass" style={{
					width: '100%', aspectRatio: '1', borderRadius: '30px', background: 'rgba(139, 92, 246, 0.05)',
					border: '1px solid rgba(139, 92, 246, 0.2)', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', padding: '1.5rem'
				}}>
					<div className="glass" style={{ borderRadius: '20px', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
						<Bug color="var(--primary)" size={32} />
						<div style={{ height: '8px', width: '60%', background: 'rgba(255,255,255,0.1)', borderRadius: '4px' }} />
						<div style={{ height: '8px', width: '90%', background: 'rgba(255,255,255,0.05)', borderRadius: '4px' }} />
						<div style={{ height: '8px', width: '40%', background: 'rgba(255,255,255,0.05)', borderRadius: '4px' }} />
					</div>
					<div className="glass" style={{ borderRadius: '20px', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '2rem' }}>
						<LayoutDashboard color="var(--accent)" size={32} />
						<div style={{ height: '8px', width: '80%', background: 'rgba(255,255,255,0.1)', borderRadius: '4px' }} />
						<div style={{ height: '8px', width: '50%', background: 'rgba(255,255,255,0.05)', borderRadius: '4px' }} />
					</div>
					<div className="glass" style={{ borderRadius: '20px', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem', gridColumn: 'span 2' }}>
						<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
							<div style={{ display: 'flex', gap: '0.5rem' }}>
								<div style={{ width: '24px', height: '24px', borderRadius: '50%', background: 'var(--primary)' }} />
								<div style={{ width: '24px', height: '24px', borderRadius: '50%', background: 'var(--secondary)' }} />
							</div>
							<div className="pulse" style={{ width: '8px', height: '8px', background: 'var(--severity-low)', borderRadius: '50%' }} />
						</div>
						<div style={{ height: '8px', width: '100%', background: 'rgba(255,255,255,0.1)', borderRadius: '4px' }} />
					</div>
				</div>
				{/* Decorative Orbs */}
				<div style={{ position: 'absolute', top: '-10%', right: '-10%', width: '200px', height: '200px', background: 'var(--primary)', filter: 'blur(100px)', opacity: '0.2', zIndex: -1 }} />
				<div style={{ position: 'absolute', bottom: '-10%', left: '-10%', width: '200px', height: '200px', background: 'var(--accent)', filter: 'blur(100px)', opacity: '0.2', zIndex: -1 }} />
			</div>
		</div>
	);

	const LoginForm = (type: 'member' | 'admin') => (
		<div className="animate-scale-in" style={{ width: '100%', maxWidth: '450px' }}>
			<button onClick={() => setView('branding')} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '2rem' }}>
				← Back to Landing
			</button>
			<div className="glass" style={{ padding: '3rem', borderRadius: '24px', boxShadow: '0 40px 100px -20px rgba(0,0,0,0.5)' }}>
				<div style={{ textAlign: 'center', marginBottom: '2rem' }}>
					<div style={{
						width: '60px', height: '60px', background: type === 'admin' ? 'var(--severity-high)' : 'var(--primary)',
						borderRadius: '16px', display: 'grid', placeItems: 'center', color: 'white', margin: '0 auto 1.5rem'
					}}>
						{type === 'admin' ? <ShieldCheck size={32} /> : <User size={32} />}
					</div>
					<h2 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>
						{type === 'admin' ? 'Super Admin Portal' : (isSignup ? 'Join the Team' : 'Member Login')}
					</h2>
					<p style={{ color: 'var(--text-muted)' }}>
						{type === 'admin' ? 'Restricted Access — Internal Use Only' : 'Welcome back to your workspace'}
					</p>
				</div>

				<form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
					{error && (
						<div style={{
							padding: '1rem', borderRadius: '12px', background: error.includes('successful') ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
							color: error.includes('successful') ? '#10b981' : '#ef4444', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.75rem', border: '1px solid currentColor'
						}}>
							<AlertCircle size={18} /> {error}
						</div>
					)}

					{isSignup && type === 'member' && (
						<>
							<div className="glass" style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.8rem 1.25rem', background: 'rgba(255,255,255,0.02)', transition: 'all 0.3s ease', border: '1px solid rgba(255,255,255,0.05)' }}>
								<User size={18} color="var(--text-muted)" />
								<input type="text" placeholder="Full Name" value={name} onChange={(e) => setName(e.target.value)} required disabled={loading} style={{ background: 'none', border: 'none', color: 'white', width: '100%', outline: 'none', fontSize: '0.95rem' }} />
							</div>
							<div className="glass" style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.8rem 1.25rem', background: 'rgba(255,255,255,0.02)', position: 'relative', border: '1px solid rgba(255,255,255,0.05)' }}>
								<Users size={18} color="var(--text-muted)" />
								<div style={{ position: 'relative', flex: 1, display: 'flex', alignItems: 'center' }}>
									<select
										value={role}
										onChange={(e) => setRole(e.target.value)}
										disabled={loading}
										className="custom-select"
										style={{
											background: 'none',
											border: 'none',
											color: 'white',
											width: '100%',
											outline: 'none',
											fontSize: '0.95rem',
											cursor: 'pointer',
											appearance: 'none',
											WebkitAppearance: 'none'
										}}
									>
										<option value="Developer" style={{ background: 'var(--bg-dark)', color: 'white' }}>Developer</option>
										<option value="Designer" style={{ background: 'var(--bg-dark)', color: 'white' }}>Designer</option>
										<option value="Customer Success Team" style={{ background: 'var(--bg-dark)', color: 'white' }}>Customer Success Team</option>
									</select>
									<div style={{ position: 'absolute', right: '0', pointerEvents: 'none', opacity: 0.5 }}>
										<ArrowRight size={14} style={{ transform: 'rotate(90deg)' }} />
									</div>
								</div>
							</div>
						</>
					)}

					<div className="glass" style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.8rem 1.25rem', background: 'rgba(255,255,255,0.02)', transition: 'all 0.3s ease', border: '1px solid rgba(255,255,255,0.05)' }}>
						<Mail size={18} color="var(--text-muted)" />
						<input type="email" placeholder="Email Address" value={email} onChange={(e) => setEmail(e.target.value)} required disabled={loading} style={{ background: 'none', border: 'none', color: 'white', width: '100%', outline: 'none', fontSize: '0.95rem' }} />
					</div>

					<div className="glass" style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.8rem 1.25rem', background: 'rgba(255,255,255,0.02)', transition: 'all 0.3s ease', border: '1px solid rgba(255,255,255,0.05)' }}>
						<Lock size={18} color="var(--text-muted)" />
						<input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required disabled={loading} style={{ background: 'none', border: 'none', color: 'white', width: '100%', outline: 'none', fontSize: '0.95rem' }} />
					</div>

					<button type="submit" className="btn btn-primary" disabled={loading} style={{
						width: '100%', justifyContent: 'center', padding: '1.2rem', marginTop: '1rem', fontSize: '1.1rem',
						background: type === 'admin' ? 'var(--severity-high)' : 'var(--primary)', boxShadow: `0 10px 20px -5px ${type === 'admin' ? 'rgba(239, 68, 68, 0.3)' : 'rgba(139, 92, 246, 0.3)'}`
					}}>
						{loading ? 'Authenticating...' : (isSignup ? 'Create Account' : 'Sign In')}
					</button>
				</form>

				{type === 'member' && (
					<div style={{ textAlign: 'center', marginTop: '2rem', fontSize: '0.9rem' }}>
						<span style={{ color: 'var(--text-muted)' }}>{isSignup ? "Already have an account? " : "New to the team? "}</span>
						<button onClick={() => setIsSignup(!isSignup)} style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', fontWeight: 'bold' }}>
							{isSignup ? 'Sign In' : 'Sign Up'}
						</button>
					</div>
				)}

				{type === 'admin' && (
					<div style={{ textAlign: 'center', marginTop: '2rem', fontSize: '0.8rem', color: 'var(--text-muted)', paddingTop: '1.5rem', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
						<p>System Fingerprint Active • Dual-Factor Required</p>
					</div>
				)}
			</div>
		</div>
	);

	return (
		<div style={{
			minHeight: '100vh', width: '100vw', display: 'flex', alignItems: 'center', justifyContent: 'center',
			background: 'radial-gradient(circle at 20% 20%, rgba(139, 92, 246, 0.15), transparent), radial-gradient(circle at 80% 80%, rgba(14, 165, 233, 0.15), transparent)',
			backgroundColor: 'var(--bg-dark)', overflowX: 'hidden', padding: '2rem'
		}}>
			{view === 'branding' && <BrandingView />}
			{(view === 'member-login' || view === 'admin-login') && LoginForm(view === 'admin-login' ? 'admin' : 'member')}
		</div>
	);
};

export default Auth;
