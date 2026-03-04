import React, { useState, useEffect, useRef, useContext } from 'react';
import { Send, Bot, User, Sparkles, Terminal, MessageSquare, Zap, Copy, Check } from 'lucide-react';
import { AppContext } from '../context';
import { ChatMessage } from '../types';
import { generateAIResponse } from '../lib/gemini';

const AIAssistant = () => {
	const ctx = useContext(AppContext);
	useEffect(() => { console.log("AI Assistant mounted"); }, []);
	if (!ctx) return <div style={{ padding: '2rem', color: 'var(--text-muted)' }}>Loading AI context...</div>;

	const [input, setInput] = useState('');
	const [messages, setMessages] = useState<ChatMessage[]>([
		{
			id: '1',
			role: 'assistant',
			content: "Hello! I'm your BugTrack AI Assistant. I can help you write better bug reports, generate test cases, or answer any questions about your project. What can I do for you today?",
			timestamp: new Date().toISOString()
		}
	]);
	const [isTyping, setIsTyping] = useState(false);
	const messagesEndRef = useRef<HTMLDivElement>(null);

	const scrollToBottom = () => {
		messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
	};

	useEffect(() => {
		scrollToBottom();
	}, [messages]);

	const handleSend = async (e?: React.FormEvent) => {
		if (e) e.preventDefault();
		const prompt = input.trim();
		if (!prompt || isTyping) return;

		const userMsg: ChatMessage = {
			id: Date.now().toString(),
			role: 'user',
			content: prompt,
			timestamp: new Date().toISOString()
		};

		setMessages(prev => [...prev, userMsg]);
		setInput('');
		setIsTyping(true);

		try {
			const aiResponse = await generateAIResponse(prompt, {
				tasksCount: ctx.tasks.length,
				featuresCount: ctx.features.length,
				recentTasks: ctx.tasks.slice(-5).map(t => t.title),
				activeFeatures: ctx.features.filter(f => f.status !== 'Done').map(f => f.name)
			});

			const assistantMsg: ChatMessage = {
				id: (Date.now() + 1).toString(),
				role: 'assistant',
				content: aiResponse,
				timestamp: new Date().toISOString()
			};

			setMessages(prev => [...prev, assistantMsg]);
		} catch (error: any) {
			const errorMsg: ChatMessage = {
				id: (Date.now() + 1).toString(),
				role: 'assistant',
				content: `⚠️ Error: ${error.message || "Failed to get AI response."}\n\nPlease make sure your VITE_GEMINI_API_KEY is correctly set in the .env file.`,
				timestamp: new Date().toISOString()
			};
			setMessages(prev => [...prev, errorMsg]);
		} finally {
			setIsTyping(false);
		}
	};

	const quickPrompts = [
		"How to write a perfect bug report?",
		"Generate test cases for Login",
		"Analyze project status",
		"Identify critical defects"
	];

	return (
		<div className="animate-fade" style={{
			padding: '2rem',
			height: 'calc(100vh - 84px)',
			display: 'flex',
			flexDirection: 'column',
			gap: '1.5rem'
		}}>
			<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
				<div>
					<h1 style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
						<Sparkles size={28} color="var(--primary)" />
						AI Assistant
					</h1>
					<p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.25rem' }}>
						Powered by Google Gemini Pro for QA & Development assistance
					</p>
				</div>
				<div className="glass" style={{ padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem' }}>
					<div style={{ width: '8px', height: '8px', background: 'var(--severity-low)', borderRadius: '50%' }} />
					System Online
				</div>
			</div>

			<div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '1.5rem', flex: 1, minHeight: 0 }}>
				{/* Chat Area */}
				<div className="glass" style={{
					display: 'flex',
					flexDirection: 'column',
					background: 'rgba(255,255,255,0.02)',
					position: 'relative',
					overflow: 'hidden'
				}}>
					{/* Messages */}
					<div style={{
						flex: 1,
						overflowY: 'auto',
						padding: '1.5rem',
						display: 'flex',
						flexDirection: 'column',
						gap: '1.5rem'
					}}>
						{messages.map((msg) => (
							<div
								key={msg.id}
								style={{
									display: 'flex',
									gap: '1rem',
									flexDirection: msg.role === 'user' ? 'row-reverse' : 'row',
									alignItems: 'flex-start'
								}}
							>
								<div style={{
									width: '36px',
									height: '36px',
									borderRadius: '10px',
									background: msg.role === 'assistant' ? 'var(--primary)' : 'var(--accent)',
									display: 'grid',
									placeItems: 'center',
									flexShrink: 0
								}}>
									{msg.role === 'assistant' ? <Bot size={20} color="white" /> : <User size={20} color="white" />}
								</div>
								<div style={{
									maxWidth: '80%',
									padding: '1rem',
									borderRadius: '12px',
									background: msg.role === 'assistant' ? 'rgba(255,255,255,0.05)' : 'var(--primary)',
									color: 'white',
									fontSize: '0.95rem',
									lineHeight: '1.5',
									position: 'relative'
								}}>
									<div style={{ whiteSpace: 'pre-wrap' }}>{msg.content}</div>
									<div style={{
										fontSize: '0.7rem',
										opacity: 0.5,
										marginTop: '0.5rem',
										textAlign: msg.role === 'user' ? 'right' : 'left'
									}}>
										{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
									</div>
								</div>
							</div>
						))}
						{isTyping && (
							<div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
								<div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'var(--primary)', display: 'grid', placeItems: 'center' }}>
									<Bot size={20} color="white" />
								</div>
								<div className="glass" style={{ padding: '0.75rem 1.25rem', borderRadius: '12px' }}>
									<div className="typing-indicator">
										<span></span><span></span><span></span>
									</div>
								</div>
							</div>
						)}
						<div ref={messagesEndRef} />
					</div>

					{/* Input Area */}
					<div style={{ padding: '1.5rem', borderTop: '1px solid var(--border)' }}>
						<form onSubmit={handleSend} style={{ position: 'relative' }}>
							<input
								type="text"
								value={input}
								onChange={(e) => setInput(e.target.value)}
								placeholder="Type your prompt here..."
								style={{
									width: '100%',
									padding: '1rem 3.5rem 1rem 1.25rem',
									background: 'rgba(255,255,255,0.05)',
									border: '1px solid var(--border)',
									borderRadius: '12px',
									color: 'white',
									outline: 'none',
									fontSize: '1rem'
								}}
							/>
							<button
								type="submit"
								style={{
									position: 'absolute',
									right: '0.5rem',
									top: '50%',
									transform: 'translateY(-50%)',
									background: 'var(--primary)',
									border: 'none',
									borderRadius: '8px',
									width: '36px',
									height: '36px',
									display: 'grid',
									placeItems: 'center',
									cursor: 'pointer',
									color: 'white'
								}}
							>
								<Send size={18} />
							</button>
						</form>
					</div>
				</div>

				{/* Sidebar Actions */}
				<div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
					<div className="glass" style={{ padding: '1.5rem' }}>
						<h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', fontSize: '1rem' }}>
							<Zap size={18} color="var(--accent)" />
							Quick Prompts
						</h3>
						<div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
							{quickPrompts.map((prompt) => (
								<button
									key={prompt}
									onClick={() => setInput(prompt)}
									className="btn"
									style={{
										justifyContent: 'flex-start',
										fontSize: '0.85rem',
										background: 'rgba(255,255,255,0.03)',
										border: '1px solid var(--border)'
									}}
								>
									{prompt}
								</button>
							))}
						</div>
					</div>

					<div className="glass" style={{ padding: '1.5rem', flex: 1 }}>
						<h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', fontSize: '1rem' }}>
							<Terminal size={18} color="var(--primary)" />
							Smart Actions
						</h3>
						<p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
							Context-aware tools to help you manage your project data.
						</p>
						<div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
							<div className="glass" style={{ padding: '0.75rem', fontSize: '0.85rem', cursor: 'pointer', background: 'rgba(139,92,246,0.1)' }}>
								<strong>Generate Test Cases</strong>
								<div style={{ fontSize: '0.75rem', opacity: 0.7 }}>From active features</div>
							</div>
							<div className="glass" style={{ padding: '0.75rem', fontSize: '0.85rem', cursor: 'pointer' }}>
								<strong>Optimize Descriptions</strong>
								<div style={{ fontSize: '0.75rem', opacity: 0.7 }}>Improve bug readability</div>
							</div>
							<div className="glass" style={{ padding: '0.75rem', fontSize: '0.85rem', cursor: 'pointer' }}>
								<strong>Project Health Check</strong>
								<div style={{ fontSize: '0.75rem', opacity: 0.7 }}>Statistical analysis</div>
							</div>
						</div>
					</div>
				</div>
			</div>

			<style>{`
        .typing-indicator {
          display: flex;
          gap: 4px;
        }
        .typing-indicator span {
          width: 8px;
          height: 8px;
          background: var(--text-muted);
          border-radius: 50%;
          animation: bounce 1.4s infinite ease-in-out both;
        }
        .typing-indicator span:nth-child(1) { animation-delay: -0.32s; }
        .typing-indicator span:nth-child(2) { animation-delay: -0.16s; }
        @keyframes bounce {
          0%, 80%, 100% { transform: scale(0); }
          40% { transform: scale(1); }
        }
      `}</style>
		</div>
	);
};

export default AIAssistant;
