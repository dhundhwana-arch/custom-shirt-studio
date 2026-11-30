import React, { useEffect, useState } from 'react';
import { AdminShell } from '../../components/layout/AdminShell';
import { api } from '../../services/api';
import { AuditLogEntry } from '../../types/admin';

export const AdminAuditPage: React.FC = () => {
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const token = sessionStorage.getItem('css_admin_token') || '';

  useEffect(() => {
    if (token) api.adminGetAudit(token).then((r) => setLogs(r.logs)).catch(() => {});
  }, []);

  return (
    <AdminShell>
      <div className="space-y-3">
        <h1 className="text-xl font-bold text-studio-ink">Audit History</h1>
        <div className="bg-white border border-slate-200 rounded-lg divide-y">
          {logs.map((l) => (
            <div key={l.id} className="p-3 text-xs flex flex-wrap justify-between gap-2">
              <div>
                <strong className="text-studio-navy">{l.actor}</strong> &middot; {l.action} ({l.entity_type}: {l.entity_id})
              </div>
              <div className="text-slate-500">{l.created_at}</div>
            </div>
          ))}
        </div>
      </div>
    </AdminShell>
  );
};
