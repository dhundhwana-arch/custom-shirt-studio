import React from 'react';
import { Link } from 'react-router-dom';
import { CustomerShell } from '../components/layout/CustomerShell';

export const HomePage: React.FC = () => (
  <CustomerShell>
    <div className="max-w-2xl space-y-6 py-4">
      <h1 className="text-3xl sm:text-4xl font-bold text-studio-ink tracking-tight">
        Bespoke custom shirts, designed with your family tailor.
      </h1>
      <p className="text-slate-700 text-base leading-relaxed">
        Bring your own fabric or browse studio swatches, customize collar, sleeves, cuffs, pockets, buttons, thread, and fit in our 2D designer and 3D preview, enter measurements, and track every tailoring milestone.
      </p>
      <div className="flex flex-wrap gap-3">
        <Link to="/studio" className="bg-studio-navy text-white px-5 py-2.5 rounded font-semibold text-sm">
          Open Design Studio
        </Link>
        <Link to="/fabrics" className="bg-white border border-slate-300 text-studio-ink px-5 py-2.5 rounded font-semibold text-sm">
          Browse Fabrics
        </Link>
        <Link to="/orders" className="bg-white border border-slate-300 text-studio-ink px-5 py-2.5 rounded font-semibold text-sm">
          Track Existing Order
        </Link>
      </div>
      <div className="bg-white border border-slate-200 rounded-lg p-4 text-sm text-slate-700 space-y-1">
        <div className="font-semibold text-studio-navy">Workshop Note</div>
        <p>Most customers bring their own fabric. Approximate workshop capacity is 2 shirt-and-pant sets per day. Single-shirt stitching estimates are confirmed honestly before payment.</p>
      </div>
    </div>
  </CustomerShell>
);
