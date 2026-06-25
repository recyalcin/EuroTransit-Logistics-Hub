export type UserRole = 'SUPER_ADMIN' | 'OPS_STAFF' | 'B2B_CLIENT' | 'B2C_CUSTOMER';

export interface BoxItem {
  sku: string;
  name: string;
  quantity: number;
  category: string;
  price: number;
}

export interface Pallet {
  id: string;
  dimensions: string; // e.g. 120x80x160 cm
  weight: number; // in kg
  boxCount: number;
  items: BoxItem[];
  barcode: string;
  labelPdfUrl?: string;
  trackingNo: string;
  volume: number; // in m3
}

export interface CustomsDocument {
  id: string;
  type: 'invoice' | 'packing_list' | 'customs_declaration' | 'export_document';
  name: string;
  uploadedAt: string;
  ocrExtracted: boolean;
  ocrData?: {
    exporter?: string;
    importer?: string;
    totalValue?: string;
    currency?: string;
    weightTotal?: string;
    hsCodes?: string[];
  };
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  approvedBy?: string;
}

export type ShipmentStatus = 
  | 'DRAFT'
  | 'LABEL_GENERATED'
  | 'CUSTOMS_PENDING'
  | 'CUSTOMS_APPROVED'
  | 'PICKUP_READY'
  | 'IN_TRANSIT'
  | 'FBA_APPOINTMENT_SCHEDULED'
  | 'DELIVERED';

export interface Shipment {
  id: string;
  shipmentNo: string;
  clientName: string;
  originCountry: string;
  destinationCountry: string;
  depotAddress: string;
  fbaWarehouseCode: string;
  status: ShipmentStatus;
  pallets: Pallet[];
  totalPallets: number;
  totalWeight: number;
  totalVolume: number;
  incoterm: 'EXW' | 'FCA' | 'CPT' | 'CIP' | 'DAP' | 'DDP';
  carrierName: string;
  etd: string;
  eta: string;
  marketplaceSource: 'Amazon' | 'Shopify' | 'WooCommerce' | 'Manual';
  customsDocuments: CustomsDocument[];
  operationType?: 'EKSPRES_ETGB' | 'STANDART_TASIMA' | 'AMAZON_FBA' | 'AVRUPA_TRAFIK';
  hasInternalTransport?: boolean;
  hasGuarantorService?: boolean;
  hasExportSupport?: boolean;
  hasCustomsHouseService?: boolean;
  customsDeclarationNo?: string;
  isStackable?: boolean;
  quickshipLabelPrinted?: boolean;
  fbaAppointmentInfo?: {
    date: string;
    timeSlot: string;
    asnId: string;
    confirmed: boolean;
  };
  eventLog: {
    timestamp: string;
    status: ShipmentStatus | string;
    message: string;
    operator?: string;
  }[];
}

export interface Hub {
  id: string;
  name: string;
  city: string;
  country: string;
  type: 'MAIN_HUB' | 'PICKUP_POINT' | 'DELIVERY_POINT';
}

export interface ConsolidationTruck {
  id: string;
  truckNo: string;
  driverName: string;
  originHubId: string;
  destinationHubId: string;
  departureDate: string;
  eta: string;
  status: 'LOADING' | 'READY' | 'IN_TRANSIT' | 'UNLOADING' | 'COMPLETED';
  maxWeightCapacity: number; // kg (e.g. 24000)
  maxVolumeCapacity: number; // m3 (e.g. 80)
  currentWeight: number;
  currentVolume: number;
  shipmentIds: string[]; // List of B2B shipment IDs combined
  routePoints: string[]; // e.g. ["Munich Hub", "Vienna Hub", "Sofia Hub", "Istanbul Hub"]
}

export type ReturnConditionType =
  | 'DURUM_1_MUSTERI_YOK' // Müşteri bulunamadı -> direct stock if unused
  | 'DURUM_2_REJECTED'    // Müşteri kabul etmedi -> QA then stock
  | 'DURUM_3_UNOPENED'    // Açılmadan iade edildi -> 24h stock
  | 'DURUM_4_UNUSED_OPEN' // Açıldı ama kullanılmadı -> Repack then stock
  | 'DURUM_5_LIGHT_USE'   // Hafif kullanım mevcut -> Repack & Press/Clean -> stock
  | 'DURUM_6_VALUE_ADD';  // Katma değerli hizmet gerek (Tamir/Paça dikimi...) -> stock

export type AIDecisionOptionType =
  | 'OPTION_1_KEEP_COUPON_5'  // Ürün sizde kalsın, %5 indirim kuponu verelim
  | 'OPTION_2_KEEP_COUPON_NEXT' // İkinci üründe indirim sağlayalım
  | 'OPTION_3_RETURN_LABEL'   // Kargo etiketi oluşturalım, gönderin
  | 'OPTION_4_PARTIAL_REFUND' // Kısmi geri ödeme (%50)
  | 'OPTION_5_FULL_REFUND';   // Tam iade

export interface ReturnCase {
  id: string;
  returnNo: string;
  originalShipmentId?: string;
  marketplace: 'Amazon' | 'Shopify' | 'WooCommerce';
  customerEmail: string;
  customerName: string;
  productName: string;
  sku: string;
  itemPrice: number;
  score: number; // Risk / Fraud Analyzer score (0 to 100)
  reasonText: string;
  conditionType?: ReturnConditionType;
  primaryImage?: string; // photo replica
  suggestedOption: AIDecisionOptionType;
  optionsSavings: {
    [key in AIDecisionOptionType]: number; // estimated expense or saving
  };
  status: 'PENDING_AI_CHOICE' | 'COUPON_ACCEPTED' | 'LABEL_ISSUED' | 'IN_TRANSIT_TO_DEPO' | 'DEPOT_RECEIVED' | 'PROCESSING_QA' | 'FINISHED_STOCKED' | 'FINISHED_REFUNDED';
  qaDetails?: {
    checkedAt?: string;
    inspectorName?: string;
    actualCondition?: ReturnConditionType;
    reworkRequired?: string[]; // e.g., ["ütüleme", "temizlik", "tamir"]
    reworkPhotos?: string[];
    reworkDurationMinutes?: number;
    finalDestination: 'STOCK' | 'DISCOVERY_OUTLET' | 'DESTROY' | 'REPAIR_STATION';
    loggedToStockAt?: string;
  };
  createdAt: string;
}

export interface RuleConfiguration {
  id: string;
  category: string;
  ruleName: string;
  triggerCondition: string;
  actionOutput: AIDecisionOptionType;
  isActive: boolean;
  priority: number;
}
