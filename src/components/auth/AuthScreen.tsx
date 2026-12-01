import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Database,
  GraduationCap,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import { useLms } from '../../context/LmsContext';
import { SUPABASE_INTEGRATION_BLUEPRINT } from '../../services/lmsRepository';
import type { PortalInterface } from '../../types/lms';

type AuthMode = 'student-login' | 'student-register' | 'admin-login';

interface AuthScreenProps {
  initialMode?: AuthMode;
  onAuthenticated: (portal: PortalInterface) => void;
}

export function AuthScreen({
  initialMode = 'student-login',
  onAuthenticated,
}: AuthScreenProps) {
  const { loginDemoUser, loginQuickDemo, registerDemoStudent } = useLms();
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [bio, setBio] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setErrorMsg(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setErrorMsg('Masukkan alamat email yang valid.');
      return;
    }

    if (password.trim().length < 6) {
      setErrorMsg('Kata sandi demo minimal 6 karakter.');
      return;
    }

    if (mode === 'student-register') {
      if (name.trim().length < 3) {
        setErrorMsg('Nama lengkap minimal 3 karakter.');
        return;
      }
      const res = registerDemoStudent(name, trimmedEmail, bio);
      if (!res.ok) {
        setErrorMsg(res.error ?? 'Gagal mendaftarkan akun demo.');
        return;
      }
      onAuthenticated('student');
      return;
    }

    const role = mode === 'admin-login' ? 'admin' : 'student';
    const res = loginDemoUser(trimmedEmail, role);
    if (!res.ok) {
      setErrorMsg(res.error ?? 'Gagal masuk ke akun demo.');
      return;
    }
    onAuthenticated(role);
  };

  const handleQuickDemo = (role: 'student' | 'admin') => {
    loginQuickDemo(role);
    onAuthenticated(role);
  };

  const isAdminMode = mode === 'admin-login';

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between">
      {/* Top Bar Contract: Brand wordmark — clean nav — primary action */}
      <header className="bg-white border-b border-slate-200 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-6">
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="w-8 h-8 rounded-lg bg-blue-700 text-white flex items-center justify-center">
              <GraduationCap className="w-4 h-4" />
            </div>
            <span className="font-display font-bold text-lg tracking-tight text-slate-900 whitespace-nowrap">
              EduPlatform
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => switchMode('student-login')}
              className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
                !isAdminMode
                  ? 'bg-blue-50 text-blue-800'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Portal Siswa
            </button>
            <button
              type="button"
              onClick={() => switchMode('admin-login')}
              className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
                isAdminMode
                  ? 'bg-teal-50 text-teal-800'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Panel Admin
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left Context & Quick Demo Column */}
          <section className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-7 sm:p-8 flex flex-col justify-between">
            <div>
              <p className="text-xs font-medium text-blue-700 mb-3">
                Sistem Manajemen Pembelajaran · Prototipe Interaktif
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight leading-tight [text-wrap:balance]">
                Platform Belajar Terpadu untuk Siswa dan Pengelola Kurikulum
              </h1>
              <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
                Jelajahi dua antarmuka terpisah dalam satu aplikasi: ruang belajar interaktif bagi siswa serta dashboard manajemen kursus, kuis, dan analitik bagi admin.
              </p>

              <div className="mt-6 pt-6 border-t border-slate-200 space-y-4">
                <h2 className="font-display text-sm font-semibold text-slate-900">
                  Akses Cepat Akun Demo (Tanpa Autentikasi Produksi)
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => handleQuickDemo('student')}
                    className="flex flex-col items-start text-left p-4 rounded-lg border border-blue-200 bg-blue-50/70 hover:bg-blue-50 transition-colors"
                  >
                    <div className="flex items-center justify-between w-full mb-1.5">
                      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-900">
                        <BookOpen className="w-4 h-4" />
                        Masuk Siswa Demo
                      </span>
                      <ArrowRight className="w-4 h-4 text-blue-700" />
                    </div>
                    <span className="text-xs text-slate-600">
                      Aulia Rahmawati · aulia.demo@eduplatform.id
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleQuickDemo('admin')}
                    className="flex flex-col items-start text-left p-4 rounded-lg border border-teal-200 bg-teal-50/70 hover:bg-teal-50 transition-colors"
                  >
                    <div className="flex items-center justify-between w-full mb-1.5">
                      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-900">
                        <ShieldCheck className="w-4 h-4" />
                        Masuk Admin Demo
                      </span>
                      <ArrowRight className="w-4 h-4 text-teal-700" />
                    </div>
                    <span className="text-xs text-slate-600">
                      Bima Pratama · admin.demo@eduplatform.id
                    </span>
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-slate-200 flex items-start gap-3 text-xs text-slate-600">
              <Database className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                <strong className="text-slate-800 font-semibold">Kesiapan Integrasi Supabase:</strong>{' '}
                {SUPABASE_INTEGRATION_BLUEPRINT.notes}
              </p>
            </div>
          </section>

          {/* Right Form Card */}
          <section className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-7 sm:p-8 flex flex-col justify-center">
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg mb-6">
              <button
                type="button"
                onClick={() => switchMode('student-login')}
                className={`flex-1 py-2 px-3 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  mode === 'student-login'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Login Siswa
              </button>
              <button
                type="button"
                onClick={() => switchMode('student-register')}
                className={`flex-1 py-2 px-3 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  mode === 'student-register'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Daftar Siswa
              </button>
              <button
                type="button"
                onClick={() => switchMode('admin-login')}
                className={`flex-1 py-2 px-3 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  mode === 'admin-login'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Login Admin
              </button>
            </div>

            <div className="mb-5">
              <h2 className="font-display text-xl font-bold text-slate-900">
                {mode === 'admin-login'
                  ? 'Masuk Panel Admin (Mode Demo)'
                  : mode === 'student-register'
                  ? 'Buat Akun Siswa Demo Baru'
                  : 'Masuk Portal Belajar Siswa (Mode Demo)'}
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                {mode === 'admin-login'
                  ? 'Gunakan email admin.demo@eduplatform.id dengan kata sandi minimal 6 karakter.'
                  : mode === 'student-register'
                  ? 'Pendaftaran ini menyimpan profil peserta demo ke penyimpanan lokal browser Anda.'
                  : 'Gunakan email aulia.demo@eduplatform.id atau akun demo yang baru Anda daftarkan.'}
              </p>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800"
              >
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {mode === 'student-register' && (
                <div>
                  <label
                    htmlFor="auth-name"
                    className="block text-xs font-medium text-slate-700 mb-1.5"
                  >
                    Nama Lengkap
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Contoh: Dinda Maharani"
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="auth-email"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Alamat Email
                </label>
                <input
                  id="auth-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={
                    mode === 'admin-login'
                      ? 'admin.demo@eduplatform.id'
                      : 'aulia.demo@eduplatform.id'
                  }
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                />
              </div>

              <div>
                <label
                  htmlFor="auth-password"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Kata Sandi Simulasi (Minimal 6 karakter)
                </label>
                <input
                  id="auth-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                />
              </div>

              {mode === 'student-register' && (
                <div>
                  <label
                    htmlFor="auth-bio"
                    className="block text-xs font-medium text-slate-700 mb-1.5"
                  >
                    Minat Belajar (Opsional)
                  </label>
                  <input
                    id="auth-bio"
                    type="text"
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Contoh: Pengembangan Web & Desain UI"
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                  />
                </div>
              )}

              <button
                type="submit"
                className={`w-full py-2.5 px-4 rounded-lg text-sm font-semibold text-white transition-colors flex items-center justify-center gap-2 ${
                  isAdminMode
                    ? 'bg-teal-700 hover:bg-teal-800'
                    : 'bg-blue-700 hover:bg-blue-800'
                }`}
              >
                {mode === 'student-register' ? (
                  <>
                    <UserPlus className="w-4 h-4" />
                    Daftar & Mulai Belajar
                  </>
                ) : mode === 'admin-login' ? (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    Masuk ke Panel Admin
                  </>
                ) : (
                  <>
                    <BookOpen className="w-4 h-4" />
                    Masuk ke Portal Siswa
                  </>
                )}
              </button>
            </form>
          </section>
        </div>
      </main>

      <footer className="py-4 px-6 border-t border-slate-200 bg-white text-center text-xs text-slate-500">
        EduPlatform · Prototipe Sistem Manajemen Pembelajaran Berbasis Data Demo Lokal
      </footer>
    </div>
  );
}
