import React, { useState } from 'react';
import { ConsolidationTruck, Shipment, UserRole } from '../types';
import { 
  Truck, ArrowRight, MapPin, Gauge, Cpu, 
  HelpCircle, DollarSign, CloudLightning, Compass, 
  CheckCircle2, RefreshCw, Layers, Plus, ExternalLink, Sparkles
} from 'lucide-react';

interface B2BConsolidateProps {
  trucks: ConsolidationTruck[];
  shipments: Shipment[];
  userRole: UserRole;
  onUpdateTruck: (updated: ConsolidationTruck) => void;
  onUpdateShipment: (updated: Shipment) => void;
}

export default function B2BConsolidate({ 
  trucks, 
  shipments, 
  userRole, 
  onUpdateTruck, 
  onUpdateShipment 
}: B2BConsolidateProps) {
  // Pricing engine interactive calculator state
  const [weightKg, setWeightKg] = useState<number>(350);
  const [volumeM3, setVolumeM3] = useState<number>(1.8);
  const [routeFrom, setRouteFrom] = useState<string>('DE-FRA-02');
  const [routeTo, setRouteTo] = useState<string>('TR-IST-MAIN');
  const [isExpress, setIsExpress] = useState<boolean>(false);
  const [calculatedQuote, setCalculatedQuote] = useState<{ total: number; base: number; vat: number; duration: string } | null>(null);

  // Consolidation sandbox state
  const [selectedTruckId, setSelectedTruckId] = useState<string>('TRK-100');
  const [partnerPlatformStatus, setPartnerPlatformStatus] = useState<'IDLE'|'SYNCING'|'CONNECTED'>('CONNECTED');
  const [syncMessage, setSyncMessage] = useState('QuickShipper & Widect API bağlantısı kuruldu.');

  // Calculate pricing based on metrics
  const triggerPricingEstimations = () => {
    // Base cost: route modifier * weight + volume modifier
    let routeMultiplier = 1.1; // default FRA -> IST
    if (routeFrom.includes('MUC')) routeMultiplier = 0.95; // Munich closer

    const baseFare = (weightKg * 1.5 + volumeM3 * 250) * routeMultiplier;
    const speedMultiplier = isExpress ? 1.4 : 1.0;
    const finalBase = Math.round(baseFare * speedMultiplier);
    const calculatedVat = Math.round(finalBase * 0.18);
    const durationStr = isExpress ? '36 - 48 Saat (Sınır Ekspres Geçiş)' : '4 - 5 Gün (Gümrük Konsolidasyon)';

    setCalculatedQuote({
      base: finalBase,
      vat: calculatedVat,
      total: finalBase + calculatedVat,
      duration: durationStr
    });
  };

  // Sync partner trigger
  const handlePartnerSync = () => {
    setPartnerPlatformStatus('SYNCING');
    setSyncMessage('Ortak apiler (QuickShipper / Widect) ile veri senkronizasyonu başlatıldı...');
    setTimeout(() => {
      setPartnerPlatformStatus('CONNECTED');
      setSyncMessage('Son eşleştirme: Şimdi. 14 adet sevkiyat durumu tır takip koordinatı güncellendi.');
    }, 1500);
  };

  // Find shipments that aren't compiled in any truck yet to let users interactively bundle them!
  const orphanShipments = shipments.filter(ship => {
    // if not in any truck's shipmentIds list
    const isBundled = trucks.some(t => t.shipmentIds.includes(ship.id));
    return !isBundled;
  });

  const getTruckData = (truckId: string) => {
    return trucks.find(t => t.id === truckId);
  };

  const handleAddShipmentToTruck = (shipmentId: string, truckId: string) => {
    const truck = trucks.find(t => t.id === truckId);
    const shipment = shipments.find(s => s.id === shipmentId);
    if (!truck || !shipment) return;

    // Check capacity limits prior to bundling
    if (truck.currentWeight + shipment.totalWeight > truck.maxWeightCapacity) {
      alert('Tır azami ağırlık kapasitesini (24 Ton) aşıyor! Lojistik optimizasyon motoru yükü başka tıra planlamayı öneriyor.');
      return;
    }
    if (truck.currentVolume + shipment.totalVolume > truck.maxVolumeCapacity) {
      alert('Tır hacimsel kapasitesini (80 m³) aşıyor!');
      return;
    }

    const updatedTruck: ConsolidationTruck = {
      ...truck,
      currentWeight: truck.currentWeight + shipment.totalWeight,
      currentVolume: parseFloat((truck.currentVolume + shipment.totalVolume).toFixed(2)),
      shipmentIds: [...truck.shipmentIds, shipmentId]
    };

    onUpdateTruck(updatedTruck);

    // Update shipment status automatically when bundled
    const updatedShipment: Shipment = {
      ...shipment,
      status: 'IN_TRANSIT',
      carrierName: truck.truckNo + ' (Ortak Tır Ağı)',
      eventLog: [
        ...shipment.eventLog,
        {
          timestamp: new Date().toISOString().replace('T', ' ').slice(0, 16),
          status: 'IN_TRANSIT',
          message: `LTL tırına konsolide edildi. Tır Plakası: ${truck.truckNo}. Sürücü: ${truck.driverName}`,
          operator: 'Consolidation_AI_Engine'
        }
      ]
    };
    onUpdateShipment(updatedShipment);
  };

  const currentTruckInfo = getTruckData(selectedTruckId);

  return (
    <div className="space-y-6">
      {/* Module Title */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-800 pb-5">
        <div>
          <div className="flex items-center gap-2 text-cyan-accent mb-1 text-sm font-semibold tracking-wider uppercase font-display">
            <Compass className="w-4 h-4" />
            MODÜL 2
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight font-display">
            B2B Ortak Tır Lojistik Ağı (Consolidation)
          </h1>
          <p className="text-slate-400 text-sm mt-1 max-w-2xl">
            Almanya bölgesel toplama noktalarından (Frankfurt, Münih) küçük hacimli (LTL/Parçal) paletleri tek tır altında akıllı konsolidasyon algoritmasıyla birleştirip Türkiye ye taşıyan ortak lojistik ağı.
          </p>
        </div>

        {/* Integration Sync quick actions */}
        <div className="bg-slate-900 border border-slate-800 p-2.5 rounded-xl flex items-center gap-3">
          <div className="text-xs">
            <div className="text-slate-500 text-[9px] font-mono uppercase">Partner API Entegrasyonu</div>
            <div className="text-white font-medium text-[11px] truncate max-w-[170px]">{syncMessage}</div>
          </div>
          <button 
            onClick={handlePartnerSync}
            disabled={partnerPlatformStatus === 'SYNCING'}
            className="p-2 bg-slate-950 hover:bg-slate-800 rounded border border-slate-800 text-cyan-accent transition-all cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${partnerPlatformStatus === 'SYNCING' ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: Interactive Consolidation sandbox (Weight & volume fill gauge) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-logistics-panel border border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex justify-between items-center flex-wrap gap-2">
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2 font-display">
                  <Cpu className="w-4 h-4 text-cyan-accent" />
                  Yapay Zeka Akıllı Konsolidasyon Motoru
                </h3>
                <p className="text-xs text-slate-400">Yandaki/aşağıdaki bağımsız B2B paletleri tıra atayarak doluluk oranına göre rota optimizasyonu canlandırın.</p>
              </div>

              {/* Selector */}
              <select 
                value={selectedTruckId}
                onChange={e => setSelectedTruckId(e.target.value)}
                className="bg-slate-950 border border-slate-800 text-xs text-cyan-accent py-1.5 px-3 rounded focus:outline-none"
              >
                {trucks.map(t => (
                  <option key={t.id} value={t.id}>Tır Plaka: {t.truckNo} ({t.originHubId.split('-')[1]})</option>
                ))}
              </select>
            </div>

            {currentTruckInfo ? (
              <div className="border border-slate-800/80 bg-slate-950 p-5 rounded-xl space-y-5">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-900">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs px-2 py-0.5 bg-cyan-950 text-cyan-400 border border-cyan-800 rounded-full font-semibold font-mono text-[10px]">
                        {currentTruckInfo.status}
                      </span>
                      <span className="text-xs text-slate-400 font-bold font-mono text-white">Sürücü: {currentTruckInfo.driverName}</span>
                    </div>
                    <div className="text-xs text-slate-500 font-medium">Bölge: {currentTruckInfo.routePoints[0]} → {currentTruckInfo.routePoints[3]}</div>
                  </div>

                  <div className="text-right text-xs font-mono">
                    <span className="text-slate-500 text-[10px] block">Hareket Tarihi</span>
                    <span className="text-white font-bold">{currentTruckInfo.departureDate}</span>
                  </div>
                </div>

                {/* Animated Truck Load Bars */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Weight Gauge */}
                  <div className="bg-slate-900/60 p-4 rounded-lg border border-slate-850">
                    <div className="flex justify-between items-center text-xs mb-1">
                      <span className="text-slate-400 font-medium">Ağırlık Yükü (Kapasite limit: 24 Ton)</span>
                      <span className="text-white font-bold font-mono">
                        {currentTruckInfo.currentWeight} / {currentTruckInfo.maxWeightCapacity} <span className="text-slate-500 font-semibold text-[10px]">kg</span>
                      </span>
                    </div>
                    <div className="h-2.5 bg-slate-950 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-cyan-accent relative rounded-full transition-all duration-500"
                        style={{ width: `${Math.min(100, (currentTruckInfo.currentWeight / currentTruckInfo.maxWeightCapacity) * 100)}%` }}
                      >
                        <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
                      </div>
                    </div>
                    <div className="flex justify-between text-[10px] text-slate-500 mt-1 font-mono">
                      <span>Doluluk yüzdesi</span>
                      <span className="text-cyan-accent font-semibold">
                        {Math.round((currentTruckInfo.currentWeight / currentTruckInfo.maxWeightCapacity) * 100)}%
                      </span>
                    </div>
                  </div>

                  {/* Volume Gauge */}
                  <div className="bg-slate-900/60 p-4 rounded-lg border border-slate-850">
                    <div className="flex justify-between items-center text-xs mb-1">
                      <span className="text-slate-400 font-medium">Hacim Yükü (Kapasite limit: 80 m³)</span>
                      <span className="text-white font-bold font-mono">
                        {currentTruckInfo.currentVolume} / {currentTruckInfo.maxVolumeCapacity} <span className="text-slate-500 font-semibold text-[10px]">m³</span>
                      </span>
                    </div>
                    <div className="h-2.5 bg-slate-950 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-blue-accent relative rounded-full transition-all duration-500"
                        style={{ width: `${Math.min(100, (currentTruckInfo.currentVolume / currentTruckInfo.maxVolumeCapacity) * 100)}%` }}
                      >
                        <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
                      </div>
                    </div>
                    <div className="flex justify-between text-[10px] text-slate-500 mt-1 font-mono">
                      <span>Doluluk yüzdesi</span>
                      <span className="text-blue-accent font-semibold">
                        {Math.round((currentTruckInfo.currentVolume / currentTruckInfo.maxVolumeCapacity) * 100)}%
                      </span>
                    </div>
                  </div>
                </div>

                {/* Simulated Rote list of points */}
                <div className="space-y-2">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">DİNAMİK ROTA PLANLANIŞI & SEVKİYAT ALO-EŞLESMESİ</span>
                  <div className="flex justify-between items-center gap-2 bg-slate-900 p-2 text-xs rounded border border-slate-850 font-mono flex-wrap">
                    {currentTruckInfo.routePoints.map((pt, pIdx) => (
                      <React.Fragment key={pIdx}>
                        <div className="text-slate-300 font-bold text-[10px] tracking-tight">{pt}</div>
                        {pIdx < currentTruckInfo.routePoints.length - 1 && (
                          <ArrowRight className="w-3 h-3 text-cyan-accent flex-shrink-0" />
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                </div>

                {/* Current Bundled shipments list in this truck */}
                <div className="space-y-2.5">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Konsolide Edilmiş Yükler ({currentTruckInfo.shipmentIds.length} Adet)</span>
                  {currentTruckInfo.shipmentIds.length === 0 ? (
                    <div className="text-xs text-slate-500 text-center py-4 border border-dashed border-slate-900 rounded bg-slate-900/10">
                      Bu tıra henüz atanmış yük dökümü bulunmamaktadır.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {currentTruckInfo.shipmentIds.map(sId => {
                        const shipObj = shipments.find(s => s.id === sId);
                        return (
                          <div key={sId} className="bg-slate-900 p-2.5 rounded border border-slate-850 flex justify-between items-center text-xs">
                            <div className="font-mono">
                              <span className="font-bold text-slate-200">{shipObj?.shipmentNo || sId}</span>
                              <span className="text-[10px] text-slate-500 block">{shipObj?.clientName || 'Yük Sahibi'}</span>
                            </div>
                            <div className="text-right font-mono text-[10px] text-slate-300">
                              <div>{shipObj?.totalWeight} kg</div>
                              <div className="text-slate-500">{shipObj?.totalVolume} m³</div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

              </div>
            ) : null}
          </div>

          {/* Interactive B2B Pallets waiting allocation */}
          <div className="bg-logistics-panel border border-slate-800 rounded-xl p-5 space-y-3">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5 hover:text-white">
              <Layers className="text-cyan-accent w-4 h-4" />
              Tırlara Konsolide Edilmeye Uygun B2B Yük Deposu ({orphanShipments.length} Bağımsız Palet Grubu)
            </h4>
            <p className="text-xs text-slate-500">
              Bu yükler Almanya depolarımızda bekleyen, henüz tıra atanmamış sipariş paletleridir. Uygun kapasitesi bulunan tıra yükleme emri vererek konsolide edin.
            </p>

            {orphanShipments.length === 0 ? (
              <div className="p-8 border border-dashed border-slate-800 rounded-xl text-center text-xs text-slate-500">
                Tüm bağımsız yükler tırlara başarıyla yüklendi! Yeni siparişler için üst kısımdaki "Yapay Sevkiyat Oluştur" şablonunu kullanabilirsiniz.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[300px] overflow-y-auto pr-1">
                {orphanShipments.map(ship => (
                  <div key={ship.id} className="bg-slate-950 p-3.5 rounded-xl border border-slate-800/80 hover:border-slate-700 transition-all flex flex-col justify-between space-y-3">
                    <div className="space-y-1">
                      <div className="flex justify-between items-center">
                        <span className="font-mono font-bold text-xs text-white">{ship.shipmentNo}</span>
                        <span className="text-[9px] px-1.5 py-0.2 bg-slate-900 border border-slate-800 text-slate-400 rounded">
                          {ship.marketplaceSource}
                        </span>
                      </div>
                      <div className="text-xs font-semibold text-slate-400">{ship.clientName}</div>
                      <div className="grid grid-cols-2 gap-1.5 text-[10px] font-mono text-slate-400 mt-2">
                        <div className="bg-slate-900/60 p-1.5 rounded">Ağırlık: <b className="text-white">{ship.totalWeight} kg</b></div>
                        <div className="bg-slate-900/60 p-1.5 rounded">Hacim: <b className="text-white">{ship.totalVolume} m³</b></div>
                      </div>
                    </div>

                    <button 
                      onClick={() => handleAddShipmentToTruck(ship.id, selectedTruckId)}
                      className="w-full py-1.5 bg-cyan-950 hover:bg-cyan-900/80 text-cyan-400 hover:text-cyan-300 font-bold border border-cyan-800/40 rounded transition-all text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Seçili Tıra Yükle
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: Dynamics Pricing calculator and Hub map */}
        <div className="lg:col-span-5 space-y-6">
          {/* Section 1: Dynamic Pricing Calculator engine */}
          <div className="bg-logistics-panel border border-slate-800 rounded-xl p-5 space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2 font-display">
              <DollarSign className="w-4 h-4 text-cyan-accent" />
              Dynamic Pricing Engine (Akıllı Fiyat Teklifi)
            </h3>
            <p className="text-xs text-slate-400">
              Rotaya, palet hacmine, ağırlığına ve taşıma hızına göre ortak tır lojistik ağı üzerinden anlık kur bazlı fiyat teklifini simüle edin.
            </p>

            <div className="space-y-3 bg-slate-950 p-4 rounded-xl border border-slate-850">
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-slate-500 text-[10px] font-bold uppercase tracking-wider mb-1">ÇIKIŞ NOKTASI</label>
                  <select 
                    value={routeFrom}
                    onChange={e => setRouteFrom(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded text-xs text-slate-300 py-1.5 px-2 focus:outline-none"
                  >
                    <option value="DE-FRA-02">Frankfurt Pickup (DE)</option>
                    <option value="DE-MUC-01">München Hub (DE)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-500 text-[10px] font-bold uppercase tracking-wider mb-1">TESLİM NOKTASI</label>
                  <select 
                    value={routeTo}
                    onChange={e => setRouteTo(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded text-xs text-slate-300 py-1.5 px-2 focus:outline-none"
                  >
                    <option value="TR-IST-MAIN">İstanbul Esenyurt (TR)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-slate-500 text-[10px] font-bold uppercase tracking-wider mb-1">Ağırlık (kg)</label>
                  <input 
                    type="number" 
                    value={weightKg}
                    onChange={e => setWeightKg(Math.max(10, parseInt(e.target.value) || 0))}
                    className="w-full bg-slate-900 border border-slate-800 rounded text-xs text-white py-1.5 px-2 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 text-[10px] font-bold uppercase tracking-wider mb-1">Hacim (m³)</label>
                  <input 
                    type="number" 
                    step="0.1"
                    value={volumeM3}
                    onChange={e => setVolumeM3(Math.max(0.1, parseFloat(e.target.value) || 0))}
                    className="w-full bg-slate-900 border border-slate-800 rounded text-xs text-white py-1.5 px-2 focus:outline-none"
                  />
                </div>
              </div>

              {/* Express selector toggle */}
              <div 
                onClick={() => setIsExpress(!isExpress)}
                className={`p-2.5 rounded border text-xs flex justify-between items-center transition-all cursor-pointer ${
                  isExpress 
                    ? 'bg-cyan-950/40 border-cyan-500 text-white' 
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-300'
                }`}
              >
                <div className="flex items-center gap-2">
                  <CloudLightning className={isExpress ? 'text-cyan-accent animate-pulse' : 'text-slate-500'} />
                  <div>
                    <div className="font-bold">Hızlı Sınır Ekspres Geçişi</div>
                    <div className="text-[10px] opacity-75">Tır gümrük sırasında öncelikli sıra hakkı</div>
                  </div>
                </div>
                <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${isExpress ? 'border-cyan-accent bg-cyan-accent' : 'border-slate-500'}`}>
                  {isExpress && <div className="w-1.5 h-1.5 bg-slate-950 rounded-full" />}
                </div>
              </div>

              {/* Quote action */}
              <button 
                onClick={triggerPricingEstimations}
                className="w-full py-2 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold text-xs rounded transition-all uppercase tracking-wider cursor-pointer"
              >
                Fiyat Teklifi Hesapla
              </button>
            </div>

            {/* Quote details block */}
            {calculatedQuote && (
              <div className="bg-slate-900/60 border border-slate-800 p-4 rounded-xl space-y-3 font-mono text-xs">
                <div className="text-center font-bold text-[10px] text-cyan-accent uppercase tracking-widest border-b border-slate-800 pb-2">
                  HESAPLANAN LOJİSTİK MALİYET DÖKÜMÜ
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Temel Navlun Bedeli:</span>
                  <span className="text-white">{calculatedQuote.base.toFixed(2)} €</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Gümrük & Konsolidasyon KDV (%18):</span>
                  <span className="text-white">{calculatedQuote.vat.toFixed(2)} €</span>
                </div>
                <div className="flex justify-between text-sm border-t border-dashed border-slate-800/80 pt-2.5 font-bold">
                  <span className="text-cyan-accent">Toplam Tahmini Tutar:</span>
                  <span className="text-white">{calculatedQuote.total.toFixed(2)} €</span>
                </div>
                <div className="bg-slate-950 p-2 rounded text-[10px] text-slate-400 mt-1.5 text-center">
                  Süre: <b className="text-emerald-accent">{calculatedQuote.duration}</b>
                </div>
              </div>
            )}
          </div>

          {/* Section 2: Regional Hub systems illustration with animated SVGs */}
          <div className="bg-logistics-panel border border-slate-800 rounded-xl p-5 space-y-3.5">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-1.5 font-display">
              <Compass className="w-4 h-4 text-cyan-accent" />
              Avrupa - Türkiye Hub & Depo Noktaları
            </h3>
            <p className="text-xs text-slate-500">Avrupa gümrük toplama ve tır lojistik ağının merkez gümrüklerine coğrafi entegre dağılımı.</p>

            {/* Custom SVG stylized map replica */}
            <div className="bg-slate-950 rounded-xl border border-slate-850 p-4 relative overflow-hidden flex items-center justify-center min-h-[220px]">
              {/* Simple aesthetic schematic drawing of Europe connection */}
              <svg width="100%" height="150" viewBox="0 0 300 150" className="opacity-95 text-xs">
                {/* Dotted route lines */}
                <path d="M 50 40 L 120 70 L 250 120" fill="none" stroke="rgba(6, 182, 212, 0.3)" strokeWidth="2" strokeDasharray="4 4" />
                <path d="M 50 40 C 100 20, 180 60, 250 120" fill="none" stroke="rgba(59, 130, 246, 0.2)" strokeWidth="1" strokeDasharray="2 2" />
                
                {/* Frankfurt Hub marker */}
                <circle cx="50" cy="40" r="5" className="fill-cyan-accent animate-ping" />
                <circle cx="50" cy="40" r="4.5" className="fill-cyan-accent cursor-pointer" />
                <text x="50" y="30" textAnchor="middle" className="fill-white text-[9px] font-bold font-mono">Frankfurt (DE)</text>

                {/* Munich Hub marker */}
                <circle cx="120" cy="70" r="4" className="fill-blue-accent" />
                <text x="140" y="73" textAnchor="start" className="fill-slate-400 text-[8px] font-mono">München Hub</text>

                {/* Istanbul Hub marker */}
                <circle cx="250" cy="120" r="6" className="fill-cyan-accent" />
                <circle cx="250" cy="120" r="1.5" className="fill-slate-950" />
                <text x="250" y="137" textAnchor="middle" className="fill-emerald-accent text-[9px] font-bold font-mono uppercase tracking-wider">İstanbul (TR)</text>

                {/* Legend panel inside map */}
                <rect x="5" y="110" width="115" height="35" rx="4" className="fill-slate-900/90 stroke-slate-800" strokeWidth="0.5" />
                <circle cx="15" cy="118" r="3.5" className="fill-cyan-accent" />
                <text x="25" y="121" className="fill-slate-350 text-[7px]">Almanya Toplama Noktaları</text>
                <circle cx="15" cy="132" r="3.5" className="fill-emerald-accent" />
                <text x="25" y="135" className="fill-slate-350 text-[7px]">Türkiye Ana Hub Dağıtım</text>
              </svg>

              <div className="absolute bottom-2 right-2 flex gap-1">
                <span className="text-[9px] px-1.5 py-0.5 rounded bg-slate-900 text-slate-400 font-mono">Balkan Transit Rota: Aktif</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
