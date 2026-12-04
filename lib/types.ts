export type QRType =
  | "url"
  | "text"
  | "wifi"
  | "email"
  | "phone"
  | "sms"
  | "vcard"
  | "location"
  | "event";

export type ErrorCorrectionLevel = "L" | "M" | "Q" | "H";

export type ModuleShape = "square" | "rounded" | "dots" | "diamond";
export type FinderShape = "square" | "rounded" | "circle";

export type FrameStyle =
  | "none"
  | "bottom-banner"
  | "top-banner"
  | "rounded-box"
  | "pill-badge"
  | "ticket"
  | "card-accent";

export type GradientDirection =
  | "to-bottom-right"
  | "to-right"
  | "to-bottom"
  | "to-top-right";

export type ExportSize = 512 | 1024 | 2048 | 4096;

export type BuiltInLogoId =
  | "link"
  | "phone"
  | "mail"
  | "wifi"
  | "pin"
  | "star"
  | "heart";

export interface QRDesign {
  moduleColor: string;
  finderFrameColor: string;
  finderCenterColor: string;
  backgroundColor: string;
  transparentBg: boolean;
  useGradient: boolean;
  gradientType: "linear" | "radial";
  gradientStart: string;
  gradientEnd: string;
  gradientDirection: GradientDirection;
  moduleShape: ModuleShape;
  finderFrameShape: FinderShape;
  finderCenterShape: FinderShape;
  frameStyle: FrameStyle;
  frameText: string;
  logoDataUrl: string | null;
  logoBuiltInId: BuiltInLogoId | null;
  logoSizeRatio: number; // 0.14 to 0.24
  logoPadEnabled: boolean;
  logoPadShape: "rounded" | "square";
  errorCorrection: ErrorCorrectionLevel;
  exportSize: ExportSize;
}

export interface QRFields {
  // URL
  url: string;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  // Text
  text: string;
  // Wi-Fi
  wifiSsid: string;
  wifiPassword: string;
  wifiEncryption: "WPA" | "WEP" | "nopass";
  wifiHidden: boolean;
  // Email
  emailTo: string;
  emailSubject: string;
  emailBody: string;
  // Phone
  phone: string;
  // SMS
  smsPhone: string;
  smsMessage: string;
  // vCard
  vcardFirstName: string;
  vcardLastName: string;
  vcardOrg: string;
  vcardTitle: string;
  vcardMobile: string;
  vcardWorkPhone: string;
  vcardEmail: string;
  vcardWebsite: string;
  vcardStreet: string;
  vcardCity: string;
  vcardRegion: string;
  vcardPostcode: string;
  vcardCountry: string;
  vcardNote: string;
  // Location
  locationLat: string;
  locationLng: string;
  locationLabel: string;
  // Event
  eventTitle: string;
  eventStartDate: string;
  eventStartTime: string;
  eventEndDate: string;
  eventEndTime: string;
  eventLocation: string;
  eventDescription: string;
  eventAllDay: boolean;
}

export interface GeneratorState {
  type: QRType;
  fields: QRFields;
  design: QRDesign;
}

export interface PayloadResult {
  payload: string;
  valid: boolean;
  isEmpty: boolean;
  error?: string;
  normalisedDisplay?: string;
  label: string;
}

export interface HistoryEntry {
  id: string;
  type: QRType;
  label: string;
  fields: QRFields;
  design: QRDesign;
  thumbnailDataUrl: string;
  createdAt: string;
}

export interface SavedDesignEntry {
  id: string;
  name: string;
  design: QRDesign;
  thumbnailDataUrl: string;
  createdAt: string;
}
