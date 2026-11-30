import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CustomerShell } from '../components/layout/CustomerShell';
import { StatusBadge } from '../components/pwa/StatusBadge';
import { api } from '../services/api';
import { FabricItem } from '../types/shirt';

export const FabricsPage: React.FC<{
  onSelectFabric: (source: 'customer_own' | 'studio', fabric: FabricItem | null) => void;
}> = ({ onSelectFabric }) => {
  const [fabrics, setFabrics] = useState<FabricItem[]>([]);
  const [allowOwn, setAllowOwn] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api.getFabrics().then((res) => {
      setFabrics(res.fabrics);
      setAllowOwn(res.allow_customer_own_fabric);
    }).catch(() => {});
  }, []);

  return (
    <CustomerShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-studio-ink">Step 1: Choose Fabric</h1>
          <p className="text-sm text-slate-600">Select Bring My Own Fabric or preview available swatches.</p>
        </div>

        {allowOwn && (
          <div className="bg-white border-2 border-studio-navy rounded-lg p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="font-semibold text-studio-navy">Bring My Own Fabric (Recommended)</div>
              <p className="text-sm text-slate-600">Bring your cloth to the workshop and pick a preview color in the studio.</p>
            </div>
            <button
              type="button"
              onClick={() => {
                onSelectFabric('customer_own', null);
                navigate('/studio');
              }}
              className="bg-studio-navy text-white px-4 py-2 rounded text-sm font-semibold"
            >
              Use Own Fabric &rarr;
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {fabrics.map((f) => (
            <div key={f.code} className="bg-white border border-slate-200 rounded-lg p-4 flex flex-col justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-12 h-12 rounded border border-slate-300 shrink-0" style={{ backgroundColor: f.color_hex }} />
                <div>
                  <div className="font-semibold text-sm text-studio-ink">{f.name}</div>
                  <div className="text-xs text-slate-500">Weave: {f.weave}</div>
                  {f.is_demo && <div className="mt-1"><StatusBadge label="DEMO Swatch" kind="demo" /></div>}
                </div>
              </div>
              <button
                type="button"
                disabled={!f.available}
                onClick={() => {
                  onSelectFabric('studio', f);
                  navigate('/studio');
                }}
                className="w-full py-2 text-sm font-semibold rounded border border-studio-navy text-studio-navy hover:bg-studio-navy hover:text-white disabled:opacity-40"
              >
                {f.available ? 'Customize with this fabric' : 'Unavailable'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </CustomerShell>
  );
};
