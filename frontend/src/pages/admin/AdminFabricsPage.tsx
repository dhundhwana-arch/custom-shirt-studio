import React, { useEffect, useState } from 'react';
import { AdminShell } from '../../components/layout/AdminShell';
import { api } from '../../services/api';
import { FabricItem } from '../../types/shirt';

export const AdminFabricsPage: React.FC = () => {
  const [fabrics, setFabrics] = useState<FabricItem[]>([]);
  const token = sessionStorage.getItem('css_admin_token') || '';

  const load = () => {
    api.getFabrics().then((r) => setFabrics(r.fabrics)).catch(() => {});
  };

  useEffect(load, []);

  return (
    <AdminShell>
      <div className="space-y-4">
        <h1 className="text-xl font-bold text-studio-ink">Fabric Availability</h1>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {fabrics.map((f) => (
            <div key={f.code} className="bg-white border border-slate-200 rounded-lg p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="w-8 h-8 rounded border" style={{ backgroundColor: f.color_hex }} />
                <div>
                  <div className="text-sm font-semibold">{f.name}</div>
                  <div className="text-xs text-slate-500">{f.code} &middot; {f.weave}</div>
                </div>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await api.adminUpsertFabric(token, { ...f, available: !f.available });
                  load();
                }}
                className="text-xs px-3 py-1 rounded border font-semibold"
              >
                {f.available ? 'Mark Out' : 'Mark Available'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </AdminShell>
  );
};
