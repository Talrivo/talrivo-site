const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".navigation");
const form = document.querySelector("#inquiry-form");
const productSelect = document.querySelector("#product-interest");
const formStatus = document.querySelector("#form-status");
const sourceFields = {
  pageUrl: document.querySelector("#page-url"),
  pageTitle: document.querySelector("#page-title"),
  referrer: document.querySelector("#page-referrer"),
  firstLandingPage: document.querySelector("#first-landing-page"),
  firstReferrer: document.querySelector("#first-referrer"),
  observedSource: document.querySelector("#observed-source"),
  sourceEvidence: document.querySelector("#source-evidence"),
  sourceRecordedAt: document.querySelector("#source-recorded-at"),
  sourceLandingPath: document.querySelector("#source-landing-path"),
  utmSource: document.querySelector("#utm-source"),
  utmMedium: document.querySelector("#utm-medium"),
  utmCampaign: document.querySelector("#utm-campaign"),
  utmTerm: document.querySelector("#utm-term"),
  utmContent: document.querySelector("#utm-content"),
  selectedFrom: document.querySelector("#selected-from")
};
const mailbox = "sales@talrivo.com";
const homepageCatalogueCategories = new Set(["wireless", "wired", "bluetooth", "tws"]);
const catalogue = (window.talrivoCatalog || []).filter(
  (product) => (product.public !== false || ["g923-wireless", "g926-wired", "g920-wired", "g909-wired"].includes(product.folder))
    && homepageCatalogueCategories.has(product.category)
    && (product.category !== "wired" || !/^SY-/i.test(product.model))
);
const catalogueGrid = document.querySelector("#catalogue-grid");
const catalogueCount = document.querySelector("#catalogue-count");
const catalogueTabs = document.querySelectorAll(".catalogue-tab");
const productDialog = document.querySelector("#product-dialog");
const contactDock = document.querySelector(".contact-dock");
const wechatDialog = document.querySelector("#wechat-dialog");
const wechatTriggers = document.querySelectorAll("[data-open-wechat]");
const wechatClose = document.querySelector("#wechat-close");
let selectedCatalogueProduct = null;
let catalogueInquiryMessage = "";
let productDialogReady = false;
let dialogMainImage = null;
let thumbnailList = null;
let dialogVideo = null;
let videoPanel = null;
let dialogHighlights = null;
let dialogTechnical = null;
let dialogFit = null;
let dialogOem = null;
let dialogHero = null;
let dialogUsecases = null;
let dialogBuyer = null;
let dialogPoster = null;
let posterEyebrow = null;
let posterTitle = null;
let posterSubtitle = null;
let posterImage = null;
let posterCalloutLeft = null;
let posterCalloutRight = null;
let posterFooter = null;
const sourceStorageKey = "talrivoInquirySource";

const detailLibrary = {
  "G941-wireless": {
    poster: {
      eyebrow: "Tri-Mode ANC Gaming",
      title: "G941",
      subtitle: "Wireless freedom for PC, console and mobile gaming channels.",
      callouts: ["ANC option", "Approx. 50H playback"],
      footer: "2.4G / Bluetooth / wired direction"
    },
    hero: "A premium tri-mode gaming headset direction for importers that need one lead model to cover PC gaming, console use, mobile play and lifestyle wireless listening.",
    highlights: ["Tri-mode connection supports 2.4G wireless, Bluetooth and wired use cases for wider channel coverage", "ANC option helps separate the model from basic wireless gaming headsets in buyer presentations", "Long-use battery profile supports extended gaming sessions and retail comparison pages", "Detachable boom microphone gives buyers a cleaner lifestyle look when the headset is used outside gaming"],
    usecases: ["Gaming accessory distributors", "E-commerce private-label launches", "Premium retail headset series", "Console and PC gaming bundles"],
    technical: [["Connection direction", "2.4G wireless / Bluetooth / wired use"], ["Chipset", "JL"], ["Driver", "50 mm"], ["Impedance", "32 ohms"], ["Frequency response", "20 Hz - 20 kHz"], ["Sensitivity", "110 dB"], ["Latency", "20 ms listed"], ["Battery", "1000 mAh"], ["Playback time", "Approx. 50 hours without lights"], ["Standby time", "600 hours listed"], ["Charging time", "3 - 4 hours"], ["Microphone", "Detachable boom microphone"]],
    buyer: ["Strong specification set for catalogue pages", "Clear upgrade path from basic 2.4G models", "Suitable for sample comparisons across multiple markets", "Works well as a private-label lead item"],
    fit: "Suitable for buyers looking for a higher-end wireless gaming headset with ANC option, long battery profile, and private-label appearance options.",
    oem: "Recommended for color matching, logo discussion, packaging customization, user manual localization and market-specific accessory bundle planning."
  },
  "G940-wireless": {
    poster: {
      eyebrow: "Low-Latency Wireless",
      title: "G940",
      subtitle: "Futuristic hollowed design with RGB shelf impact.",
      callouts: ["20 ms listed latency", "Dual-driver audio"],
      footer: "Distinctive wireless gaming look"
    },
    hero: "A visually distinctive low-latency wireless model for buyers who want a futuristic gaming look without moving into a heavy premium product tier.",
    highlights: ["Dual-driver acoustic structure gives buyers a clearer upgrade point than ordinary single-driver wireless models", "Hollowed 3D exterior gives the headset a recognizable shelf and thumbnail appearance", "Detachable microphone supports gaming communication and cleaner daily-use presentation", "RGB accents help the model stand out in online stores and retail comparison visuals"],
    usecases: ["Entry-to-mid gaming headset programmes", "Online marketplace product lines", "Youth gaming and streaming bundles", "Regional distributor assortments"],
    technical: [["Connection direction", "2.4G wireless gaming use"], ["Driver", "35 mm + 16 mm dual unit"], ["Frequency response", "20 Hz - 20 kHz"], ["Latency", "20 ms listed"], ["Battery", "500 mAh"], ["Playback time", "Approx. 20 hours listed without lights; sample to confirm"], ["Charging time", "Confirm on selected 500 mAh sample"], ["Transmission distance", "10 meters"]],
    buyer: ["Distinct design for product-page differentiation", "Balanced wireless specification for mainstream channels", "Good model for colorway and packaging testing", "Easy to position as a value gaming wireless option"],
    fit: "Good for gaming channels that want a distinctive low-latency wireless look with a compact battery and strong visual differentiation.",
    oem: "Useful for channel-exclusive colorways, packaging sets, online listing images and entry-to-mid wireless gaming assortments."
  },
  "G942-wireless": {
    highlights: ["Abyss-light design language with clean gaming styling", "Plug-in microphone for clear team communication", "Large stainless-steel bar and anti-vibration single beam", "Single-headband structure with high-fidelity speaker setup"],
    technical: [["Driver", "40 mm"], ["Frequency response", "20 Hz - 20 kHz"], ["Latency", "20 ms listed"], ["Battery", "1000 mAh"], ["Playback time", "Approx. 50 hours without lights"], ["Charging time", "3 - 4 hours"], ["Transmission distance", "10 meters"]],
    fit: "Suitable for buyers who need a strong 2.4G wireless gaming model with a clean appearance and long battery narrative.",
    oem: "Can serve as a lead wireless item for private-label launch ranges and gaming accessory bundles."
  },
  "G923-wireless": {
    highlights: ["RGB dynamic running light for gaming shelf impact", "Aluminum fork arm with full-coverage earcups", "Plug-in microphone and single-headband structure", "High-fidelity speaker setup for immersive gameplay"],
    technical: [["Driver", "40 mm"], ["Frequency response", "20 Hz - 20 kHz"], ["Latency", "20 ms listed"], ["Battery", "1000 mAh"], ["Playback time", "Approx. 50 hours without lights"], ["Charging time", "3 - 4 hours"], ["Transmission distance", "10 meters"]],
    fit: "Good for distributors comparing wireless gaming headsets with RGB styling and strong visual appeal.",
    oem: "Recommended for private-label packaging, retail kit planning, and model comparison during sample selection."
  },
  "G920-wireless": {
    highlights: ["Black and red finish with red headband stitching", "Over-ear cushions and boom microphone", "2.4GHz USB receiver and USB-C adapter pictured", "Exact accessory set and target-device behavior to confirm on sample"],
    technical: [["Driver", "40 mm"], ["Frequency response", "20 Hz - 20 kHz"], ["Latency", "20 ms listed"], ["Battery", "1000 mAh"], ["Playback time", "Approx. 50 hours without lights"], ["Charging time", "3 - 4 hours"], ["Transmission distance", "10 meters"]],
    fit: "For gaming ranges that need a black and red wireless option. Check the selected receiver, microphone input and exact accessory set on your target devices.",
    oem: "Useful for regional channel bundles and branded packaging projects."
  },
  "G936-wireless": {
    highlights: ["RGB dynamic running light with clean wireless silhouette", "Plug-in microphone and stainless-steel support bar", "Lightweight simple design with extendable headband", "Balanced 40 mm speaker setup"],
    technical: [["Driver", "40 mm"], ["Frequency response", "20 Hz - 20 kHz"], ["Latency", "20 ms listed"], ["Battery", "800 mAh"], ["Playback time", "Approx. 40 hours without lights"], ["Charging time", "3 hours"], ["Transmission distance", "10 meters"]],
    fit: "Good for buyers wanting a simple RGB wireless gaming option with solid battery performance.",
    oem: "Recommended for color and packaging customization after sample confirmation."
  },
  "G939-wireless": {
    highlights: ["White finish with silver mesh earcups", "50mm driver listed in the latest supplied G939 specification", "2.4GHz USB receiver with a USB-C adapter pictured", "Over-ear cushions and flexible boom microphone"],
    technical: [["Connection", "2.4GHz USB receiver; not Bluetooth pairing"], ["Driver", "50 mm"], ["Frequency response", "20 Hz - 20 kHz"], ["Latency", "20 ms listed"], ["Battery", "1000 mAh"], ["Playback time", "Approx. 50 hours without lights"], ["Charging time", "3 - 4 hours"], ["Transmission distance", "10 meters"]],
    fit: "For gaming ranges that need a white wireless option. Confirm receiver compatibility, microphone input and the exact accessory set on the selected sample.",
    oem: "Can support private-label visual matching and channel-specific model selection."
  },
  "G927-wireless": {
    highlights: ["RGB accents with honeycomb-style earcups", "Rotating boom microphone", "Padded over-ear cushions and adjustable headband", "2.4GHz USB receiver and USB-C adapter pictured"],
    technical: [["Driver", "50 mm"], ["Frequency response", "20 Hz - 20 kHz"], ["Latency", "20 ms listed"], ["Battery", "1000 mAh"], ["Playback time", "Approx. 50 hours without lights"], ["Charging time", "3 - 4 hours"], ["Transmission distance", "10 meters"]],
    fit: "Good for buyers looking for a strong gaming visual with rotating mic and textured earcup design.",
    oem: "Recommended for branded gaming bundles, sample review, and market-specific color direction."
  },
  "G926-wireless": {
    highlights: ["RGB dynamic running light", "Plug-in microphone and stainless-steel support bar", "Metal mesh earcups with cool string design", "Wireless gaming direction for mainstream channels"],
    technical: [["Driver", "50 mm"], ["Frequency response", "20 Hz - 20 kHz"], ["Latency", "20 ms listed"], ["Battery", "1000 mAh"], ["Playback time", "Approx. 50 hours without lights"], ["Charging time", "3 - 4 hours"], ["Transmission distance", "10 meters"]],
    fit: "Suitable for mainstream wireless gaming assortments where RGB appearance and practical microphone design matter.",
    oem: "Good candidate for private-label packaging and entry-to-mid gaming channel ranges."
  },
  "G938-wireless": {
    highlights: ["RGB dynamic running light", "Aluminum fork arm and full-coverage earcups", "Detachable boom microphone and single-headband layout", "Tri-mode direction for 2.4G wireless, Bluetooth and wired use"],
    technical: [["Connection direction", "2.4G wireless / Bluetooth / wired use"], ["Chipset", "JL7018M"], ["Driver", "53 mm"], ["Impedance", "32 ohms"], ["Frequency response", "20 Hz - 20 kHz"], ["Sensitivity", "110 dB"], ["Latency", "20 ms listed"], ["Battery", "1000 mAh"], ["Playback time", "Approx. 50 hours without lights"], ["Standby time", "600 hours listed"], ["Charging time", "3 - 4 hours"], ["Transmission distance", "10 meters"], ["Microphone", "Detachable boom microphone"]],
    fit: "Good for channels that want a familiar gaming headset profile with wireless convenience and RGB styling.",
    oem: "Suitable for branded retail kits and model-by-model selection."
  },
  "G935-wireless": {
    highlights: ["Clean minimalist gaming design", "Plug-in microphone with built-in stainless-steel bar", "Lightweight structure with extendable headband", "Balanced 40 mm speaker setup"],
    technical: [["Driver", "40 mm"], ["Frequency response", "20 Hz - 20 kHz"], ["Latency", "20 ms listed"], ["Battery", "500 mAh"], ["Playback time", "Approx. 25 hours without lights"], ["Charging time", "2 hours"], ["Transmission distance", "10 meters"]],
    fit: "Suitable for buyers who prefer a cleaner wireless gaming style without an overly aggressive appearance.",
    oem: "Recommended for understated private-label gaming lines and channel-specific color matching."
  },
  "B7-bluetooth": {
    highlights: ["Zinc-alloy process with 180-degree rotation", "Over-ear design with premium rounded appearance", "Ergonomic headband structure for pressure-free wear", "Bluetooth and ANC options available for lifestyle audio lines"],
    technical: [["Bluetooth", "5.3 + EDR / ANC option"], ["Driver", "40 mm"], ["Frequency response", "20 Hz - 20 kHz"], ["Battery", "300 mAh / 500 mAh option"], ["Music time", "16 - 22 hours / 15 - 20 hours option"], ["Charging interface", "Type-C on ANC version"], ["Transmission distance", "10 meters"]],
    fit: "Good for lifestyle audio importers and retailers looking for a more premium over-ear Bluetooth option.",
    oem: "Suitable for color extension, packaging localization, and Bluetooth / ANC version selection."
  },
  "B9-bluetooth": {
    highlights: ["Rotatable headphone arms for portable use", "Skin-friendly over-ear cushions", "Ergonomic oval ear shell design", "Lightweight lifestyle Bluetooth use"],
    technical: [["Bluetooth", "5.3 + EDR"], ["Chipset", "JL"], ["Driver", "40 mm"], ["Impedance", "32 ohms"], ["Frequency response", "20 Hz - 20 kHz"], ["Sensitivity", "110 dB"], ["Rated power", "120 mW"], ["Battery", "300 mAh"], ["Music / call time", "16 - 22 hours"], ["Standby time", "300 hours"], ["Charging time", "2 hours"], ["Transmission distance", "10 meters"], ["SNR", "85 dB or lower"], ["Distortion", "1% listed"]],
    fit: "Suitable for consumer electronics channels looking for a simple, modern Bluetooth over-ear headphone.",
    oem: "Good for lifestyle colorways, packaging sets, and private-label product planning."
  },
  "B10-bluetooth": {
    highlights: ["Rotatable headphone arms and over-ear comfort", "Skin-friendly cushions with ergonomic oval ear shells", "Bluetooth ANC option available", "Clean appearance for retail audio assortments"],
    technical: [["Bluetooth", "5.3 + EDR / ANC option"], ["Driver", "40 mm"], ["Frequency response", "20 Hz - 20 kHz"], ["Battery", "301 mAh / 500 mAh option"], ["Music time", "16 - 22 hours / 20 - 30 hours option"], ["Charging interface", "Type-C on ANC version"], ["Transmission distance", "10 meters"]],
    fit: "Good for buyers building a clean Bluetooth headphone series with optional ANC.",
    oem: "Recommended for private-label lifestyle audio, color planning, and packaging customization."
  },
  "G946-new": {
    poster: {
      eyebrow: "RGB Lead Concept",
      title: "G946",
      subtitle: "High-impact gaming visual for catalogue covers and buyer sample review.",
      callouts: ["RGB hero lighting", "Boom microphone"],
      footer: "Specification sheet to confirm before sale"
    },
    hero: "A high-impact RGB gaming headset concept built for visual selling: strong lighting, oversized earcup presence and a gaming-first silhouette for catalogue covers, online listings and buyer sample review.",
    highlights: ["Large RGB visual area creates an immediate gaming identity for product thumbnails and display pages", "Over-ear structure and boom microphone make the product easy to understand for PC gaming buyers", "Multiple image angles are available for catalogue, marketplace and social media product presentation", "Strong flagship appearance supports private-label launch discussions before final specification confirmation"],
    usecases: ["Catalogue hero pages", "Gaming brand launch visuals", "Importer sample review", "Retail shelf concept presentation"],
    technical: [["Model role", "RGB gaming concept"], ["Microphone", "Boom microphone"], ["Application", "Gaming headset selection"], ["Visual assets", "Multiple product angles prepared"], ["Documentation", "Specification sheet to confirm before sale"]],
    buyer: ["Best used as a visual lead model", "Useful for checking market reaction before bulk planning", "Supports private-label appearance discussions", "Can anchor a gaming headset range presentation"],
    fit: "Suitable as a visual lead model for buyer discussions, new product selection and marketing concept review.",
    oem: "Use for branding concept review, appearance discussion, color direction, packaging planning and sample confirmation."
  },
  "G947-new": {
    highlights: ["New gaming headset visual direction", "Over-ear structure for gaming channels", "Clean model candidate for upcoming assortment planning", "Suitable for buyer sample review"],
    technical: [["Model role", "New design candidate"], ["Application", "Gaming headset selection"], ["Configuration", "To confirm by sample"], ["Documentation", "Specification sheet to confirm"]],
    fit: "Suitable for buyers looking for upcoming headset designs and visual alternatives.",
    oem: "Recommended for early-stage selection, color review, and branding feasibility discussion."
  },
  "G942-wired": {
    highlights: ["Abyss-light gaming appearance", "Plug-in microphone", "Large stainless-steel bar with anti-vibration single beam", "Single-headband wired RGB gaming structure"],
    technical: [["Interface", "3.5 mm + USB"], ["Microphone response", "50 - 16000 Hz"], ["Microphone sensitivity", "-45 dB ± 3 dB"], ["Microphone impedance", "≤2.3 KΩ"], ["Product size", "193*90*210 mm"], ["Packaging size", "210*110*230 mm"]],
    fit: "Suitable for wired RGB gaming shelves where visual impact and straightforward compatibility are important.",
    oem: "Good candidate for private-label wired gaming bundles and retail packaging customization."
  },
  "G935-wired": {
    highlights: ["RGB dynamic running light", "Plug-in microphone and plug-in main cable", "Built-in stainless-steel strip", "Lightweight minimalist design with 40 mm speaker setup"],
    technical: [["Interface", "3.5 mm + USB"], ["Microphone response", "50 - 16000 Hz"], ["Microphone sensitivity", "-45 dB ± 3 dB"], ["Microphone impedance", "≤2.3 KΩ"], ["Weight", "Approx. 190 g"]],
    fit: "Suitable for buyers seeking a light, clean wired RGB gaming headset.",
    oem: "Recommended for branded wired gaming lines and channel-exclusive packaging."
  },
  "G936-wired": {
    highlights: ["RGB dynamic running light", "Plug-in microphone", "Stainless-steel support bar", "Lightweight design with extendable headband"],
    technical: [["Interface", "3.5 mm + USB"], ["Microphone response", "50 - 16000 Hz"], ["Microphone sensitivity", "-45 dB ± 3 dB"], ["Microphone impedance", "≤2.3 KΩ"], ["Weight", "Approx. 191 g"]],
    fit: "Good for simple wired RGB gaming assortments with a cleaner appearance.",
    oem: "Suitable for private-label wired headset ranges and packaging localization."
  },
  "G939-wired": {
    highlights: ["RGB dynamic LED lighting", "Plug-in microphone", "Steel-wire support arm and cool string design", "Adjustable intelligent control"],
    technical: [["Interface", "3.5 mm + USB"], ["Microphone response", "50 - 16000 Hz"], ["Microphone sensitivity", "-45 dB ± 3 dB"], ["Microphone impedance", "≤2.3 KΩ"], ["Speaker setup", "50 mm high-fidelity speaker"]],
    fit: "Suitable for wired gaming channels seeking RGB styling with strong visual identity.",
    oem: "Good for private-label wired headset programmes and regional gaming accessory lines."
  },
  "G923-wired": {
    highlights: ["RGB dynamic running light", "Plug-in microphone", "Metal mesh earcup styling", "Single-headband structure with adjustable control"],
    technical: [["Interface", "3.5 mm + USB"], ["Microphone response", "50 - 16000 Hz"], ["Microphone sensitivity", "-45 dB ± 3 dB"], ["Microphone impedance", "≤2.4 KΩ"], ["Speaker setup", "50 mm high-fidelity speaker"]],
    fit: "Good for value gaming programmes needing RGB appearance and durable wired communication.",
    oem: "Recommended for retail bundles, packaging customization, and market-specific color planning."
  },
  "G941-wired": {
    highlights: ["Wired gaming visual candidate", "Over-ear gaming structure", "Boom microphone layout", "Product image set available for buyer review"],
    technical: [["Configuration", "To confirm"], ["Application", "Wired gaming headset selection"], ["Documentation", "Specification sheet to confirm"]],
    fit: "Suitable for buyers comparing wired gaming visual directions before final specification confirmation.",
    oem: "Use for early-stage model selection and branding feasibility discussion."
  },
  "G921-wired": {
    highlights: ["RGB dynamic running light", "Plug-in microphone", "Metal mesh earcups", "Single-headband design with adjustable control"],
    technical: [["Interface", "3.5 mm + USB"], ["Microphone response", "50 - 16000 Hz"], ["Microphone sensitivity", "-45 dB ± 3 dB"], ["Microphone impedance", "≤2.3 KΩ"], ["Speaker setup", "50 mm high-fidelity speaker"]],
    fit: "Suitable for wired gaming assortment expansion with RGB and metal-mesh visual cues.",
    oem: "Good for branded entry wired gaming selections and packaging projects."
  },
  "G919-wired": {
    highlights: ["RGB dynamic running light", "Plug-in microphone", "Stainless-steel support bar", "Single-headband design with adjustable control"],
    technical: [["Interface", "3.5 mm + USB"], ["Microphone response", "50 - 16000 Hz"], ["Microphone sensitivity", "-45 dB ± 3 dB"], ["Microphone impedance", "≤2.3 KΩ"], ["Speaker setup", "50 mm high-fidelity speaker"]],
    fit: "Good for wired gaming headset programmes that need RGB lighting and a direct communication setup.",
    oem: "Recommended for private-label wired gaming bundles and channel-specific packaging."
  },
  "G907-wired": {
    highlights: ["Cool gaming appearance", "Single-headband structure", "LED backlight", "Long-handle folding microphone"],
    technical: [["Interface", "3.5 mm + USB"], ["Microphone response", "50 - 16000 Hz"], ["Microphone sensitivity", "-45 dB ± 3 dB"], ["Microphone impedance", "≤2.3 KΩ"], ["Speaker setup", "50 mm high-fidelity speaker"]],
    fit: "Suitable for entry wired gaming ranges that need LED styling and simple communication features.",
    oem: "Good for promotional wired gaming assortments and private-label packaging."
  }
};

menuButton.addEventListener("click", () => {
  const isOpen = navigation.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(isOpen));
  menuButton.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
  document.body.classList.toggle("menu-open", isOpen);
});

navigation.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navigation.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Open menu");
    document.body.classList.remove("menu-open");
  });
});

document.querySelectorAll(".inquiry-pick").forEach((button) => {
  button.addEventListener("click", () => {
    setProductInterest(button.dataset.product);
    setSelectedFrom(`Homepage product card: ${button.dataset.product}`);
    document.querySelector("#rfq").scrollIntoView({ behavior: "smooth" });
    formStatus.textContent = `${button.dataset.product} selected for your inquiry.`;
  });
});

function getStoredSourceContext() {
  const current = {
    firstLandingPage: window.location.href,
    firstReferrer: document.referrer || "Direct / not available"
  };
  try {
    if (window.localStorage.getItem("talrivoAnalyticsConsent") !== "granted") return current;
    const stored = window.localStorage.getItem(sourceStorageKey);
    const parsed = stored ? JSON.parse(stored) : null;
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) return parsed;
  } catch (error) {
    return current;
  }
  return current;
}

function getUtmValue(name, storedSource) {
  const storedKey = name.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
  const params = new URLSearchParams(window.location.search);
  const hasCurrentCampaign = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"].some(key => params.has(key));
  return hasCurrentCampaign ? params.get(name) || "" : storedSource[storedKey] || "";
}

function setSelectedFrom(value) {
  if (sourceFields.selectedFrom) {
    sourceFields.selectedFrom.value = value;
  }
}

function populateSourceFields() {
  if (!form) return;
  const storedSource = getStoredSourceContext();
  const touch = storedSource.latestSourceTouch;
  const recorded = touch && typeof touch === "object" ? Date.parse(touch.recordedAt) : NaN;
  const age = Date.now() - recorded;
  const sourceKnown = touch && typeof touch === "object" && !Array.isArray(touch)
    && ["google", "bing", "chatgpt", "perplexity", "gemini", "copilot", "linkedin", "facebook", "youtube", "reddit", "other", "unknown"].includes(touch.channel)
    && ["tagged_link", "external_referrer"].includes(touch.evidence)
    && Number.isFinite(age) && age >= 0 && age <= 30 * 24 * 60 * 60 * 1000
    && typeof touch.landingPath === "string" && /^\/(?!\/)[^?#\s]{0,200}$/.test(touch.landingPath);
  const campaignSource = sourceKnown ? storedSource : {};
  const values = {
    observedSource: sourceKnown ? touch.channel : "unknown",
    sourceEvidence: sourceKnown ? touch.evidence : "unavailable",
    sourceRecordedAt: sourceKnown ? touch.recordedAt : "",
    sourceLandingPath: sourceKnown ? touch.landingPath : "",
    pageUrl: window.location.href,
    pageTitle: document.title,
    referrer: document.referrer || "Direct / not available",
    firstLandingPage: storedSource.firstLandingPage || window.location.href,
    firstReferrer: storedSource.firstReferrer || "Direct / not available",
    utmSource: getUtmValue("utm_source", campaignSource),
    utmMedium: getUtmValue("utm_medium", campaignSource),
    utmCampaign: getUtmValue("utm_campaign", campaignSource),
    utmTerm: getUtmValue("utm_term", campaignSource),
    utmContent: getUtmValue("utm_content", campaignSource)
  };
  Object.entries(values).forEach(([key, value]) => {
    if (sourceFields[key]) sourceFields[key].value = value;
  });
}

function setProductInterest(productName) {
  const existingOption = Array.from(productSelect.options).find((option) => option.value === productName);
  if (!existingOption) {
    const option = new Option(productName, productName);
    productSelect.add(option);
  }
  productSelect.value = productName;
}

function assetPath(product, image) {
  return `assets/catalog/${product.folder}/${image}`;
}

function detailKey(product) {
  return `${product.model}-${product.category}`;
}

function ensureProductDialogContent() {
  if (productDialogReady) return;
  productDialog.innerHTML = `
    <button class="dialog-close" id="dialog-close" type="button" aria-label="Close product details">&times;</button>
    <div class="dialog-layout">
      <div class="dialog-gallery">
        <section class="poster-panel hidden" id="dialog-poster" aria-label="Product poster preview">
          <div class="poster-copy">
            <span id="poster-eyebrow"></span>
            <h3 id="poster-title"></h3>
            <p id="poster-subtitle"></p>
          </div>
          <img class="poster-product" id="poster-image" alt="" width="1254" height="1254" loading="lazy" decoding="async">
          <div class="poster-callout poster-callout--left" id="poster-callout-left"></div>
          <div class="poster-callout poster-callout--right" id="poster-callout-right"></div>
          <div class="poster-footer" id="poster-footer"></div>
        </section>
        <img class="dialog-main-image" id="dialog-main-image" alt="" width="1400" height="953" loading="lazy" decoding="async">
        <div class="thumbnail-list" id="thumbnail-list"></div>
      </div>
      <div class="dialog-information">
        <span class="series" id="dialog-series"></span>
        <h2 id="dialog-title"></h2>
        <p class="model-ref" id="dialog-model"></p>
        <p id="dialog-summary"></p>
        <div class="detail-block detail-block--hero" id="dialog-hero-block">
          <h3>Model overview</h3>
          <p id="dialog-hero"></p>
        </div>
        <div class="detail-block" id="dialog-highlights-block">
          <h3>Main review points</h3>
          <ul class="detail-list" id="dialog-highlights"></ul>
        </div>
        <div class="detail-block" id="dialog-usecases-block">
          <h3>Channel fit</h3>
          <ul class="detail-list detail-list--compact" id="dialog-usecases"></ul>
        </div>
        <ul id="dialog-specs"></ul>
        <div class="detail-block" id="dialog-technical-block">
          <h3>Specification notes</h3>
          <dl class="spec-table" id="dialog-technical"></dl>
        </div>
        <div class="detail-block" id="dialog-buyer-block">
          <h3>Buyer value</h3>
          <ul class="detail-list detail-list--compact" id="dialog-buyer"></ul>
        </div>
        <div class="detail-block" id="dialog-fit-block">
          <h3>Sample fit</h3>
          <p id="dialog-fit"></p>
        </div>
        <div class="detail-block" id="dialog-oem-block">
          <h3>Branding notes</h3>
          <p id="dialog-oem"></p>
        </div>
        <section class="video-panel hidden" id="dialog-video-block">
          <h3>Video reference</h3>
          <iframe id="dialog-video" title="Product video reference" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="encrypted-media; picture-in-picture" allowfullscreen style="display:block;width:100%;aspect-ratio:16/9;border:0"></iframe>
        </section>
        <button class="button primary dialog-inquiry" id="dialog-inquiry" type="button">Contact About This Model</button>
      </div>
    </div>
  `;
  dialogMainImage = productDialog.querySelector("#dialog-main-image");
  thumbnailList = productDialog.querySelector("#thumbnail-list");
  dialogVideo = productDialog.querySelector("#dialog-video");
  videoPanel = productDialog.querySelector("#dialog-video-block");
  dialogHighlights = productDialog.querySelector("#dialog-highlights");
  dialogTechnical = productDialog.querySelector("#dialog-technical");
  dialogFit = productDialog.querySelector("#dialog-fit");
  dialogOem = productDialog.querySelector("#dialog-oem");
  dialogHero = productDialog.querySelector("#dialog-hero");
  dialogUsecases = productDialog.querySelector("#dialog-usecases");
  dialogBuyer = productDialog.querySelector("#dialog-buyer");
  dialogPoster = productDialog.querySelector("#dialog-poster");
  posterEyebrow = productDialog.querySelector("#poster-eyebrow");
  posterTitle = productDialog.querySelector("#poster-title");
  posterSubtitle = productDialog.querySelector("#poster-subtitle");
  posterImage = productDialog.querySelector("#poster-image");
  posterCalloutLeft = productDialog.querySelector("#poster-callout-left");
  posterCalloutRight = productDialog.querySelector("#poster-callout-right");
  posterFooter = productDialog.querySelector("#poster-footer");
  productDialogReady = true;
}

function renderDetailBlock(block, content, renderer) {
  const hasContent = Array.isArray(content) ? content.length > 0 : Boolean(content);
  block.classList.toggle("hidden", !hasContent);
  if (hasContent) renderer();
}

function renderPoster(product, poster) {
  dialogPoster.classList.toggle("hidden", !poster);
  if (!poster) return;
  posterEyebrow.textContent = poster.eyebrow;
  posterTitle.textContent = poster.title;
  posterSubtitle.textContent = poster.subtitle;
  posterImage.removeAttribute("src");
  posterImage.alt = "";
  posterImage.hidden = true;
  posterCalloutLeft.textContent = poster.callouts[0];
  posterCalloutRight.textContent = poster.callouts[1];
  posterFooter.textContent = poster.footer;
}

function matchesCatalogueFilter(product, filter) {
  if (filter === "gaming") return product.category === "wireless" || product.category === "wired";
  return filter === "all" || product.category === filter;
}

function renderCatalogue(filter = "gaming") {
  const displayed = catalogue.filter((product) => matchesCatalogueFilter(product, filter));
  catalogueCount.textContent = `${displayed.length} models`;
  if (!catalogueGrid.childElementCount) {
    catalogueGrid.innerHTML = catalogue.map((product, index) => `
      <${product.page ? 'a' : 'button'} class="catalogue-card" ${product.page ? `href="${product.page}"` : 'type="button"'} data-product-index="${index}" data-product-category="${product.category}" aria-label="View ${product.cardTitle || product.name}, reference ${product.model}">
        <img class="catalogue-card-image" src="${product.thumbnail || assetPath(product, product.images[0])}" alt="" loading="lazy" decoding="async" fetchpriority="low">
        <span class="catalogue-card-copy">
          <span class="series">${product.label}</span>
          <h3>${product.cardTitle || product.name}</h3>
          <span class="catalogue-meta">${product.cardDetail ? `<span>${product.cardDetail}</span>` : ""}${product.video ? '<span class="video-ready">Video</span>' : ""}</span>
          <span class="catalogue-action">View product</span>
        </span>
      </${product.page ? 'a' : 'button'}>
    `).join("");
    catalogueGrid.addEventListener("click", (event) => {
      const card = event.target.closest(".catalogue-card");
      if (!card || card.tagName === "A") return;
      openProductDialog(catalogue[Number(card.dataset.productIndex)]);
    });
  }
  catalogueGrid.querySelectorAll(".catalogue-card").forEach((card) => {
    const product = catalogue[Number(card.dataset.productIndex)];
    card.hidden = !matchesCatalogueFilter(product, filter);
  });
}

function openProductDialog(product) {
  ensureProductDialogContent();
  selectedCatalogueProduct = product;
  productDialog.hidden = false;
  productDialog.setAttribute("aria-hidden", "false");
  const details = product.details || detailLibrary[detailKey(product)] || {};
  productDialog.querySelector("#dialog-series").textContent = product.label;
  productDialog.querySelector("#dialog-title").textContent = product.name;
  productDialog.querySelector("#dialog-model").textContent = `Reference model: ${product.model}`;
  productDialog.querySelector("#dialog-summary").textContent = product.summary;
  productDialog.querySelector("#dialog-specs").innerHTML = product.specs.map((spec) => `<li>${spec}</li>`).join("");
  renderPoster(product, details.poster);
  renderDetailBlock(productDialog.querySelector("#dialog-hero-block"), details.hero, () => {
    dialogHero.textContent = details.hero;
  });
  renderDetailBlock(productDialog.querySelector("#dialog-highlights-block"), details.highlights, () => {
    dialogHighlights.innerHTML = details.highlights.map((item) => `<li>${item}</li>`).join("");
  });
  renderDetailBlock(productDialog.querySelector("#dialog-usecases-block"), details.usecases, () => {
    dialogUsecases.innerHTML = details.usecases.map((item) => `<li>${item}</li>`).join("");
  });
  renderDetailBlock(productDialog.querySelector("#dialog-technical-block"), details.technical, () => {
    dialogTechnical.innerHTML = details.technical.map(([term, value]) => `<div><dt>${term}</dt><dd>${value}</dd></div>`).join("");
  });
  renderDetailBlock(productDialog.querySelector("#dialog-buyer-block"), details.buyer, () => {
    dialogBuyer.innerHTML = details.buyer.map((item) => `<li>${item}</li>`).join("");
  });
  renderDetailBlock(productDialog.querySelector("#dialog-fit-block"), details.fit, () => {
    dialogFit.textContent = details.fit;
  });
  renderDetailBlock(productDialog.querySelector("#dialog-oem-block"), details.oem, () => {
    dialogOem.textContent = details.oem;
  });
  dialogMainImage.src = assetPath(product, product.images[0]);
  dialogMainImage.alt = `${product.model} ${product.name}`;
  thumbnailList.innerHTML = product.images.map((image, index) => `
    <button class="${index === 0 ? "active" : ""}" type="button" data-image="${image}" aria-label="View product image ${index + 1}">
      <img src="${assetPath(product, image)}" alt="">
    </button>
  `).join("");
  thumbnailList.querySelectorAll("button").forEach((button) => {
    button.addEventListener("click", () => {
      thumbnailList.querySelectorAll("button").forEach((item) => item.classList.remove("active"));
      button.classList.add("active");
      dialogMainImage.src = assetPath(product, button.dataset.image);
    });
  });
  if (product.video) {
    dialogVideo.src = product.video;
    dialogVideo.classList.add("available");
    videoPanel.classList.remove("hidden");
  } else {
    dialogVideo.removeAttribute("src");
    dialogVideo.classList.remove("available");
    videoPanel.classList.add("hidden");
  }
  productDialog.showModal();
}

function closeProductDialog() {
  if (dialogVideo) {
    dialogVideo.removeAttribute("src");
  }
  if (productDialog.open) productDialog.close();
  productDialog.hidden = true;
  productDialog.setAttribute("aria-hidden", "true");
}

productDialog.addEventListener("close", () => {
  if (productDialog.open) return;
  if (dialogVideo) {
    dialogVideo.removeAttribute("src");
  }
  productDialog.hidden = true;
  productDialog.setAttribute("aria-hidden", "true");
});

productDialog.addEventListener("click", (event) => {
  if (event.target.closest("#dialog-close")) {
    closeProductDialog();
    return;
  }
  if (!event.target.closest("#dialog-inquiry") || !selectedCatalogueProduct) return;
  const productName = `${selectedCatalogueProduct.model} ${selectedCatalogueProduct.name}`;
  setProductInterest(productName);
  setSelectedFrom(`Catalogue dialog: ${selectedCatalogueProduct.model} ${selectedCatalogueProduct.name}`);
  const message = form.querySelector('textarea[name="message"]');
  if (!message.value.trim() || message.value === catalogueInquiryMessage) {
    catalogueInquiryMessage = `Please provide specifications, quantity range and available branding options for reference model ${selectedCatalogueProduct.model} (${selectedCatalogueProduct.name}).`;
    message.value = catalogueInquiryMessage;
  }
  closeProductDialog();
  document.querySelector("#rfq").scrollIntoView({ behavior: "smooth" });
  formStatus.textContent = `${selectedCatalogueProduct.model} added to your inquiry request.`;
});

catalogueTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    catalogueTabs.forEach((item) => {
      item.classList.remove("active");
      item.setAttribute("aria-selected", "false");
    });
    tab.classList.add("active");
    tab.setAttribute("aria-selected", "true");
    renderCatalogue(tab.dataset.catalogueFilter);
  });
});

wechatTriggers.forEach((button) => {
  button.addEventListener("click", () => {
    wechatDialog.showModal();
  });
});

wechatClose.addEventListener("click", () => {
  wechatDialog.close();
});

wechatDialog.addEventListener("click", (event) => {
  if (event.target === wechatDialog) {
    wechatDialog.close();
  }
});

const trackInquirySuccess = (fields, location) => {
  const payload = {
    event: "rfq_form_submit_success",
    form_location: location,
    form_version: fields.get("form_version") || "",
    product_interest: fields.get("product") || "",
    buyer_type: fields.get("buyer_type") || "",
    sales_channel: fields.get("channel") || "",
    market: fields.get("market") || "",
    quantity_stage: fields.get("quantity") || "",
    project_timing: fields.get("timeline") || "",
    branding_needs: fields.get("branding") || "",
    selected_from: fields.get("selected_from") || "",
    utm_source: fields.get("utm_source") || "",
    utm_medium: fields.get("utm_medium") || "",
    utm_campaign: fields.get("utm_campaign") || ""
  };

  if (typeof window.gtag === "function") {
    window.gtag("event", "generate_lead", {
      method: "homepage_rfq_form",
      form_location: payload.form_location,
      form_version: payload.form_version,
      product_interest: payload.product_interest,
      buyer_type: payload.buyer_type,
      sales_channel: payload.sales_channel,
      market: payload.market,
      quantity_stage: payload.quantity_stage,
      project_timing: payload.project_timing,
      branding_needs: payload.branding_needs,
      selected_from: payload.selected_from
    });
  }
  window.dispatchEvent(new CustomEvent("talrivo:rfq-submit-success", { detail: payload }));
};

let inquirySubmitting = false;
form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (inquirySubmitting) return;
  populateSourceFields();
  const fields = new FormData(form);
  const valueOrFallback = (field, fallback = "Not specified") => fields.get(field) || fallback;
  formStatus.classList.remove("success", "error");
  const subject = `TALRIVO RFQ - ${valueOrFallback("product")} - ${valueOrFallback("company", "Company not specified")}`;
  const message = [
    "Hello TALRIVO,",
    "",
    "I would like to request product information.",
    "",
    `Name: ${fields.get("name")}`,
    `Business email: ${fields.get("email")}`,
    `Company: ${valueOrFallback("company")}`,
    `Market / country: ${valueOrFallback("market")}`,
    `Buyer type: ${valueOrFallback("buyer_type")}`,
    `Sales channel: ${valueOrFallback("channel")}`,
    `Product interest: ${valueOrFallback("product")}`,
    `Estimated order quantity or stage: ${valueOrFallback("quantity")}`,
    `Project timeline: ${fields.get("timeline") || "Not specified"}`,
    `Branding needs: ${fields.get("branding") || "Not specified"}`,
    "",
    "Requirements:",
    valueOrFallback("message"),
    "",
    "Source context:",
    `Submitted from: ${fields.get("page_url") || "Not available"}`,
    `Page title: ${fields.get("page_title") || "Not available"}`,
    `Selected from: ${fields.get("selected_from") || "Manual form selection"}`,
    `First landing page: ${fields.get("first_landing_page") || "Not available"}`,
    `Referrer: ${fields.get("referrer") || "Direct / not available"}`,
    `First referrer: ${fields.get("first_referrer") || "Direct / not available"}`,
    `Last observed source hint (30-day window): ${fields.get("observed_source") || "unknown"}`,
    `Source evidence (not verified influence): ${fields.get("source_evidence") || "unavailable"}`,
    `Source hint recorded at: ${fields.get("source_recorded_at") || "Not available"}`,
    `Source hint landing path: ${fields.get("source_landing_path") || "Not available"}`,
    `How the buyer found TALRIVO (self-reported): ${fields.get("discovery_source") || "Not provided"}`,
    `UTM source: ${fields.get("utm_source") || "Not set"}`,
    `UTM medium: ${fields.get("utm_medium") || "Not set"}`,
    `UTM campaign: ${fields.get("utm_campaign") || "Not set"}`,
    `UTM term: ${fields.get("utm_term") || "Not set"}`,
    `UTM content: ${fields.get("utm_content") || "Not set"}`,
    `Form version: ${valueOrFallback("form_version")}`
  ].join("\n");
  const web3formsKey = form.dataset.web3formsKey.trim();

  if (web3formsKey) {
    fields.set("access_key", web3formsKey);
    fields.set("subject", subject);
    fields.set("from_name", "TALRIVO Website Inquiry");
    fields.set("message", message);
    inquirySubmitting = true;
    const submitButton = form.querySelector('button[type="submit"]');
    submitButton.disabled = true;
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 30000);
    formStatus.textContent = "Sending your inquiry...";
    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        body: fields,
        signal: controller.signal
      });
      const result = await response.json();
      if (!response.ok || result.success !== true) throw new Error("Submission not confirmed");
      form.reset();
      formStatus.classList.add("success");
      formStatus.textContent = "Your inquiry has been accepted for delivery. TALRIVO will reply by business email. For urgent sample discussion, you can also scan the WeChat QR code below.";
      try { trackInquirySuccess(fields, "home_rfq"); } catch (trackingError) {
        // Analytics errors must not turn an accepted inquiry into a failed submission.
      }
      return;
    } catch (error) {
      formStatus.classList.add("error");
      formStatus.textContent = `We could not confirm submission. Your details are still here. The message may have reached us; please check your email before retrying, or contact ${mailbox}.`;
      return;
    } finally {
      window.clearTimeout(timeout);
      inquirySubmitting = false;
      submitButton.disabled = false;
    }
  }

  const emailLink = `mailto:${mailbox}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;

  formStatus.textContent = `Your email draft is ready. If no mail window opens, email ${mailbox} directly.`;
  window.location.href = emailLink;
});


if (contactDock) {
  let lastScrollY = window.scrollY;
  window.addEventListener("scroll", () => {
    const currentScrollY = window.scrollY;
    if (window.matchMedia("(max-width: 620px)").matches && currentScrollY > 360 && currentScrollY > lastScrollY) {
      contactDock.classList.add("is-hidden");
    } else {
      contactDock.classList.remove("is-hidden");
    }
    lastScrollY = currentScrollY;
  }, { passive: true });
}

populateSourceFields();
renderCatalogue("gaming");
