import React, { useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { useDesignHistory } from './state/useDesignHistory';
import { MeasurementsInput } from './types/order';
import { FabricItem } from './types/shirt';
import { HomePage } from './pages/HomePage';
import { FabricsPage } from './pages/FabricsPage';
import { StudioPage } from './pages/StudioPage';
import { MeasurementsPage } from './pages/MeasurementsPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrdersPage } from './pages/OrdersPage';
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminOrdersPage } from './pages/admin/AdminOrdersPage';
import { AdminPaymentsPage } from './pages/admin/AdminPaymentsPage';
import { AdminFabricsPage } from './pages/admin/AdminFabricsPage';
import { AdminWorkshopPage } from './pages/admin/AdminWorkshopPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';
import { AdminAuditPage } from './pages/admin/AdminAuditPage';

export default function App() {
  const { design, canUndo, canRedo, updateDesign, undo, redo, reset } = useDesignHistory();
  const [fabricSource, setFabricSource] = useState<'customer_own' | 'studio'>('customer_own');
  const [selectedFabric, setSelectedFabric] = useState<FabricItem | null>(null);
  const [measurements, setMeasurements] = useState<MeasurementsInput>({
    unit: 'in',
    in_shop_measurement: false,
  });

  const fabricLabel =
    fabricSource === 'customer_own'
      ? 'Customer Own Fabric'
      : selectedFabric?.name || 'Studio Fabric';

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route
          path="/fabrics"
          element={
            <FabricsPage
              onSelectFabric={(source, fab) => {
                setFabricSource(source);
                setSelectedFabric(fab);
                if (fab) updateDesign({ color: fab.color_hex });
              }}
            />
          }
        />
        <Route
          path="/studio"
          element={
            <StudioPage
              design={design}
              fabricLabel={fabricLabel}
              canUndo={canUndo}
              canRedo={canRedo}
              onUpdate={updateDesign}
              onUndo={undo}
              onRedo={redo}
              onReset={reset}
            />
          }
        />
        <Route
          path="/measurements"
          element={<MeasurementsPage measurements={measurements} onChange={setMeasurements} />}
        />
        <Route
          path="/checkout"
          element={
            <CheckoutPage
              design={design}
              measurements={measurements}
              fabricSource={fabricSource}
              selectedFabric={selectedFabric}
            />
          }
        />
        <Route path="/orders" element={<OrdersPage />} />

        {/* Separate Admin Dashboard routes */}
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route path="/admin/orders" element={<AdminOrdersPage />} />
        <Route path="/admin/payments" element={<AdminPaymentsPage />} />
        <Route path="/admin/fabrics" element={<AdminFabricsPage />} />
        <Route path="/admin/workshop" element={<AdminWorkshopPage />} />
        <Route path="/admin/settings" element={<AdminSettingsPage />} />
        <Route path="/admin/audit" element={<AdminAuditPage />} />
      </Routes>
    </BrowserRouter>
  );
}
