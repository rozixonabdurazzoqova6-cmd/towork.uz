import { useEffect, useState } from 'react';
import {
  Activity,
  Building2,
  CheckCircle2,
  LogOut,
  ShieldAlert,
  Users,
} from 'lucide-react';
import type { AuthUser } from '../types/auth';
import type { Language } from '../types/interview';
import type { PlatformState } from '../types/platform';
import { B2B_I18N } from '../data/b2bI18n';
import { toggleCompanyStatusInStore } from '../utils/platformStore';
import { PrismMiniIcon } from './PrismLogo3D';

interface SuperAdminDashboardProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
  user: AuthUser;
  state: PlatformState;
  onStateChange: (next: PlatformState) => void;
  onBackLanding: () => void;
  onLogout: () => void;
}

const LANGS: Language[] = ['uz', 'ru', 'en'];

export function SuperAdminDashboard({
  lang,
  onChangeLang,
  user,
  state,
  onStateChange,
  onBackLanding,
  onLogout,
}: SuperAdminDashboardProps) {
  const [aiStatus, setAiStatus] = useState<'checking' | 'connected' | 'offline'>('checking');
  const dict = B2B_I18N[lang];
  const a = dict.admin;

  useEffect(() => {
    fetch('/api/gemini')
      .then((res) => res.json())
      .then((json: { aiAvailable?: boolean }) => {
        setAiStatus(json.aiAvailable ? 'connected' : 'offline');
      })
      .catch(() => setAiStatus('offline'));
  }, []);

  return (
    <div className="min-h-screen bg-[#050B1C] text-[#F5F7FF]">
      <div className="border-b border-[#35D5E8]/20 bg-[#0B1530] px-4 py-1.5 text-center text-[11px] font-medium text-[#35D5E8]">
        {dict.demoBanner}
      </div>

      <header className="border-b border-white/10 bg-[#071028]/90 px-6 py-4 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <button type="button" onClick={onBackLanding} className="flex items-center gap-2.5">
            <div className="scale-75">
              <PrismMiniIcon />
            </div>
            <div className="text-left">
              <div className="text-base font-extrabold text-[#F5F7FF]">
                ToWork<span className="text-[#35D5E8]">.uz</span> — Super Admin
              </div>
              <div className="text-[11px] text-[#9BAAC5]">{user.email}</div>
            </div>
          </button>

          <div className="flex items-center gap-2.5">
            <div className="flex rounded-full border border-white/15 bg-[#050B1C] p-0.5">
              {LANGS.map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => onChangeLang(code)}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase ${
                    lang === code ? 'bg-[#3185FF]/25 text-[#35D5E8]' : 'text-[#9BAAC5]'
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3.5 py-1.5 text-xs font-semibold text-[#9BAAC5] hover:text-white"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>{dict.dashboard.logout}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-6 py-8">
        <div>
          <h1 className="text-2xl font-extrabold text-[#F5F7FF]">{a.heading}</h1>
          <p className="mt-1 text-sm text-[#9BAAC5]">{a.subheading}</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-white/10 bg-[#0B1530]/75 p-5">
            <Building2 className="h-5 w-5 text-[#35D5E8]" />
            <div className="mt-3 text-xs text-[#9BAAC5]">{a.companiesCount}</div>
            <div className="mt-1 font-mono text-2xl font-extrabold">{state.companies.length}</div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#0B1530]/75 p-5">
            <Activity className="h-5 w-5 text-[#8768FF]" />
            <div className="mt-3 text-xs text-[#9BAAC5]">{a.vacanciesCount}</div>
            <div className="mt-1 font-mono text-2xl font-extrabold">{state.vacancies.length}</div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#0B1530]/75 p-5">
            <Users className="h-5 w-5 text-[#3185FF]" />
            <div className="mt-3 text-xs text-[#9BAAC5]">{a.candidatesCount}</div>
            <div className="mt-1 font-mono text-2xl font-extrabold">{state.candidates.length}</div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#0B1530]/75 p-5">
            {aiStatus === 'connected' ? (
              <CheckCircle2 className="h-5 w-5 text-emerald-400" />
            ) : (
              <ShieldAlert className="h-5 w-5 text-amber-300" />
            )}
            <div className="mt-3 text-xs text-[#9BAAC5]">{a.aiStatus}</div>
            <div className="mt-1 text-sm font-bold">
              {aiStatus === 'checking'
                ? 'Checking...'
                : aiStatus === 'connected'
                  ? 'Active (/api/gemini)'
                  : 'Key not configured / Demo fallback'}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#0B1530]/75 p-5">
          <table className="w-full min-w-[700px] text-left text-xs">
            <thead className="border-b border-white/10 text-[11px] uppercase text-[#9BAAC5]">
              <tr>
                <th className="py-2.5 pr-4">Company</th>
                <th className="py-2.5 pr-4">Industry</th>
                <th className="py-2.5 pr-4">Plan</th>
                <th className="py-2.5 pr-4">Usage</th>
                <th className="py-2.5 pr-4">Status</th>
                <th className="py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {state.companies.map((comp) => (
                <tr key={comp.id}>
                  <td className="py-3 pr-4">
                    <div className="font-semibold text-[#F5F7FF]">{comp.name}</div>
                    <div className="text-[11px] text-[#9BAAC5]">{comp.location}</div>
                  </td>
                  <td className="py-3 pr-4 text-[#9BAAC5]">{comp.industry}</td>
                  <td className="py-3 pr-4 font-mono uppercase text-[#35D5E8]">{comp.plan}</td>
                  <td className="py-3 pr-4 font-mono">
                    {comp.assessmentsUsed} / {comp.assessmentsLimit}
                  </td>
                  <td className="py-3 pr-4">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${
                        comp.status === 'approved'
                          ? 'border-emerald-400/35 bg-emerald-400/15 text-emerald-300'
                          : comp.status === 'pending'
                            ? 'border-amber-400/35 bg-amber-400/15 text-amber-200'
                            : 'border-rose-400/35 bg-rose-500/15 text-rose-200'
                      }`}
                    >
                      {comp.status}
                    </span>
                  </td>
                  <td className="py-3 text-right">
                    <div className="inline-flex gap-2">
                      {comp.status !== 'approved' && (
                        <button
                          type="button"
                          onClick={() =>
                            onStateChange(
                              toggleCompanyStatusInStore(state, comp.id, 'approved', user.fullName)
                            )
                          }
                          className="rounded-lg bg-emerald-400/20 px-2.5 py-1 text-[11px] font-bold text-emerald-300"
                        >
                          {a.approve}
                        </button>
                      )}
                      {comp.status !== 'suspended' && (
                        <button
                          type="button"
                          onClick={() =>
                            onStateChange(
                              toggleCompanyStatusInStore(state, comp.id, 'suspended', user.fullName)
                            )
                          }
                          className="rounded-lg bg-rose-500/20 px-2.5 py-1 text-[11px] font-bold text-rose-200"
                        >
                          {a.suspend}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#0B1530]/75 p-5">
          <h2 className="text-sm font-bold text-[#F5F7FF]">{a.globalLogs}</h2>
          <div className="mt-3 space-y-2 text-xs">
            {state.auditLogs.slice(0, 12).map((log) => (
              <div
                key={log.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#050B1C]/70 px-3 py-2"
              >
                <div>
                  <span className="font-mono text-[10px] text-[#35D5E8]">{log.action}</span>{' '}
                  <span className="text-[#F5F7FF]">{log.target}</span>{' '}
                  <span className="text-[#9BAAC5]">— {log.actorName}</span>
                </div>
                <span className="font-mono text-[10px] text-[#9BAAC5]">
                  {new Date(log.createdAt).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
