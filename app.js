const SUPABASE_URL = "https://xklzrtugimsojteulfdk.supabase.co";
const SUPABASE_KEY = "sb_publishable_1X66XjofPFkRecMAhw_V_w_mErtJyz8";
const WA_NUMBER = "917416990870";
const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

let allProducts = [];
let curCat = 'All';
let curCountry = 'India';
let curCode = 'INR';
let curSymbol = '₹';
let curRate = 1;

function hidePreloader() {
  const wel = document.getElementById('welcome');
  if (wel && !wel.classList.contains('hide')) {
    wel.classList.add('hide');
  }
}
setTimeout(hidePreloader, 3500);

function openCountryModal() {
  document.getElementById('countryModal').style.display = 'flex';
}

function closeCountryModal() {
  document.getElementById('countryModal').style.display = 'none';
}

function formatCurrency(inrPrice) {
  const base = parseFloat(String(inrPrice).replace(/[^0-9.]/g, '')) || 0;
  const val = curRate === 1 ? base : (curRate < 0.008 ? (base * curRate).toFixed(2) : Math.round(base * curRate));
  return curSymbol + Number(val).toLocaleString('en-IN');
}

function setCountry(countryName, code, symbol, rate) {
  curCountry = countryName;
  curCode = code;
  curSymbol = symbol;
  curRate = rate;
  closeCountryModal();
  document.getElementById('topRegionBtn').innerText = `${code} (${symbol.trim()})`;
  render();
}

function extractGallery(p) {
  let list = [];
  if (Array.isArray(p.images) && p.images.length > 0) {
    list = p.images.filter(Boolean);
  }
  const rawMain = p.Img || p.img || p.image_url || '';
  if (list.length === 0 && rawMain) {
    if (rawMain.trim().startsWith('[')) {
      try { list = JSON.parse(rawMain).filter(Boolean); } catch (e) { list = [rawMain]; }
    } else if (rawMain.includes('||')) {
      list = rawMain.split('||').map(s => s.trim()).filter(Boolean);
    } else {
      list = [rawMain];
    }
  }
  return list;
}

async function loadProducts() {
  const { data, error } = await supabaseClient
    .from('products')
    .select('*')
    .order('id', { ascending: false });

  if (error || !data) {
    document.getElementById('list').innerHTML = '<p class="status-msg">ARCHIVE TEMPORARILY UNAVAILABLE.</p>';
    hidePreloader();
    return;
  }

  allProducts = data.map(p => {
    const gallery = extractGallery(p);
    return {
      ...p,
      gallery: gallery,
      img: gallery[0] || ''
    };
  });

  render();
  setTimeout(hidePreloader, 300);
}

function optimizeImgUrl(rawSrc) {
  if (!rawSrc) return '';
  if (rawSrc.startsWith('http') && !rawSrc.includes('wsrv.nl') && !rawSrc.includes('supabase.co')) {
    return 'https://wsrv.nl/?url=' + encodeURIComponent(rawSrc) + '&w=900&q=88&output=webp';
  }
  return rawSrc;
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/* ==========================================================================
   MAISON KRONOLUXE — SOVEREIGN CATEGORY & COPY SYSTEM
   ========================================================================== */
const SOVEREIGN_PROFILES = {
  watch: {
    desc: "Sculpted for commanding wrist presence—balancing architectural dial geometry, deliberate weight, and an unmistakable air of permanence.",
    spec1Title: "ARCHIVE STANDARD",
    spec1Val: "SOVEREIGN EDITION · MASTER FINISH",
    spec2Title: "HOUSE PRESENTATION",
    spec2Val: "SIGNATURE BOX · ARCHIVE DOSSIER · SEAL",
    spec4Title: "RELEASE TERMS",
    spec4Val: "VERIFIED PRIOR TO RELEASE · FINAL SALE"
  },
  perfume: {
    desc: "An intoxicating private-house composition—layered with rare, resonant accords that leave an unforgettable signature long after you leave the room.",
    spec1Title: "CONCENTRATION",
    spec1Val: "PRIVATE HOUSE EXTRAIT · LONG-TRAIL",
    spec2Title: "HOUSE PRESENTATION",
    spec2Val: "SCULPTED GLASS FLACON · ARCHIVE BOX",
    spec4Title: "RELEASE TERMS",
    spec4Val: "SEALED & VERIFIED · FINAL SALE"
  },
  footwear: {
    desc: "Built on sharp architectural lines and composed structure—designed to carry effortless dominance from first step to final impression.",
    spec1Title: "ARCHIVE STANDARD",
    spec1Val: "CURATED ARCHIVE LOT · MASTER FINISH",
    spec2Title: "HOUSE PRESENTATION",
    spec2Val: "COLLECTOR BOX · DUST BAG · ARCHIVE CARD",
    spec4Title: "RELEASE TERMS",
    spec4Val: "INSPECTED PRIOR TO RELEASE · FINAL SALE"
  },
  electronics: {
    desc: "Precision-engineered for effortless performance—combining clean industrial form with dependable, high-output execution.",
    spec1Title: "ENGINEERING STANDARD",
    spec1Val: "MASTER EDITION · PRECISION SPEC",
    spec2Title: "HOUSE PRESENTATION",
    spec2Val: "COMPLETE SEALED KIT · ARCHIVE BOX",
    spec4Title: "RELEASE TERMS",
    spec4Val: "LIVE POWER-VERIFIED · FINAL SALE"
  },
  accessories: {
    desc: "Forged in restraint and precision—a singular finishing accent created for those whose details speak before they do.",
    spec1Title: "CRAFT STANDARD",
    spec1Val: "SOVEREIGN EDITION · ARCHITECTURAL FINISH",
    spec2Title: "HOUSE PRESENTATION",
    spec2Val: "SIGNATURE CASE · CARE CLOTH · SEAL",
    spec4Title: "RELEASE TERMS",
    spec4Val: "FINISH VERIFIED · FINAL SALE"
  },
  default: {
    desc: "An archive-selected creation chosen for its rare form, commanding finish, and quiet authority.",
    spec1Title: "ARCHIVE STANDARD",
    spec1Val: "SOVEREIGN EDITION · MASTER FINISH",
    spec2Title: "HOUSE PRESENTATION",
    spec2Val: "SIGNATURE BOX · ARCHIVE DOSSIER · SEAL",
    spec4Title: "RELEASE TERMS",
    spec4Val: "INDIVIDUALLY VERIFIED · FINAL SALE"
  }
};

function detectMaisonCategory(prod) {
  const cat = String(prod?.cat || prod?.category || '').toLowerCase();
  const name = String(prod?.name || '').toLowerCase();

  if (/(perfume|fragrance|scent|attar|parfum)/.test(cat)) return 'perfume';
  if (/(shoe|footwear|sneaker|daily|boot|loafer)/.test(cat)) return 'footwear';
  if (/(electronic|gadget|tech|audio)/.test(cat)) return 'electronics';
  if (/(accessor|eyewear|sunglass|wallet|belt|bag|jewel)/.test(cat)) return 'accessories';
  if (/(watch|timepiece|horology)/.test(cat)) return 'watch';

  if (/(parfum|perfume|fragrance|amouage|tom ford|giò|gio|armani|creed|sauvage|oud|scent|aromatic|elixir|eau de|cologne|attar|baccarat)/.test(name)) {
    return 'perfume';
  }
  if (/(shoe|sneaker|jordan|nike|new balance|adidas|puma|yeezy|boot|loafer|slide|footwear|dunk|moccasin|derby|oxford|running)/.test(name)) {
    return 'footwear';
  }
  if (/(electronic|vacuum|cleaner|airpod|earbud|headphone|speaker|charger|battery|wireless|gadget|trimmer|dryer)/.test(name)) {
    return 'electronics';
  }
  if (/(sunglass|eyewear|shade|wallet|belt|bag|clutch|cardholder|bracelet|ring|pen|lighter|cuff|chain)/.test(name)) {
    return 'accessories';
  }
  if (/(watch|timepiece|skeleton|automatic|chronograph|dial|rolex|omega|patek|audemars|cartier|hublot|tissot|seiko|submariner|datejust|daytona|nautilus|gmt|oyster|two tone)/.test(name)) {
    return 'watch';
  }

  return 'default';
}

function defaultCraftSpecs(cat, name) {
  const key = detectMaisonCategory({ cat, name });
  return (SOVEREIGN_PROFILES[key] || SOVEREIGN_PROFILES.default).desc;
}

function renderSovereignDossier(prod) {
  const priceEl = document.getElementById('modalPrice');
  if (!priceEl || !priceEl.parentElement) return;

  const infoCol = priceEl.parentElement;
  const catKey = detectMaisonCategory(prod);
  const profile = SOVEREIGN_PROFILES[catKey] || SOVEREIGN_PROFILES.default;

  let dossier = infoCol.querySelector('.krono-spec-dossier');
  if (!dossier) {
    dossier = document.createElement('div');
    dossier.className = 'krono-spec-dossier';
    infoCol.appendChild(dossier);
  }

  dossier.innerHTML = `
    <div class="krono-spec-grid">
      <div class="krono-spec-item">
        <span>${profile.spec1Title}</span>
        <strong>${profile.spec1Val}</strong>
      </div>
      <div class="krono-spec-item">
        <span>${profile.spec2Title}</span>
        <strong>${profile.spec2Val}</strong>
      </div>
      <div class="krono-spec-item">
        <span>PRIVATE VERIFICATION</span>
        <strong>LIVE WHATSAPP VIDEO PROOF</strong>
      </div>
      <div class="krono-spec-item">
        <span>${profile.spec4Title}</span>
        <strong>${profile.spec4Val}</strong>
      </div>
    </div>
    <div class="krono-vault-status">
      <div><span class="krono-pulse-dot"></span>ALLOCATED IN ARCHIVE — READY FOR RELEASE</div>
      <div style="color:#777;">PRIVATE CONCIERGE</div>
    </div>
  `;
}

function upgradeStaticModalLabels() {
  const modal = document.getElementById('productModal');
  if (!modal) return;

  const replacements = [
    [/ARCHIVE\s+VALUATION\s*[•·-]\s*INSURED\s+TRANSIT/i, "PRIVATE ARCHIVE · INSURED DISPATCH"],
    [/MULTI-POINT\s+INSPECTED/i, "ATELIER INSPECTED"],
    [/DOUBLE-LAYER\s+SEALED/i, "SIGNATURE VAULT SEAL"],
    [/^\s*PROCEED\s+TO\s+PRIVATE\s+CONCIERGE\s*$/i, "ACQUIRE VIA PRIVATE CONCIERGE"]
  ];

  const walker = document.createTreeWalker(modal, NodeFilter.SHOW_TEXT, null);
  let node;
  while ((node = walker.nextNode())) {
    const val = node.nodeValue;
    if (!val || !val.trim()) continue;
    let updated = val;
    for (let i = 0; i < replacements.length; i++) {
      if (replacements[i][0].test(updated)) {
        updated = updated.replace(replacements[i][0], replacements[i][1]);
      }
    }
    if (updated !== val) {
      node.nodeValue = updated;
    }
  }
}

function render() {
  const s = (document.getElementById('search')?.value || '').trim().toLowerCase();
  const filtered = allProducts.filter(p => {
    const pCat = String(p.cat || p.category || '').toLowerCase();
    const catOk = curCat === 'All' || pCat.includes(curCat.toLowerCase());
    const pName = String(p.name || '').toLowerCase();
    return catOk && (!s || pName.includes(s) || pCat.includes(s));
  });

  if (filtered.length === 0) {
    document.getElementById('list').innerHTML = '<p class="status-msg">NO PIECES FOUND IN THIS COLLECTION.</p>';
    return;
  }

  const placeholder = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Crect width='100%25' height='100%25' fill='%230c0c0c'/%3E%3Ctext x='50%25' y='50%25' fill='%23c5a059' font-family='serif' font-size='12' text-anchor='middle'%3EKRONOLUXE%3C/text%3E%3C/svg%3E";

  document.getElementById('list').innerHTML = filtered.map(p => {
    const finalImg = optimizeImgUrl(p.img) || placeholder;
    const secondImg = p.gallery && p.gallery[1] ? optimizeImgUrl(p.gallery[1]) : '';
    const safeTitle = escapeHtml((p.name || '').toUpperCase());
    const displayPrice = formatCurrency(p.price);

    return `
      <div class="card">
        <div class="card-img-wrap" onclick="openProductModal('${p.id}')"
             ${secondImg ? `onmouseenter="this.querySelector('img').src='${secondImg}'" onmouseleave="this.querySelector('img').src='${finalImg}'"` : ''}>
          <img id="img-${p.id}" src="${finalImg}" alt="${safeTitle}" loading="lazy">
        </div>
        <h3>${safeTitle}</h3>
        <div class="price">${displayPrice}</div>
        <button class="order" onclick="openProductModal('${p.id}')">Explore &amp; Acquire</button>
      </div>`;
  }).join('');
}

function filterCat(c, btn) {
  curCat = c;
  document.querySelectorAll('.cats button').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  render();
}

function jumpToArchive(catName) {
  curCat = catName;
  document.querySelectorAll('.cats button').forEach(b => {
    b.classList.remove('active');
    const oc = b.getAttribute('onclick') || '';
    if (oc.includes("'" + catName + "'")) {
      b.classList.add('active');
    }
  });
  render();
  const target = document.getElementById('collection');
  if (target) target.scrollIntoView({ behavior: 'smooth' });
}

function openProductModal(id) {
  const prod = allProducts.find(p => String(p.id) === String(id));
  if (!prod) return;

  const gallery = prod.gallery && prod.gallery.length ? prod.gallery : [prod.img];
  const mainImg = document.getElementById("modalImage");
  mainImg.src = gallery[0] ? optimizeImgUrl(gallery[0]) : '';

  const thumbContainer = document.getElementById("modalThumbs");
  if (gallery.length > 1) {
    thumbContainer.style.display = "flex";
    thumbContainer.innerHTML = gallery.map((imgUrl, idx) => {
      const cleanUrl = optimizeImgUrl(imgUrl);
      return `<img src="${cleanUrl}" class="${idx === 0 ? 'active' : ''}" onclick="switchModalAngle(this, '${cleanUrl}')" alt="Angle ${idx + 1}">`;
    }).join('');
  } else {
    thumbContainer.style.display = "none";
    thumbContainer.innerHTML = "";
  }

  document.getElementById("modalEditionTag").innerText = `KRONOLUXE ARCHIVE • REF #${prod.id}`;
  document.getElementById("modalTitle").innerText = (prod.name || '').toUpperCase();
  document.getElementById("modalPrice").innerText = formatCurrency(prod.price);
  document.getElementById("modalSpecs").innerText = defaultCraftSpecs(prod.cat || prod.category, prod.name);

  renderSovereignDossier(prod);
  upgradeStaticModalLabels();

  hideCheckoutForm();
  document.getElementById("productModal").style.display = "block";
  document.body.style.overflow = "hidden";
}

function switchModalAngle(thumbEl, imgUrl) {
  const mainImg = document.getElementById("modalImage");
  mainImg.style.opacity = "0.3";
  setTimeout(() => {
    mainImg.src = imgUrl;
    mainImg.style.opacity = "1";
  }, 100);
  document.querySelectorAll('#modalThumbs img').forEach(t => t.classList.remove('active'));
  thumbEl.classList.add('active');
}

function showCheckoutForm() {
  document.getElementById("atelierDetails").style.display = "none";
  document.getElementById("checkoutStep").style.display = "block";
}

function hideCheckoutForm() {
  document.getElementById("checkoutStep").style.display = "none";
  document.getElementById("atelierDetails").style.display = "block";
}

function closeProductModal() {
  document.getElementById("productModal").style.display = "none";
  document.body.style.overflow = "auto";
}

function buyNowWhatsapp() {
  const name = document.getElementById("custName").value.trim();
  const number = document.getElementById("custNumber").value.trim();
  const address = document.getElementById("custAddress").value.trim();
  const title = document.getElementById("modalTitle").innerText;
  const price = document.getElementById("modalPrice").innerText;

  if (!name || !number || !address) {
    alert("Please enter your Full Name, Contact Number, and Delivery Address.");
    return;
  }

  const refId = "KLX-" + Math.floor(100000 + Math.random() * 900000);
  const text =
    `✦ *MAISON KRONOLUXE — PRIVATE CONCIERGE*\n` +
    `----------------------------------\n` +
    `*Archive Dossier Ref:* ${refId}\n\n` +
    `Greetings, I wish to formally acquire the following archive piece:\n\n` +
    `▪ *Creation / Reference:* ${title}\n` +
    `▪ *Archive Allocation:* ${price} (${curCountry})\n` +
    `▪ *Presentation:* Signature Vault Sealed\n` +
    `▪ *Terms:* Final Sale · Live Video Approval Prior to Dispatch\n\n` +
    `*Client Dispatch Credentials:*\n` +
    `▪ *Client Name:* ${name}\n` +
    `▪ *Direct Line:* ${number}\n` +
    `▪ *Destination:* ${address}\n\n` +
    `Please initiate live WhatsApp video verification and release.`;

  window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`, "_blank");
}

loadProducts();
document.addEventListener('DOMContentLoaded', upgradeStaticModalLabels);

// DIRECTOR AUTO-FIT ENGINE: Photo aspect ratio automatic framing
document.addEventListener('load', function (e) {
  if (e.target.tagName === 'IMG') {
    const img = e.target;
    const ratio = img.naturalWidth / img.naturalHeight;
    if (img.id === 'modalImage') {
      if (ratio > 1.35 || ratio < 0.75) {
        img.style.setProperty('object-fit', 'contain', 'important');
        img.style.setProperty('transform', 'scale(1.08)', 'important');
      } else {
        img.style.setProperty('object-fit', 'cover', 'important');
        img.style.setProperty('transform', 'scale(1.0)', 'important');
      }
    }
  }
}, true);

// SOVEREIGN LEGAL DOSSIER POPUPS (Zero Location | Strict Final Sale & Risk Transfer)
const legalDocs = {
  '#authenticity': {
    title: 'ARCHIVE STANDARD & INDEPENDENT DISCLOSURE',
    body: 'MAISON KRONOLUXE (EST. 2026) is an independent private archive and curated tribute studio. We are not affiliated with, endorsed by, or an authorized dealer of any third-party trademarked luxury house. Every timepiece, fragrance, footwear piece, and curated object is presented strictly as an independent archive edition on an as-is basis at the stated valuation.'
  },
  '#inspection': {
    title: 'MANDATORY LIVE PRE-RELEASE VIEWING',
    body: 'Before any allocation is sealed for transit, our concierge desk shares a live, unedited WhatsApp video of your exact piece—demonstrating finish, appearance, and power/operation where applicable—alongside your dispatch dossier. Dispatch occurs strictly after your explicit approval of this live verification.'
  },
  '#privacy': {
    title: 'CLIENT DISCRETION & PRIVACY PROTOCOL',
    body: 'MAISON KRONOLUXE operates as a private client desk. Client names, contact lines, acquisition records, and delivery credentials are held in strict confidence and are never shared with third-party marketing entities.'
  },
  '#terms': {
    title: 'FINAL SALE, NO-RETURN & LIABILITY WAIVER',
    body: 'All allocations from MAISON KRONOLUXE are strictly final, non-returnable, non-exchangeable, and non-refundable. Approval of the mandatory pre-dispatch live WhatsApp video constitutes complete inspection and irrevocable acceptance of the piece in as-is condition. Once delivered, complete ownership, operation, care, and risk transfer exclusively to the recipient. MAISON KRONOLUXE provides no post-delivery warranty and accepts zero liability for any subsequent wear, breakage, misuse, electrical or mechanical failure, fragrance reaction, or accidental damage arising after delivery.'
  },
  '#shipping': {
    title: 'INSURED TRANSIT & OWNERSHIP TRANSFER',
    body: 'Every parcel departs in signature double-layer protective sealing under tracked express transit. Our responsibility concludes strictly upon confirmed delivery to the destination provided by the client. All subsequent handling, storage, charging, usage, and upkeep remain the sole responsibility of the recipient.'
  }
};

document.querySelectorAll('.footer-links-col a').forEach(link => {
  const href = link.getAttribute('href');
  if (legalDocs[href]) {
    link.addEventListener('click', function (e) {
      e.preventDefault();
      const doc = legalDocs[href];
      let modal = document.getElementById('kronoLegalModal');
      if (!modal) {
        modal = document.createElement('div');
        modal.id = 'kronoLegalModal';
        modal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.9);z-index:99999;display:flex;align-items:center;justify-content:center;padding:20px;backdrop-filter:blur(6px);';
        document.body.appendChild(modal);
      }
      modal.innerHTML = `
        <div style="background:#080808;border:1px solid rgba(200,169,106,0.55);max-width:560px;width:100%;padding:42px 36px;text-align:center;position:relative;box-shadow:0 24px 70px rgba(0,0,0,0.95);">
          <div style="width:36px;height:1px;background:#c8a96a;margin:0 auto 18px;"></div>
          <p style="color:#c8a96a;font-size:10px;letter-spacing:4px;margin:0 0 12px 0;font-family:'Montserrat',sans-serif;text-transform:uppercase;">MAISON KRONOLUXE &middot; EST. 2026</p>
          <h3 style="color:#ffffff;font-family:'Cinzel',Georgia,serif;font-size:17px;letter-spacing:2px;margin:0 0 20px 0;font-weight:400;">${doc.title}</h3>
          <p style="color:#a9a295;font-family:'Montserrat',sans-serif;font-size:13px;line-height:1.85;margin-bottom:32px;">${doc.body}</p>
          <button onclick="document.getElementById('kronoLegalModal').style.display='none'" style="background:transparent;border:1px solid #c8a96a;color:#c8a96a;padding:11px 30px;font-size:10.5px;letter-spacing:3px;cursor:pointer;font-family:'Montserrat',sans-serif;text-transform:uppercase;">CLOSE DOSSIER</button>
        </div>
      `;
      modal.style.display = 'flex';
    });
  }
});
