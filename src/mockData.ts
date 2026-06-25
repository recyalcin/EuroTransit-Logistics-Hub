import { Shipment, ConsolidationTruck, ReturnCase, RuleConfiguration, Hub } from './types';

export const initialShipments: Shipment[] = [
  {
    id: 'SH-001',
    shipmentNo: 'TR-EU-99182',
    clientName: 'ModaTrend Tekstil A.Ş.',
    originCountry: 'Türkiye (İstanbul)',
    destinationCountry: 'Almanya (Munich)',
    depotAddress: 'Amazon Fulfillment Center, Amazon Str. 1, 81241 München, Germany',
    fbaWarehouseCode: 'MUC3',
    status: 'IN_TRANSIT',
    totalPallets: 4,
    totalWeight: 1420,
    totalVolume: 6.8,
    incoterm: 'DDP',
    carrierName: 'Ekol Logistics / QuickShipper',
    etd: '2026-06-18',
    eta: '2026-06-25',
    marketplaceSource: 'Amazon',
    operationType: 'AMAZON_FBA',
    customsDocuments: [
      {
        id: 'DOC-101',
        type: 'invoice',
        name: 'ModaTrend_Customs_Invoice_441.pdf',
        uploadedAt: '2026-06-17 14:30',
        ocrExtracted: true,
        ocrData: {
          exporter: 'ModaTrend Tekstil San. Tic. A.Ş. (TR)',
          importer: 'Amazon EU Sarl (DE)',
          totalValue: '18,450.00',
          currency: 'EUR',
          weightTotal: '1420 kg',
          hsCodes: ['6109.10.00', '6204.42.00']
        },
        status: 'APPROVED',
        approvedBy: 'Ops_Ahmet_K'
      },
      {
        id: 'DOC-102',
        type: 'packing_list',
        name: 'ModaTrend_Packing_List_441.pdf',
        uploadedAt: '2026-06-17 14:35',
        ocrExtracted: true,
        ocrData: {
          exporter: 'ModaTrend Tekstil San. Tic. A.Ş.',
          weightTotal: '1420 kg',
          hsCodes: ['6109.10']
        },
        status: 'APPROVED',
        approvedBy: 'Ops_Ahmet_K'
      }
    ],
    pallets: [
      {
        id: 'PAL-001',
        dimensions: '120x80x150 cm',
        weight: 350,
        boxCount: 22,
        trackingNo: 'QR-99182-P1',
        barcode: 'PAL-TR-001-MUC3',
        volume: 1.44,
        items: [
          { sku: 'TS-BLK-S', name: 'Premium Pamuklu Siyah Tişört', quantity: 220, category: 'Tekstil', price: 15 }
        ]
      },
      {
        id: 'PAL-002',
        dimensions: '120x80x160 cm',
        weight: 380,
        boxCount: 20,
        trackingNo: 'QR-99182-P2',
        barcode: 'PAL-TR-002-MUC3',
        volume: 1.53,
        items: [
          { sku: 'TS-WHT-M', name: 'Premium Pamuklu Beyaz Tişört', quantity: 180, category: 'Tekstil', price: 15 }
        ]
      },
      {
        id: 'PAL-003',
        dimensions: '120x80x150 cm',
        weight: 340,
        boxCount: 15,
        trackingNo: 'QR-99182-P3',
        barcode: 'PAL-TR-003-MUC3',
        volume: 1.44,
        items: [
          { sku: 'JK-DENIM-L', name: 'Klasik Unisex Denim Ceket', quantity: 90, category: 'Tekstil', price: 45 }
        ]
      },
      {
        id: 'PAL-004',
        dimensions: '120x80x150 cm',
        weight: 350,
        boxCount: 18,
        trackingNo: 'QR-99182-P4',
        barcode: 'PAL-TR-004-MUC3',
        volume: 1.44,
        items: [
          { sku: 'DR-RED-S', name: 'ModaTrend Yazlık Elbise Kırmızı', quantity: 110, category: 'Tekstil', price: 35 }
        ]
      }
    ],
    fbaAppointmentInfo: {
      date: '2026-06-25',
      timeSlot: '09:00 - 11:30',
      asnId: 'FBA15Z9VNW2',
      confirmed: true
    },
    eventLog: [
      { timestamp: '2026-06-17 10:15', status: 'DRAFT', message: 'Sevkiyat ve ürün taslağı kurumsal müşteri tarafından oluşturuldu.', operator: 'ModaTrend_Admin' },
      { timestamp: '2026-06-17 14:40', status: 'LABEL_GENERATED', message: 'Sistem tarafından Amazon FBA MUC3 barkodları ve etiketleri üretildi.', operator: 'System_FBA_Sync' },
      { timestamp: '2026-06-18 11:00', status: 'CUSTOMS_APPROVED', message: 'Gümrük beyannamesi ve ihracat evrakları OCR ile okunup operasyon personeli Ahmet_K tarafından onaylandı.', operator: 'Ops_Ahmet_K' },
      { timestamp: '2026-06-19 16:30', status: 'IN_TRANSIT', message: 'Yükler İstanbul depomuzdan Ekol Logistics tırına yüklendi ve yola çıktı.', operator: 'Ops_Ahmet_K' }
    ]
  },
  {
    id: 'SH-002',
    shipmentNo: 'TR-EU-78190',
    clientName: 'HomeStyle Dekorasyon Ltd.',
    originCountry: 'Türkiye (İzmir)',
    destinationCountry: 'Fransa (Paris)',
    depotAddress: 'Amazon Fulfillment, Logistique Str. 44, 91220 Brétigny-sur-Orge, France',
    fbaWarehouseCode: 'ORY4',
    status: 'LABEL_GENERATED',
    totalPallets: 2,
    totalWeight: 680,
    totalVolume: 3.2,
    incoterm: 'DAP',
    carrierName: 'Widect Logistics / DHL',
    etd: '2026-06-22',
    eta: '2026-06-29',
    marketplaceSource: 'Shopify',
    operationType: 'EKSPRES_ETGB',
    customsDocuments: [
      {
        id: 'DOC-201',
        type: 'invoice',
        name: 'HomeStyle_Shopify_Invoice_80.pdf',
        uploadedAt: '2026-06-20 09:12',
        ocrExtracted: true,
        ocrData: {
          exporter: 'HomeStyle Mobilya ve Dekorasyon Ltd. Şti.',
          importer: 'Amazon FR Sarl (FR)',
          totalValue: '7,200.00',
          currency: 'EUR',
          weightTotal: '680 kg'
        },
        status: 'PENDING'
      }
    ],
    pallets: [
      {
        id: 'PAL-011',
        dimensions: '120x80x160 cm',
        weight: 340,
        boxCount: 12,
        trackingNo: 'WD-78190-P1',
        barcode: 'PAL-TR-011-ORY4',
        volume: 1.6,
        items: [
          { sku: 'DE-LAMP-WOD', name: 'Ahşap Tasarım Abajur - Meşe', quantity: 60, category: 'Dekorasyon', price: 60 }
        ]
      },
      {
        id: 'PAL-012',
        dimensions: '120x80x160 cm',
        weight: 340,
        boxCount: 15,
        trackingNo: 'WD-78190-P2',
        barcode: 'PAL-TR-012-ORY4',
        volume: 1.6,
        items: [
          { sku: 'DE-MIR-RND', name: 'Yuvarlak Duvar Aynası 80cm', quantity: 45, category: 'Dekorasyon', price: 80 }
        ]
      }
    ],
    eventLog: [
      { timestamp: '2026-06-20 09:00', status: 'DRAFT', message: 'Shopify Sipariş Entegrasyonu üzerinden otomatik sevkiyat oluşturuldu.', operator: 'Shopify_Sync_Hook' },
      { timestamp: '2026-06-20 11:20', status: 'LABEL_GENERATED', message: 'Sevkiyat etiketleri indirildi, faturanın yüklenmesi beklentide.', operator: 'System_FBA_Sync' }
    ]
  },
  {
    id: 'SH-003',
    shipmentNo: 'TR-EU-45321',
    clientName: 'ActiveSports Ayakkabı A.Ş.',
    originCountry: 'Türkiye (Ankara)',
    destinationCountry: 'Hollanda (Heerenveen)',
    depotAddress: 'Weg Logistica NL, Terminal Str. 12, 8448 GP Heerenveen, Netherlands',
    fbaWarehouseCode: 'AMS8',
    status: 'CUSTOMS_PENDING',
    totalPallets: 3,
    totalWeight: 950,
    totalVolume: 4.5,
    incoterm: 'DDP',
    carrierName: 'QuickShipper / Widect Express',
    etd: '2026-06-20',
    eta: '2026-06-27',
    marketplaceSource: 'WooCommerce',
    operationType: 'STANDART_TASIMA',
    hasInternalTransport: true,
    hasGuarantorService: true,
    hasExportSupport: true,
    customsDocuments: [
      {
        id: 'DOC-301',
        type: 'invoice',
        name: 'ActiveSports_Invoice_Woo312.pdf',
        uploadedAt: '2026-06-21 11:45',
        ocrExtracted: false,
        status: 'PENDING'
      },
      {
        id: 'DOC-302',
        type: 'customs_declaration',
        name: 'ActiveSports_Decl_Customs.pdf',
        uploadedAt: '2026-06-21 11:50',
        ocrExtracted: false,
        status: 'PENDING'
      }
    ],
    pallets: [
      {
        id: 'PAL-021',
        dimensions: '120x80x150 cm',
        weight: 310,
        boxCount: 20,
        trackingNo: 'QS-45321-P1',
        barcode: 'PAL-TR-021-AMS8',
        volume: 1.5,
        items: [
          { sku: 'SP-RUN-42', name: 'Koşu Ayakkabısı Kırmızı No:42', quantity: 120, category: 'Spor', price: 50 }
        ]
      },
      {
        id: 'PAL-022',
        dimensions: '120x80x150 cm',
        weight: 320,
        boxCount: 20,
        trackingNo: 'QS-45321-P2',
        barcode: 'PAL-TR-022-AMS8',
        volume: 1.5,
        items: [
          { sku: 'SP-RUN-43', name: 'Koşu Ayakkabısı Kırmızı No:43', quantity: 120, category: 'Spor', price: 50 }
        ]
      },
      {
        id: 'PAL-023',
        dimensions: '120x80x150 cm',
        weight: 320,
        boxCount: 18,
        trackingNo: 'QS-45321-P3',
        barcode: 'PAL-TR-023-AMS8',
        volume: 1.5,
        items: [
          { sku: 'SP-RUN-44', name: 'Koşu Ayakkabısı Kırmızı No:44', quantity: 100, category: 'Spor', price: 50 }
        ]
      }
    ],
    eventLog: [
      { timestamp: '2026-06-21 11:40', status: 'DRAFT', message: 'WooCommerce API üzerinden sevkiyat eşlemesi tamamlandı.', operator: 'WooCommerce_Sync_Hub' },
      { timestamp: '2026-06-21 12:00', status: 'CUSTOMS_PENDING', message: 'Evraklar sisteme yüklendi, OCR sırası bekleniyor.', operator: 'System_OCR_Queue' }
    ]
  },
  {
    id: 'SH-004',
    shipmentNo: 'EU-IN-88412',
    clientName: 'EuroFoods Dağıtım GmbH',
    originCountry: 'Almanya (Berlin)',
    destinationCountry: 'Avusturya (Vienna)',
    depotAddress: 'Vienna Hub, Nord-Süd Autostraße 15, Wien, Austria',
    fbaWarehouseCode: 'VIE1',
    status: 'IN_TRANSIT',
    totalPallets: 2,
    totalWeight: 1100,
    totalVolume: 5.4,
    incoterm: 'DAP',
    carrierName: 'Dachser LTL / EuroTransit',
    etd: '2026-06-21',
    eta: '2026-06-24',
    marketplaceSource: 'Manual',
    operationType: 'AVRUPA_TRAFIK',
    isStackable: true,
    customsDocuments: [],
    pallets: [
      {
        id: 'PAL-031',
        dimensions: '120x80x160 cm',
        weight: 550,
        boxCount: 40,
        trackingNo: 'DC-88412-P1',
        barcode: 'PAL-EU-031-VIE1',
        volume: 2.7,
        items: [
          { sku: 'FD-DRY-PASTA', name: 'Premium Gluten-Free Makarna', quantity: 400, category: 'Gıda', price: 4 }
        ]
      },
      {
        id: 'PAL-032',
        dimensions: '120x80x160 cm',
        weight: 550,
        boxCount: 40,
        trackingNo: 'DC-88412-P2',
        barcode: 'PAL-EU-032-VIE1',
        volume: 2.7,
        items: [
          { sku: 'FD-OIL-OLIVE', name: 'Naturel Sızma Zeytinyağı 1L', quantity: 240, category: 'Gıda', price: 12 }
        ]
      }
    ],
    eventLog: [
      { timestamp: '2026-06-21 08:30', status: 'DRAFT', message: 'Avrupa İçi Lojistik Talebi (B2B Ağır Yük) oluşturuldu.', operator: 'EuroFoods_Ops' },
      { timestamp: '2026-06-21 14:00', status: 'IN_TRANSIT', message: 'Tır yükü teslim alındı, Viyana terminaline doğru yola çıktı.', operator: 'Driver_Sven_R' }
    ]
  }
];

export const initialTrucks: ConsolidationTruck[] = [
  {
    id: 'TRK-100',
    truckNo: '34-LOG-991',
    driverName: 'Mustafa Yıldırım',
    originHubId: 'DE-MUC-01',
    destinationHubId: 'TR-IST-MAIN',
    departureDate: '2026-06-24',
    eta: '2026-06-28',
    status: 'LOADING',
    maxWeightCapacity: 24000,
    maxVolumeCapacity: 80,
    currentWeight: 14200,
    currentVolume: 42.5,
    shipmentIds: ['SH-001'],
    routePoints: ['Münih Toplama Deposu', 'Viyana Gümrük Hub', 'Sofya Transit Noktası', 'Esenyurt Gümrük ve Konsolidasyon Merkezi']
  },
  {
    id: 'TRK-101',
    truckNo: '34-WID-772',
    driverName: 'Mehmet Ali Koç',
    originHubId: 'DE-FRA-02',
    destinationHubId: 'TR-IST-MAIN',
    departureDate: '2026-06-22',
    eta: '2026-06-26',
    status: 'IN_TRANSIT',
    maxWeightCapacity: 24000,
    maxVolumeCapacity: 80,
    currentWeight: 21500,
    currentVolume: 74,
    shipmentIds: ['SH-002', 'SH-003'],
    routePoints: ['Frankfurt Merkez Hub', 'Nürnberg Pickup', 'Viyana Kapısı', 'Esenyurt Gümrük ve Konsolidasyon Merkezi']
  }
];

export const initialRules: RuleConfiguration[] = [
  {
    id: 'RULE-01',
    category: 'Tekstil',
    ruleName: 'Düşük Değerli Ürün Hızlı Çözüm',
    triggerCondition: 'category == "Tekstil" && price < 20',
    actionOutput: 'OPTION_1_KEEP_COUPON_5',
    isActive: true,
    priority: 1
  },
  {
    id: 'RULE-02',
    category: 'Risk',
    ruleName: 'Şüpheli Alıcı Filtresi',
    triggerCondition: 'fraudScore > 75',
    actionOutput: 'OPTION_3_RETURN_LABEL',
    isActive: true,
    priority: 2
  },
  {
    id: 'RULE-03',
    category: 'Mobilya',
    ruleName: 'Ağır / Yüksek Kargo Maliyeti Filtresi',
    triggerCondition: 'category == "Dekorasyon" && weight > 10',
    actionOutput: 'OPTION_4_PARTIAL_REFUND',
    isActive: true,
    priority: 3
  }
];

export const initialReturnCases: ReturnCase[] = [
  {
    id: 'RET-001',
    returnNo: 'RET-8891-DE',
    originalShipmentId: 'SH-001',
    marketplace: 'Amazon',
    customerName: 'Hans Schmidt',
    customerEmail: 'hans.schmidt@gmail.com',
    productName: 'Premium Pamuklu Siyah Tişört',
    sku: 'TS-BLK-S',
    itemPrice: 15,
    score: 12,
    reasonText: 'Yük adrese ulaştırılamadı, alıcı adreste bulunamadı. Kargo şubesinden teslim alınmadı.',
    conditionType: 'DURUM_1_MUSTERI_YOK',
    suggestedOption: 'OPTION_5_FULL_REFUND',
    optionsSavings: {
      OPTION_1_KEEP_COUPON_5: 14.25,
      OPTION_2_KEEP_COUPON_NEXT: 12.00,
      OPTION_3_RETURN_LABEL: -5.50,
      OPTION_4_PARTIAL_REFUND: 7.50,
      OPTION_5_FULL_REFUND: 0
    },
    status: 'DEPOT_RECEIVED',
    createdAt: '2026-06-19 11:22'
  },
  {
    id: 'RET-002',
    returnNo: 'RET-4421-FR',
    originalShipmentId: 'SH-002',
    marketplace: 'Shopify',
    customerName: 'Claire Laurent',
    customerEmail: 'claire.l@hotmail.fr',
    productName: 'Ahşap Tasarım Abajur - Meşe',
    sku: 'DE-LAMP-WOD',
    itemPrice: 60,
    score: 55,
    reasonText: 'Paket hiç açılmadı. Teslim edildikten 3 saat sonra cayma hakkı kullanılarak iade başlatıldı.',
    conditionType: 'DURUM_3_UNOPENED',
    suggestedOption: 'OPTION_3_RETURN_LABEL',
    optionsSavings: {
      OPTION_1_KEEP_COUPON_5: 57.00,
      OPTION_2_KEEP_COUPON_NEXT: 50.00,
      OPTION_3_RETURN_LABEL: 48.00,
      OPTION_4_PARTIAL_REFUND: 30.00,
      OPTION_5_FULL_REFUND: 0
    },
    status: 'IN_TRANSIT_TO_DEPO',
    createdAt: '2026-06-20 15:45'
  },
  {
    id: 'RET-003',
    returnNo: 'RET-1088-DE',
    originalShipmentId: 'SH-001',
    marketplace: 'Amazon',
    customerName: 'Thomas Müller',
    customerEmail: 't.mueller@gmx.de',
    productName: 'Klasik Unisex Denim Ceket',
    sku: 'JK-DENIM-L',
    itemPrice: 45,
    score: 18,
    reasonText: 'Ürünü denedim ancak kumaş dokusu beklediğim gibi çıkmadı. Yıpranma veya hasar yok, orijinal kutusunda.',
    conditionType: 'DURUM_4_UNUSED_OPEN',
    suggestedOption: 'OPTION_2_KEEP_COUPON_NEXT',
    optionsSavings: {
      OPTION_1_KEEP_COUPON_5: 42.75,
      OPTION_2_KEEP_COUPON_NEXT: 38.00,
      OPTION_3_RETURN_LABEL: 31.00,
      OPTION_4_PARTIAL_REFUND: 22.50,
      OPTION_5_FULL_REFUND: 0
    },
    status: 'PENDING_AI_CHOICE',
    createdAt: '2026-06-21 08:30'
  },
  {
    id: 'RET-004',
    returnNo: 'RET-9902-NL',
    originalShipmentId: 'SH-003',
    marketplace: 'WooCommerce',
    customerName: 'Sven van de Berg',
    customerEmail: 'sven.berg@woo.nl',
    productName: 'Koşu Ayakkabısı Kırmızı No:42',
    sku: 'SP-RUN-42',
    itemPrice: 50,
    score: 8,
    reasonText: 'Bağcık dikişinde hafif bir sökük/hasar tespit edildi. Giyilebilir durumda ancak kusurlu ürün.',
    conditionType: 'DURUM_6_VALUE_ADD',
    suggestedOption: 'OPTION_4_PARTIAL_REFUND',
    optionsSavings: {
      OPTION_1_KEEP_COUPON_5: 47.50,
      OPTION_2_KEEP_COUPON_NEXT: 40.00,
      OPTION_3_RETURN_LABEL: 35.00,
      OPTION_4_PARTIAL_REFUND: 25.00,
      OPTION_5_FULL_REFUND: 0
    },
    status: 'PROCESSING_QA',
    createdAt: '2026-06-21 16:10',
    qaDetails: {
      checkedAt: '2026-06-22 09:15',
      inspectorName: 'Depo_Staff_Kamil_Y',
      actualCondition: 'DURUM_6_VALUE_ADD',
      reworkRequired: ['temizlik', 'tamir'],
      reworkPhotos: ['https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=200&q=80'],
      reworkDurationMinutes: 15,
      finalDestination: 'REPAIR_STATION'
    }
  },
  {
    id: 'RET-005',
    returnNo: 'RET-3321-DE',
    originalShipmentId: 'SH-001',
    marketplace: 'Amazon',
    customerName: 'Sarah Wagner',
    customerEmail: 'sarah.wagner@fraud-check.de',
    productName: 'ModaTrend Yazlık Elbise Kırmızı',
    sku: 'DR-RED-S',
    itemPrice: 35,
    score: 82, // High fraud score!
    reasonText: 'Bana dar geldi ancak ambalajı sökmek zorunda kaldım. (Not: Bu eposta adresi daha önce 3 kez iade başlattı)',
    conditionType: 'DURUM_5_LIGHT_USE',
    suggestedOption: 'OPTION_3_RETURN_LABEL', // Force strict physical return check
    optionsSavings: {
      OPTION_1_KEEP_COUPON_5: 33.25,
      OPTION_2_KEEP_COUPON_NEXT: 28.00,
      OPTION_3_RETURN_LABEL: 21.00,
      OPTION_4_PARTIAL_REFUND: 17.50,
      OPTION_5_FULL_REFUND: 0
    },
    status: 'PENDING_AI_CHOICE',
    createdAt: '2026-06-21 18:00'
  }
];

export const hubs: Hub[] = [
  { id: 'TR-IST-MAIN', name: 'Esenyurt Ana Lojistik Hubı', city: 'İstanbul', country: 'Türkiye', type: 'MAIN_HUB' },
  { id: 'DE-MUC-01', name: 'Münih Lojistik ve Konsolidasyon Deposu', city: 'München', country: 'Almanya', type: 'MAIN_HUB' },
  { id: 'DE-FRA-02', name: 'Frankfurt Bölgesel Toplama Noktası', city: 'Frankfurt', country: 'Almanya', type: 'PICKUP_POINT' },
  { id: 'FR-PAR-03', name: 'Paris Bölgesel Dağıtım Merkezi', city: 'Paris', country: 'Fransa', type: 'DELIVERY_POINT' },
  { id: 'NL-AMS-01', name: 'Amsterdam Bölgesel Dağıtım Merkezi', city: 'Amsterdam', country: 'Hollanda', type: 'DELIVERY_POINT' }
];

export const returnKPIs = {
  totalReturns: '1,284',
  successRate: '94.2%',
  restockedIn24h: '48.3%',
  couponAcceptanceRate: '32.1%',
  disposalRate: '1.4%',
  averageProcessingTimeHours: '3.6 sa',
  averageReturnCostEur: '14.80 €',
  savingRatio: '43.2%', // Cost saved due to coupons, Keep Options, vs full physical shipping costs
};
