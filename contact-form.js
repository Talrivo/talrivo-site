const contactForm = document.querySelector("#inquiry-form");

if (contactForm) {
  const status = document.querySelector("#form-status");
  const submitButton = contactForm.querySelector('button[type="submit"]');
  const pageUrl = document.querySelector("#contact-page-url");
  const pageTitle = document.querySelector("#contact-page-title");
  const referrer = document.querySelector("#contact-referrer");
  const firstLandingPage = document.querySelector("#contact-first-landing-page");
  const firstReferrer = document.querySelector("#contact-first-referrer");
  const observedSource = document.querySelector("#contact-observed-source");
  const sourceEvidence = document.querySelector("#contact-source-evidence");
  const sourceRecordedAt = document.querySelector("#contact-source-recorded-at");
  const sourceLandingPath = document.querySelector("#contact-source-landing-path");
  const utmSource = document.querySelector("#contact-utm-source");
  const utmMedium = document.querySelector("#contact-utm-medium");
  const utmCampaign = document.querySelector("#contact-utm-campaign");
  const utmTerm = document.querySelector("#contact-utm-term");
  const utmContent = document.querySelector("#contact-utm-content");
  const selectedFrom = document.querySelector("#contact-selected-from");
  const productInterest = contactForm.querySelector('select[name="product"]');
  const inquiryType = document.querySelector("#contact-inquiry-type");
  const params = new URLSearchParams(window.location.search);
  const productReference = document.querySelector("#contact-product-reference");
  const referenceNote = document.querySelector("#contact-reference-note");
  const inquiryReferences = {
    "ha01-spare": {
      type: "battery-quote", products: ["ha01"], intent: "rfq",
      title: "HA01 earcup battery and spare parts",
      prompt: "Please quote HA01 and its 500 mAh earcup battery separately. Who can replace it and what tools are needed?",
      url: "https://talrivo.com/insights/headphones-earbuds-battery-replacement/#ha01"
    },
    "tws057-spare": {
      type: "battery-quote", products: ["tws-tws057"], intent: "rfq",
      title: "TWS057 charging case battery and spare parts",
      prompt: "Please quote TWS057 and its 300 mAh case battery separately. Can you share the user replacement instructions?",
      url: "https://talrivo.com/insights/headphones-earbuds-battery-replacement/#tws057"
    },
    "tws-playback": {
      type: "tws-check", products: ["tws-tws042s", "tws-tws057"], intent: "sample",
      title: "Single-charge playback and charging checks",
      prompt: "Please confirm sample cost, separate left and right charging checks and playback time with ANC on and off.",
      url: "https://talrivo.com/insights/compare-tws-earbuds-private-label-sampling/#runtime"
    },
    "tws-batch": {
      type: "tws-check", products: ["tws-earbuds"], intent: "rfq",
      title: "Pre-shipment TWS charging inspection",
      prompt: "Please quote the order and list inspection costs, carton sampling, left and right readings and retest terms separately.",
      url: "https://talrivo.com/insights/compare-tws-earbuds-private-label-sampling/#batch-check"
    },
    "tws-trial": {
      type: "tws-quote", product: "tws-earbuds",
      title: "1,000-set TWS trial",
      url: "https://talrivo.com/insights/first-tws-earbuds-order/"
    },
    "earclip09s-trial": {
      type: "tws-quote", product: "earclip09s",
      title: "1,000-set Earclip09S trial",
      url: "https://talrivo.com/insights/open-ear-tws-earbuds-private-label-buyers/"
    },
    "tws-compare": {
      type: "tws-quote", product: "tws-earbuds",
      title: "Compare a 1,000-set trial and a larger 2,000-set order for one TWS model",
      url: "https://talrivo.com/insights/first-tws-earbuds-order/"
    },
    "single-trial": {type: "model-trial", product: "gaming-headsets", title: "1,000 gaming headsets, one model", url: "https://talrivo.com/gaming-headsets/"},
    "first-models": {title: "First order: 3 models in one shared color, 1,000 units each", type: "guide", url: "https://talrivo.com/audio-products-for-distributors/#assortment-checks", prompt: "List three models, one shared color and your destination."},
    "first-colors": {title: "First order: 1 model in three colors, 1,000 units per color", type: "guide", url: "https://talrivo.com/audio-products-for-distributors/#assortment-checks", prompt: "List one model, three colors and your destination."},
    "model-shortlist": {
      title: "Wireless gaming headset sample shortlist",
      url: "https://talrivo.com/product-comparison/#quick-shortlist",
      type: "guide",
      prompt: "Tell us your target devices, destination market and which differences you want to compare on samples."
    },
    "sample-evaluation-guide": {"title": "Gaming headset sample evaluation checklist", "url": "https://talrivo.com/insights/evaluate-gaming-headset-sample-before-bulk-order/", "type": "guide", "prompt": "Tell us the sample model, target device and which check or packing-list item needs clarification."},
    "receiver-setup-guide": {"title": "USB-A and USB-C gaming headset receiver guide", "url": "https://talrivo.com/insights/choose-2-4g-wireless-gaming-headset/", "type": "guide", "prompt": "Tell us the headset and receiver model, host device, port or adapter and whether the question concerns playback or microphone input."},
    "connection-comparison-guide": {"title": "2.4GHz versus Bluetooth gaming headset comparison", "url": "https://talrivo.com/insights/2-4g-vs-bluetooth-gaming-headsets-importers/", "type": "guide", "prompt": "List your devices and USB ports. Should calls interrupt or mix with game audio? For a quote, include quantity and ask which receiver and adapters are included."},
    "g946-compare-packages": {
      title: "G946 price comparison with and without the dock",
      url: "https://talrivo.com/gaming-headsets/g946-rgb/#sample-configuration",
      type: "configuration",
      prompt: "We’ll quote both options separately at the same quantity. Enter one order quantity, your destination and packaging needs."
    },
    "g946-headset-only": {
      title: "G946 Headset Only",
      url: "https://talrivo.com/gaming-headsets/g946-rgb/#sample-configuration",
      type: "configuration",
      prompt: "Charging dock not included. Confirm the receiver, remaining accessories, sample availability and terms."
    },
    "g946-wireless-charging-dock": {
      title: "G946 with Wireless Charging Dock",
      url: "https://talrivo.com/gaming-headsets/g946-rgb/#sample-configuration",
      type: "configuration",
      prompt: "Same G946 headset plus a wireless charging dock. Confirm the dock power input, charging time, remaining accessories, sample availability and terms."
    },
    "g946-style": {
      title: "G946 fashion-to-gaming style concept",
      url: "https://www.youtube.com/shorts/PGj_ESVdFgA"
    },
    "g935-assembly": {
      title: "G935 assembly and finishing process",
      url: "https://youtu.be/1KQfLCmMhE4"
    },
    "gaming-headset-battery-life-test": {
      title: "How to Test Wireless Gaming Headset Battery Life",
      url: "https://talrivo.com/insights/gaming-headset-battery-life-test/",
      type: "guide",
      prompt: "Tell us the model, connection, lighting and microphone settings you want to compare."
    },
    "gaming-headset-driver-size": {
      title: "40mm vs 50mm vs 53mm Gaming Headset Drivers",
      url: "https://talrivo.com/insights/gaming-headset-driver-size/",
      type: "guide",
      prompt: "Tell us the two models, the platform and the sounds your customers need to hear clearly."
    },
    "gaming-headset-hinge-durability": {
      title: "Gaming Headset Hinge Cracks: What to Check",
      url: "https://talrivo.com/insights/gaming-headset-hinge-durability/",
      type: "guide",
      prompt: "Tell us the model, the part that moves and what happens during normal use."
    },
    "gaming-headset-returns": {
      title: "Gaming Headset Returns: How to Check a Reported Fault",
      url: "https://talrivo.com/insights/gaming-headset-returns/",
      type: "guide",
      prompt: "Tell us the model, device and steps that triggered the issue. Leave out customer names and contact details."
    },
    "usb-connection-guide": {
      title: "Gaming headset USB audio or lighting guide",
      url: "https://talrivo.com/insights/gaming-headset-usb-audio-or-lighting/",
      type: "guide"
    },
    "mic-comparison-guide": {
      title: "Gaming headset microphone sample comparison",
      url: "https://talrivo.com/insights/gaming-headset-microphone-performance/",
      type: "guide",
      prompt: "Tell us the headset model, device, connection mode and what you hear in the recording. If you have not tested it yet, just describe your question."
    },
    "packing-checklist": {
      title: "Gaming headset packaging and accessories checklist",
      url: "https://talrivo.com/insights/gaming-headset-packaging-accessories-checklist/",
      type: "guide",
      prompt: "Tell us the model or photo and which receiver, cable, microphone or other item you want to confirm. An approved packing list is not needed to ask a question."
    },
    "import-documents-guide": {
      title: "Gaming headset import documents checklist",
      url: "https://talrivo.com/insights/gaming-headset-import-documents-checklist/",
      type: "guide",
      prompt: "Tell us the model or photo, connection mode, destination market and document number you want to check. A finished RFQ is not needed to ask."
    },
    "private-label-range": {
      title: "Private-label gaming headsets and audio range",
      url: "https://talrivo.com/private-label-audio-products/",
      type: "guide",
      prompt: "Tell us your target devices, market and what you want to change: logo, colors, packaging, accessories or functions. Finished artwork is not needed to ask."
    },
    "rfq-template": {
      title: "Gaming headset RFQ template",
      url: "https://talrivo.com/rfq-guide/",
      type: "guide",
      prompt: "Add the model or headset type, target devices, market, quantity range and sample timing you already know. Leave anything undecided as a question."
    },
    "oem-supplier-checklist": {
      title: "OEM gaming headset supplier checklist",
      url: "https://talrivo.com/insights/oem-gaming-headset-supplier-checklist/",
      type: "guide",
      prompt: "Tell us the model or product link, target country and which supplier detail is missing. A complete RFQ is not needed to ask."
    },
    "oem-customization": {
      title: "Gaming headset logo and packaging customization",
      url: "https://talrivo.com/oem-odm/",
      type: "guide",
      prompt: "Tell us the model or product link, target market and one change you want to review. Finished artwork is not needed for a first question."
    },
    "g938-phone-setup": {
      title: "G938 phone setup and controls",
      url: "https://youtu.be/AKqT0fzuqW8"
    },
    "hk-headsets-2026": {
      title: "Hong Kong 2026 gaming headset display",
      url: "https://youtu.be/SLcAr-jqdUs"
    }
  };
  const referenceKey = params.get("reference");
  const selectedReference = Object.hasOwn(inquiryReferences, referenceKey) ? inquiryReferences[referenceKey] : null;
  const sourceStorageKey = "talrivoInquirySource";
  const productSelections = {
    "dock-headset": "Magnetic Charging Dock Headset Preview",
    "identify-headset": "Gaming Headset - Model Not Yet Identified",
    "gaming-headsets": "Gaming Headset Collection",
    "wireless-gaming-headsets": "Wireless Gaming Headset Series",
    "wired-gaming-headsets": "Wired RGB Gaming Headset Series",
    "g942-wireless": "G942 2.4G Wireless Gaming Headset",
    "g923-wireless": "G923 Wireless Gaming Headset",
    "g920-wireless": "G920 Wireless Gaming Headset",
    "g939-wireless": "G939 Wireless Gaming Headset",
    "g927-wireless": "G927 Wireless Gaming Headset",
    "g921-wireless": "G921 Wireless Gaming Headset",
    "g919-wireless": "G919 Wireless Gaming Headset",
    "g942-wired": "G942 RGB Wired Gaming Headset",
    "g935-wired": "G935 RGB Wired Gaming Headset",
    "g936-wired": "G936 RGB Wired Gaming Headset",
    "g939-wired": "G939 RGB Wired Gaming Headset",
    "g923-wired": "G923 RGB Wired Gaming Headset",
    "g941-wired": "G941 Wired Gaming Visual Candidate",
    "g920-wired": "G920 Wired Gaming Headset",
    "g926-wired": "G926 Wired Gaming Headset",
    "g927-wired": "G927 Wired Gaming Headset",
    "g938-wired": "G938 Wired Gaming Headset",
    "g921-wired": "G921 Wired Gaming Headset",
    "g919-wired": "G919 Wired Gaming Headset",
    "g909-wired": "G909 Wired Gaming Headset",
    "tws-tws042s": "TWS042S ANC True Wireless Earbuds",
    "tws-tws057": "TWS057 ANC True Wireless Earbuds",
    "tws-tws029": "TWS029 True Wireless Earbuds",
    "tws-tws035": "TWS035 ANC True Wireless Earbuds",
    "tws-tws031": "TWS031 ANC True Wireless Earbuds",
    "tws-tws040": "TWS040 ANC True Wireless Earbuds",
    "tws-tws044": "TWS044 ANC True Wireless Earbuds",
    "tws-tws008": "TWS008 ANC True Wireless Earbuds",
    "tws-tws052": "TWS052 ANC True Wireless Earbuds",
    "tws-twsz10": "TWSZ10 ANC True Wireless Earbuds",
    "tws-tws059": "TWS059 ANC True Wireless Earbuds",
    "tws-tws007": "TWS007 True Wireless Earbuds",
    "tws-tws005": "TWS005 True Wireless Earbuds",
    "tws-tws002": "TWS002 True Wireless Earbuds",
    "tws-ows-103": "OWS103 Open-Ear Wireless Earbuds",
    "tws-tws012": "TWS012 True Wireless Earbuds",
    "tws-tws013": "TWS013 ANC / Basic True Wireless Earbuds",
    "tws-tws070": "TWS070 ANC True Wireless Earbuds",
    "tws-bch-002": "BCH002 Bone Conduction Headphones",
    "G942-wired": "G942 RGB Wired Gaming Headset",
    "G935-wired": "G935 RGB Wired Gaming Headset",
    "bluetooth-headphones": "Bluetooth Headphones",
    "bluetooth-speakers": "Bluetooth Speakers",
    "tws-earbuds": "TWS & Open-Ear Earbuds",
    "type-c-earphones": "Type-C Earphones",
    "audio-products": "Custom Audio Project",
    "g938-g941": "G938 / G941 Gaming Headset Comparison",
    g941: "G941 Tri-Mode ANC Gaming Headset",
    g940: "G940 Low-Latency Wireless Gaming Headset",
    g946: "G946 Tri-Mode RGB Gaming Headset",
    g938: "G938 Wireless Gaming Headset",
    g935: "G935 Wireless Gaming Headset",
    g936: "G936 Lightweight Gaming Headset",
    g926: "G926 Wireless Gaming Headset",
    g947: "G947 Tri-Mode Gaming Headset",
    ha01: "HA01 Hybrid ANC Headphones with Removable Battery",
    bt03: "BT03 Lightweight Bluetooth Headphones",
    kd001: "KD001 Kids’ Foldable Bluetooth Headphones",
    t07: "T07 Open-Ear Hook Earbuds",
    b7: "B7 Bluetooth Over-Ear Headphone",
    b9: "B9 Bluetooth Over-Ear Headphone",
    b10: "B10 Bluetooth Over-Ear Headphone",
    bh101: "BH-101 Portable Bluetooth Speaker",
    tws044f: "TWS044F Earbuds",
    earclip09s: "Earclip09S Open-Ear TWS Earbuds",
    tc1: "TC-1 Type-C Earphone",
    "custom-audio": "Custom Audio Project"
  };
  const inquirySelections = {
    "model-code": "Model comparison",
    "oem-odm": "OEM / private-label project",
    sample: "Sample request",
    oem: "OEM / private-label project",
    rfq: "Quotation request",
    compare: "Model comparison",
    packaging: "Packaging / artwork discussion",
    documents: "Product document question",
    "quick-question": "Quick product question"
  };
  const trackInquirySuccess = (fields, location) => {
    const payload = {
      event: "rfq_form_submit_success",
      form_location: location,
      form_version: fields.get("form_version") || "",
      product_interest: fields.get("product") || "",
      inquiry_type: fields.get("inquiry_type") || "",
      buyer_type: fields.get("buyer_type") || "",
      sales_channel: fields.get("channel") || "",
      market: fields.get("market") || "",
      quantity_stage: fields.get("quantity") || "",
      project_timing: fields.get("timeline") || "",
      selected_from: fields.get("selected_from") || "",
      utm_source: fields.get("utm_source") || "",
      utm_medium: fields.get("utm_medium") || "",
      utm_campaign: fields.get("utm_campaign") || ""
    };

    if (typeof window.gtag === "function") {
      window.gtag("event", "generate_lead", {
        method: "contact_rfq_form",
        form_location: payload.form_location,
        form_version: payload.form_version,
        product_interest: payload.product_interest,
        inquiry_type: payload.inquiry_type,
        buyer_type: payload.buyer_type,
        sales_channel: payload.sales_channel,
        market: payload.market,
        quantity_stage: payload.quantity_stage,
        project_timing: payload.project_timing,
        selected_from: payload.selected_from
      });
    }
    window.dispatchEvent(new CustomEvent("talrivo:rfq-submit-success", { detail: payload }));
  };

  const productKey = params.get("product");
  const inquiryKey = params.get("inquiry");
  const knownProduct = Object.hasOwn(productSelections, productKey) ? productSelections[productKey] : null;
  // Read only approved public model codes; ignore arbitrary query values and duplicates.
  const shortlistChoices = ["g946", "g926", "g938", "g941", "g935", "g936"];
  const shortlistModels = referenceKey === "model-shortlist" && productKey === "gaming-headsets" && ["compare", "rfq"].includes(inquiryKey)
    ? [...new Set(params.getAll("models").filter(key => shortlistChoices.includes(key)))] : [];
  const getActiveShortlist = () => productInterest.value === productSelections["gaming-headsets"]
    && [inquirySelections.compare, inquirySelections.rfq].includes(inquiryType.value) ? shortlistModels : [];

  // Older links may use display names instead of current product keys.
  const unconfirmedProduct = !knownProduct && productKey && /^[A-Za-z0-9][A-Za-z0-9 _()./-]{0,119}$/.test(productKey)
    && !Object.hasOwn(Object.prototype, productKey) ? productKey : null;
  const catalogueModel = productKey === "wired-gaming-headsets" && /^SY-[A-Za-z0-9 ()-]{1,30}$/.test(params.get("model") || "") ? params.get("model") : null;
  const selectedProduct = knownProduct || (unconfirmedProduct ? productSelections["custom-audio"] : null);
  const selectedInquiry = Object.hasOwn(inquirySelections, inquiryKey) ? inquirySelections[inquiryKey] : null;
  // Configuration is a current product choice; a guide/video remains source context.
  const isSplitOrder = ["first-models", "first-colors"].includes(referenceKey);
  const quantity = contactForm.querySelector('select[name="quantity"]');
  const getActiveReference = () => {
    const isQuote = inquiryType.value === inquirySelections.rfq;
    if (selectedReference?.type === "tws-check" || selectedReference?.type === "battery-quote") {
      const matches = selectedReference.products.includes(productKey) && inquiryKey === selectedReference.intent
        && productInterest.value === productSelections[productKey] && inquiryType.value === inquirySelections[inquiryKey];
      return matches ? selectedReference : null;
    }
    if (["tws-quote", "model-trial"].includes(selectedReference?.type)) {
      // Only a deliberate quote link carries a trial size. Never use sales forecasts.
      const product = selectedReference.product;
      if (productKey !== product || inquiryKey !== "rfq" || !isQuote || productInterest.value !== productSelections[product]) return null;
      if (quantity.value && quantity.value !== "1,000–1,999 units"
        && !(referenceKey === "tws-compare" && quantity.value === "2,000–2,999 units")) return null;
    }
    if (isSplitOrder && ((quantity.value && quantity.value !== "3,000–4,999 units") || productInterest.value !== productSelections["gaming-headsets"] || !isQuote)) return null;
    if (selectedReference?.type === "configuration" && (productInterest.value !== productSelections.g946
      || (referenceKey === "g946-compare-packages" && !isQuote))) return null;
    return selectedReference;
  };
  const requirements = contactForm.querySelector('textarea[name="message"]');
  const help = document.querySelector("#model-reference-help");
  const defaultHelp = help.textContent;
  const defaultPrompt = requirements.placeholder;
  const updateBuyerPrompt = () => {
    const product = productInterest.value;
    const quote = [inquirySelections.rfq, inquirySelections.oem].includes(inquiryType.value);
    const modelPrompts = {
      [productSelections.ha01]: "Please quote HA01 and confirm spare battery options and playback time with ANC on.",
      [productSelections.bt03]: "Please quote BT03 and confirm headphone weight and available cushion colors.",
      [productSelections.kd001]: "Please quote KD001 and share the Bluetooth and AUX output test conditions.",
      [productSelections.t07]: "Please quote T07 and confirm the Bluetooth version, single-charge playtime and case capacity."
    };
    if (quote && modelPrompts[product]) {
      help.textContent = "Add your order quantity, destination and packaging needs. The example below is optional.";
      requirements.placeholder = modelPrompts[product];
      return;
    }
    if (quote && product === "Wireless Gaming Headset Series") {
      help.textContent = "No model number needed. Include your quantity, destination and target devices. Tell us if you need a logo or custom packaging.";
      requirements.placeholder = "Example: 1,000 sets for Germany, PC and PS5, with our logo. Please list unit price, receiver, packaging cost and lead time.";
      return;
    }
    const example = /Earbuds/.test(product) ? "We need earbuds with our logo on the case and a custom box."
      : /Gaming Headset/.test(product) ? "We need gaming headsets for PC voice chat with our logo on the box."
      : /Bluetooth Over-Ear|Bluetooth Headphones/.test(product) ? "We need over-ear headphones for travel with our own packaging."
      : "We need a quote for our retail range.";
    requirements.placeholder = quote ? example + " What are the minimum order quantity and lead time?" : defaultPrompt;
    help.textContent = quote
      ? "No model number needed. Describe the features you need and where you want your logo. Include a delivery date if you have one."
      : defaultHelp;
  };
  const refreshReference = () => {
    updateBuyerPrompt();
    const reference = getActiveReference();
    if (reference?.type === "configuration" && productInterest.value === productSelections.g946
        && [inquirySelections.rfq, inquirySelections.oem].includes(inquiryType.value)) {
      help.textContent = "Include the quantity, packaging and destination. For U.S. delivery, add a ZIP code for a freight estimate.";
      requirements.placeholder = referenceKey === "g946-compare-packages"
        ? "Please quote the same quantity with and without the dock. List the unit price, included accessories and freight for each. Are import duties included?"
        : referenceKey === "g946-headset-only"
          ? "Please quote G946 without the dock. List the receiver and cables included, unit price, freight and lead time."
          : "Please quote G946 with the charging dock. Is a power adapter included? List the unit price, freight and lead time.";
    }
    if (reference?.type === "battery-quote") {
      help.textContent = "Add your destination, product quantity and how many spare batteries you need, if known.";
      requirements.placeholder = reference.prompt;
    }
    if (reference?.type === "tws-check") {
      help.textContent = "Add your destination and quantity. Include any test conditions or open questions.";
      requirements.placeholder = reference.prompt;
    }
    if (reference?.type === "model-trial") {
      help.textContent = "Tell us your target devices, destination and preferred model or features.";
      requirements.placeholder = "Please quote 1,000 gaming headsets of one model. List logo, packaging, sample cost and lead time separately.";
    }
    if (reference?.type === "tws-quote") {
      help.textContent = "Tell us your destination, preferred model or features, and whether you want your logo. Packaging can be quoted separately.";
      requirements.placeholder = referenceKey === "tws-compare"
        ? "Please compare both quantities for the same model and color. List price per set, logo cost and lead time for each."
        : "Please quote 1,000 sets with our logo. What are the sample cost and production time?";
    }
    if (isSplitOrder && reference) {
      help.textContent = reference.prompt;
      requirements.placeholder = referenceKey === "first-models"
        ? "Models or features: … / … / … . Shared color: … . Destination: … . Please quote 1,000 units per model."
        : "Model or features: … . Colors: … / … / … . Destination: … . Please quote 1,000 units per color.";
    }
    const models = getActiveShortlist();
    const modelCodes = models.map(key => key.toUpperCase()).join(", ");
    const packageNote = models.includes("g946")
      ? " G946 package to confirm: Headset Only or the same headset with a wireless charging dock." : "";
    const shortlistNote = models.length
      ? `Requested wireless models: ${modelCodes}.${packageNote} Confirm the exact sample versions and included accessories.` : "";
    let note = "";
    if (reference && referenceKey !== "model-shortlist") {
      if (reference.type === "battery-quote") {
        note = "Quote request · " + reference.title + ". Include separate prices, compatible part number, spare MOQ, lead time and supply period.";
      } else if (reference.type === "tws-check") {
        note = "Requested review · " + reference.title + ".";
      } else if (["tws-quote", "model-trial"].includes(reference.type)) {
        note = "Quote request · " + reference.title + ". Your logo is optional.";
      } else if (reference.type === "configuration") {
        note = `Configuration: ${reference.title}. ${reference.prompt}`;
      } else if (reference.type === "guide") {
        note = `Guide reference: ${reference.title}. ${reference.prompt || "Please include your headset version, target device and USB or 3.5mm connection question."}`;
      } else {
        note = `Video reference: ${reference.title}. Please include the timestamp of the headset you are interested in.`;
      }
    }
    referenceNote.textContent = [note, shortlistNote, unconfirmedProduct
      ? `Product reference from your link: ${unconfirmedProduct}. The model and availability have not been confirmed; please describe what you need below.` : ""]
      .filter(Boolean).join(" ");
    if (catalogueModel && productInterest.value === productSelections["wired-gaming-headsets"]) referenceNote.textContent += ` Selected catalogue product: ${catalogueModel}. Please confirm the sample version.`;
    referenceNote.hidden = !referenceNote.textContent;
    productReference.value = [
      catalogueModel && productInterest.value === productSelections["wired-gaming-headsets"] ? `Selected catalogue product: ${catalogueModel}` : "",
      reference?.type === "battery-quote" ? note : "",
      reference ? `${reference.title}: ${reference.url}` : "",
      models.length ? `Requested wireless models: ${modelCodes}.${packageNote}` : "",
      unconfirmedProduct ? `Unconfirmed product reference from link: ${unconfirmedProduct}` : ""
    ].filter(Boolean).join(" | ");
  };
  const firstVisit = {
    firstLandingPage: window.location.href,
    firstReferrer: document.referrer || "Direct / not available"
  };
  const getStoredSource = () => {
    try {
      if (window.localStorage.getItem("talrivoAnalyticsConsent") !== "granted") return firstVisit;
      const savedSource = JSON.parse(window.localStorage.getItem(sourceStorageKey));
      if (savedSource && typeof savedSource === "object" && !Array.isArray(savedSource)) return savedSource;
    } catch (error) {
      // Blocked or invalid storage must not prevent an inquiry.
    }
    return firstVisit;
  };
  const hasCurrentCampaign = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"].some(name => params.has(name));
  const getUtmValue = (name, key, storedSource) => hasCurrentCampaign ? params.get(name) || "" : storedSource[key] || "";

  const contactLinkDetails = [
    selectedProduct ? `Product: ${selectedProduct}` : "",
    unconfirmedProduct ? `Unconfirmed product reference: ${unconfirmedProduct}` : "",
    selectedInquiry ? `Inquiry: ${selectedInquiry}` : ""
  ].filter(Boolean).join(" | ") || "Direct contact page";

  const populateAttribution = () => {
    const storedSource = getStoredSource();
    const touch = storedSource.latestSourceTouch;
    const recorded = touch && typeof touch === "object" ? Date.parse(touch.recordedAt) : NaN;
    const age = Date.now() - recorded;
    const sourceKnown = touch && typeof touch === "object" && !Array.isArray(touch)
      && ["google", "bing", "chatgpt", "perplexity", "gemini", "copilot", "linkedin", "facebook", "youtube", "reddit", "other", "unknown"].includes(touch.channel)
      && ["tagged_link", "external_referrer"].includes(touch.evidence)
      && Number.isFinite(age) && age >= 0 && age <= 30 * 24 * 60 * 60 * 1000
      && typeof touch.landingPath === "string" && /^\/(?!\/)[^?#\s]{0,200}$/.test(touch.landingPath);
    // Stored campaign fields expire with their supporting source touch. Current
    // URL tags still take precedence, including when storage is unavailable.
    const campaignSource = sourceKnown ? storedSource : {};
    if (observedSource) observedSource.value = sourceKnown ? touch.channel : "unknown";
    if (sourceEvidence) sourceEvidence.value = sourceKnown ? touch.evidence : "unavailable";
    if (sourceRecordedAt) sourceRecordedAt.value = sourceKnown ? touch.recordedAt : "";
    if (sourceLandingPath) sourceLandingPath.value = sourceKnown ? touch.landingPath : "";
    pageUrl.value = window.location.href;
    pageTitle.value = document.title;
    referrer.value = document.referrer || "Direct / not available";
    firstLandingPage.value = storedSource.firstLandingPage || window.location.href;
    firstReferrer.value = storedSource.firstReferrer || "Direct / not available";
    utmSource.value = getUtmValue("utm_source", "utmSource", campaignSource);
    utmMedium.value = getUtmValue("utm_medium", "utmMedium", campaignSource);
    utmCampaign.value = getUtmValue("utm_campaign", "utmCampaign", campaignSource);
    utmTerm.value = getUtmValue("utm_term", "utmTerm", campaignSource);
    utmContent.value = getUtmValue("utm_content", "utmContent", campaignSource);
    selectedFrom.value = contactLinkDetails;
    refreshReference();
  };

  if (selectedProduct) {
    productInterest.value = selectedProduct;
  }

  if (selectedInquiry) {
    inquiryType.value = selectedInquiry;
  }
  populateAttribution();
  productInterest.addEventListener("change", refreshReference);
  inquiryType.addEventListener("change", refreshReference);
  if (isSplitOrder || ["tws-quote", "model-trial"].includes(selectedReference?.type)) quantity.addEventListener("change", refreshReference);

  if (params.get("sent") === "1") {
    status.textContent = "If you just submitted an inquiry, please check your email for confirmation. This page cannot verify delivery from the URL alone.";
  }

  const recovery = document.querySelector("#inquiry-recovery");
  const submitLabel = submitButton.textContent || "Send Product Inquiry";
  let submitting = false;
  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (submitting) return;
    populateAttribution();
    status.classList.remove("success", "error");
    status.textContent = "Sending your inquiry...";
    submitButton.disabled = true;
    submitButton.textContent = "Sending inquiry…";
    if (recovery) recovery.hidden = true;

    const fields = new FormData(contactForm);
    const valueOrFallback = (field, fallback = "Not specified") => {
      const value = fields.get(field);
      return value && String(value).trim() ? value : fallback;
    };
    const originalMessage = fields.get("message") || "Not provided";
    const subject = `TALRIVO ${valueOrFallback("inquiry_type")} - ${valueOrFallback("product")} - ${valueOrFallback("company", "Company not specified")}`;
    const message = [
      "New TALRIVO contact page inquiry",
      "",
      `Name: ${valueOrFallback("name")}`,
      `Business email: ${valueOrFallback("email")}`,
      `Company: ${valueOrFallback("company")}`,
      `Market / country: ${valueOrFallback("market")}`,
      `Buyer type: ${valueOrFallback("buyer_type")}`,
      `Sales channel: ${valueOrFallback("channel")}`,
      `Product interest: ${valueOrFallback("product")}`,
      `Inquiry type: ${valueOrFallback("inquiry_type")}`,
      `Product / video reference: ${valueOrFallback("product_reference")}`,
      `Estimated order quantity or stage: ${valueOrFallback("quantity")}`,
      `Project timing: ${valueOrFallback("timeline")}`,
      "",
      "Project requirements:",
      originalMessage,
      "",
      `Submitted from: ${valueOrFallback("page_url")}`,
      `Page title: ${valueOrFallback("page_title")}`,
      `Selected from: ${valueOrFallback("selected_from")}`,
      `Referrer: ${valueOrFallback("referrer")}`,
      `Initial landing page: ${valueOrFallback("first_landing_page")}`,
      `Initial referrer: ${valueOrFallback("first_referrer")}`,
      `Last observed source hint (30-day window): ${valueOrFallback("observed_source", "unknown")}`,
      `Source evidence (not verified influence): ${valueOrFallback("source_evidence", "unavailable")}`,
      `Source hint recorded at: ${valueOrFallback("source_recorded_at", "Not available")}`,
      `Source hint landing path: ${valueOrFallback("source_landing_path", "Not available")}`,
      `How the buyer found TALRIVO (self-reported): ${valueOrFallback("discovery_source", "Not provided")}`,
      `UTM source: ${valueOrFallback("utm_source", "Not set")}`,
      `UTM medium: ${valueOrFallback("utm_medium", "Not set")}`,
      `UTM campaign: ${valueOrFallback("utm_campaign", "Not set")}`,
      `UTM term: ${valueOrFallback("utm_term", "Not set")}`,
      `UTM content: ${valueOrFallback("utm_content", "Not set")}`,
      `Form version: ${valueOrFallback("form_version")}`
    ].join("\n");

    fields.set("subject", subject);
    fields.set("from_name", "TALRIVO Contact Page Inquiry");
    fields.set("message", message);

    submitting = true;
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 30000);
    try {
      const response = await fetch(contactForm.action, {
        method: "POST",
        body: fields,
        signal: controller.signal
      });
      const result = await response.json();
      if (!response.ok || result.success !== true) throw new Error("Submission not confirmed");

      contactForm.reset();
      refreshReference();
      status.classList.add("success");
      status.textContent = "Thank you. Your inquiry has been accepted for delivery. TALRIVO will reply by business email.";
      try { trackInquirySuccess(fields, "contact_page"); } catch (trackingError) {
        // Analytics errors must not turn an accepted inquiry into a failed submission.
      }
    } catch (error) {
      status.classList.add("error");
      if (recovery) recovery.hidden = false;
      status.textContent = "We could not confirm submission. Your details are still here. The message may have reached us; please check your email before retrying, or contact sales@talrivo.com.";
    } finally {
      window.clearTimeout(timeout);
      submitting = false;
      submitButton.disabled = false;
      submitButton.textContent = submitLabel;
    }
  });
}
