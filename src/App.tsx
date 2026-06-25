import React, { useState } from 'react';
import { 
  initialShipments, 
  initialTrucks, 
  initialRules, 
  initialReturnCases 
} from './mockData';
import { Shipment, ConsolidationTruck, ReturnCase, RuleConfiguration, UserRole } from './types';
import FBAService from './components/FBAService';
import B2BConsolidate from './components/B2BConsolidate';
import AIReturns from './components/AIReturns';
import { 
  Layers, Compass, Sparkles, LogOut, CheckCircle, 
  AlertCircle, ShieldAlert, Users, Server, ExternalLink,
  ChevronRight, RefreshCw, Cpu
} from 'lucide-react';

export default function App() {
  // Master states
  const [shipments, setShipments] = useState<Shipment[]>(initialShipments);
  const [trucks, setTrucks] = useState<ConsolidationTruck[]>(initialTrucks);
  const [returnCases, setReturnCases] = useState<ReturnCase[]>(initialReturnCases);
  const [aiRules, setAiRules] = useState<RuleConfiguration[]>(initialRules);
  const [userRole, setUserRole] = useState<UserRole>('SUPER_ADMIN');
  const [activeModule, setActiveModule] = useState<'FBA_SHIPPING' | 'CONSOLIDATION' | 'AI_RETURNS' | 'INTEGRATION_PANEL'>('FBA_SHIPPING');

  const onUpdateShipment = (updated: Shipment) => {
    setShipments(shipments.map(s => s.id === updated.id ? updated : s));
  };

  const onAddShipment = (newShipment: Shipment) => {
    setShipments([newShipment, ...shipments]);
  };

  const onUpdateTruck = (updated: ConsolidationTruck) => {
    setTrucks(trucks.map(t => t.id === updated.id ? updated : t));
  };

  const onUpdateReturnCase = (updated: ReturnCase) => {
    setReturnCases(returnCases.map(c => c.id === updated.id ? updated : c));
  };

  const onUpdateRules = (updatedRules: RuleConfiguration[]) => {
    setAiRules(updatedRules);
  };

  // Helper variables for general statistics
  const unhandledReturnsCount = returnCases.filter(c => c.status === 'PENDING_AI_CHOICE').length;
  const customsPendingCount = shipments.filter(s => s.status === 'CUSTOMS_PENDING').length;

  return (
    <div className="min-h-screen bg-logistics-background text-slate-800 font-sans flex flex-col">
      
      {/* 1. Global Premium Header bar (with simulation banner & role switcher) */}
      <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-40 px-6 py-3.5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-white">
        <div className="flex items-center gap-2.5">
          {/* Hexagonal vector logo mockup */}
          <div className="h-9 w-9 bg-orange-500 rounded-lg flex items-center justify-center font-bold text-white text-base shadow-lg shadow-orange-500/15 tracking-widest">
            LT
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-extrabold tracking-tight text-white font-display">EuroTransit</span>
              <span className="text-[10px] px-1.5 py-0.2 bg-orange-500/10 text-orange-400 border border-orange-500/25 rounded font-semibold">Bento Grid v1.1</span>
            </div>
            <p className="text-[10px] text-slate-400 font-mono">Avrupa-Türkiye Lojistik & İade Otomasyonu</p>
          </div>
        </div>

        {/* Dynamic Showcase Role Switcher (Crucial for customer presentations) */}
        <div className="bg-slate-950 border border-slate-850 p-1.5 rounded-xl flex items-center gap-1 w-full md:w-auto">
          <span className="hidden lg:inline-flex items-center gap-1 text-[10px] text-slate-400 font-bold uppercase tracking-wider px-2 font-mono">
            <Users className="w-3.5 h-3.5 text-orange-500" />
            Görünüm Rolü:
          </span>
          <div className="grid grid-cols-4 md:flex gap-1 w-full md:w-auto">
            {([
              { key: 'SUPER_ADMIN', label: 'Admin' },
              { key: 'OPS_STAFF', label: 'Operasyon' },
              { key: 'B2B_CLIENT', label: 'B2B Müşteri' },
              { key: 'B2C_CUSTOMER', label: 'B2C Alıcı' }
            ] as const).map(role => (
              <button
                key={role.key}
                onClick={() => {
                  setUserRole(role.key);
                  // Automatically bounce to B2C emulator return tab if selecting B2C role for clean presentation flow!
                  if (role.key === 'B2C_CUSTOMER') {
                    setActiveModule('AI_RETURNS');
                  }
                }}
                className={`py-1.5 px-2.5 rounded-lg text-[10px] font-bold tracking-tight transition-all cursor-pointer whitespace-nowrap text-center ${
                  userRole === role.key
                    ? 'bg-orange-500 text-white shadow-md shadow-orange-500/15'
                    : 'text-slate-400 hover:text-white hover:bg-slate-900/40'
                }`}
              >
                {role.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* 2. Side navigation layout structure */}
      <div className="flex-1 flex flex-col md:flex-row">
        
        {/* Navigation Sidebar */}
        <aside className="w-full md:w-64 bg-slate-900 border-r border-slate-800 p-4 space-y-6 text-white">
          <div className="space-y-1.5">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block px-3">
              PLATFORM YÖNETİM MODÜLLERİ
            </span>
            <nav className="space-y-1">
              {[
                { 
                  key: 'FBA_SHIPPING', 
                  name: 'FBA Sevkiyat Sistemi', 
                  desc: 'Türkiye → Avrupa FBA',
                  icon: Layers, 
                  badge: customsPendingCount > 0 ? `${customsPendingCount} OCR` : undefined,
                  badgeCol: 'bg-amber-950 text-amber-400 border border-amber-800/40'
                },
                { 
                  key: 'CONSOLIDATION', 
                  name: 'B2B Ortak Tır Ağı', 
                  desc: 'LTL Yük Planlama',
                  icon: Compass 
                },
                { 
                  key: 'AI_RETURNS', 
                  name: 'AI İade & Reroute', 
                  desc: 'Akıllı İade Algoritması',
                  icon: Sparkles, 
                   badge: unhandledReturnsCount > 0 ? `${unhandledReturnsCount} AI` : undefined,
                  badgeCol: 'bg-emerald-950 text-emerald-400 border border-emerald-800/40'
                }
              ].map((mod, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveModule(mod.key as any)}
                  className={`w-full text-left p-3 rounded-xl transition-all flex items-center justify-between cursor-pointer group ${
                    activeModule === mod.key 
                      ? 'bg-orange-500/15 border border-orange-500/30 text-orange-400 shadow shadow-amber-950/[0.05]' 
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <mod.icon className={`w-4 h-4 transition-transform group-hover:scale-110 ${
                      activeModule === mod.key ? 'text-orange-400' : 'text-slate-400'
                    }`} />
                    <div>
                      <div className="text-xs font-bold tracking-wide">{mod.name}</div>
                      <div className="text-[9px] text-slate-500 group-hover:text-slate-400">{mod.desc}</div>
                    </div>
                  </div>
                  {mod.badge && (
                    <span className={`text-[8px] font-bold px-1.5 py-0.2 rounded ${mod.badgeCol}`}>
                      {mod.badge}
                    </span>
                  )}
                </button>
              ))}
            </nav>
          </div>

          {/* Quick Info panel for potential clients */}
          <div className="bg-slate-950/60 p-4 border border-slate-850 rounded-xl space-y-3">
            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
              <Server className="w-3.5 h-3.5 text-orange-400" />
              SİSTEM DURUM DETAYI
            </h4>
            <div className="space-y-1.5 text-[10px] text-slate-400 font-mono">
              <div className="flex justify-between">
                <span>Gümrük Entegrasyon:</span>
                <span className="text-emerald-accent font-bold">Aktif (OCR)</span>
              </div>
              <div className="flex justify-between">
                <span>Pazar Yeri Eşitler:</span>
                <span className="text-orange-400 font-bold">Woo/Shopify</span>
              </div>
              <div className="flex justify-between">
                <span>Münih Hub Kapasite:</span>
                <span className="text-white">74% Dolu</span>
              </div>
            </div>
            <div className="pt-2 border-t border-slate-900 text-[9px] text-slate-500 font-sans">
              *Müşteri sunum demosudur. Veriler yapay veritabanıyla dinamik reaktif beslenir.
            </div>
          </div>
        </aside>

        {/* 3. Main content area block */}
        <main className="flex-1 p-6 lg:p-8 space-y-6 overflow-x-hidden bento-theme">
          
          {/* Active view component Router switch */}
          {activeModule === 'FBA_SHIPPING' && (
            <FBAService 
              shipments={shipments}
              userRole={userRole}
              onUpdateShipment={onUpdateShipment}
              onAddShipment={onAddShipment}
            />
          )}

          {activeModule === 'CONSOLIDATION' && (
            <B2BConsolidate 
              trucks={trucks}
              shipments={shipments}
              userRole={userRole}
              onUpdateTruck={onUpdateTruck}
              onUpdateShipment={onUpdateShipment}
            />
          )}

          {activeModule === 'AI_RETURNS' && (
            <AIReturns 
              returnCases={returnCases}
              aiRules={aiRules}
              userRole={userRole}
              onUpdateReturnCase={onUpdateReturnCase}
              onUpdateRules={onUpdateRules}
            />
          )}

        </main>
      </div>

      {/* 4. Mini Footer panel for professional touch */}
      <footer className="bg-slate-950 border-t border-slate-900 px-6 py-4 flex flex-col md:flex-row justify-between items-center text-[10px] text-slate-500 gap-2.5 font-mono">
        <div>
          © 2026 EuroTransit Logistics Technologies. Tüm Hakları Saklıdır.
        </div>
        <div className="flex gap-4">
          <a href="#" className="hover:text-slate-350 cursor-pointer flex items-center gap-0.5">
            Dokümantasyon <ExternalLink className="w-2.5 h-2.5" />
          </a>
          <span>•</span>
          <a href="#" className="hover:text-slate-350 cursor-pointer">Gizlilik Politikası</a>
        </div>
      </footer>

    </div>
  );
}
