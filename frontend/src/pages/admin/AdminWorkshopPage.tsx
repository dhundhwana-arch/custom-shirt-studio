import React, { useEffect, useState } from 'react';
import { AdminShell } from '../../components/layout/AdminShell';
import { api } from '../../services/api';
import { BusinessSettings } from '../../types/admin';

export const AdminWorkshopPage: React.FC = () => {
  const [cfg, setCfg] = useState<BusinessSettings | null>(null);
  const token = sessionStorage.getItem('css_admin_token') || '';

  useEffect(() => {
    if (token) api.adminGetSettings(token).then(setCfg).catch(() => {});
  }, []);

  return (
    <AdminShell>
      <div className="bg-white border border-slate-200 rounded-lg p-5 max-w-xl space-y-2">
        <h1 className="text-xl font-bold text-studio-ink">Workshop Resources &amp; Capacity</h1>
        <p className="text-sm text-slate-700">
          Approximate daily workshop capacity: <strong>{cfg?.workshop_daily_capacity_sets ?? 2} shirt-and-pant sets/day</strong>.
        </p>
        <p className="text-xs text-slate-500">
          Reference full-set stitching rates: ₹{cfg?.reference_set_regular_inr ?? 450} regular / ₹{cfg?.reference_set_urgent_inr ?? 500} urgent (shirt-and-pant set only; never auto-applied to single shirts).
        </p>
      </div>
    </AdminShell>
  );
};
