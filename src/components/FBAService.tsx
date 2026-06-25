import React, { useState } from 'react';
import { Shipment, Pallet, CustomsDocument, UserRole, ShipmentStatus } from '../types';
import { 
  FileText, Plus, Search, Filter, Layers, 
  MapPin, CheckCircle2, AlertCircle, Calendar, 
  ChevronRight, ChevronDown, Download, Eye, 
  Cpu, Check, RefreshCw, Sparkles, Building, 
  Truck, ArrowRight, UploadCloud, Barcode
} from 'lucide-react';

interface FBAServiceProps {
  shipments: Shipment[];
  userRole: UserRole;
  onUpdateShipment: (updated: Shipment) => void;
  onAddShipment: (newShipment: Shipment) => void;
}

export default function FBAService({ 
  shipments, 
  userRole, 
  onUpdateShipment, 
  onAddShipment 
}: FBAServiceProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [opTypeFilter, setOpTypeFilter] = useState<string>('ALL');
  const [expandedShipmentId, setExpandedShipmentId] = useState<string | null>('SH-001');
  const [isCreating, setIsCreating] = useState(false);
  
  // Create state
  const [newShipmentNo, setNewShipmentNo] = useState(() => 'TR-EU-' + Math.floor(10000 + Math.random() * 90000));
  const [clientName, setClientName] = useState('ModaTrend Tekstil A.Ş.');
  const [destinationCountry, setDestinationCountry] = useState('Almanya (Munich)');
  const [depotAddress, setDepotAddress] = useState('Amazon Fulfillment Center, Amazon Str. 1, 81241 München, Germany');
  const [fbaWarehouseCode, setFbaWarehouseCode] = useState('MUC3');
  const [incoterm, setIncoterm] = useState<'EXW' | 'FCA' | 'CPT' | 'CIP' | 'DAP' | 'DDP'>('DDP');
  const [carrierName, setCarrierName] = useState('QuickShipper / Ekol');
  const [palletCount, setPalletCount] = useState(2);
  const [approxWeight, setApproxWeight] = useState(700);
  const [approxVolume, setApproxVolume] = useState(3.2);
  const [marketplaceSource, setMarketplaceSource] = useState<'Amazon' | 'Shopify' | 'WooCommerce' | 'Manual'>('Amazon');

  // Operational details state
  const [newOpType, setNewOpType] = useState<'EKSPRES_ETGB' | 'STANDART_TASIMA' | 'AMAZON_FBA' | 'AVRUPA_TRAFIK'>('AMAZON_FBA');
  const [hasInternalTransport, setHasInternalTransport] = useState(false);
  const [hasGuarantorService, setHasGuarantorService] = useState(false);
  const [hasExportSupport, setHasExportSupport] = useState(false);
  const [hasCustomsHouseService, setHasCustomsHouseService] = useState(false);
  const [isStackable, setIsStackable] = useState(false);
  const [customsDescription, setCustomsDescription] = useState('Denim Pantolon - %100 Pamuklu Dokuma Erkek Giyim');

  // Customs file upload simulator
  const [uploadingDocShipmentId, setUploadingDocShipmentId] = useState<string | null>(null);
  const [isOcrProcessing, setIsOcrProcessing] = useState(false);
  const [ocrLogMessage, setOcrLogMessage] = useState('');

  // Selected label print preview
  const [viewingLabelPallet, setViewingLabelPallet] = useState<{ shipmentNo: string; pallet: Pallet } | null>(null);

  // Filtered shipments
  const filteredShipments = shipments.filter(ship => {
    const matchesSearch = 
      ship.shipmentNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ship.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ship.fbaWarehouseCode.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || ship.status === statusFilter;
    const matchesOpType = opTypeFilter === 'ALL' || ship.operationType === opTypeFilter;
    return matchesSearch && matchesStatus && matchesOpType;
  });

  const getStatusBadge = (status: ShipmentStatus) => {
    const map: Record<ShipmentStatus, { text: string; bg: string; border: string; textCol: string }> = {
      DRAFT: { text: 'Taslak', bg: 'bg-slate-900/60', border: 'border-slate-800', textCol: 'text-slate-400' },
      LABEL_GENERATED: { text: 'Barkod Hazır', bg: 'bg-indigo-950/40', border: 'border-indigo-800/40', textCol: 'text-indigo-400' },
      CUSTOMS_PENDING: { text: 'Gümrük Beklemede', bg: 'bg-amber-950/40', border: 'border-amber-800/40', textCol: 'text-amber-400' },
      CUSTOMS_APPROVED: { text: 'Gümrük Onaylı', bg: 'bg-teal-950/40', border: 'border-teal-800/40', textCol: 'text-teal-400' },
      PICKUP_READY: { text: 'Pickup Hazır', bg: 'bg-blue-950/40', border: 'border-blue-800/40', textCol: 'text-blue-400' },
      IN_TRANSIT: { text: 'Yolda', bg: 'bg-sky-950/40', border: 'border-sky-800/40', textCol: 'text-sky-400' },
      FBA_APPOINTMENT_SCHEDULED: { text: 'Randevu Alındı', bg: 'bg-emerald-950/40', border: 'border-emerald-800/50', textCol: 'text-emerald-400' },
      DELIVERED: { text: 'Teslim Edildi', bg: 'bg-emerald-900/60', border: 'border-emerald-700/60', textCol: 'text-emerald-300' }
    };

    const config = map[status] || map.DRAFT;
    return (
      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${config.bg} ${config.border} ${config.textCol}`}>
        <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
        {config.text}
      </span>
    );
  };

  const handleCreateShipment = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Generate pallets mock
    const mockedPallets: Pallet[] = Array.from({ length: palletCount }).map((_, i) => ({
      id: `PAL-${Math.floor(100 + Math.random() * 900)}`,
      dimensions: '120x80x150 cm',
      weight: Math.round(approxWeight / palletCount),
      boxCount: Math.round(15 + Math.random() * 15),
      volume: parseFloat((approxVolume / palletCount).toFixed(2)),
      trackingNo: `QS-${Math.floor(100000 + Math.random() * 899999)}-P${i + 1}`,
      barcode: `PAL-FBA-${fbaWarehouseCode}-${i + 1}`,
      items: [
        { 
          sku: `SKU-${fbaWarehouseCode.slice(0,3)}-${100 + i}`, 
          name: `${clientName.split(' ')[0]} Konsolide Kargo Paketi #${i+1}`, 
          quantity: 150, 
          category: 'Genel Kargo', 
          price: 25 
        }
      ]
    }));

    const newShipment: Shipment = {
      id: `SH-${Math.floor(500 + Math.random() * 500)}`,
      shipmentNo: newShipmentNo,
      clientName: userRole === 'B2B_CLIENT' ? 'Sizin Şirketiniz' : clientName,
      originCountry: newOpType === 'AVRUPA_TRAFIK' ? 'Almanya (Berlin)' : 'Türkiye (İstanbul)',
      destinationCountry,
      depotAddress,
      fbaWarehouseCode: newOpType === 'AMAZON_FBA' ? fbaWarehouseCode : 'N/A',
      status: 'DRAFT',
      pallets: mockedPallets,
      totalPallets: palletCount,
      totalWeight: approxWeight,
      totalVolume: approxVolume,
      incoterm,
      carrierName: newOpType === 'EKSPRES_ETGB' ? 'QuickShipper / Widect' : carrierName,
      etd: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      eta: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      marketplaceSource,
      customsDocuments: [],
      operationType: newOpType,
      hasInternalTransport,
      hasGuarantorService,
      hasExportSupport,
      hasCustomsHouseService,
      isStackable,
      eventLog: [
        {
          timestamp: new Date().toISOString().replace('T', ' ').slice(0, 16),
          status: 'DRAFT',
          message: `Yeni ${newOpType === 'EKSPRES_ETGB' ? 'ETGB Ekspres' : newOpType === 'STANDART_TASIMA' ? 'Standart Taşıma' : newOpType === 'AVRUPA_TRAFIK' ? 'Avrupa İçi Lojistik' : 'Amazon FBA'} talebi oluşturuldu. Ürün Tanımı: ${customsDescription}`,
          operator: userRole === 'B2B_CLIENT' ? 'B2B_Client_User' : 'Operator_Panel'
        }
      ]
    };

    onAddShipment(newShipment);
    setIsCreating(false);
    setExpandedShipmentId(newShipment.id);
    // Reset form tracker
    setNewShipmentNo('TR-EU-' + Math.floor(10000 + Math.random() * 90000));
  };

  const handleDocumentUpload = (shipmentId: string, docType: 'invoice' | 'packing_list') => {
    setUploadingDocShipmentId(shipmentId);
    setIsOcrProcessing(true);
    setOcrLogMessage('Dosya sunucuya yükleniyor...');

    setTimeout(() => {
      setOcrLogMessage('AI OCR Gümrük Motoru dosyayı analiz ediyor...');
      setTimeout(() => {
        setOcrLogMessage('İçerik çıkarıldı (Exporter, HS Kodları, Fatura Değeri doğrulandı)...');
        setTimeout(() => {
          const targetShipment = shipments.find(s => s.id === shipmentId);
          if (targetShipment) {
            const hasInvoice = targetShipment.customsDocuments.some(d => d.type === 'invoice');
            const docName = docType === 'invoice' 
              ? `${targetShipment.clientName.replace(/\s+/g, '_')}_Inv_OCR.pdf`
              : `${targetShipment.clientName.replace(/\s+/g, '_')}_PackingList.pdf`;

            const newDoc: CustomsDocument = {
              id: `DOC-${Math.floor(100 + Math.random() * 900)}`,
              type: docType,
              name: docName,
              uploadedAt: new Date().toISOString().replace('T', ' ').slice(0, 16),
              ocrExtracted: true,
              ocrData: {
                exporter: targetShipment.clientName,
                importer: 'Amazon Europe services Sarl',
                totalValue: (targetShipment.totalPallets * 4500).toLocaleString('en-US', { minimumFractionDigits: 2 }),
                currency: 'EUR',
                weightTotal: `${targetShipment.totalWeight} kg`,
                hsCodes: ['6109.10.00', '6204.42.00']
              },
              status: 'PENDING'
            };

            const updatedDocs = [...targetShipment.customsDocuments, newDoc];
            // if both invoice and packings are loaded, update status to customs pending approval
            let newStatus = targetShipment.status;
            if (updatedDocs.length >= 2 || docType === 'invoice') {
              newStatus = 'CUSTOMS_PENDING';
            }

            const updatedShipment: Shipment = {
              ...targetShipment,
              status: newStatus,
              customsDocuments: updatedDocs,
              eventLog: [
                ...targetShipment.eventLog,
                {
                  timestamp: new Date().toISOString().replace('T', ' ').slice(0, 16),
                  status: newStatus,
                  message: `${docType === 'invoice' ? 'Gümrük Faturası' : 'Paket Listesi'} yüklendi. Yapay zeka OCR verileri başarıyla çıkardı.`,
                  operator: 'System_AI_OCR'
                }
              ]
            };
            onUpdateShipment(updatedShipment);
          }
          setIsOcrProcessing(false);
          setUploadingDocShipmentId(null);
        }, 1000);
      }, 1000);
    }, 800);
  };

  const handleCustomsApproval = (shipmentId: string, docId: string, approve: boolean) => {
    const targetShipment = shipments.find(s => s.id === shipmentId);
    if (!targetShipment) return;

    const updatedDocs = targetShipment.customsDocuments.map(doc => {
      if (doc.id === docId) {
        return {
          ...doc,
          status: approve ? 'APPROVED' as const : 'REJECTED' as const,
          approvedBy: `Ops_Staff_User`
        };
      }
      return doc;
    });

    const allApproved = updatedDocs.every(d => d.status === 'APPROVED');
    const newStatus = allApproved ? 'CUSTOMS_APPROVED' as const : targetShipment.status;

    const updatedShipment: Shipment = {
      ...targetShipment,
      status: newStatus,
      customsDocuments: updatedDocs,
      eventLog: [
        ...targetShipment.eventLog,
        {
          timestamp: new Date().toISOString().replace('T', ' ').slice(0, 16),
          status: newStatus,
          message: `Gümrük evrak incelemesi: Operasyon personeli tarafından ${approve ? 'ONAYLANDI' : 'REDDEDİLDİ'}.`,
          operator: 'Ops_Staff_User'
        }
      ]
    };

    onUpdateShipment(updatedShipment);
  };

  const handleBulkStatusTransition = (shipmentId: string, nextStatus: ShipmentStatus) => {
    const targetShipment = shipments.find(s => s.id === shipmentId);
    if (!targetShipment) return;

    // Additional mock updates for specific steps
    let appointmentPatch = targetShipment.fbaAppointmentInfo;
    if (nextStatus === 'FBA_APPOINTMENT_SCHEDULED' && !appointmentPatch) {
      appointmentPatch = {
        date: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        timeSlot: '11:00 - 13:30',
        asnId: `ASN${Math.floor(1000000 + Math.random() * 9000000)}B`,
        confirmed: true
      };
    }

    const updatedShipment: Shipment = {
      ...targetShipment,
      status: nextStatus,
      fbaAppointmentInfo: appointmentPatch,
      eventLog: [
        ...targetShipment.eventLog,
        {
          timestamp: new Date().toISOString().replace('T', ' ').slice(0, 16),
          status: nextStatus,
          message: `Operasyon durumu güncellendi: ${nextStatus}.`,
          operator: 'Ops_Staff_User'
        }
      ]
    };
    onUpdateShipment(updatedShipment);
  };

  return (
    <div className="space-y-6">
      {/* Module Title */}
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4 border-b border-slate-250 pb-5">
        <div>
          <div className="flex items-center gap-2 text-orange-500 mb-1 text-sm font-semibold tracking-wider uppercase font-display">
            <Layers className="w-4 h-4" />
            BİRLEŞİK SEVKİYAT SİSTEMİ
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight font-display">
            Çok Yönlü Lojistik & Gümrük Operasyonları
          </h1>
          <p className="text-slate-600 text-sm mt-1 max-w-2xl">
            Ekspres ETGB kargo çıkışları, Standart evrak-garantörlü taşımalar, Amazon FBA teslimatları ve Avrupa içi tır/parsiyel operasyonların merkezi kontrol paneli.
          </p>
        </div>

        <button 
          onClick={() => {
            setNewShipmentNo('TR-EU-' + Math.floor(10000 + Math.random() * 90000));
            setIsCreating(true);
          }}
          className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 transition-all text-white font-semibold text-sm px-5 py-3 rounded-xl shadow-md hover:shadow-orange-500/20 shadow-orange-500/10 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Yeni Lojistik Talep Oluştur
        </button>
      </div>

      {/* Stats Quick Ribbon */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Aktif Sevkiyat', val: shipments.filter(s => s.status !== 'DELIVERED').length, desc: 'Yolculuk ve onay aşamasında', icon: Truck, color: 'text-orange-500 border-orange-200 bg-orange-50', iconColor: 'text-orange-500' },
          { label: 'FBA Planlı Randevu', val: shipments.filter(s => s.fbaAppointmentInfo?.confirmed).length, desc: 'Onaylanmış teslim saatleri', icon: Calendar, color: 'text-emerald-600 border-emerald-200 bg-emerald-50', iconColor: 'text-emerald-600' },
          { label: 'Gümrük Bekleyen', val: shipments.filter(s => s.status === 'CUSTOMS_PENDING').length, desc: 'OCR yüklü onay bekleyen', icon: FileText, color: 'text-amber-600 border-amber-200 bg-amber-50', iconColor: 'text-amber-500' },
          { label: 'Marketplace Entegre', val: shipments.filter(s => s.marketplaceSource !== 'Manual').length, desc: 'Amazon, Shopify & Woo', icon: Sparkles, color: 'text-sky-600 border-sky-200 bg-sky-50', iconColor: 'text-sky-500' },
        ].map((item, idx) => (
          <div key={idx} className={`p-4 rounded-2xl border ${item.color} shadow-xs`}>
            <div className="flex justify-between items-center">
              <span className="text-slate-500 text-xs font-bold uppercase tracking-wider">{item.label}</span>
              <item.icon className={`w-4 h-4 ${item.iconColor}`} />
            </div>
            <div className="text-3xl font-extrabold text-slate-900 mt-1.5 font-display">{item.val}</div>
            <p className="text-[10px] text-slate-500 font-mono mt-0.5">{item.desc}</p>
          </div>
        ))}
      </div>

      {/* Shipment creation modal overlay */}
      {isCreating && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <div className="flex items-center gap-2">
                <Sparkles className="text-orange-500 w-5 h-5" />
                <h2 className="text-lg font-bold text-slate-900 font-display">Akıllı Lojistik Sipariş Sihirbazı (PRD v2)</h2>
              </div>
              <button 
                onClick={() => setIsCreating(false)}
                className="text-slate-500 hover:text-slate-900 font-semibold text-lg cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateShipment} className="p-6 space-y-4">
              {/* operationType Selection */}
              <div className="bg-orange-50/50 p-4 rounded-xl border border-orange-100/80 space-y-2">
                <label className="block text-slate-800 text-xs font-bold uppercase tracking-wider">Lojistik Operasyon Tipi (2.1)</label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                  {[
                    { key: 'EKSPRES_ETGB', label: '1. Ekspres & ETGB' },
                    { key: 'STANDART_TASIMA', label: '2. Standart Taşıma' },
                    { key: 'AMAZON_FBA', label: '3. Amazon FBA' },
                    { key: 'AVRUPA_TRAFIK', label: '4. Avrupa İçi Tır' },
                  ].map(op => (
                    <button
                      key={op.key}
                      type="button"
                      onClick={() => {
                        setNewOpType(op.key as any);
                        if (op.key === 'EKSPRES_ETGB') {
                          setDestinationCountry('Almanya (Frankfurt)');
                          setDepotAddress('DHL Gateway Hub, Nordendstr. 88, 60316 Frankfurt, Germany');
                          setCarrierName('QuickShipper Express / DHL');
                        } else if (op.key === 'STANDART_TASIMA') {
                          setDestinationCountry('Fransa (Paris)');
                          setDepotAddress('Lille Depot, Route d\'Arras 122, 59000 Lille, France');
                          setCarrierName('Widect / Ekol Standart');
                        } else if (op.key === 'AVRUPA_TRAFIK') {
                          setDestinationCountry('Avusturya (Vienna)');
                          setDepotAddress('Dachser Terminal, Eurostraße 11, Wien, Austria');
                          setCarrierName('Dachser LTL / Parsiyel');
                        } else {
                          setDestinationCountry('Almanya (Munich)');
                          setDepotAddress('Amazon Fulfillment Center, Amazon Str. 1, 81241 München, Germany');
                          setCarrierName('QuickShipper / Ekol');
                        }
                      }}
                      className={`p-2.5 rounded-lg border text-xs font-bold text-center transition-all ${
                        newOpType === op.key
                          ? 'bg-orange-500 border-orange-500 text-white shadow-xs'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {op.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-700 text-xs font-semibold mb-1">Sevkiyat Kodu (Otomatik)</label>
                  <input 
                    type="text" 
                    value={newShipmentNo} 
                    onChange={e => setNewShipmentNo(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-sm text-slate-900 focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-slate-700 text-xs font-semibold mb-1">Müşteri / Gönderici Adı</label>
                  <input 
                    type="text" 
                    value={userRole === 'B2B_CLIENT' ? 'Sizin Şirketiniz' : clientName} 
                    onChange={e => setClientName(e.target.value)}
                    disabled={userRole === 'B2B_CLIENT'}
                    className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-sm text-slate-800 disabled:opacity-50"
                  />
                </div>

                {newOpType === 'AMAZON_FBA' && (
                  <>
                    <div>
                      <label className="block text-slate-700 text-xs font-semibold mb-1">Pazar Yeri Kaynağı</label>
                      <select 
                        value={marketplaceSource}
                        onChange={e => setMarketplaceSource(e.target.value as any)}
                        className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-sm text-slate-900 focus:outline-none"
                      >
                        <option value="Amazon">Amazon Seller Central API</option>
                        <option value="Shopify">Shopify Logistics Sync</option>
                        <option value="WooCommerce">WooCommerce Store Hook</option>
                        <option value="Manual">Manuel Giriş</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-700 text-xs font-semibold mb-1">Avrupa FBA Depo Kodu (ORY4, MUC3...)</label>
                      <input 
                        type="text" 
                        value={fbaWarehouseCode} 
                        onChange={e => {
                          setFbaWarehouseCode(e.target.value);
                          if (e.target.value.toUpperCase().startsWith('MUC')) {
                            setDestinationCountry('Almanya (Munich)');
                            setDepotAddress('Amazon Fulfillment Center, Amazon Str. 1, 81241 München, Germany');
                          } else if (e.target.value.toUpperCase().startsWith('ORY')) {
                            setDestinationCountry('Fransa (Paris)');
                            setDepotAddress('Amazon Fulfillment, Logistique Str. 44, 91220 Brétigny-sur-Orge, France');
                          } else {
                            setDestinationCountry('Hollanda (Amsterdam)');
                            setDepotAddress('Weg Logistica NL, Terminal Str. 12, 8448 GP Amsterdam, Netherlands');
                          }
                        }}
                        className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-sm text-slate-900 focus:outline-none"
                        placeholder="MUC3 dökümanı kodu..."
                        required
                      />
                    </div>
                  </>
                )}

                <div className="md:col-span-2">
                  <label className="block text-slate-700 text-xs font-semibold mb-1">Alıcı & Hedef Adres Bilgisi</label>
                  <input 
                    type="text" 
                    value={depotAddress} 
                    onChange={e => setDepotAddress(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-sm text-slate-900 focus:outline-none"
                    required
                  />
                </div>

                {/* 4.3 Gümrük Açıklaması Kalite Kontrolü Engine */}
                <div className="md:col-span-2">
                  <label className="block text-slate-700 text-xs font-bold mb-1 flex justify-between">
                    <span>GÜMRÜK DETAYLI ÜRÜN AÇIKLAMASI (GTIP EŞLEME)</span>
                    <span className="text-[10px] text-orange-500 font-semibold font-mono">Otomatik Kalite Denetimi</span>
                  </label>
                  <input 
                    type="text"
                    value={customsDescription}
                    onChange={e => setCustomsDescription(e.target.value)}
                    placeholder="Örn: %100 Pamuklu Boyalı Örme Penye Gömlek"
                    className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-sm text-slate-900 focus:outline-none"
                    required
                  />
                  {/* Validation feedback */}
                  {['product', 'gift', 'sample', 'decoration', 'accessory', 'ürün', 'hediye', 'numune', 'aksesuar', 'dekorasyon'].some(w => customsDescription.toLowerCase().includes(w)) ? (
                    <div className="bg-amber-50 border border-amber-200 p-2.5 rounded-lg mt-1.5 text-[11px] text-amber-700 font-mono flex items-start gap-2">
                      <AlertCircle className="w-3.5 h-3.5 mt-0.5 flex-shrink-0 text-amber-600" />
                      <div>
                        <b>Zayıf Açıklama Riski:</b> Genel terimler gümrükte engellenir. Lütfen materyal ve türünü yazınız! (Örn: "Ürün" yerine "Deri Ceket")
                      </div>
                    </div>
                  ) : (
                    <div className="text-[10px] text-emerald-600 font-mono mt-1 flex items-center gap-1">
                      ✓ Doğrulandı: Açıklama kalitesi gümrük için uygundur. Saygın GTIP analizi yapılabilir.
                    </div>
                  )}
                </div>

                {/* Service add-ons for Operation Type 2 & 3 */}
                {(newOpType === 'STANDART_TASIMA' || newOpType === 'AMAZON_FBA') && (
                  <div className="md:col-span-2 bg-slate-50 border border-slate-200 p-3.5 rounded-xl space-y-2">
                    <span className="text-xs font-bold text-slate-800 uppercase block">Ek Lojistik & Gümrük Hizmetleri (8.3)</span>
                    <div className="grid grid-cols-2 gap-2">
                      <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={hasInternalTransport} 
                          onChange={e => setHasInternalTransport(e.target.checked)} 
                          className="rounded border-slate-300 text-orange-500" 
                        />
                        İç Nakliye / Toplama Dahil
                      </label>
                      <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={hasGuarantorService} 
                          onChange={e => setHasGuarantorService(e.target.checked)} 
                          className="rounded border-slate-300 text-orange-500" 
                        />
                        Garantörlük Hizmeti
                      </label>
                      <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={hasExportSupport} 
                          onChange={e => setHasExportSupport(e.target.checked)} 
                          className="rounded border-slate-300 text-orange-500" 
                        />
                        İhracat Süreç Desteği
                      </label>
                      <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={hasCustomsHouseService} 
                          onChange={e => setHasCustomsHouseService(e.target.checked)} 
                          className="rounded border-slate-300 text-orange-500" 
                        />
                        Çıkış/Varış Gümrükçüsü
                      </label>
                    </div>
                  </div>
                )}

                {newOpType === 'AVRUPA_TRAFIK' && (
                  <div className="md:col-span-2 bg-slate-50 border border-slate-200 p-3.5 rounded-xl">
                    <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer font-semibold">
                      <input 
                        type="checkbox" 
                        checked={isStackable} 
                        onChange={e => setIsStackable(e.target.checked)} 
                        className="rounded border-slate-300 text-orange-500" 
                      />
                      Yük Üst Üste İstiflenebilir (Stackable LTL)
                    </label>
                  </div>
                )}

                <div>
                  <label className="block text-slate-700 text-xs font-semibold mb-1">Palet veya Yük Adedi</label>
                  <input 
                    type="number" 
                    value={palletCount} 
                    onChange={e => {
                      const val = parseInt(e.target.value) || 1;
                      setPalletCount(val);
                      setApproxWeight(val * 350);
                      setApproxVolume(parseFloat((val * 1.5).toFixed(1)));
                    }}
                    className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-sm text-slate-900 focus:outline-none"
                    min="1"
                    max="50"
                    required
                  />
                </div>

                <div>
                  <label className="block text-slate-700 text-xs font-semibold mb-1">Tahmini Ağırlık (kg)</label>
                  <input 
                    type="number" 
                    value={approxWeight} 
                    onChange={e => setApproxWeight(parseInt(e.target.value) || 100)}
                    className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-sm text-slate-900 focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-slate-700 text-xs font-semibold mb-1">Tahmini Hacim (m³)</label>
                  <input 
                    type="number" 
                    step="0.1"
                    value={approxVolume} 
                    onChange={e => setApproxVolume(parseFloat(e.target.value) || 1)}
                    className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-sm text-slate-900 focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-slate-700 text-xs font-semibold mb-1">Incoterms Seçeneği</label>
                  <select 
                    value={incoterm}
                    onChange={e => setIncoterm(e.target.value as any)}
                    className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-sm text-slate-900 focus:outline-none"
                  >
                    <option value="DDP">DDP (Gümrük Ödenmiş)</option>
                    <option value="DAP">DAP (Kapıda Teslim Gümrüksüz)</option>
                    <option value="EXW">EXW (Fabrikadan Alış)</option>
                    <option value="FCA">FCA (Taşıyıcı Teslim)</option>
                  </select>
                </div>
              </div>

              {/* Commercial estimate preview */}
              <div className="bg-slate-50 border border-slate-205 p-3 rounded-xl flex items-center justify-between text-xs font-mono text-slate-700">
                <span>Tahmini Ticari Navlun Teklifi:</span>
                <span className="text-sm font-bold text-orange-600">
                  {((palletCount * 250) + (hasInternalTransport ? 120 : 0) + (hasGuarantorService ? 80 : 0) + (hasExportSupport ? 90 : 0)).toLocaleString()} EUR
                </span>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button 
                  type="button"
                  onClick={() => setIsCreating(false)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-lg text-sm font-medium cursor-pointer"
                >
                  Vazgeç
                </button>
                <button 
                  type="submit"
                  className="bg-orange-500 hover:bg-orange-600 text-white px-5 py-2 rounded-lg text-sm font-semibold cursor-pointer"
                >
                  Lojistik Talebini Başlat
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Shipment Filters and search */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col lg:flex-row gap-3 items-center shadow-xs">
        <div className="relative w-full lg:flex-1">
          <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Sevkiyat kodu, müşteri veya depo kodu ara..." 
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 text-sm text-slate-900 rounded-xl pl-10 pr-4 py-2.5 focus:outline-none focus:ring-1 focus:ring-orange-500 placeholder-slate-400 font-medium"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
          {/* Operation Type selection */}
          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl p-1 text-xs">
            {[
              { key: 'ALL', label: 'Tüm Operasyonlar' },
              { key: 'EKSPRES_ETGB', label: '1. Ekspres' },
              { key: 'STANDART_TASIMA', label: '2. Standart' },
              { key: 'AMAZON_FBA', label: '3. FBA' },
              { key: 'AVRUPA_TRAFIK', label: '4. Avrupa İçi' },
            ].map(tab => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setOpTypeFilter(tab.key)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  opTypeFilter === tab.key
                    ? 'bg-orange-500 text-white'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1">
            <Filter className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
            <select 
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="bg-transparent border-none text-xs font-bold text-slate-700 py-1.5 focus:outline-none cursor-pointer"
            >
              <option value="ALL">Tüm Durumlar</option>
              <option value="DRAFT">Taslak</option>
              <option value="LABEL_GENERATED">Barkod Üretildi</option>
              <option value="CUSTOMS_PENDING">Gümrük Bekleyen</option>
              <option value="CUSTOMS_APPROVED">Gümrük Onaylı</option>
              <option value="IN_TRANSIT">Yolda</option>
              <option value="FBA_APPOINTMENT_SCHEDULED">FBA Randevulu</option>
              <option value="DELIVERED">Teslim Edildi</option>
            </select>
          </div>
        </div>
      </div>

      {/* Shipments Master/Detail Board */}
      <div className="space-y-4">
        {filteredShipments.map(ship => {
          const matchedOpTypeInfo = (op?: string) => {
            switch (op) {
              case 'EKSPRES_ETGB': return { label: '1. EKSPRES & ETGB', style: 'bg-red-50 border-red-200 text-red-600' };
              case 'STANDART_TASIMA': return { label: '2. STANDART TAŞIMA', style: 'bg-purple-50 border-purple-200 text-purple-600' };
              case 'AMAZON_FBA': return { label: '3. AMAZON FBA', style: 'bg-orange-50 border-orange-200 text-orange-600' };
              case 'AVRUPA_TRAFIK': return { label: '4. AVRUPA İÇİ TIR', style: 'bg-blue-50 border-blue-200 text-blue-600' };
              default: return { label: '3. AMAZON FBA', style: 'bg-orange-50 border-orange-200 text-orange-600' };
            }
          };
          const opInfo = matchedOpTypeInfo(ship.operationType);

          return (
            <div 
              key={ship.id}
              id={`shipment-card-${ship.id}`}
              className={`border rounded-2xl transition-all ${
                expandedShipmentId === ship.id 
                  ? 'border-orange-200 bg-orange-50/10 shadow-lg' 
                  : 'border-slate-200 bg-white hover:bg-slate-50 shadow-xs'
              }`}
            >
              {/* Header Block click to expand */}
              <div 
                onClick={() => setExpandedShipmentId(expandedShipmentId === ship.id ? null : ship.id)}
                className="p-5 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 cursor-pointer select-none"
              >
                <div className="flex items-start gap-3.5">
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-orange-600 mt-0.5">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-base font-extrabold text-slate-800 tracking-wide">{ship.shipmentNo}</span>
                      <span className={`text-[10px] px-2 py-0.5 rounded-lg font-bold font-mono ${opInfo.style}`}>
                        {opInfo.label}
                      </span>
                      {getStatusBadge(ship.status)}
                    </div>
                    <div className="text-xs text-slate-500 mt-1 flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-slate-700">{ship.clientName}</span>
                      <span className="text-slate-300">•</span>
                      <span className="font-medium text-slate-600">Rota: {ship.originCountry} → {ship.destinationCountry}</span>
                      <span className="text-slate-300">•</span>
                      <span className="font-mono bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded font-bold">{ship.fbaWarehouseCode}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-6 w-full lg:w-auto justify-between lg:justify-end border-t border-slate-100 lg:border-t-0 pt-3 lg:pt-0">
                  <div className="grid grid-cols-3 gap-4 lg:gap-6 text-right font-mono font-medium">
                    <div>
                      <div className="text-[10px] text-slate-400 uppercase tracking-wider font-sans font-bold">Kap/Palet</div>
                      <div className="text-sm font-bold text-slate-800">{ship.totalPallets}</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-400 uppercase tracking-wider font-sans font-bold">Ağırlık</div>
                      <div className="text-sm font-bold text-slate-800">{ship.totalWeight} <span className="text-[10px] text-slate-500 font-sans">kg</span></div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-400 uppercase tracking-wider font-sans font-extrabold text-emerald-600">ETA</div>
                      <div className="text-sm font-extrabold text-emerald-600">{ship.eta}</div>
                    </div>
                  </div>

                  <div className="text-slate-400">
                    {expandedShipmentId === ship.id ? <ChevronDown className="w-5 h-5 text-slate-600" /> : <ChevronRight className="w-5 h-5" />}
                  </div>
                </div>
              </div>

            {/* Inner detailed block */}
            {expandedShipmentId === ship.id && (
              <div className="border-t border-slate-100 p-6 space-y-6 bg-slate-50/50">
                {/* 1. Progress Status Line bar */}
                <div>
                  <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">SEVKİYAT YAŞAMSAL AKIŞI (PRD v2)</h4>
                  <div className="grid grid-cols-2 md:grid-cols-6 gap-2">
                    {[
                      { key: 'DRAFT', label: 'Taslak', order: 1 },
                      { key: 'LABEL_GENERATED', label: 'Etiketleme', order: 2 },
                      { key: 'CUSTOMS_PENDING', label: 'Gümrük İnceleme', order: 3 },
                      { key: 'IN_TRANSIT', label: 'Taşımada', order: 4 },
                      { key: 'FBA_APPOINTMENT_SCHEDULED', label: 'FBA Randevusu', order: 5 },
                      { key: 'DELIVERED', label: 'Teslim Edildi', order: 6 },
                    ].map((step, sIdx) => {
                      const statusesList: ShipmentStatus[] = ['DRAFT', 'LABEL_GENERATED', 'CUSTOMS_PENDING', 'CUSTOMS_APPROVED', 'PICKUP_READY', 'IN_TRANSIT', 'FBA_APPOINTMENT_SCHEDULED', 'DELIVERED'];
                      const currentStatusIndex = statusesList.indexOf(ship.status);
                      const stepStatusIndex = statusesList.indexOf(step.key as ShipmentStatus);
                      const isDone = currentStatusIndex >= stepStatusIndex || (step.key === 'CUSTOMS_PENDING' && ship.status === 'CUSTOMS_APPROVED');
                      const isActive = ship.status === step.key;

                      return (
                        <div 
                          key={sIdx}
                          className={`p-2.5 rounded-xl border text-center relative ${
                            isActive 
                              ? 'bg-orange-500 border-orange-500 text-white shadow-xs' 
                              : isDone 
                                ? 'bg-emerald-50 border-emerald-100 text-emerald-800' 
                                : 'bg-white border-slate-200 text-slate-400'
                          }`}
                        >
                          <div className="text-[9px] font-mono opacity-80 uppercase font-bold">ADIM 0{step.order}</div>
                          <div className="text-xs font-extrabold mt-0.5 truncate">{step.label}</div>
                          {isDone && !isActive && (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 absolute top-1 right-1" />
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Operator Status Manual controls for showcase */}
                  {userRole === 'OPS_STAFF' && (
                    <div className="mt-3 bg-white p-3 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-2.5 shadow-xs">
                      <span className="text-xs text-slate-705 font-bold uppercase tracking-wider">Aşama Değiştirici:</span>
                      <div className="flex gap-2 flex-wrap">
                        {ship.status === 'DRAFT' && (
                          <button 
                            onClick={() => handleBulkStatusTransition(ship.id, 'LABEL_GENERATED')}
                            className="bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer"
                          >
                            Çözümle ve Etiket Üret
                          </button>
                        )}
                        {ship.status === 'LABEL_GENERATED' && (
                          <button 
                            onClick={() => handleBulkStatusTransition(ship.id, 'CUSTOMS_PENDING')}
                            className="bg-amber-600 hover:bg-amber-500 text-white text-[11px] px-3 py-1.5 rounded-lg font-bold cursor-pointer"
                          >
                            Gümrük Sırasına Al
                          </button>
                        )}
                        {(ship.status === 'CUSTOMS_APPROVED' || ship.status === 'CUSTOMS_PENDING') && (
                          <button 
                            onClick={() => handleBulkStatusTransition(ship.id, 'IN_TRANSIT')}
                            className="bg-blue-600 hover:bg-blue-500 text-white text-[11px] px-3 py-1.5 rounded-lg font-bold cursor-pointer"
                          >
                            İstanbul Depodan Çıkış Logla (Taşımada)
                          </button>
                        )}
                        {ship.status === 'IN_TRANSIT' && (
                          <button 
                            onClick={() => handleBulkStatusTransition(ship.id, 'FBA_APPOINTMENT_SCHEDULED')}
                            className="bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] px-3 py-1.5 rounded-lg font-bold cursor-pointer"
                          >
                            FBA Randevusu Al ve Logla
                          </button>
                        )}
                        {ship.status === 'FBA_APPOINTMENT_SCHEDULED' && (
                          <button 
                            onClick={() => handleBulkStatusTransition(ship.id, 'DELIVERED')}
                            className="bg-emerald-700 hover:bg-emerald-600 text-white text-[11px] px-3 py-1.5 rounded-lg font-bold cursor-pointer"
                          >
                            Amazon Teslim Doğrulaması Yap
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Dynamic Commercial Cost Engine Visualizer (PRD Section 8.3) */}
                <div className="bg-white border border-orange-200/60 p-4.5 rounded-2xl space-y-3.5 shadow-xs">
                  <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                    <div className="flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-orange-500" />
                      <h4 className="text-xs font-black text-slate-800 tracking-wider uppercase">TİCARİ NAVLUN VE EK SÖZLEŞME BEDELİ (8.3)</h4>
                    </div>
                    <span className="text-[10px] bg-orange-100 text-orange-850 font-bold font-mono px-2 py-0.5 rounded-md">Live Calculation Engine</span>
                  </div>

                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                    <div className="p-2.5 bg-slate-50 border border-slate-105 rounded-xl">
                      <p className="text-slate-400 font-bold uppercase tracking-wider text-[9px]">1. Temel Navlun Bedeli</p>
                      <p className="text-sm font-bold text-slate-800 mt-1">{(ship.totalPallets * 250).toLocaleString()} EUR</p>
                      <p className="text-[9px] text-slate-500 font-mono mt-0.5">{ship.totalPallets} Palet ({ship.operationType === 'EKSPRES_ETGB' ? 'Ekspres Paket' : 'Grupaj'})</p>
                    </div>

                    <div className="p-2.5 bg-slate-50 border border-slate-105 rounded-xl">
                      <p className="text-slate-400 font-bold uppercase tracking-wider text-[9px]">2. İç Nakliye / Toplama</p>
                      <p className="text-sm font-bold text-slate-800 mt-1">{ship.hasInternalTransport ? '120 EUR' : '0 EUR'}</p>
                      <p className="text-[9px] text-slate-500 font-mono mt-0.5">{ship.hasInternalTransport ? '✓ Dahil (İstanbul-Kocaeli)' : '✕ Hariç'}</p>
                    </div>

                    <div className="p-2.5 bg-slate-50 border border-slate-105 rounded-xl">
                      <p className="text-slate-400 font-bold uppercase tracking-wider text-[9px]">3. Gümrük & İhracat Desteği</p>
                      <p className="text-sm font-bold text-slate-800 mt-1">
                        {((ship.hasExportSupport ? 90 : 0) + (ship.hasCustomsHouseService ? 150 : 0) + (ship.operationType === 'EKSPRES_ETGB' ? 50 : 0))} EUR
                      </p>
                      <p className="text-[9px] text-slate-500 font-mono mt-0.5">
                        {ship.hasExportSupport ? '✓ Beyanname (90€) ' : ''}
                        {ship.hasCustomsHouseService ? '✓ Müşavirlik (150€)' : ''}
                        {!ship.hasExportSupport && !ship.hasCustomsHouseService && '✕ Talep Edilmedi'}
                      </p>
                    </div>

                    <div className="p-2.5 bg-orange-50/50 border border-orange-100 rounded-xl relative overflow-hidden">
                      <p className="text-orange-600 font-bold uppercase tracking-wider text-[9px]">TOPLAM CARİ BEDEL</p>
                      <p className="text-base font-extrabold text-orange-600 mt-1">
                        {((ship.totalPallets * 250) + 
                          (ship.hasInternalTransport ? 120 : 0) + 
                          (ship.hasGuarantorService ? 80 : 0) + 
                          (ship.hasExportSupport ? 90 : 0) + 
                          (ship.hasCustomsHouseService ? 150 : 0) +
                          (ship.operationType === 'EKSPRES_ETGB' ? 50 : 0)
                        ).toLocaleString()} EUR
                      </p>
                      <span className="absolute bottom-1 right-1 text-[8px] font-mono font-bold text-orange-400">DDP FATURA UYUMLU</span>
                    </div>
                  </div>

                  {ship.hasGuarantorService && (
                    <div className="bg-emerald-50 border border-emerald-100 p-2.5 rounded-xl text-[11px] text-emerald-800 font-medium flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                      <span><b>Garantörlük Teminatı Aktif:</b> Lojistik gümrük süreçlerinde doğabilecek her tür vergi ve transit ceza riskleri platform garantörlük fonunca DDP kapsamında karşılanacaktır.</span>
                    </div>
                  )}
                </div>

                {/* 2. Pallets Management Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div>
                    <div className="flex justify-between items-center mb-3">
                      <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                        <Layers className="w-3.5 h-3.5" />
                        Palet ve Barkod Bilgileri ({ship.pallets.length} Palet)
                      </h4>
                    </div>

                    <div className="space-y-3 max-h-[280px] overflow-y-auto pr-1">
                      {ship.pallets.map(pallet => (
                        <div key={pallet.id} className="bg-white border border-slate-200 rounded-xl p-3.5 flex justify-between items-center gap-3 shadow-xs">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-xs font-bold text-slate-800">{pallet.id}</span>
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200 font-mono">{pallet.dimensions}</span>
                            </div>
                            <div className="text-[11px] text-slate-600">
                              Ağırlık: <b className="text-slate-850">{pallet.weight} kg</b> • Koli Sayısı: <b className="text-slate-850">{pallet.boxCount}</b>
                            </div>
                            <div className="text-[11px] text-slate-400 font-mono">
                              Kod: {pallet.barcode}
                            </div>
                          </div>

                          <div className="flex gap-2">
                            <button 
                              onClick={() => setViewingLabelPallet({ shipmentNo: ship.shipmentNo, pallet })}
                              className="p-1.5 bg-slate-50 hover:bg-slate-100 rounded-lg border border-slate-200 text-slate-600 hover:text-slate-900 text-xs flex items-center gap-1 cursor-pointer font-bold"
                              title="Detaylı FBA Etiketini Görüntüle"
                            >
                              <Barcode className="w-3.5 h-3.5 text-orange-500 animate-[pulse_1.5s_infinite]" />
                              <span className="text-[10px]">Etiket Yazdır</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* 3. Customs papers and AI OCR OCR Panel */}
                  <div className="space-y-4">
                    <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                      <FileText className="w-3.5 h-3.5 text-orange-500" />
                      Gümrük Beyan Evrakları & AI OCR Çıkarıcı
                    </h4>

                    <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-4 shadow-xs">
                      {/* Document upload trigger */}
                      <div className="grid grid-cols-2 gap-2">
                        <button 
                          onClick={() => handleDocumentUpload(ship.id, 'invoice')}
                          disabled={isOcrProcessing}
                          className="p-3 bg-slate-50 hover:bg-slate-100 disabled:opacity-40 border border-slate-200 rounded-xl flex flex-col items-center justify-center text-center gap-1 cursor-pointer transition-colors"
                        >
                          <UploadCloud className="w-5 h-5 text-orange-500 animate-[bounce_3s_infinite]" />
                          <span className="text-[10px] font-extrabold text-slate-800">Commercial Invoice</span>
                          <span className="text-[9px] text-slate-400">PDF OCR Yükle</span>
                        </button>
                        <button 
                          onClick={() => handleDocumentUpload(ship.id, 'packing_list')}
                          disabled={isOcrProcessing}
                          className="p-3 bg-slate-50 hover:bg-slate-100 disabled:opacity-40 border border-slate-200 rounded-xl flex flex-col items-center justify-center text-center gap-1 cursor-pointer transition-colors"
                        >
                          <UploadCloud className="w-5 h-5 text-indigo-500 animate-[bounce_4s_infinite]" />
                          <span className="text-[10px] font-extrabold text-slate-800">Packing List</span>
                          <span className="text-[9px] text-slate-400">PDF OCR Yükle</span>
                        </button>
                      </div>

                      {/* OCR Loader */}
                      {isOcrProcessing && uploadingDocShipmentId === ship.id && (
                        <div className="bg-orange-50 p-3 rounded-xl border border-orange-200 flex items-center gap-2.5 shadow-sm">
                          <RefreshCw className="w-4 h-4 text-orange-600 animate-spin" />
                          <div className="text-[11px] text-orange-850 font-mono tracking-wide">
                            {ocrLogMessage}
                          </div>
                        </div>
                      )}

                      {/* Display Uploaded Docs with validation */}
                      {ship.customsDocuments.length === 0 ? (
                        <div className="border border-dashed border-slate-200 rounded-xl p-6 text-center text-xs text-slate-500">
                          Yüklenmiş gümrük dökümanı bulunamadı. Lütfen fatura ve paket listesini AI motoruna gönderin.
                        </div>
                      ) : (
                        <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                          {ship.customsDocuments.map(doc => (
                            <div key={doc.id} className="bg-slate-50 p-3 rounded-lg border border-slate-150 space-y-2">
                              <div className="flex justify-between items-center">
                                <div className="flex items-center gap-2">
                                  <FileText className="w-3.5 h-3.5 text-orange-500" />
                                  <span className="text-xs font-semibold text-slate-700 truncate max-w-[150px]" title={doc.name}>
                                    {doc.name}
                                  </span>
                                </div>
                                <div className="flex items-center gap-1.5 font-bold">
                                  {doc.status === 'PENDING' && (
                                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-amber-50 border border-amber-200 text-amber-600">Onay Bekliyor</span>
                                  )}
                                  {doc.status === 'APPROVED' && (
                                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center gap-0.5">
                                      <Check className="w-2.5 h-2.5" /> Onaylı
                                    </span>
                                  )}
                                </div>
                              </div>

                              {/* OCR extracted elements */}
                              {doc.ocrExtracted && doc.ocrData && (
                                <div className="bg-slate-950 p-2.5 rounded text-[10px] space-y-1 border border-slate-800/60 font-mono text-slate-400">
                                  <div className="text-[9px] font-bold text-blue-accent uppercase tracking-wider mb-1 flex items-center gap-1">
                                    <Cpu className="w-3 h-3" /> AI OCR Sonuçları Deşifresi:
                                  </div>
                                  <div>İhracatçı: <span className="text-white">{doc.ocrData.exporter}</span></div>
                                  {doc.ocrData.totalValue && (
                                    <div>Fatura Tutarı: <span className="text-emerald-accent font-bold">{doc.ocrData.totalValue} {doc.ocrData.currency}</span></div>
                                  )}
                                  {doc.ocrData.hsCodes && (
                                    <div>Gümrük GTIP (HS): <span className="text-indigo-400">{doc.ocrData.hsCodes.join(', ')}</span></div>
                                  )}
                                </div>
                              )}

                              {/* Approve Reject Controls for Admin/Ops */}
                              {userRole === 'OPS_STAFF' && doc.status === 'PENDING' && (
                                <div className="flex justify-end gap-1.5 pt-1">
                                  <button 
                                    onClick={() => handleCustomsApproval(ship.id, doc.id, false)}
                                    className="bg-red-950/65 text-red-400 text-[10px] px-2.5 py-1 rounded border border-red-900/40 hover:bg-red-900/20 cursor-pointer"
                                  >
                                    Reddet
                                  </button>
                                  <button 
                                    onClick={() => handleCustomsApproval(ship.id, doc.id, true)}
                                    className="bg-emerald-950/65 text-emerald-400 text-[10px] px-2.5 py-1 rounded border border-emerald-900/40 hover:bg-emerald-900/20 cursor-pointer"
                                  >
                                    Onayla
                                  </button>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* 4. Timeline logs & Amazon FBA Appointment Scheduling details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-3 border-t border-slate-800/50">
                  {/* FBA Appointment section */}
                  <div className="bg-slate-900/30 p-4 rounded-xl border border-slate-800 space-y-3">
                    <h5 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-blue-accent" />
                      Amazon FBA Randevu & CARRIER randevusu
                    </h5>

                    {ship.fbaAppointmentInfo ? (
                      <div className="space-y-2.5 text-xs">
                        <div className="grid grid-cols-2 gap-3">
                          <div className="bg-slate-950 p-2.5 rounded border border-slate-850">
                            <span className="text-slate-500 text-[10px] block">Rezerv Randevu Tarihi</span>
                            <span className="text-white font-mono font-medium">{ship.fbaAppointmentInfo.date}</span>
                          </div>
                          <div className="bg-slate-950 p-2.5 rounded border border-slate-850">
                            <span className="text-slate-500 text-[10px] block">Randevu Saati Slotu</span>
                            <span className="text-white font-mono font-medium">{ship.fbaAppointmentInfo.timeSlot}</span>
                          </div>
                        </div>

                        <div className="bg-slate-950 p-2.5 rounded border border-slate-850 flex justify-between items-center">
                          <div>
                            <span className="text-slate-500 text-[10px] block">Amazon ASN Sevk Kimliği</span>
                            <span className="text-white font-mono font-semibold tracking-wide">{ship.fbaAppointmentInfo.asnId}</span>
                          </div>
                          <span className="text-[10px] bg-emerald-950 border border-emerald-800 text-emerald-400 px-2.5 py-0.5 rounded-full font-bold">
                            Onaylandı
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="text-xs text-slate-500 py-3 text-center">
                        Amazon FBA randevu planlaması, gümrük onaylandıktan sonra otomatik olarak Carrier Central üzerinden talep edilecektir.
                      </div>
                    )}
                  </div>

                  {/* Shipment Event Log */}
                  <div className="space-y-2">
                    <h5 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Lojistik İşlem Günlüğü (Audit Log)</h5>
                    <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-850 text-xs max-h-[140px] overflow-y-auto space-y-2.5 pr-1">
                      {ship.eventLog.map((log, lIdx) => (
                        <div key={lIdx} className="flex justify-between items-start gap-2.5 border-b border-slate-900 pb-2 last:border-b-0 last:pb-0">
                          <div>
                            <div className="font-semibold text-slate-300">{log.message}</div>
                            <div className="text-[10px] text-slate-500 mt-1 font-mono">
                              Oparator: {log.operator || 'Sistem Otomasyon'}
                            </div>
                          </div>
                          <div className="text-[9px] text-slate-500 font-mono text-right whitespace-nowrap">
                            {log.timestamp}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

              </div>
            )}
          </div>
        ); })}
      </div>

      {/* Barcode label print preview popup */}
      {viewingLabelPallet && (
        <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <div className="bg-white text-slate-900 p-8 rounded-lg max-w-sm w-full shadow-2xl relative border-4 border-double border-slate-900 font-mono">
            <button 
              onClick={() => setViewingLabelPallet(null)}
              className="absolute top-3 right-3 bg-slate-100 hover:bg-slate-200 border border-slate-300 text-xs text-slate-800 font-bold px-2 py-1 rounded cursor-pointer"
            >
              Kapat
            </button>

            {/* FBA Label mockup structure */}
            <div className="text-center border-b-2 border-slate-900 pb-3">
              <div className="text-lg font-black tracking-widest text-slate-900">AMAZON FBA SEVKIYAT ETIKETI</div>
              <div className="text-xs text-slate-600 mt-0.5">Avrupa Dağıtım Birliği - Lojistik Girişi</div>
            </div>

            <div className="py-4 space-y-2 text-xs border-b border-dashed border-slate-900">
              <div className="flex justify-between">
                <span className="font-bold">Shipment ID:</span>
                <span>{viewingLabelPallet.shipmentNo}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-bold">Pallet ID:</span>
                <span>{viewingLabelPallet.pallet.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-bold">Pallet Barkod:</span>
                <span>{viewingLabelPallet.pallet.barcode}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-bold">Ağırlık / Ölçü:</span>
                <span>{viewingLabelPallet.pallet.weight} kg / {viewingLabelPallet.pallet.dimensions}</span>
              </div>
              <div className="flex justify-between text-slate-800 font-semibold bg-slate-100 p-1">
                <span>FBA Giriş Deposu:</span>
                <span className="font-bold font-mono text-slate-950">{viewingLabelPallet.pallet.barcode.split('-')[3] || 'MUC3'}</span>
              </div>
            </div>

            {/* Drawing simulated vector bar and QR */}
            <div className="my-5 flex flex-col items-center space-y-3">
              {/* QR replica */}
              <div className="w-32 h-32 bg-slate-100 border border-slate-400 p-2 flex items-center justify-center relative">
                {/* Visual mock grid replicating QR */}
                <div className="grid grid-cols-7 gap-1 w-full h-full opacity-90">
                  {Array.from({ length: 49 }).map((_, i) => {
                    const rnd = (i * 13) % 2 === 0 || i % 5 === 0 || i < 6 || i > 43;
                    return (
                      <div 
                        key={i} 
                        className={`rounded-xs ${rnd ? 'bg-slate-950' : 'bg-transparent'}`}
                      />
                    );
                  })}
                </div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="bg-white px-1.5 py-0.5 text-[8px] font-bold border border-slate-900 text-slate-900 font-mono tracking-tight shadow">
                    SCAN OK
                  </div>
                </div>
              </div>

              {/* Barcode lines */}
              <div className="w-full flex justify-between items-center h-10 px-4 bg-slate-50 border border-slate-300 py-1.5">
                {Array.from({ length: 32 }).map((_, i) => {
                  const widths = ['w-[1px]', 'w-[2px]', 'w-[3px]', 'w-[1.5px]'];
                  const spacing = ['mr-[1px]', 'mr-[2px]', 'mr-[3px]'];
                  return (
                    <div 
                      key={i} 
                      className={`h-full bg-slate-950 ${widths[i % widths.length]} ${spacing[(i * 7) % spacing.length]}`}
                    />
                  );
                })}
              </div>
              <div className="text-[10px] font-mono tracking-widest font-black text-slate-900">
                *(1D) {viewingLabelPallet.pallet.trackingNo}*
              </div>
            </div>

            <button 
              onClick={() => alert(`Etiket PDF dosyası bilgisayarınıza indirildi. (Dosya: LABEL_${viewingLabelPallet.pallet.id}.pdf)`)}
              className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded text-xs flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <Download className="w-4 h-4" />
              Yazıcıya Gönder (PDF İndir)
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
