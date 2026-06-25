import React, { useState } from 'react';
import { ReturnCase, RuleConfiguration, UserRole, AIDecisionOptionType, ReturnConditionType } from '../types';
import { 
  Sparkles, ShieldAlert, CheckCircle, RefreshCw, 
  Trash2, PenTool, Image, Clock, Check, Barcode, 
  Cpu, Ban, ToggleLeft, ToggleRight, AlertCircle, 
  Percent, ArrowRightLeft, ArrowRight, CornerDownLeft, 
  Camera, Package, Plus, ClipboardList, Info, ChevronRight
} from 'lucide-react';

interface AIReturnsProps {
  returnCases: ReturnCase[];
  aiRules: RuleConfiguration[];
  userRole: UserRole;
  onUpdateReturnCase: (updated: ReturnCase) => void;
  onUpdateRules: (updatedRules: RuleConfiguration[]) => void;
}

export default function AIReturns({
  returnCases,
  aiRules,
  userRole,
  onUpdateReturnCase,
  onUpdateRules
}: AIReturnsProps) {
  const [activeTab, setActiveTab] = useState<'AI_DECISIONS' | 'B2C_EMULATOR' | 'WAREHOUSE_QA' | 'RULES_MANAGER' | 'KPI_DASHBOARD'>('AI_DECISIONS');
  
  // Rule editor state
  const [editingRuleId, setEditingRuleId] = useState<string | null>(null);
  const [ruleName, setRuleName] = useState('');
  const [ruleCondition, setRuleCondition] = useState('');
  const [ruleOutput, setRuleOutput] = useState<AIDecisionOptionType>('OPTION_1_KEEP_COUPON_5');
  const [rulePriority, setRulePriority] = useState(1);
  const [ruleCategory, setRuleCategory] = useState('Tekstil');

  // Interactive B2C return creation emulator states
  const [b2cCustomerName, setB2cCustomerName] = useState('Helena Kovac');
  const [b2cCustomerEmail, setB2cCustomerEmail] = useState('h.kovac@web.de');
  const [b2cProduct, setB2cProduct] = useState('Siyah Casual Denim Ceket');
  const [b2cPrice, setB2cPrice] = useState(80);
  const [b2cSku, setB2cSku] = useState('JK-DENIM-BLK-L');
  const [b2cReason, setB2cReason] = useState('Beden çok geniş geldi, kolları hafif uzun.');
  const [emulatorStep, setEmulatorStep] = useState<'FORM' | 'AI_CHOICES' | 'SUCCESS'>('FORM');
  const [emulatorSuggestedOption, setEmulatorSuggestedOption] = useState<AIDecisionOptionType | null>(null);
  const [emulatorSelectedOption, setEmulatorSelectedOption] = useState<AIDecisionOptionType | null>(null);

  // Active warehouse QA selected ticket
  const [selectedQaCaseId, setSelectedQaCaseId] = useState<string | null>('RET-001');
  const [actualQACondition, setActualQACondition] = useState<ReturnConditionType>('DURUM_4_UNUSED_OPEN');
  const [reworkRequired, setReworkRequired] = useState<string[]>(['temizlik']);
  const [reworkPhotos, setReworkPhotos] = useState<string[]>([]);
  const [reworkDuration, setReworkDuration] = useState<number>(10);
  const [finalQaDestination, setFinalQaDestination] = useState<'STOCK' | 'DISCOVERY_OUTLET' | 'DESTROY' | 'REPAIR_STATION'>('STOCK');

  // AI Decision Engine Trigger Simulator
  const handleAIActionApply = (caseId: string, option: AIDecisionOptionType) => {
    const target = returnCases.find(c => c.id === caseId);
    if (!target) return;

    let nextStatus = target.status;
    if (option === 'OPTION_3_RETURN_LABEL') {
      nextStatus = 'LABEL_ISSUED';
    } else if (option === 'OPTION_1_KEEP_COUPON_5' || option === 'OPTION_2_KEEP_COUPON_NEXT') {
      nextStatus = 'COUPON_ACCEPTED';
    } else {
      nextStatus = 'FINISHED_REFUNDED';
    }

    const updated: ReturnCase = {
      ...target,
      suggestedOption: option,
      status: nextStatus
    };
    onUpdateReturnCase(updated);
  };

  // Rule activation toggle
  const handleToggleRule = (ruleId: string) => {
    const updated = aiRules.map(r => {
      if (r.id === ruleId) return { ...r, isActive: !r.isActive };
      return r;
    });
    onUpdateRules(updated);
  };

  // Rule adding
  const handleAddRuleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newRule: RuleConfiguration = {
      id: `RULE-${Math.floor(100 + Math.random() * 900)}`,
      category: ruleCategory,
      ruleName,
      triggerCondition: ruleCondition,
      actionOutput: ruleOutput,
      isActive: true,
      priority: rulePriority
    };
    onUpdateRules([...aiRules, newRule]);
    setRuleName('');
    setRuleCondition('');
    setRulePriority(aiRules.length + 1);
  };

  // Delete Rule
  const handleDeleteRule = (ruleId: string) => {
    const updated = aiRules.filter(r => r.id !== ruleId);
    onUpdateRules(updated);
  };

  // B2C Customer Return simulation
  const handleB2cSubmitInit = (e: React.FormEvent) => {
    e.preventDefault();
    // Simulate AI Return Scoring & recommendation decision in realtime
    let suggested: AIDecisionOptionType = 'OPTION_3_RETURN_LABEL'; // default physical
    if (b2cPrice < 25) {
      suggested = 'OPTION_1_KEEP_COUPON_5';
    } else if (b2cReason.toLowerCase().includes('hafif') || b2cReason.length > 50) {
      suggested = 'OPTION_2_KEEP_COUPON_NEXT';
    } else {
      suggested = 'OPTION_4_PARTIAL_REFUND';
    }

    setEmulatorSuggestedOption(suggested);
    setEmulatorStep('AI_CHOICES');
  };

  const handleB2cOptionFinalAccept = (option: AIDecisionOptionType) => {
    setEmulatorSelectedOption(option);
    
    // Create actual simulated return case ticket in global mock data!
    const newReturn: ReturnCase = {
      id: `RET-${Math.floor(600 + Math.random() * 400)}`,
      returnNo: `RET-${Math.floor(10000 + Math.random() * 99000)}-EMU`,
      marketplace: 'Shopify',
      customerName: b2cCustomerName,
      customerEmail: b2cCustomerEmail,
      productName: b2cProduct,
      sku: b2cSku,
      itemPrice: b2cPrice,
      score: Math.round(10 + Math.random() * 40),
      reasonText: b2cReason,
      conditionType: 'DURUM_4_UNUSED_OPEN',
      suggestedOption: emulatorSuggestedOption || 'OPTION_3_RETURN_LABEL',
      optionsSavings: {
        OPTION_1_KEEP_COUPON_5: Math.round(b2cPrice * 0.95),
        OPTION_2_KEEP_COUPON_NEXT: Math.round(b2cPrice * 0.85),
        OPTION_3_RETURN_LABEL: Math.round(b2cPrice * 0.40),
        OPTION_4_PARTIAL_REFUND: Math.round(b2cPrice * 0.50),
        OPTION_5_FULL_REFUND: 0
      },
      status: option === 'OPTION_3_RETURN_LABEL' ? 'LABEL_ISSUED' : 'FINISHED_REFUNDED',
      createdAt: new Date().toISOString().replace('T', ' ').slice(0, 16)
    };

    onUpdateReturnCase(newReturn);
    setEmulatorStep('SUCCESS');
  };

  // Warehouse Quality Check confirmation log
  const handleWarehouseQaSubmit = () => {
    if (!selectedQaCaseId) return;
    const targetCase = returnCases.find(c => c.id === selectedQaCaseId);
    if (!targetCase) return;

    const finalStatus = finalQaDestination === 'STOCK' ? 'FINISHED_STOCKED' as const : 'FINISHED_REFUNDED' as const;

    const updated: ReturnCase = {
      ...targetCase,
      status: finalStatus,
      conditionType: actualQACondition,
      qaDetails: {
        checkedAt: new Date().toISOString().replace('T', ' ').slice(0, 16),
        inspectorName: 'Depo_QA_Simulator_Agent',
        actualCondition: actualQACondition,
        reworkRequired,
        reworkPhotos: reworkPhotos.length ? reworkPhotos : ['https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=200&q=80'],
        reworkDurationMinutes: reworkDuration,
        finalDestination: finalQaDestination,
        loggedToStockAt: finalQaDestination === 'STOCK' ? new Date().toISOString().replace('T', ' ').slice(0, 16) : undefined
      }
    };

    onUpdateReturnCase(updated);
    alert('Depo Kalite Muayenesi başarıyla loglandı! Ürün belirlenen konuma aktarılarak pazar yeri envanteri ile eşitlendi.');
  };

  const getOptionLabel = (option: AIDecisionOptionType) => {
    const map: Record<AIDecisionOptionType, string> = {
      OPTION_1_KEEP_COUPON_5: 'Ürün Kalsın + %5 Kupon',
      OPTION_2_KEEP_COUPON_NEXT: 'Sonraki Üründe %15 İndirim',
      OPTION_3_RETURN_LABEL: 'Fiziksel Kargo Etiketi Oluştur',
      OPTION_4_PARTIAL_REFUND: '%50 Kısmi Geri Ödeme',
      OPTION_5_FULL_REFUND: 'Doğrudan Tam İade'
    };
    return map[option];
  };

  const getConditionLabel = (condition: ReturnConditionType) => {
    const map: Record<ReturnConditionType, string> = {
      DURUM_1_MUSTERI_YOK: 'Müşteri bulunamadı / Alınmayan kargo',
      DURUM_2_REJECTED: 'Müşteri paketi kabul etmedi',
      DURUM_3_UNOPENED: 'Açılmadan Cayma ile iade edildi',
      DURUM_4_UNUSED_OPEN: 'Paket açıldı ama giyilmedi / kullanılmadı',
      DURUM_5_LIGHT_USE: 'Hafif kırışık / Denenmiş kullanım izleri',
      DURUM_6_VALUE_ADD: 'Değer katan servis gerek (Tamir/Paça dikme...)'
    };
    return map[condition];
  };

  const activeQaCase = returnCases.find(c => c.id === selectedQaCaseId);

  return (
    <div className="space-y-6">
      {/* Module Title */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-800 pb-5">
        <div>
          <div className="flex items-center gap-2 text-emerald-accent mb-1 text-sm font-semibold tracking-wider uppercase font-display">
            <Sparkles className="w-4 h-4" />
            MODÜL 3
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight font-display">
            AI Destekli Reroute / Return Management
          </h1>
          <p className="text-slate-400 text-sm mt-1 max-w-2xl font-sans">
            E-ticaret iade süreçlerini yapay zeka ile otomatik yönlendirerek nakliye/kargo masraflarını düşürün, filtreler ile suistimalleri önleyin ve kalite kontrol takibini optimize edin.
          </p>
        </div>
      </div>

      {/* Segment navigation bar tabs */}
      <div className="flex border-b border-slate-800 gap-1.5 overflow-x-auto pb-1">
        {[
          { key: 'AI_DECISIONS', name: 'Yapay Zeka Karar Masası', count: returnCases.filter(c => c.status === 'PENDING_AI_CHOICE').length },
          { key: 'B2C_EMULATOR', name: 'B2C Müşteri İade Portalı', isDemo: true },
          { key: 'WAREHOUSE_QA', name: 'Depo Kalite Muayenesi (QA)', count: returnCases.filter(c => c.status === 'DEPOT_RECEIVED' || c.status === 'PROCESSING_QA').length },
          { key: 'RULES_MANAGER', name: 'AI Kural Yapılandırma Motoru' },
          { key: 'KPI_DASHBOARD', name: 'AI KPI & Tasarruf Paneli' }
        ].map((tab, idx) => (
          <button 
            key={idx}
            onClick={() => setActiveTab(tab.key as any)}
            className={`px-4 py-2.5 rounded-t-lg font-medium text-xs tracking-wide transition-all whitespace-nowrap cursor-pointer flex items-center gap-2 ${
              activeTab === tab.key 
                ? 'bg-slate-900 text-emerald-accent border-b-2 border-emerald-accent' 
                : 'text-slate-400 hover:text-white hover:bg-slate-900/30'
            }`}
          >
            {tab.name}
            {tab.count !== undefined && tab.count > 0 && (
              <span className="bg-emerald-950 text-emerald-400 border border-emerald-800 text-[9px] font-bold px-1.5 py-0.2 rounded-full">
                {tab.count}
              </span>
            )}
            {tab.isDemo && (
              <span className="bg-blue-950 text-blue-400 border border-blue-900 text-[8px] font-extrabold px-1 py-0.2 rounded uppercase">
                Müşteri Ekranı
              </span>
            )}
          </button>
        ))}
      </div>

      {/* TAB content rendering */}
      
      {/* 1. AI Decision workbench panel */}
      {activeTab === 'AI_DECISIONS' && (
        <div className="space-y-4 animate-fade-in">
          <div className="bg-slate-950/60 p-4 border border-emerald-900/30 rounded-xl flex items-start gap-3">
            <Cpu className="w-5 h-5 text-emerald-accent mt-0.5 flex-shrink-0 animate-pulse" />
            <div>
              <p className="font-bold text-xs text-white uppercase tracking-wider">AI Karar Motoru Operasyon Onayı</p>
              <p className="text-xs text-slate-400 mt-1">
                Aşağıdaki talepler, pazar yeri, ürün fiyatı, iade kargo maliyeti ve alıcı geçmişini analiz ederek en düşük maliyetli senaryoyu sunar. Manuel override edebilir ya da AI önerisine onay verebilirsiniz.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {returnCases.map(ticket => (
              <div 
                key={ticket.id}
                className="bg-logistics-panel border border-slate-800 rounded-xl p-5 hover:border-slate-700/60 transition-all flex flex-col lg:flex-row justify-between gap-5"
              >
                {/* Product/Customer overview */}
                <div className="space-y-2 lg:max-w-md">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="font-mono text-xs font-bold text-slate-200">{ticket.returnNo}</span>
                    <span className="text-[10px] uppercase font-bold text-slate-400 font-mono px-2 py-0.5 bg-slate-900 border border-slate-800 rounded">
                      {ticket.marketplace}
                    </span>
                    <span className="text-xs text-slate-500 font-mono">Tarih: {ticket.createdAt}</span>
                  </div>

                  <div className="text-sm font-bold text-white font-display leading-tight">
                    {ticket.productName} 
                    <span className="text-xs font-mono font-medium text-slate-400 block mt-0.5">SKU: {ticket.sku} • Tutar: <b className="text-emerald-accent">{ticket.itemPrice} €</b></span>
                  </div>

                  <div className="text-xs text-slate-400 bg-slate-950/40 p-2.5 rounded border border-slate-900 font-sans">
                    <b className="text-slate-300">İade Nedeni:</b> "{ticket.reasonText}"
                  </div>

                  <div className="flex gap-4 text-xs font-mono">
                    <div className="text-slate-400">
                      Müşteri: <b className="text-white font-sans">{ticket.customerName}</b>
                    </div>
                    {ticket.conditionType && (
                      <div className="text-slate-400">
                        Durum: <b className="text-slate-300">{getConditionLabel(ticket.conditionType).split(' ')[0]}...</b>
                      </div>
                    )}
                  </div>
                </div>

                {/* AI Analysis and Option picker */}
                <div className="lg:w-80 flex flex-col justify-between border-t lg:border-t-0 lg:border-l border-slate-800/80 pt-4 lg:pt-0 lg:pl-6 space-y-4">
                  {/* Fraud score badge */}
                  <div>
                    <div className="flex justify-between items-center text-xs mb-1">
                      <span className="text-slate-400 font-medium">Suistimal (Fraud Risk) Puanı</span>
                      <span className={`font-bold font-mono text-xs ${ticket.score > 70 ? 'text-red-400' : ticket.score > 40 ? 'text-amber-400' : 'text-emerald-400'}`}>
                        {ticket.score} / 100
                      </span>
                    </div>
                    <div className="h-1.5 bg-slate-950 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full transition-all duration-500 ${ticket.score > 70 ? 'bg-red-500' : ticket.score > 40 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                        style={{ width: `${ticket.score}%` }}
                      />
                    </div>
                  </div>

                  {/* AI Suggested action */}
                  <div className="p-3 bg-emerald-950/20 border border-emerald-800/40 rounded-lg space-y-1">
                    <div className="text-[10px] font-bold uppercase text-emerald-400 flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 animate-pulse" /> Önerilen Lojistik Aksiyonu
                    </div>
                    <div className="text-xs font-black text-white">
                      {getOptionLabel(ticket.suggestedOption)}
                    </div>
                    <div className="text-[10px] text-slate-450 font-sans">
                      Bu işlem fiziksel iade masraflarına kıyasla <b className="text-emerald-accent">+{ticket.optionsSavings[ticket.suggestedOption]} €</b> tasarruf sağlar.
                    </div>
                  </div>

                  {/* User decisions selector actions */}
                  <div className="space-y-1.5">
                    <div className="text-[10px] font-bold text-slate-500 uppercase">Onay / Manuel Override Kararı</div>
                    {ticket.status === 'PENDING_AI_CHOICE' ? (
                      <div className="grid grid-cols-2 gap-1.5">
                        <button 
                          onClick={() => handleAIActionApply(ticket.id, 'OPTION_3_RETURN_LABEL')}
                          className="py-1.5 px-2 bg-slate-900 border border-slate-800 text-slate-300 hover:text-white rounded text-[10px] font-bold cursor-pointer transition-colors"
                        >
                          Etiket Ver İade Al
                        </button>
                        <button 
                          onClick={() => handleAIActionApply(ticket.id, ticket.suggestedOption)}
                          className="py-1.5 px-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-[10px] font-bold flex items-center justify-center gap-1 cursor-pointer transition-colors shadow-lg shadow-emerald-500/10"
                        >
                          Öneriyi Onayla
                        </button>
                      </div>
                    ) : (
                      <div className="bg-slate-900 px-3 py-1.5 rounded border border-slate-850 flex items-center justify-between">
                        <span className="text-[10px] text-slate-400">Mevcut Çözüm:</span>
                        <span className="text-emerald-accent font-bold text-[10px]">{ticket.status}</span>
                      </div>
                    )}
                  </div>
                </div>

              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2. B2C End User simulator view (Müşteri İade Portalı) */}
      {activeTab === 'B2C_EMULATOR' && (
        <div className="bg-logistics-panel border border-slate-800 rounded-xl p-6 max-w-xl mx-auto space-y-6">
          <div className="border-b border-slate-800 pb-3 text-center">
            <h3 className="text-base font-bold text-white font-display">MODA GLOBAL - Müşteri Kolay İade Portalı (B2C)</h3>
            <p className="text-xs text-slate-400 mt-1">E-Ticaret sitenize (Shopify/Woo) entegre çalışan iade ekranının müşteri tecrübesi simülasyonu.</p>
          </div>

          {emulatorStep === 'FORM' && (
            <form onSubmit={handleB2cSubmitInit} className="space-y-4">
              <div className="space-y-1">
                <label className="block text-slate-400 text-xs font-semibold">Müşteri Tam Adı</label>
                <input 
                  type="text" 
                  value={b2cCustomerName}
                  onChange={e => setB2cCustomerName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg text-xs text-white py-2 px-3 focus:outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 text-xs font-semibold mb-1">Müşteri E-Posta</label>
                  <input 
                    type="email" 
                    value={b2cCustomerEmail}
                    onChange={e => setB2cCustomerEmail(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg text-xs text-white py-2 px-3 focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-slate-400 text-xs font-semibold mb-1">Pazar Yeri Fiyatı (€)</label>
                  <input 
                    type="number" 
                    value={b2cPrice}
                    onChange={e => setB2cPrice(parseInt(e.target.value) || 10)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg text-xs text-white py-2 px-3 focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-slate-400 text-xs font-semibold">İade Edilmek İstenen Ürün</label>
                <input 
                  type="text" 
                  value={b2cProduct}
                  onChange={e => setB2cProduct(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg text-xs text-white py-2 px-3 focus:outline-none"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="block text-slate-400 text-xs font-semibold">Kusur/Mesaj Gerekçesi</label>
                <textarea 
                  value={b2cReason}
                  onChange={e => setB2cReason(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg text-xs text-white py-2 px-3 h-20 focus:outline-none resize-none"
                  placeholder="Ürünle ilgili şikayeti yazın..."
                  required
                />
              </div>

              <button 
                type="submit"
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg transition-colors uppercase cursor-pointer"
              >
                İade Seçeneklerini Sorgula (AI Analiz Et)
              </button>
            </form>
          )}

          {emulatorStep === 'AI_CHOICES' && (
            <div className="space-y-5 animate-fade-in">
              <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg flex items-start gap-2 text-xs">
                <Sparkles className="w-4 h-4 text-emerald-accent mt-0.5 animate-pulse" />
                <div>
                  <p className="font-bold text-slate-200">Size Özel Akıllı Kolay Seçenekler Hazırlatıldı!</p>
                  <p className="text-slate-450 mt-0.5 font-sans">
                    Fiziksel iade ve kargo bekleme süreci yerine anında çözüme kavuşabileceğiniz kupon teklifleri:
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {/* Coupon option trigger */}
                <div 
                  onClick={() => handleB2cOptionFinalAccept('OPTION_1_KEEP_COUPON_5')}
                  className="bg-slate-950 border border-emerald-800/40 hover:border-emerald-500 rounded-xl p-4 cursor-pointer hover:bg-slate-900/60 transition-all flex justify-between items-center"
                >
                  <div className="space-y-1">
                    <span className="inline-flex items-center gap-1 bg-emerald-950 border border-emerald-800 text-emerald-400 text-[9px] px-1.5 rounded-full font-bold">
                      <Percent className="w-3 h-3" /> Hızlı Çözüm Teklifi
                    </span>
                    <h5 className="text-xs font-bold text-white">Ürün Sizde Kalsın + %15 İndirim Kuponu</h5>
                    <p className="text-[10px] text-slate-450">Kargoya gitmeye gerek yok, ürün sizde kalır ve sonraki siparişte kupon geçerli olur.</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-emerald-accent" />
                </div>

                {/* Return Label trigger */}
                <div 
                  onClick={() => handleB2cOptionFinalAccept('OPTION_3_RETURN_LABEL')}
                  className="bg-slate-950 border border-slate-800 hover:border-slate-500 rounded-xl p-4 cursor-pointer hover:bg-slate-900/60 transition-all flex justify-between items-center"
                >
                  <div className="space-y-1">
                    <h5 className="text-xs font-bold text-slate-200">Fiziksel Kargo ile İade Etmek İstiyorum</h5>
                    <p className="text-[10px] text-slate-500">Münih toplama noktası için ücretsiz iade barkodunu alın ve kargo şubesine teslim edin.</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </div>
              </div>

              <div className="flex justify-start">
                <button 
                  onClick={() => setEmulatorStep('FORM')}
                  className="text-xs text-slate-500 hover:text-white cursor-pointer underline"
                >
                  Geri Dön (Bilgileri Düzenle)
                </button>
              </div>
            </div>
          )}

          {emulatorStep === 'SUCCESS' && (
            <div className="text-center py-6 space-y-4 animate-fade-in">
              <div className="w-12 h-12 bg-emerald-950 border border-emerald-800 rounded-full flex items-center justify-center mx-auto text-emerald-accent">
                <Check className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h4 className="text-base font-bold text-white">İşleminiz Tamamlandı!</h4>
                <p className="text-xs text-slate-400">
                  {emulatorSelectedOption === 'OPTION_3_RETURN_LABEL' 
                    ? 'İade paket etiketiniz başarıyla oluşturuldu ve pdf mail kutunuza gönderildi.' 
                    : 'İndirim Hebi-Kupon kodunuz (EMU-SAVE-15) aktif edildi. Bilgiler sisteme loglandı.'}
                </p>
              </div>

              {emulatorSelectedOption === 'OPTION_3_RETURN_LABEL' && (
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 max-w-xs mx-auto text-left font-mono text-[10px] space-y-2">
                  <div className="font-bold text-center border-b border-slate-900 pb-1.5 text-slate-300">FREE RETURN DUPLICATE PREVIEW</div>
                  <div>Alıcı Adresi: <span className="text-white">Munchen Return Station</span></div>
                  <div>Kargo Firması: <span className="text-white">DHL Paket / QuickShipper Network</span></div>
                  <div>Barkod Kodu: <span className="text-white">BAR-EMU-QR-9944</span></div>
                </div>
              )}

              <button 
                onClick={() => {
                  setEmulatorStep('FORM');
                  setEmulatorSelectedOption(null);
                }}
                className="px-4 py-2 bg-slate-900 border border-slate-800 hover:text-white rounded text-xs cursor-pointer"
              >
                Yeni Simülasyon Başlat
              </button>
            </div>
          )}
        </div>
      )}

      {/* 3. Warehouse Quality Check desk for operations */}
      {activeTab === 'WAREHOUSE_QA' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in">
          {/* List of returned packages */}
          <div className="lg:col-span-5 bg-logistics-panel border border-slate-800 rounded-xl p-5 space-y-3">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
              <ClipboardList className="w-4 h-4 text-emerald-accent" />
              Kargo Girişi Yapılan İadeler Listesi
            </h3>
            <p className="text-[11px] text-slate-500">Münih veya Amsterdam depolarına fiziksel olarak ulaşmış, kalite denetimi bekleyen paketler.</p>

            <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
              {returnCases.filter(c => c.status !== 'FINISHED_STOCKED' && c.status !== 'COUPON_ACCEPTED').map(ticket => (
                <div 
                  key={ticket.id}
                  onClick={() => setSelectedQaCaseId(ticket.id)}
                  className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                    selectedQaCaseId === ticket.id 
                      ? 'border-emerald-500 bg-emerald-950/10' 
                      : 'border-slate-800/80 bg-slate-950 hover:bg-slate-900/40'
                  }`}
                >
                  <div className="flex justify-between items-center text-[10px] font-mono">
                    <span className="font-bold text-white">{ticket.returnNo}</span>
                    <span className="text-slate-400">{ticket.status}</span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-200 mt-1 truncate">{ticket.productName}</h4>
                  <div className="text-[10px] text-slate-500 mt-0.5">Müşteri: {ticket.customerName}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Interactive QA Decision forms */}
          <div className="lg:col-span-7 bg-logistics-panel border border-slate-800 rounded-xl p-5 space-y-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5 border-b border-slate-800 pb-3">
              <PenTool className="w-4 h-4 text-emerald-accent" />
              Aktif Kalite Muayenesi & Kusur Loglama Formu
            </h3>

            {activeQaCase ? (
              <div className="space-y-4">
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-900 space-y-2.5">
                  <div className="text-xs text-slate-400">
                    Sistem iade sebebi: <b className="text-white">"{activeQaCase.reasonText}"</b>
                  </div>
                  <div className="text-xs text-slate-400">
                    Önerilen iade durumu kategorisi: <b className="text-emerald-accent">{activeQaCase.conditionType ? getConditionLabel(activeQaCase.conditionType) : 'Öngörülemedi'}</b>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Select physical condition state */}
                  <div>
                    <label className="block text-slate-400 text-xs font-semibold mb-1">Tespit Edilen Fiziksel Durum</label>
                    <select 
                      value={actualQACondition}
                      onChange={e => setActualQACondition(e.target.value as ReturnConditionType)}
                      className="w-full bg-slate-950 border border-slate-800 rounded text-xs text-white py-2 px-3 focus:outline-none"
                    >
                      <option value="DURUM_3_UNOPENED">Durum 3 - Paket Açılmadan İade Edildi</option>
                      <option value="DURUM_4_UNUSED_OPEN">Durum 4 - Ambalajlı/Kullanılmamış</option>
                      <option value="DURUM_5_LIGHT_USE">Durum 5 - Hafif kullanım (Ütüleme gerekli)</option>
                      <option value="DURUM_6_VALUE_ADD">Durum 6 - Katma Değer/Aksesuar onarımı gerek</option>
                      <option value="DURUM_1_MUSTERI_YOK">Durum 1 - Alıcı ulaşılamadı (Orijinal Ambalaj)</option>
                    </select>
                  </div>

                  {/* Select reworking operations */}
                  <div>
                    <label className="block text-slate-400 text-xs font-semibold mb-1">İşlem Giderici Rework Aksiyonları</label>
                    <div className="flex gap-2 flex-wrap pt-1">
                      {[
                        { key: 'temizlik', label: 'Leke Temizlik' },
                        { key: 'ütüleme', label: 'Ütüleme / Baskı' },
                        { key: 'tamir', label: 'Dikiş/Onarım' },
                        { key: 'repack', label: 'Yeni Ambalaj' }
                      ].map(act => {
                        const isSel = reworkRequired.includes(act.key);
                        return (
                          <button 
                            key={act.key}
                            onClick={() => {
                              if (isSel) setReworkRequired(reworkRequired.filter(k => k !== act.key));
                              else setReworkRequired([...reworkRequired, act.key]);
                            }}
                            className={`px-2 py-1 rounded text-[10px] font-bold border transition-colors cursor-pointer ${
                              isSel 
                                ? 'bg-emerald-950 text-emerald-400 border-emerald-800' 
                                : 'bg-slate-950 text-slate-400 border-slate-900 hover:text-slate-300'
                            }`}
                          >
                            {act.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-400 text-xs font-semibold mb-1">Rework/Hizmet Süresi (Dakika)</label>
                    <input 
                      type="number" 
                      value={reworkDuration}
                      onChange={e => setReworkDuration(parseInt(e.target.value) || 0)}
                      className="w-full bg-slate-950 border border-slate-800 rounded text-xs text-white py-1.5 px-3 focus:outline-none"
                    />
                  </div>

                  {/* Final stock classification destination */}
                  <div>
                    <label className="block text-slate-400 text-xs font-semibold mb-1">Final Envanter Çıkış İstikameti</label>
                    <select 
                      value={finalQaDestination}
                      onChange={e => setFinalQaDestination(e.target.value as any)}
                      className="w-full bg-slate-950 border border-slate-800 rounded text-xs text-white py-2 px-3 focus:outline-none"
                    >
                      <option value="STOCK">Doğrudan Sıfır Stok (A Sınıfı Envanter)</option>
                      <option value="DISCOVERY_OUTLET">Outlet / İkincil Pazar (B Sınıfı Değer)</option>
                      <option value="DESTROY">Kusurlu/Kullanılamaz (İmha Kaydı)</option>
                      <option value="REPAIR_STATION">Akıllı Tamir & Dikim İstasyonu</option>
                    </select>
                  </div>
                </div>

                {/* Simulated photo capture camera attachment */}
                <div className="space-y-1.5">
                  <label className="block text-slate-400 text-xs font-semibold">Görsel Kanıt/Fotoğraf Ekle (Simüle Kameralı)</label>
                  <div className="border border-dashed border-slate-800 rounded-xl p-6 bg-slate-950 flex flex-col items-center justify-center text-center space-y-2">
                    <Camera className="w-8 h-8 text-slate-500 animate-pulse" />
                    <button 
                      onClick={() => {
                        setReworkPhotos(['https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80']);
                        alert('Depo tableti entegre kamerası çalıştırıldı, iade spor ürün fotoğrafı simüle edildi.');
                      }}
                      className="px-3 py-1.5 bg-slate-900 border border-slate-800 text-xs font-bold text-slate-300 hover:text-white rounded flex items-center gap-1.5 cursor-pointer"
                    >
                      Kameradan Fotoğraf Çek
                    </button>
                    {reworkPhotos.length > 0 && (
                      <div className="mt-3 relative w-32 h-16 rounded overflow-hidden border border-emerald-800">
                        <img src={reworkPhotos[0]} className="w-full h-full object-cover" />
                        <span className="absolute bottom-0 right-0 bg-emerald-950 text-emerald-400 text-[8px] px-1 font-mono font-bold">MUTED</span>
                      </div>
                    )}
                  </div>
                </div>

                <button 
                  onClick={handleWarehouseQaSubmit}
                  className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold font-display text-xs rounded transition-all uppercase tracking-wider cursor-pointer"
                >
                  Giriş Kaydı Muayene Raporunu Stok Sistemine Güvenle Gönder
                </button>
              </div>
            ) : (
              <div className="text-center py-10 text-slate-550 text-xs font-sans">
                Lütfen sol listeden kalite kontrolü yapılacak bir iade barkodu seçin.
              </div>
            )}
          </div>
        </div>
      )}

      {/* 4. AI Rules priority list and engine */}
      {activeTab === 'RULES_MANAGER' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in1">
          {/* Rules priority sorting list */}
          <div className="lg:col-span-7 bg-logistics-panel border border-slate-800 rounded-xl p-5 space-y-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
              <Cpu className="w-4 h-4 text-emerald-accent" />
              Yapay Zeka Kural Öncelik Hiyerarşisi
            </h3>
            <p className="text-[11px] text-slate-500">Geliştirilecek kararların otomatik iade aksiyonları algoritma kuralları.</p>

            <div className="space-y-3">
              {aiRules.sort((a,b) => a.priority - b.priority).map((rule, index) => (
                <div key={rule.id} className="bg-slate-950/80 p-4 rounded-xl border border-slate-850 flex justify-between items-center gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] bg-slate-900 px-1.5 py-0.2 rounded font-bold font-mono text-slate-350">
                        Sıra {index + 1}
                      </span>
                      <h4 className="text-xs font-bold text-white tracking-wide">{rule.ruleName}</h4>
                    </div>
                    <div className="text-[10px] text-slate-400 font-mono">
                      Koşul: <code className="text-cyan-accent bg-slate-900 px-1 py-0.5 rounded">{rule.triggerCondition}</code>
                    </div>
                    <div className="text-[10px] text-slate-500">
                      Karar Modeli: <b className="text-emerald-accent">{getOptionLabel(rule.actionOutput)}</b>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    {/* Toggle activation status button */}
                    <button 
                      onClick={() => handleToggleRule(rule.id)}
                      className="text-slate-400 hover:text-white cursor-pointer"
                    >
                      {rule.isActive ? (
                        <div className="flex items-center gap-1 text-[10px] text-emerald-400 font-bold">
                          <Check className="w-3 h-3" /> Aktif
                        </div>
                      ) : (
                        <div className="flex items-center gap-1 text-[10px] text-slate-500">
                          <Ban className="w-3 h-3" /> Pasif
                        </div>
                      )}
                    </button>

                    <button 
                      onClick={() => handleDeleteRule(rule.id)}
                      className="p-1.5 hover:bg-slate-900 hover:text-red-400 text-slate-500 rounded cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* New Rule Generator form */}
          <div className="lg:col-span-5 bg-logistics-panel border border-slate-800 rounded-xl p-5 space-y-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5 border-b border-slate-800 pb-3">
              <Plus className="w-4 h-4 text-emerald-accent" />
              Sıfırdan Yeni Otomatik Kural Tanımla
            </h3>

            <form onSubmit={handleAddRuleSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="block text-slate-400 text-xs font-semibold">Kural Başlığı/Adı</label>
                <input 
                  type="text" 
                  value={ruleName}
                  onChange={e => setRuleName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded text-xs text-white p-2 focus:outline-none"
                  placeholder="örn: İtalya Tekstil Express İade Engelleme"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-slate-400 text-xs font-semibold mb-1">Müşteri Sınıfı Kategori</label>
                  <select 
                    value={ruleCategory}
                    onChange={e => setRuleCategory(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded text-xs text-slate-300 py-1.5 px-2"
                  >
                    <option value="Tekstil">Tekstil</option>
                    <option value="Dekorasyon">Dekorasyon</option>
                    <option value="Spor">Spor</option>
                    <option value="Risk">Risk / Fraud</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 text-xs font-semibold mb-1">Kural Öncelik Sırası</label>
                  <input 
                    type="number" 
                    value={rulePriority}
                    onChange={e => setRulePriority(parseInt(e.target.value) || 1)}
                    className="w-full bg-slate-950 border border-slate-800 rounded text-xs text-white py-1.5 px-2"
                    min="1"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-slate-400 text-xs font-semibold">Kural SQL/Alan Tetikleme Koşulu</label>
                <input 
                  type="text" 
                  value={ruleCondition}
                  onChange={e => setRuleCondition(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded text-xs text-white p-2 focus:outline-none"
                  placeholder="category == 'Tekstil' && price < 30"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="block text-slate-400 text-xs font-semibold">Tetiklendiğinde Üretilecek Çözüm (AI Output)</label>
                <select 
                  value={ruleOutput}
                  onChange={e => setRuleOutput(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-800 rounded text-xs text-white py-2 px-3 focus:outline-none"
                >
                  <option value="OPTION_1_KEEP_COUPON_5">Ürün kalsın, %5 indirim kuponu verelim</option>
                  <option value="OPTION_2_KEEP_COUPON_NEXT">İndirimli ikincil yeni ürün kuponu</option>
                  <option value="OPTION_3_RETURN_LABEL">Kargo etiketi oluşturup fiziksel teslim alalım</option>
                  <option value="OPTION_4_PARTIAL_REFUND">Kısmi geri ödeme (%50)</option>
                </select>
              </div>

              <button 
                type="submit"
                className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded transition-colors cursor-pointer"
              >
                Kuralı Aktif Ederek Ağ Geçidine Kaydet
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 5. Return and rerun KPI dashboard */}
      {activeTab === 'KPI_DASHBOARD' && (
        <div className="space-y-6 animate-fade-in">
          {/* Diagnostic status Cards row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'İade Maliyet Oranı Azalma', val: '%43.2', desc: 'Akıllı kupon & Reroute ile', color: 'text-emerald-accent bg-emerald-950/20' },
              { label: 'Kupon Kabul Oranı', val: '%32.1', desc: 'B2C kullanıcıların kabul ettiği', color: 'text-cyan-accent bg-cyan-950/20' },
              { label: '24 Saatte Stok Yenileme', val: '%48.3', desc: 'Açılmayan ambalaj hızı', color: 'text-blue-accent bg-blue-950/20' },
              { label: 'Ortalama İşlem Süresi', val: '3.6 Saat', desc: 'LTL gümrük giriş muayenesi', color: 'text-purple-accent bg-purple-950/20' }
            ].map((stat, idx) => (
              <div key={idx} className={`p-4 rounded-xl border border-slate-800 ${stat.color}`}>
                <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{stat.label}</div>
                <div className="text-3xl font-extrabold mt-1.5 font-display text-white">{stat.val}</div>
                <div className="text-[10px] text-slate-500 mt-0.5">{stat.desc}</div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* SVG custom chart showing Return Categories */}
            <div className="bg-logistics-panel border border-slate-800 rounded-xl p-5 space-y-4">
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-widest">
                Kategorilere Göre İade Sebepleri Dağılım Oranı
              </h4>
              <p className="text-[11px] text-slate-500">Tekstil, Spor ve Mobilya kategorilerinde fraud ve beden uyumsuzluğu süzgeci.</p>

              <div className="bg-slate-950 rounded-xl p-4 flex items-center justify-center min-h-[180px]">
                {/* SVG simple bar diagrams */}
                <svg width="100%" height="130" viewBox="0 0 350 130" className="text-xs font-mono">
                  {/* Category 1 */}
                  <text x="10" y="25" className="fill-slate-300 text-[10px]">Teksitil Beden Hataları</text>
                  <rect x="130" y="15" width="160" height="12" rx="3" className="fill-blue-accent/30" />
                  <rect x="130" y="15" width="128" height="12" rx="3" className="fill-blue-accent" />
                  <text x="300" y="25" className="fill-slate-200 text-[10px]">%80</text>

                  {/* Category 2 */}
                  <text x="10" y="55" className="fill-slate-300 text-[10px]">Kusurlu/Kırık Mobilya</text>
                  <rect x="130" y="45" width="160" height="12" rx="3" className="fill-cyan-accent/30" />
                  <rect x="130" y="45" width="48" height="12" rx="3" className="fill-cyan-accent" />
                  <text x="300" y="55" className="fill-slate-200 text-[10px]">%30</text>

                  {/* Category 3 */}
                  <text x="10" y="85" className="fill-slate-300 text-[10px]">Şüpheli Fraud (Alıcı)</text>
                  <rect x="130" y="75" width="160" height="12" rx="3" className="fill-red-accent/30" />
                  <rect x="130" y="75" width="24" height="12" rx="3" className="fill-red-400" />
                  <text x="300" y="85" className="fill-slate-200 text-[10px]">%15</text>

                  {/* Category 4 */}
                  <text x="10" y="115" className="fill-slate-300 text-[10px]">Farklı Ürün İadesi</text>
                  <rect x="130" y="105" width="160" height="12" rx="3" className="fill-slate-800" />
                  <rect x="130" y="105" width="8" height="12" rx="3" className="fill-slate-600" />
                  <text x="300" y="115" className="fill-slate-200 text-[10px]">%5</text>
                </svg>
              </div>
            </div>

            {/* SVG custom chart showing Return Resale destinations */}
            <div className="bg-logistics-panel border border-slate-800 rounded-xl p-5 space-y-4">
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-widest">
                İade Edilen Ürünlerin Depo Çıkış Dağılım Grafiği
              </h4>
              <p className="text-[11px] text-slate-500">Giriş kalite muayenesinden sonra eşyaların akıbet oran dökümleri.</p>

              <div className="bg-slate-950 rounded-xl p-4 flex items-center justify-center min-h-[180px]">
                {/* SVG simple donut diagram replication directly with circle stroke-dasharray */}
                <svg width="250" height="130" viewBox="0 0 250 130" className="text-xs font-mono">
                  {/* Outer circle */}
                  <circle cx="70" cy="65" r="45" className="fill-transparent stroke-slate-800" strokeWidth="15" />
                  
                  {/* Segment stock (60%) */}
                  <circle cx="70" cy="65" r="45" className="fill-transparent stroke-emerald-accent" strokeWidth="15" 
                    strokeDasharray="282.7"
                    strokeDashoffset="113" // 60% of 282.7
                    strokeLinecap="round"
                    transform="rotate(-90 70 65)"
                  />

                  {/* Segment repaired (25%) */}
                  <circle cx="70" cy="65" r="45" className="fill-transparent stroke-blue-accent" strokeWidth="15" 
                    strokeDasharray="282.7"
                    strokeDashoffset="212" // 25% of 282.7
                    transform="rotate(120 70 65)"
                  />

                  {/* Legends */}
                  <rect x="140" y="25" width="10" height="10" className="fill-emerald-accent" />
                  <text x="155" y="34" className="fill-slate-300 text-[9px]">%60 Tekrar A Sınıf Stok</text>

                  <rect x="140" y="45" width="10" height="10" className="fill-blue-accent" />
                  <text x="155" y="54" className="fill-slate-300 text-[9px]">%25 Akıllı Tamir & Dikim</text>

                  <rect x="140" y="65" width="10" height="10" className="fill-slate-700" />
                  <text x="155" y="74" className="fill-slate-300 text-[9px]">%15 İmha veya Outlete sevk</text>
                </svg>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
