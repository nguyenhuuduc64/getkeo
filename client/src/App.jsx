// src/App.jsx
import React, { useState, useEffect, useLayoutEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { ArrowRight, CalendarDays } from 'lucide-react';

import Navbar from './components/Navbar';
import GroupsPage from './pages/GroupsPage';
import GroupDetailPage from './pages/GroupDetailPage';
import { apiRequest } from './api/client';
import logoMark from './assets/logo-mark.png';
import travelBackground from './assets/travel-background.webp';

function MainApp({ user, userProfile, signOut }) {
    const [isDarkMode, setIsDarkMode] = useState(
        () => localStorage.getItem('lenkeo_theme') === 'dark',
    );

    useLayoutEffect(() => {
        document.documentElement.classList.toggle('dark-mode', isDarkMode);
        localStorage.setItem('lenkeo_theme', isDarkMode ? 'dark' : 'light');
    }, [isDarkMode]);

    function handleToggleTheme() {
        setIsDarkMode((current) => !current);
    }

    return (
        <BrowserRouter>
            <div className="app-shell h-full h-[100dvh] w-full overflow-hidden bg-slate-50 flex flex-col text-slate-900 font-sans antialiased">
                {/* Toaster thông báo toàn ứng dụng */}
                <Toaster 
                    position="top-right" 
                    toastOptions={{
                        duration: 3500,
                        style: {
                            background: isDarkMode ? '#1e293b' : '#ffffff',
                            color: isDarkMode ? '#f8fafc' : '#0f172a',
                            fontSize: '13px',
                            fontWeight: 500,
                            borderRadius: '8px',
                            boxShadow: isDarkMode
                                ? '0 8px 24px rgba(0, 0, 0, 0.35)'
                                : '0 8px 24px rgba(15, 23, 42, 0.10)',
                            border: `1px solid ${isDarkMode ? '#334155' : '#e2e8f0'}`,
                        },
                    }}
                />

                {/* Header thanh điều hướng */}
                <Navbar
                    user={user}
                    userProfile={userProfile}
                    signOut={signOut}
                    isDarkMode={isDarkMode}
                    onToggleTheme={handleToggleTheme}
                />

                {/* Khung nội dung chính căn giữa */}
                <div className="flex w-full min-h-0 flex-1 flex-col overflow-hidden">
                    {/* Định tuyến Trang (React Router DOM) */}
                    <main className="flex-1 min-h-0 flex flex-col overflow-hidden">
                        <Routes>
                            <Route path="/" element={<Navigate to="/groups" replace />} />
                            <Route 
                                path="/groups" 
                                element={
                                    <GroupsPage 
                                        user={user} 
                                        userProfile={userProfile}
                                    />
                                } 
                            />
                            <Route 
                                path="/groups/:groupId" 
                                element={
                                    <div className="mx-auto h-full w-full max-w-[1440px] overflow-hidden px-4 py-4 sm:px-6 xl:px-8">
                                        <GroupDetailPage
                                            user={user}
                                            userProfile={userProfile}
                                        />
                                    </div>
                                } 
                            />
                            <Route path="*" element={<Navigate to="/groups" replace />} />
                        </Routes>
                    </main>
                </div>
            </div>
        </BrowserRouter>
    );
}

function AuthScreen({ onAuthenticated, initialError = '' }) {
    const [mode, setMode] = useState('login');
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState(initialError);
    const [submitting, setSubmitting] = useState(false);
    const isSignUp = mode === 'register';

    async function handleSubmit(event) {
        event.preventDefault();
        if (submitting) return;
        setError('');
        if (isSignUp && password !== confirmPassword) {
            setError('Mật khẩu xác nhận không khớp.');
            return;
        }

        setSubmitting(true);
        try {
            const result = await apiRequest(`/auth/${mode}`, {
                method: 'POST',
                body: JSON.stringify({ name, email, password }),
            });
            sessionStorage.setItem('lenkeo_token', result.token);
            onAuthenticated(result.user);
        } catch (err) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <main className="h-[100dvh] min-h-[100dvh] w-full overflow-y-auto bg-white">
            <div className="grid min-h-full w-full lg:min-h-[100dvh] lg:grid-cols-2">
                    <aside className="relative hidden min-h-[100dvh] flex-col justify-between overflow-hidden bg-slate-950 p-10 text-white lg:flex xl:p-14">
                        <img
                            src={travelBackground}
                            alt=""
                            className="absolute inset-0 h-full w-full object-cover"
                            fetchPriority="high"
                        />
                        <div className="absolute inset-0 bg-slate-950/40" aria-hidden="true" />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/55 via-transparent to-slate-950/20" aria-hidden="true" />

                        <div className="relative z-10 flex items-center gap-3">
                            <img src={logoMark} alt="" className="h-12 w-12 object-contain drop-shadow-sm" />
                            <span>
                                <span className="block text-lg font-semibold tracking-tight">Trippy</span>
                                <span className="block text-xs text-white/80">Hẹn lịch cùng nhóm</span>
                            </span>
                        </div>

                        <div className="relative z-10 max-w-md">
                            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-white/80">
                                Dành thời gian cho nhau
                            </p>
                            <h2 className="text-4xl font-semibold leading-[1.15] tracking-tight xl:text-5xl">
                                Một cuộc hẹn đẹp bắt đầu từ lúc cả nhóm cùng rảnh.
                            </h2>
                            <p className="mt-5 max-w-sm text-base leading-7 text-white/85">
                                Chọn thời gian phù hợp, chia sẻ với nhóm và chốt cuộc hẹn — tất cả ở một nơi.
                            </p>
                            <div className="mt-8 flex items-center gap-3 border-t border-white/30 pt-5 text-sm text-white/90">
                                <CalendarDays className="h-4 w-4 shrink-0" aria-hidden="true" />
                                <span>Lên lịch cùng nhau, dễ dàng hơn.</span>
                            </div>
                        </div>
                        <p className="relative z-10 text-xs text-white/70">Ảnh du lịch: Unsplash</p>
                    </aside>

                    <section className="flex min-h-[100dvh] items-start justify-center bg-white px-6 sm:px-10 lg:px-12">
                        <div className="auth-panel w-full max-w-md">
                            <div className="mb-6 flex items-center gap-3 lg:hidden">
                                <img src={logoMark} alt="" className="h-11 w-11 object-contain" />
                                <span>
                                    <span className="block text-base font-semibold text-slate-900">Trippy</span>
                                    <span className="block text-xs text-slate-500">Hẹn lịch cùng nhóm</span>
                                </span>
                            </div>

                            <div key={mode} className="auth-mode-enter mb-7 min-h-[112px]">
                                <p className="text-sm font-semibold text-brand">{isSignUp ? 'Bắt đầu miễn phí' : 'Chào mừng trở lại'}</p>
                                <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">
                                    {isSignUp ? 'Tạo tài khoản' : 'Đăng nhập'}
                                </h1>
                                <p className="mt-2 text-sm leading-6 text-slate-500">
                                    {isSignUp ? 'Tạo tài khoản để cùng nhóm tìm giờ hẹn phù hợp.' : 'Đăng nhập để tiếp tục lên lịch cùng nhóm.'}
                                </p>
                            </div>

                            <div className="mb-7 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
                                <button
                                    type="button"
                                    onClick={() => { setMode('login'); setError(''); }}
                                    disabled={submitting}
                                    aria-pressed={!isSignUp}
                                    className={`min-h-11 rounded-lg px-3 text-sm font-semibold transition-colors duration-200 ${!isSignUp ? 'bg-white text-brand shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
                                >
                                    Đăng nhập
                                </button>
                                <button
                                    type="button"
                                    onClick={() => { setMode('register'); setError(''); }}
                                    disabled={submitting}
                                    aria-pressed={isSignUp}
                                    className={`min-h-11 rounded-lg px-3 text-sm font-semibold transition-colors duration-200 ${isSignUp ? 'bg-white text-brand shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
                                >
                                    Tạo tài khoản
                                </button>
                            </div>

                            <form onSubmit={handleSubmit} aria-busy={submitting} className="flex flex-col">
                                <div
                                    aria-hidden={!isSignUp}
                                    className={`mb-5 grid overflow-hidden transition-[grid-template-rows,opacity,margin] duration-200 ease-out ${isSignUp ? 'grid-rows-[1fr] opacity-100' : 'mb-0 grid-rows-[0fr] opacity-0'}`}
                                >
                                    <div className="min-h-0 overflow-hidden">
                                        <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
                                            Họ và tên
                                            <input
                                                required={isSignUp}
                                                disabled={!isSignUp || submitting}
                                                id="auth-name"
                                                autoComplete="name"
                                                value={name}
                                                onChange={(event) => setName(event.target.value)}
                                                placeholder="Nhập họ và tên"
                                                className="min-h-12 w-full rounded-sm border border-slate-300 bg-slate-50 px-4 py-3 text-sm font-normal text-slate-900 placeholder:text-slate-400 transition focus:border-brand focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand/20 disabled:opacity-60"
                                            />
                                        </label>
                                    </div>
                                </div>
                                <label className="mb-5 flex flex-col gap-2 text-sm font-medium text-slate-700">
                                    Email
                                    <input
                                        id="auth-email"
                                        required
                                        type="email"
                                        disabled={submitting}
                                        autoComplete="email"
                                        value={email}
                                        onChange={(event) => setEmail(event.target.value)}
                                        placeholder="ten@vidu.com"
                                        className="min-h-12 w-full rounded-sm border border-slate-300 bg-slate-50 px-4 py-3 text-sm font-normal text-slate-900 placeholder:text-slate-400 transition focus:border-brand focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand/20 disabled:opacity-60"
                                    />
                                </label>
                                <label className="mb-5 flex flex-col gap-2 text-sm font-medium text-slate-700">
                                    Mật khẩu
                                    <input
                                        required
                                        type="password"
                                        id="auth-password"
                                        disabled={submitting}
                                        minLength={8}
                                        autoComplete={isSignUp ? 'new-password' : 'current-password'}
                                        value={password}
                                        onChange={(event) => setPassword(event.target.value)}
                                        placeholder={isSignUp ? 'Tối thiểu 8 ký tự' : 'Nhập mật khẩu'}
                                        className="min-h-12 w-full rounded-sm border border-slate-300 bg-slate-50 px-4 py-3 text-sm font-normal text-slate-900 placeholder:text-slate-400 transition focus:border-brand focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand/20 disabled:opacity-60"
                                    />
                                </label>
                                <div
                                    aria-hidden={!isSignUp}
                                    className={`mb-5 grid overflow-hidden transition-[grid-template-rows,opacity,margin] duration-200 ease-out ${isSignUp ? 'grid-rows-[1fr] opacity-100' : 'mb-0 grid-rows-[0fr] opacity-0'}`}
                                >
                                    <div className="min-h-0 overflow-hidden">
                                        <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
                                            Xác nhận mật khẩu
                                            <input
                                                required={isSignUp}
                                                disabled={!isSignUp || submitting}
                                                id="auth-password-confirm"
                                                type="password"
                                                autoComplete="new-password"
                                                value={confirmPassword}
                                                onChange={(event) => setConfirmPassword(event.target.value)}
                                                placeholder="Nhập lại mật khẩu"
                                                aria-invalid={Boolean(isSignUp && confirmPassword && password !== confirmPassword)}
                                                className="min-h-12 w-full rounded-sm border border-slate-300 bg-slate-50 px-4 py-3 text-sm font-normal text-slate-900 placeholder:text-slate-400 transition focus:border-brand focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand/20 disabled:opacity-60"
                                            />
                                        </label>
                                    </div>
                                </div>
                                {error && <p id="auth-form-error" role="alert" aria-live="polite" className="mb-5 border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="mt-1 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-sm bg-brand px-4 py-3 text-sm font-semibold text-white shadow-sm transition-colors duration-200 hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {submitting ? 'Đang xử lý...' : isSignUp ? 'Tạo tài khoản' : 'Đăng nhập'}
                                    {!submitting && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
                                </button>
                            </form>
                        </div>
                    </section>
                </div>
        </main>
    );
}

export default function App() {
    const [account, setAccount] = useState(null);
    const [checkingSession, setCheckingSession] = useState(
        () => Boolean(sessionStorage.getItem('lenkeo_token')),
    );
    const [sessionError, setSessionError] = useState('');

    useEffect(() => {
        const token = sessionStorage.getItem('lenkeo_token');
        if (!token) return;

        let mounted = true;
        apiRequest('/auth/me')
            .then(({ user }) => {
                if (mounted) setAccount(user);
            })
            .catch((err) => {
                if (!mounted) return;
                if (err.status === 401) sessionStorage.removeItem('lenkeo_token');
                else {
                    console.error('Không thể kiểm tra phiên đăng nhập:', err);
                    setSessionError('Không thể kết nối máy chủ. Hãy kiểm tra kết nối rồi thử đăng nhập lại.');
                }
            })
            .finally(() => {
                if (mounted) setCheckingSession(false);
            });
        return () => { mounted = false; };
    }, []);

    function signOut() {
        sessionStorage.removeItem('lenkeo_token');
        setAccount(null);
    }

    if (checkingSession) {
        return <div className="min-h-screen bg-slate-50" aria-label="Đang kiểm tra phiên đăng nhập" />;
    }
    if (!account) return <AuthScreen onAuthenticated={setAccount} initialError={sessionError} />;

    const user = {
        userId: account.id,
        username: account.email,
        signInDetails: { loginId: account.email },
    };
    const userProfile = { userId: account.id, fullName: account.name, email: account.email };
    return <MainApp user={user} userProfile={userProfile} signOut={signOut} />;
}
