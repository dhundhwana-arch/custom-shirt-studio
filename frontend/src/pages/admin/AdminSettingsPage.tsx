import React, { useEffect, useState } from 'react';
import { AdminShell } from '../../components/layout/AdminShell';
import { api } from '../../services/api';
import { BusinessSettings } from '../../types/admin';

export const AdminSettingsPage: React.FC = () => {
  const [cfg, setCfg] = useState<BusinessSettings | null>(null);
  const [regularRate, setRegularRate] = useState('');
  const [urgentRate, setUrgentRate] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const token = sessionStorage.getItem('css_admin_token') || '';

  useEffect(() => {
    if (!token) return;
    api.adminGetSettings(token).then((data) => {
      setCfg(data);
      setRegularRate(data.single_shirt_regular_inr ? String(data.single_shirt_regular_inr) : '');
      setUrgentRate(data.single_shirt_urgent_inr ? String(data.single_shirt_urgent_inr) : '');
    }).catch(() => {});
  }, []);

  const saveRates = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.adminUpdateSettings(token, {
      single_shirt_regular_inr: regularRate ? Number(regularRate) : null,
      single_shirt_urgent_inr: urgentRate ? Number(urgentRate) : null,
    });
    setStatusMsg('Single-shirt pricing settings updated.');
  };

  return (
    <AdminShell>
      <div className="max-w-xl space-y-6">
        <form onSubmit={saveRates} className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
          <h1 className="text-lg font-bold text-studio-ink">Approved Single-Shirt Stitching Rates</h1>
          <p className="text-xs text-slate-600">Leave blank to keep checkout in "Price estimate pending" mode.</p>
          <div className="grid grid-cols-2 gap-3">
            <label className="text-sm">
              <span>Regular Single Shirt (₹)</span>
              <input type="number" value={regularRate} onChange={(e) => setRegularRate(e.target.value)} className="mt-1 w-full border rounded px-3 py-2" />
            </label>
            <label className="text-sm">
              <span>Urgent Single Shirt (₹)</span>
              <input type="number" value={urgentRate} onChange={(e) => setUrgentRate(e.target.value)} className="mt-1 w-full border rounded px-3 py-2" />
            </label>
          </div>
          <button type="submit" className="bg-studio-navy text-white px-4 py-2 rounded text-sm font-semibold">
            Save Pricing
          </button>
          {statusMsg && <p className="text-xs text-emerald-700">{statusMsg}</p>}
        </form>

        <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-3">
          <h2 className="text-lg font-bold text-studio-ink">Owner UPI QR Code Upload</h2>
          <p className="text-xs text-slate-600">
            Status: <strong>{cfg?.owner_qr_configured ? 'Owner QR Configured' : 'Not Uploaded (DEMO placeholder active)'}</strong>
          </p>
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              await api.adminUploadQr(token, file);
              setStatusMsg('Owner UPI QR uploaded securely (stored outside public Git).');
            }}
            className="text-sm"
          />
        </div>
      </div>
    </AdminShell>
  );
};
