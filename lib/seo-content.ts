import type { QRType } from "./types";

export interface FaqItem {
  question: string;
  answer: string;
}

export interface TypePageConfig {
  slug: string;
  type: QRType;
  seoTitle: string;
  metaDescription: string;
  h1: string;
  subheading: string;
  benefits: string[];
  workedExampleTitle: string;
  workedExampleDescription: string;
  sections: { heading: string; body: string }[];
  faqs: FaqItem[];
}

export const TYPE_PAGES: TypePageConfig[] = [
  {
    slug: "url-qr-code-generator",
    type: "url",
    seoTitle: "URL QR Code Generator - Turn Any Link into a QR Code",
    metaDescription:
      "Create a free static URL QR code in seconds. Customise colours, add a logo, and download print-ready PNG or SVG with no sign-up or watermark.",
    h1: "URL QR Code Generator",
    subheading:
      "Turn any website link, menu, or landing page into a permanent QR code that never expires.",
    benefits: [
      "Automatic https:// normalisation and internationalised domain (Punycode) support.",
      "Optional built-in UTM parameter helper (source, medium, campaign) for print flyers and posters.",
      "Zero redirect servers: scanners go straight to your URL with no interstitial ads.",
    ],
    workedExampleTitle: "Worked example: Restaurant table menu",
    workedExampleDescription:
      "A cafe owner pastes example.com/menu, adds utm_source=table-tent, picks the 'Scan for Menu' frame, and downloads a 2048 px PNG or vector SVG. Because the URL is encoded directly into the pattern, the code never expires and opens the menu immediately when scanned.",
    sections: [
      {
        heading: "Why use a static URL QR code?",
        body: "A static URL QR code encodes your exact web address directly into the black-and-white pattern. Unlike dynamic QR services that route visitors through a paid redirect server, a static code has no middleman, no monthly subscription, and no scan limit. Once you print it on a flyer, product box, or table tent, it keeps working as long as your website exists.",
      },
      {
        heading: "Normalisation, UTM tags, and international domains",
        body: "If you paste a domain without https://, QRZiply automatically adds it and displays the exact normalised link before you download. Need to see how many visitors come from a poster in your analytics tool? Open the optional UTM helper to append utm_source, utm_medium, and utm_campaign cleanly whether or not your link already has a query string. Domains with non-ASCII characters are automatically Punycode-encoded so every phone camera opens them reliably.",
      },
      {
        heading: "Print tips for URL QR codes",
        body: "Shorter URLs produce simpler QR patterns with larger squares, which scan faster from a distance and print cleanly at smaller sizes. If your link is very long, QRZiply warns you when the pattern becomes dense so you can shorten the URL or choose a larger print size (such as 5 cm or 8 cm) before sending artwork to the printer.",
      },
    ],
    faqs: [
      {
        question: "Do URL QR codes created on QRZiply expire?",
        answer:
          "No. Your link is stored inside the QR pattern itself, not on a QRZiply server, so there is nothing to expire or deactivate.",
      },
      {
        question: "Are ads shown before my website opens?",
        answer:
          "Never. Scanners go straight to your exact URL with zero redirects or interstitial pages.",
      },
      {
        question: "Can I add UTM tracking parameters?",
        answer:
          "Yes. Expand the optional UTM helper under the URL field to add source, medium, and campaign tags.",
      },
      {
        question: "Should I download PNG or SVG for a poster?",
        answer:
          "Use SVG if you are placing the code in design software like Illustrator, Figma, or Canva for print. Use 2048 px or 4096 px PNG for direct printing or web use.",
      },
    ],
  },
  {
    slug: "wifi-qr-code-generator",
    type: "wifi",
    seoTitle: "Wi-Fi QR Code Generator - Share Wi-Fi Without Typing",
    metaDescription:
      "Generate a scannable Wi-Fi QR code in your browser. Guests connect in one scan. Your Wi-Fi password never leaves your device.",
    h1: "Wi-Fi QR Code Generator",
    subheading:
      "Let guests, customers, or renters join your Wi-Fi network in one camera scan without typing a password.",
    benefits: [
      "100% private: your network name and password stay inside your browser and are never uploaded.",
      "Supports WPA/WPA2/WPA3, WEP, open networks, and hidden SSIDs with full special-character escaping.",
      "Built-in clean Print view at 3, 5, 8, and 12 cm for framing a guest Wi-Fi card.",
    ],
    workedExampleTitle: "Worked example: Guest Wi-Fi card for a cafe or Airbnb",
    workedExampleDescription:
      "Enter your network SSID (e.g. Cafe_Guest), type the password, pick the 'Connect to Wi-Fi' frame, and click Print to output a clean 8 cm card for the counter or bedside table. Android and iPhone cameras both prompt the guest to join automatically.",
    sections: [
      {
        heading: "How Wi-Fi QR codes work on iPhone and Android",
        body: "Modern iPhone (iOS 11+) and Android (Android 10+) cameras natively understand the standard WIFI: QR format. When a guest points their camera at the printed card, a notification pops up asking to join the network. One tap connects them—no spelling out uppercase letters, symbols, or long router passwords.",
      },
      {
        heading: "Why browser-only privacy matters for Wi-Fi",
        body: "Many online QR generators send your Wi-Fi network name and password to their servers to render an image or store it in an account database. QRZiply runs 100% in your browser: your password is never transmitted over the network, never logged, and never saved anywhere except optionally in your own browser's local history if you choose.",
      },
      {
        heading: "Special characters and hidden networks",
        body: "Passwords often contain semicolons, colons, commas, quotes, or backslashes. QRZiply automatically escapes those characters according to the Wi-Fi QR specification so phones do not misread your password. If your router hides its SSID, tick the Hidden network box and QRZiply includes the H:true flag.",
      },
    ],
    faqs: [
      {
        question: "Is my Wi-Fi password uploaded to a server?",
        answer:
          "No. Everything happens locally in your browser. Nothing you type is ever sent to QRZiply.",
      },
      {
        question: "What if my password has symbols like ; or :?",
        answer:
          "QRZiply automatically escapes special characters with backslashes so both Android and iPhone read the exact password.",
      },
      {
        question: "Can I make a QR code for an open network with no password?",
        answer:
          "Yes. Choose 'None (open network)' in the security dropdown and the password field is omitted cleanly.",
      },
      {
        question: "How do I print a neat Wi-Fi sign?",
        answer:
          "Click the Print button under the preview, pick 5 cm or 8 cm, add a caption like 'Guest Wi-Fi', and print without any ads or navigation.",
      },
    ],
  },
  {
    slug: "vcard-qr-code-generator",
    type: "vcard",
    seoTitle: "vCard QR Code Generator for Business Cards - Free",
    metaDescription:
      "Create a free vCard 3.0 contact QR code with your logo and brand colours. Download PNG, vector SVG, or .vcf file with no account.",
    h1: "vCard QR Code Generator",
    subheading:
      "Put your full contact details on a visiting card or CV so people save your number and email in one scan.",
    benefits: [
      "Generates standard vCard 3.0 compatible with both iPhone Contacts and Android.",
      "Properly folds long lines at 75 octets and preserves non-ASCII names and accents.",
      "Includes a matching 'Download .vcf contact file' button right under the preview.",
    ],
    workedExampleTitle: "Worked example: Freelancer business card",
    workedExampleDescription:
      "Fill in your first and last name, job title, mobile number, email, and website, add your studio logo in the centre, and download an SVG at 1024 px scale. Printers can place the crisp vector directly onto your 85 × 55 mm card.",
    sections: [
      {
        heading: "What is a vCard QR code?",
        body: "A vCard QR code encodes a standard vCard 3.0 contact card directly in the QR pattern. When someone scans your business card or email signature, their phone opens the native 'Add Contact' screen with your name, company, job title, mobile, work phone, email, website, and address already filled in.",
      },
      {
        heading: "Keeping your business card code easy to scan",
        body: "Business cards are small—usually 2.5 cm to 3 cm wide for the QR area. Because vCards contain more text than a simple URL, filling only the fields you actually want people to save keeps the module grid larger and easier to scan. Adding a centre logo automatically sets error correction to H (30%) so your card remains reliable.",
      },
      {
        heading: "Vector SVG for professional printing",
        body: "For visiting cards, always download the SVG file if your designer or print shop supports it. Vector shapes stay razor-sharp at any DPI, and your logo and brand colours are preserved cleanly.",
      },
    ],
    faqs: [
      {
        question: "Do I need to fill in every vCard field?",
        answer:
          "No. Only the fields you fill in are included. Even just a name and one phone number produces a valid contact card.",
      },
      {
        question: "Does it work on both iPhone and Android?",
        answer:
          "Yes. vCard 3.0 with CRLF line endings and proper escaping is supported natively by both iOS and Android.",
      },
      {
        question: "Can I also download a .vcf file?",
        answer:
          "Yes. Whenever your vCard is valid, a 'Download .vcf contact file' button appears directly below the preview.",
      },
      {
        question: "What size should I print a vCard QR code on a business card?",
        answer:
          "Aim for at least 2.5 cm × 2.5 cm (about 1 inch) and export as SVG or 1024 px PNG.",
      },
    ],
  },
  {
    slug: "text-qr-code-generator",
    type: "text",
    seoTitle: "Text QR Code Generator - Put Any Text in a QR Code",
    metaDescription:
      "Encode plain text, serial numbers, instructions, or multi-line notes into a free QR code. Preserves line breaks and emoji.",
    h1: "Text QR Code Generator",
    subheading:
      "Encode any plain text, product code, or multi-line note into a permanent offline QR code.",
    benefits: [
      "Preserves exact line breaks, spacing, and Unicode/emoji characters.",
      "Live byte counter warns you at 80% capacity for your chosen error correction level.",
      "Works completely offline once scanned—no internet connection needed by the reader.",
    ],
    workedExampleTitle: "Worked example: Equipment instructions or serial label",
    workedExampleDescription:
      "Paste a 3-line setup checklist or serial number into the text box, choose the Product Label preset (1024 px), and download a crisp PNG or SVG that any phone can read offline.",
    sections: [
      {
        heading: "When to use a plain text QR code",
        body: "Plain text QR codes are ideal whenever you want the scanner to display text directly on screen without opening a browser or needing Wi-Fi or mobile data. Common uses include warehouse bin labels, museum exhibit notes, coupon codes, serial numbers, and short instructions inside packaging.",
      },
      {
        heading: "Understanding capacity and error correction",
        body: "A QR code can hold up to 2,953 bytes at Error Correction L or 1,273 bytes at Error Correction H. QRZiply shows your live byte count relative to the selected error correction level, turns the counter amber at 80% capacity, and stops before generating an unreadable code.",
      },
      {
        heading: "Multi-line text and emoji support",
        body: "Every newline and UTF-8 character you type is preserved character-for-character and verified by the built-in scan self-test before you download.",
      },
    ],
    faqs: [
      {
        question: "How much text fits in a QR code?",
        answer:
          "Up to 2,953 bytes at Error Correction L, or 2,331 bytes at the default M level. Shorter text scans faster at small print sizes.",
      },
      {
        question: "Are line breaks preserved?",
        answer:
          "Yes, multi-line text and emoji are encoded character-for-character.",
      },
      {
        question: "Does a text QR code need internet to scan?",
        answer:
          "No. Any QR scanner or phone camera displays the text immediately offline.",
      },
      {
        question: "Why does the counter turn amber at 80%?",
        answer:
          "Very dense QR codes have tiny squares that are harder to print and scan, so the amber indicator warns you early.",
      },
    ],
  },
  {
    slug: "email-qr-code-generator",
    type: "email",
    seoTitle: "Email QR Code Generator - Pre-Filled Email in One Scan",
    metaDescription:
      "Create a free mailto QR code with a pre-filled recipient, subject line, and message body. Instant PNG and SVG download.",
    h1: "Email QR Code Generator",
    subheading:
      "Let customers or visitors start a pre-addressed email with subject and message in one scan.",
    benefits: [
      "Pre-fills To, Subject, and Body automatically in Apple Mail, Gmail, and Outlook.",
      "Safely URL-encodes spaces, line breaks, ampersands (&), and question marks (?).",
      "Inline email validation catches typos before you print.",
    ],
    workedExampleTitle: "Worked example: Customer feedback poster",
    workedExampleDescription:
      "Enter feedback@yourshop.com, set the subject to 'Store Feedback', and download a framed code for your checkout counter.",
    sections: [
      {
        heading: "How mailto QR codes save time",
        body: "Typing an email address on a phone—especially a long company address—leads to typos and lost enquiries. An email QR code uses the standard mailto: format so scanning immediately opens the visitor's default mail app with your address, subject line, and optional starter message ready to send.",
      },
      {
        heading: "Special characters handled safely",
        body: "Subjects and message bodies often contain spaces, line breaks, & symbols, or question marks. QRZiply URL-encodes every parameter cleanly and omits empty parameters so the payload stays compact and reliable across iOS and Android.",
      },
      {
        heading: "Best places to use an email QR code",
        body: "Use email QR codes on customer feedback cards, warranty registration inserts, real estate signs, event flyers, and conference badges.",
      },
    ],
    faqs: [
      {
        question: "Can I leave the subject or body blank?",
        answer:
          "Yes. Both subject and body are optional; empty fields are omitted from the QR payload.",
      },
      {
        question: "Which email apps work with this?",
        answer:
          "All standard mail apps on iOS and Android, including Apple Mail, Gmail, and Outlook, support mailto: links.",
      },
      {
        question: "Do spaces or & symbols break the subject?",
        answer:
          "No. QRZiply URL-encodes the subject and body properly so special characters stay intact.",
      },
      {
        question: "Is my email address stored on QRZiply?",
        answer:
          "No. Everything is generated in your browser and never sent to any server.",
      },
    ],
  },
  {
    slug: "phone-qr-code-generator",
    type: "phone",
    seoTitle: "Phone Number QR Code Generator - Tap to Call",
    metaDescription:
      "Create a free tel: QR code so customers can call your number in one scan. Automatic formatting and country-code helper.",
    h1: "Phone Number QR Code Generator",
    subheading:
      "Make it effortless for customers to call your business from a sign, vehicle wrap, or flyer.",
    benefits: [
      "Strips spaces, dashes, and brackets automatically while keeping your + country code.",
      "Optional country-code helper dropdown for international numbers.",
      "Rejects accidental letters inline before generating.",
    ],
    workedExampleTitle: "Worked example: Delivery van or storefront sign",
    workedExampleDescription:
      "Pick your country code, type +880 1712-345678, choose the 'Call Us' frame, and download a 4096 px PNG or SVG for large signage.",
    sections: [
      {
        heading: "One-scan calling for signs and cards",
        body: "A phone QR code encodes a standard tel: link. When scanned by a smartphone camera, the user sees a one-tap prompt to dial your number—no memorising digits or typing on the move.",
      },
      {
        heading: "Why international + format matters",
        body: "Including your international country code (such as +1, +44, or +880) ensures the code works for travellers and international callers too. QRZiply strips formatting spaces, dashes, and parentheses automatically so +880 1712-345678 becomes a clean tel:+8801712345678 payload.",
      },
      {
        heading: "Sizing for vehicles and shop windows",
        body: "If your phone QR code will be scanned from a couple of metres away on a storefront window or van, use the Shop Window preset (4096 px or SVG) and print it at least 10–15 cm wide.",
      },
    ],
    faqs: [
      {
        question: "Does scanning automatically place the call without asking?",
        answer:
          "No. Both iPhone and Android show the number and ask the user to tap to call, which is safer for the user.",
      },
      {
        question: "Can I type spaces or dashes in the phone field?",
        answer:
          "Yes. QRZiply strips spaces, dashes, and brackets automatically when building the tel: payload.",
      },
      {
        question: "Should I include the + country code?",
        answer:
          "Yes, including the + country code ensures the number works for anyone, anywhere.",
      },
      {
        question: "Are phone QR codes free for commercial use?",
        answer:
          "Yes. Every code on QRZiply is 100% free for personal and commercial use forever.",
      },
    ],
  },
  {
    slug: "sms-qr-code-generator",
    type: "sms",
    seoTitle: "SMS QR Code Generator - Pre-Written Text Message",
    metaDescription:
      "Generate a free SMS QR code with a phone number and pre-written text message. Ideal for opt-ins, bookings, and support.",
    h1: "SMS QR Code Generator",
    subheading:
      "Open the visitor's messaging app with your phone number and a ready-to-send text message.",
    benefits: [
      "Uses the cross-platform SMSTO: format supported by Android and iOS.",
      "Works with or without a pre-written message.",
      "Safely handles colons and line breaks inside the message body.",
    ],
    workedExampleTitle: "Worked example: Quick table booking or support text",
    workedExampleDescription:
      "Enter your business mobile number and pre-fill 'Hi, I would like to book a table for 2'. Scanning opens the SMS app ready to hit send.",
    sections: [
      {
        heading: "How SMS QR codes work",
        body: "An SMS QR code encodes your phone number and an optional starter message using the SMSTO: format. When scanned, the user's default Messages app opens with the recipient and message pre-filled so they only need to press Send.",
      },
      {
        heading: "Great uses for SMS QR codes",
        body: "Businesses use SMS QR codes for quick table reservations, curbside pickup notifications ('I am outside'), SMS newsletter opt-ins, and customer support desks.",
      },
      {
        heading: "Clean formatting for empty or multi-line messages",
        body: "If you leave the message blank, QRZiply omits the trailing colon so the scanner opens a blank message to your number cleanly. If you include colons or line breaks in your message, they are preserved without corrupting the phone number.",
      },
    ],
    faqs: [
      {
        question: "Does an SMS QR code send the text automatically?",
        answer:
          "No. It opens the Messages app with the number and text pre-filled so the user confirms before sending.",
      },
      {
        question: "Can I leave the message empty?",
        answer:
          "Yes. An empty message produces a valid SMSTO: code that opens a blank message to your number.",
      },
      {
        question: "Does it work on both Android and iPhone?",
        answer:
          "Yes, SMSTO: is supported by both iOS and Android camera apps.",
      },
      {
        question: "Can I style an SMS QR code with my brand colours?",
        answer:
          "Yes. All colour, gradient, logo, and frame options are 100% free on every QR type.",
      },
    ],
  },
  {
    slug: "location-qr-code-generator",
    type: "location",
    seoTitle: "Location QR Code Generator - Directions in One Scan",
    metaDescription:
      "Create a free geo: location QR code from latitude and longitude or address search. Opens the device map app in one scan.",
    h1: "Location QR Code Generator",
    subheading:
      "Help guests, delivery drivers, or event attendees open exact map coordinates in one scan.",
    benefits: [
      "Encodes standard geo: coordinates with up to 6-decimal precision.",
      "Optional address search fills coordinates for you; manual entry works 100% offline.",
      "Optional place label appears as a query pin in map apps.",
    ],
    workedExampleTitle: "Worked example: Wedding venue or pop-up stall",
    workedExampleDescription:
      "Type your venue coordinates (e.g. 23.810300, 90.412500) and label 'Main Gate', choose the 'Get Directions' frame, and print on your invitation.",
    sections: [
      {
        heading: "Why geo: QR codes beat long map links",
        body: "Copy-pasting a full Google Maps URL often produces a huge, dense QR code that is hard to print small. A geo: QR code encodes only the latitude, longitude, and optional short label—producing a compact, fast-scanning code that opens the user's preferred map app directly.",
      },
      {
        heading: "Offline-ready coordinate entry",
        body: "If you already know your latitude and longitude, typing them directly requires zero network requests and works completely offline. Need to look up a street address? Use the optional Find helper above the coordinates.",
      },
      {
        heading: "Six-decimal precision",
        body: "Six decimal places pinpoints a location to roughly 10 centimetres—accurate enough for a specific building entrance, parking gate, or festival stage.",
      },
    ],
    faqs: [
      {
        question: "Which map app opens when someone scans a geo: QR code?",
        answer:
          "The user's device opens its default map app (Apple Maps on iPhone, Google Maps or chosen map app on Android).",
      },
      {
        question: "Do I have to use the address search?",
        answer:
          "No. You can type latitude and longitude directly at any time with zero network calls.",
      },
      {
        question: "What are valid latitude and longitude ranges?",
        answer:
          "Latitude must be between -90 and 90, and longitude must be between -180 and 180.",
      },
      {
        question: "Can I add a place name?",
        answer:
          "Yes. Enter an optional Place label and QRZiply appends it as ?q=Label.",
      },
    ],
  },
  {
    slug: "event-qr-code-generator",
    type: "event",
    seoTitle: "Event QR Code Generator - Add to Calendar by Scan",
    metaDescription:
      "Create a free VEVENT calendar QR code for meetups, classes, and invitations. Guests save the date in one scan.",
    h1: "Event QR Code Generator",
    subheading:
      "Let guests save your meetup, workshop, or celebration straight to their phone calendar.",
    benefits: [
      "Builds standard VEVENT payloads in UTC basic format from your chosen local times.",
      "Supports both timed events and all-day date-only events.",
      "Prevents end times earlier than start times and escapes commas, semicolons, and newlines.",
    ],
    workedExampleTitle: "Worked example: Meetup poster or ticket",
    workedExampleDescription:
      "Enter the event title, date, start/end times, and venue location. Guests scan the poster and tap 'Add to Calendar' without typing a single detail.",
    sections: [
      {
        heading: "Increase attendance with one-scan calendar saves",
        body: "People see a poster or invitation and mean to attend—but forget if they do not add it to their calendar right away. An Event QR code encodes a standard VEVENT block so scanning immediately opens a pre-filled calendar entry on iOS and Android.",
      },
      {
        heading: "Local time to UTC conversion",
        body: "Enter the start and end dates and times in your local time; QRZiply automatically converts them to UTC basic format (YYYYMMDDTHHMMSSZ) as required by the iCalendar specification, or uses VALUE=DATE when you toggle All-day event.",
      },
      {
        heading: "Validation and escaping",
        body: "QRZiply blocks end times earlier than start times with a clear message and escapes commas, semicolons, and line breaks in titles and descriptions so calendar apps import every detail cleanly.",
      },
    ],
    faqs: [
      {
        question: "Does it support all-day events?",
        answer:
          "Yes. Toggle 'All-day event' to generate a date-only VEVENT entry.",
      },
      {
        question: "What happens if I enter an end time before the start time?",
        answer:
          "QRZiply catches it inline and blocks download until the end time is after the start time.",
      },
      {
        question: "Do commas or semicolons in the title break the calendar import?",
        answer:
          "No. QRZiply escapes commas, semicolons, backslashes, and newlines automatically.",
      },
      {
        question: "Can I include a venue address?",
        answer:
          "Yes. Fill in the optional Location field and it is added to the calendar event.",
      },
    ],
  },
];

export interface GuideArticle {
  slug: string;
  title: string;
  description: string;
  readTime: string;
  sections: { heading: string; paragraphs: string[] }[];
}

export const GUIDES: GuideArticle[] = [
  {
    slug: "how-to-make-a-qr-code-for-a-restaurant-menu",
    title: "How to Make a QR Code for a Restaurant Menu",
    description:
      "Step-by-step guide to creating a permanent, ad-free menu QR code for table tents, counters, and takeaway flyers.",
    readTime: "4 min read",
    sections: [
      {
        heading: "1. Use a clean, permanent menu link",
        paragraphs: [
          "Host your menu on your website or a stable PDF link on your own domain. Avoid temporary URL shorteners that might expire or show ads before your menu loads.",
          "With QRZiply, your menu URL is encoded directly into the static QR pattern, so no subscription is required to keep your tables working next year.",
        ],
      },
      {
        heading: "2. Add a clear call-to-action frame",
        paragraphs: [
          "Tables with a labelled frame like 'Scan for Menu' get noticeably more scans than a bare square. Choose a frame in Frame and Size and keep high contrast between the modules and background.",
        ],
      },
      {
        heading: "3. Print at 5 cm or larger and test before laminating",
        paragraphs: [
          "Use the Table Tent preset (2048 px) or download SVG for print. Print one test sheet and scan it with both an iPhone and an Android phone under your restaurant lighting before printing the whole batch.",
        ],
      },
    ],
  },
  {
    slug: "how-to-create-a-wifi-qr-code-for-guests",
    title: "How to Create a Wi-Fi QR Code for Guests (and Print the Card)",
    description:
      "Share your Wi-Fi password privately in one scan, with zero server uploads and a clean printable card.",
    readTime: "3 min read",
    sections: [
      {
        heading: "1. Enter your SSID, encryption, and password",
        paragraphs: [
          "Open the Wi-Fi tab in QRZiply, type your exact network name (case-sensitive), pick WPA/WPA2/WPA3 for modern routers, and enter your password. Everything runs locally in your browser—your password is never uploaded.",
        ],
      },
      {
        heading: "2. Print a clean guest card",
        paragraphs: [
          "Click the Print button below the preview, pick 5 cm or 8 cm width, add a caption like 'Guest Wi-Fi — Scan to Connect', and print without navigation or ads.",
        ],
      },
    ],
  },
  {
    slug: "qr-code-sizes-how-small-can-you-print",
    title: "QR Code Sizes: How Small Can You Print a QR Code?",
    description:
      "Practical minimum print sizes in centimetres and pixels so your QR codes scan fast every time.",
    readTime: "4 min read",
    sections: [
      {
        heading: "The 2 cm rule and when it breaks",
        paragraphs: [
          "For short URLs (like https://example.com), 2 cm × 2 cm can scan on modern phones—but 2.5 cm to 3 cm is much safer for business cards and product labels.",
          "Dense codes (such as full vCards or long tracking URLs) have many tiny squares. Print dense codes at 3.5 cm or larger, or use SVG so edges stay crisp.",
        ],
      },
      {
        heading: "Matching pixel size to print size",
        paragraphs: [
          "At 300 DPI: 512 px is for screens, 1024 px prints sharply from 2.5 cm, 2048 px from 3–15 cm, and 4096 px for posters and shop windows.",
        ],
      },
    ],
  },
  {
    slug: "static-vs-dynamic-qr-codes",
    title: "Static vs Dynamic QR Codes: Which One Do You Actually Need?",
    description:
      "An honest comparison of permanence, privacy, cost, and editability so you pick the right tool.",
    readTime: "4 min read",
    sections: [
      {
        heading: "When static QR codes win",
        paragraphs: [
          "Static QR codes encode your content directly in the pattern. They never expire, need no server, cannot be switched off if a company closes or raises prices, and never show ads to scanners.",
          "For Wi-Fi signs, business cards, permanent product pages, locations, and restaurant menus on your own domain, static is usually the better, safer choice.",
        ],
      },
      {
        heading: "When a dynamic service makes sense",
        paragraphs: [
          "If you print 10,000 brochures and know the destination URL will change next month, or you specifically need per-scan click analytics, a dynamic redirect service is the right tool—because static codes cannot be edited after printing.",
        ],
      },
    ],
  },
  {
    slug: "how-to-put-a-logo-in-a-qr-code",
    title: "How to Put a Logo in a QR Code Without Breaking It",
    description:
      "How error correction level H, quiet zones, and contrast keep branded QR codes 100% scannable.",
    readTime: "3 min read",
    sections: [
      {
        heading: "Why error correction H is required",
        paragraphs: [
          "A centre logo covers part of the data modules. Error correction H allows up to 30% of the code to be damaged or covered while still decoding cleanly. QRZiply automatically raises EC to H whenever you add a logo.",
        ],
      },
      {
        heading: "Keep the logo simple and centred",
        paragraphs: [
          "Use a simple, high-contrast mark with a clear pad behind it, keep the logo size at 20% or below for dense codes, and rely on QRZiply's built-in scan self-test before downloading.",
        ],
      },
    ],
  },
  {
    slug: "how-to-make-a-qr-code-for-a-business-card",
    title: "How to Make a QR Code for a Business Card (vCard, Step by Step)",
    description:
      "Create a clean vCard 3.0 contact code that fits neatly on a visiting card and saves in one scan.",
    readTime: "3 min read",
    sections: [
      {
        heading: "Include only essential fields",
        paragraphs: [
          "Name, job title, mobile number, email, and website are usually plenty. Leaving out unnecessary notes keeps the QR pattern simple and easy to scan at 2.5 cm.",
        ],
      },
      {
        heading: "Export as SVG for your print designer",
        paragraphs: [
          "Download the SVG file so your designer can scale it cleanly in Illustrator, Figma, or InDesign without pixelation.",
        ],
      },
    ],
  },
  {
    slug: "why-your-qr-code-is-not-scanning",
    title: "Why Your QR Code Is Not Scanning - 9 Causes and Fixes",
    description:
      "Troubleshoot low contrast, missing quiet zones, inverted colours, oversized logos, and dense URLs.",
    readTime: "5 min read",
    sections: [
      {
        heading: "Top 5 visual issues",
        paragraphs: [
          "1. Low contrast (e.g. yellow on white). Keep contrast at 3:1 or higher. 2. Inverted colours (light modules on dark background)—some older cameras fail on these. 3. Missing quiet zone—always leave a 4-module blank margin. 4. Oversized logo covering finder eyes. 5. Glossy lamination glare under bright lights.",
        ],
      },
      {
        heading: "Content and printing issues",
        paragraphs: [
          "6. Too much data printed too small. 7. Blurry low-res PNG stretched on a poster (use 2048/4096 px or SVG). 8. Broken URL with spaces. 9. Curved surfaces like bottles distorting the grid.",
        ],
      },
    ],
  },
  {
    slug: "how-to-make-qr-codes-in-bulk-from-a-spreadsheet",
    title: "How to Make QR Codes in Bulk from a Spreadsheet",
    description:
      "Generate up to 500 branded QR codes at once from Excel or Google Sheets CSV—100% free in your browser.",
    readTime: "4 min read",
    sections: [
      {
        heading: "Prepare your CSV with a header row",
        paragraphs: [
          "Export your spreadsheet as CSV with a header row like url,label (or download QRZiply's sample CSV). Each row becomes one QR code, and the optional label column sets both the frame text and file name.",
        ],
      },
      {
        heading: "Review invalid rows and download your ZIP",
        paragraphs: [
          "QRZiply validates every row in your browser, skips invalid rows with a clear row-number report, and packages all valid PNGs (and optional SVGs) into a single ZIP file.",
        ],
      },
    ],
  },
];

export const ALL_FAQS: FaqItem[] = [
  {
    question: "Is QRZiply really free? What is the catch?",
    answer:
      "Yes, QRZiply is 100% free for personal and commercial use. There is no Premium or Pro tier, no trial clock, and no watermark. The site is funded solely by Google AdSense display ads placed outside the generator.",
  },
  {
    question: "Do QRZiply codes expire?",
    answer:
      "No. QRZiply creates static QR codes that encode your content directly in the pattern. Because no server or subscription sits behind them, they never expire and can never be switched off.",
  },
  {
    question: "Can I change the link after printing?",
    answer:
      "No. Static QR codes encode the exact destination inside the printed squares, so changing the link requires generating and reprinting a new code. If you expect to change destinations frequently after printing, use a dynamic QR service instead.",
  },
  {
    question: "Can I track how many people scanned my code?",
    answer:
      "No. Scan tracking requires routing every visitor through a redirect server that logs their visit. QRZiply avoids redirect servers to protect scanner privacy and keep codes permanent. For URLs, you can use the built-in UTM helper to see traffic in your own website analytics.",
  },
  {
    question: "Is my Wi-Fi password or contact detail uploaded?",
    answer:
      "No. All QR generation, logo processing, bulk CSV parsing, and scan verification happen 100% inside your browser. Nothing you type or upload ever leaves your device.",
  },
  {
    question: "Can I use QRZiply codes commercially?",
    answer:
      "Yes. You can use any code you generate on product packaging, restaurant menus, storefronts, business cards, flyers, and client work at zero cost.",
  },
  {
    question: "Which format should I print, PNG or SVG?",
    answer:
      "Choose SVG if you are placing the QR code in design software (Illustrator, Figma, Canva, InDesign) or printing large signage—it scales infinitely without pixelation. Choose 2048 px or 4096 px PNG for direct printing or office documents.",
  },
  {
    question: "What size should I print my QR code?",
    answer:
      "Print at least 2.5 cm × 2.5 cm for business cards and labels, 5–8 cm for table tents and menus, and 10–25 cm for posters and shop windows.",
  },
  {
    question: "Why is my QR code not scanning?",
    answer:
      "The most common causes are low contrast between foreground and background, printing too small for a dense payload, glossy glare, or cropping out the 4-module white margin (quiet zone). QRZiply's built-in scan test checks every code before you download.",
  },
  {
    question: "Do I need an account or sign-up to download?",
    answer:
      "Never. QRZiply has no sign-up, login, or email gate anywhere on the website. Downloads start in one click.",
  },
  {
    question: "Are ads ever shown to the people who scan my QR code?",
    answer:
      "Never. QRZiply has no scan redirect page. Anyone scanning your code goes straight to your URL, Wi-Fi network, contact card, or text.",
  },
  {
    question: "How many codes can I generate in bulk?",
    answer:
      "You can generate up to 500 QR codes per batch from a pasted list or CSV file, downloaded together as a single ZIP archive.",
  },
  {
    question: "Where is my History stored?",
    answer:
      "Your recent codes and saved designs are stored only in your browser's localStorage on your current device. Clearing your browser data deletes them, and they are never synced to any server.",
  },
  {
    question: "Why does adding a logo lock error correction to H?",
    answer:
      "A centre logo covers part of the QR grid. Error Correction H provides 30% redundancy so scanners can reconstruct the covered modules reliably.",
  },
  {
    question: "What happens if I cover part of a printed code?",
    answer:
      "Depending on the error correction level, a code can survive roughly 7% (L), 15% (M), 25% (Q), or 30% (H) damage or covering—provided the three corner finder eyes remain visible.",
  },
  {
    question: "Can I use a transparent background?",
    answer:
      "Yes, both PNG and SVG support transparent backgrounds. Always place a transparent QR code on a light, solid surface so scanners have enough contrast.",
  },
  {
    question: "What logo file formats are supported?",
    answer:
      "You can upload PNG, JPG, or SVG files up to 5 MB, or pick one of the built-in icons. Uploaded logos are downscaled and rasterised in your browser before use.",
  },
  {
    question: "Does QRZiply work if I have an ad blocker enabled?",
    answer:
      "Yes. The QR generator, customisation controls, bulk tool, and downloads are 100% client-side and never depend on ad or analytics scripts.",
  },
  {
    question: "Can I create a QR code for a PDF or menu file?",
    answer:
      "QRZiply does not host files on a server. Upload your PDF to your own website or cloud drive, copy its public link, and paste it into the URL QR code generator.",
  },
  {
    question: "Does QRZiply work on mobile phones?",
    answer:
      "Yes. Every generator form, preview, and download works on mobile browsers including iOS Safari and Android Chrome.",
  },
];
