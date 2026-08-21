import React, { useState } from 'react';
import { ShieldCheck, Search, Filter, Clock, User, ArrowRight, FileCode, CheckCircle2 } from 'lucide-react';
import { AuditEvent, AppLanguage } from '../../types';

interface Props {
  auditEvents: AuditEvent[];
  language: AppLanguage;
}

export const AuditTrailView: React.FC<Props> = ({ auditEvents, language }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [expandedEventId, setExpandedEventId] = useState<string | null>(null);

  const filteredEvents = auditEvents.filter((ev) => {
    const matchesSearch =
      ev.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ev.entityType.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (ev.sourceInput && ev.sourceInput.toLowerCase().includes(searchTerm.toLowerCase()));

    if (!matchesSearch) return false;
    if (filterType === 'all') return true;
    return ev.entityType === filterType;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Audit Trail & Immutable Logs
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500">
            Cryptographically structured ledger of every financial, inventory, and customer mutation with before/after state snapshots.
          </p>
        </div>
      </div>

      {/* Filter and Search */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search action or source input..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm focus:ring-2 focus:ring-[#1D6B87]"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto text-xs">
          {['all', 'sale', 'payment', 'inventory', 'customer', 'product'].map((ft) => (
            <button
              key={ft}
              type="button"
              onClick={() => setFilterType(ft)}
              className={`px-3 py-1.5 rounded-xl font-bold capitalize transition-all cursor-pointer ${
                filterType === ft
                  ? 'bg-[#123B5D] text-white shadow-xs'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
              }`}
            >
              {ft}
            </button>
          ))}
        </div>
      </div>

      {/* Audit Log Timeline */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-5 space-y-4">
        {filteredEvents.length === 0 ? (
          <div className="text-center py-10 text-slate-400 text-xs">No audit events found.</div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredEvents.map((ev) => {
              const isExpanded = expandedEventId === ev.id;
              return (
                <div key={ev.id} className="py-4 first:pt-0 last:pb-0 space-y-2">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-[#123B5D] font-mono text-xs font-bold">
                        {ev.action}
                      </span>
                      <span className="text-xs text-slate-500 uppercase font-semibold">
                        Entity: {ev.entityType} ({ev.entityId})
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-slate-400 font-mono">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{new Date(ev.timestamp).toLocaleString()}</span>
                    </div>
                  </div>

                  {/* Natural Language Trigger if any */}
                  {ev.sourceInput && (
                    <div className="text-xs text-slate-700 bg-slate-50 p-2.5 rounded-xl border border-slate-200/60">
                      <span className="font-semibold text-[#1D6B87]">Prompt Source: </span>
                      <span className="italic">"{ev.sourceInput}"</span>
                    </div>
                  )}

                  {/* JSON Snapshot Viewer Button */}
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[11px] text-slate-400">Actor: User ({ev.actorId})</span>
                    <button
                      type="button"
                      onClick={() => setExpandedEventId(isExpanded ? null : ev.id)}
                      className="text-xs text-[#1D6B87] hover:underline font-medium flex items-center gap-1 cursor-pointer"
                    >
                      <FileCode className="w-3.5 h-3.5" />
                      {isExpanded ? 'Hide Payload Snapshot' : 'View Payload Snapshot'}
                    </button>
                  </div>

                  {/* Expanded JSON Snapshot */}
                  {isExpanded && (
                    <div className="p-3 bg-slate-900 text-emerald-400 rounded-xl font-mono text-[11px] overflow-x-auto mt-2">
                      <div className="text-slate-400 mb-1">// Event State Payload:</div>
                      <pre>{JSON.stringify({ before: ev.before, after: ev.after }, null, 2)}</pre>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
