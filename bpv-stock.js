// =========================================================================
// QUẢN LÝ TỒN KHO & GIÁ BÁN TẬP TRUNG TỪ GOOGLE SHEETS - CÔNG TY TNHH B.P.V
// Chỉ cần chỉnh cột Ton_kho hoặc Gia trên Google Sheets (tab Inventory),
// cả Website (bpvco.vn) và Trợ lý AI sẽ tự động cập nhật đồng bộ.
// =========================================================================
const STOCK_API_URL = "https://bot-webste.onrender.com/api/stock";

const manualOutOfStockProducts = [
    // "tam-chi-50-cay.html"
];

function normalizeSlug(str) {
    return String(str || "")
        .toLowerCase()
        .split("?")[0]
        .split("#")[0]
        .replace(/\.html$/i, "")
        .replace(/\/+$/, "")
        .trim();
}

function isSlugMatched(targetPath, slugList) {
    const cleanTarget = normalizeSlug(targetPath);
    if (!cleanTarget) return false;
    return slugList.some(rawSlug => {
        const cleanSlug = normalizeSlug(rawSlug);
        return cleanSlug && (cleanTarget === cleanSlug || cleanTarget.endsWith("/" + cleanSlug) || cleanTarget.includes(cleanSlug));
    });
}

function formatVndPrice(num) {
    const n = Number(num);
    if (!n || isNaN(n) || n <= 0) return "";
    return Math.round(n).toLocaleString("vi-VN") + "đ";
}

function findPriceForPath(targetPath, pricesMap) {
    if (!pricesMap || typeof pricesMap !== "object") return 0;
    const cleanTarget = normalizeSlug(targetPath);
    if (!cleanTarget) return 0;
    for (const [rawSlug, priceVal] of Object.entries(pricesMap)) {
        const cleanSlug = normalizeSlug(rawSlug);
        if (cleanSlug && (cleanTarget === cleanSlug || cleanTarget.endsWith("/" + cleanSlug) || cleanTarget.includes(cleanSlug))) {
            return Number(priceVal) || 0;
        }
    }
    return 0;
}

function applyPricesUI(pricesMap) {
    if (!pricesMap || typeof pricesMap !== "object" || Object.keys(pricesMap).length === 0) return;

    const currentPath = window.location.pathname;

    // 1. TRANG CHI TIẾT SẢN PHẨM
    const detailPriceNum = findPriceForPath(currentPath, pricesMap);
    if (detailPriceNum > 0) {
        const formatted = formatVndPrice(detailPriceNum);
        document.querySelectorAll('span, div, p, strong, b, h2, h3, h4').forEach(el => {
            if (el.children.length === 0 && /^\d{1,3}(\.\d{3})+\s*đ$/i.test(el.textContent.trim())) {
                el.textContent = formatted;
            }
        });
        const detailBuyBtn = document.querySelector('.detail-buy-btn, .btn-plum-full, .btn-green-full, .btn-blue-full');
        if (detailBuyBtn) {
            if (detailBuyBtn.dataset.price) detailBuyBtn.dataset.price = String(detailPriceNum);
            const onclickAttr = detailBuyBtn.getAttribute('onclick');
            if (onclickAttr) {
                detailBuyBtn.setAttribute('onclick', onclickAttr.replace(/\b\d{4,7}\b/, String(detailPriceNum)));
            }
        }
    }

    // 2. TRANG CHỦ & LƯỚI TRANG DANH MỤC
    document.querySelectorAll('.card-product').forEach(card => {
        const detailLink = card.querySelector('a[href]');
        if (!detailLink) return;
        const href = detailLink.getAttribute('href') || "";
        const cardPriceNum = findPriceForPath(href, pricesMap);
        if (cardPriceNum <= 0) return;

        const formatted = formatVndPrice(cardPriceNum);
        card.querySelectorAll('*').forEach(el => {
            if (el.children.length === 0 && /^\d{1,3}(\.\d{3})+\s*đ$/i.test(el.textContent.trim())) {
                el.textContent = formatted;
            }
        });

        const quickBuyBtn = card.querySelector('.quick-buy-btn');
        if (quickBuyBtn) {
            if (quickBuyBtn.dataset.price) quickBuyBtn.dataset.price = String(cardPriceNum);
            const onclickAttr = quickBuyBtn.getAttribute('onclick');
            if (onclickAttr) {
                quickBuyBtn.setAttribute('onclick', onclickAttr.replace(/\b\d{4,7}\b/, String(cardPriceNum)));
            }
        }
    });

    // 3. KHỐI MORPH CARD (TRANG DANH MỤC)
    const morphCard = document.querySelector('.morph-card');
    if (morphCard) {
        const morphPriceEl = document.getElementById('morphPrice') || morphCard.querySelector('.morph-price, [id*="Price"]');
        const morphBuyBtn = document.getElementById('morphBuyBtn');
        const variantBtns = morphCard.querySelectorAll('.variant-btn');

        variantBtns.forEach(btn => {
            const vPrice = findPriceForPath(btn.dataset.link, pricesMap);
            if (vPrice > 0) {
                btn.dataset.price = String(vPrice);
                btn.dataset.rawPrice = String(vPrice);
            }
        });

        function syncMorphPriceDisplay() {
            const activeBtn = morphCard.querySelector('.variant-btn.active');
            if (!activeBtn) return;
            const unitPrice = findPriceForPath(activeBtn.dataset.link, pricesMap);
            if (unitPrice <= 0) return;

            const qtyEl = document.getElementById('morphQty') || morphCard.querySelector('#qtyVal, .qty-val, input[type="number"]');
            let qty = 1;
            if (qtyEl) {
                const parsed = parseInt(qtyEl.value !== undefined ? qtyEl.value : qtyEl.textContent, 10);
                if (!isNaN(parsed) && parsed > 0) qty = parsed;
            }

            const formattedTotal = formatVndPrice(unitPrice * qty);
            if (morphPriceEl && morphPriceEl.textContent.trim() !== formattedTotal) {
                morphPriceEl.textContent = formattedTotal;
            }
            if (morphBuyBtn) {
                const currentBtnHtml = morphBuyBtn.innerHTML;
                const updatedBtnHtml = currentBtnHtml.replace(/\d[\d.]*\s*đ/i, formattedTotal);
                if (currentBtnHtml !== updatedBtnHtml) {
                    morphBuyBtn.innerHTML = updatedBtnHtml;
                }
            }
        }

        // Bám sát mọi thay đổi của morphPriceEl (kể cả sau hiệu ứng fade của trang gốc)
        if (morphPriceEl && !morphPriceEl.dataset.obsBound) {
            morphPriceEl.dataset.obsBound = "1";
            const observer = new MutationObserver(() => syncMorphPriceDisplay());
            observer.observe(morphPriceEl, { childList: true, characterData: true, subtree: true });
        }

        const activeVariant = morphCard.querySelector('.variant-btn.active');
        if (activeVariant) {
            activeVariant.click();
            [20, 180, 350].forEach(ms => setTimeout(syncMorphPriceDisplay, ms));
        }

        if (!morphCard.dataset.priceBound) {
            morphCard.dataset.priceBound = "1";
            morphCard.addEventListener('click', () => {
                [20, 180, 350].forEach(ms => setTimeout(syncMorphPriceDisplay, ms));
            });
        }
    }
}

function applyOutOfStockUI(outOfStockProducts) {
    if (!Array.isArray(outOfStockProducts) || outOfStockProducts.length === 0) return;

    const currentPath = window.location.pathname;

    // 1. TRANG CHI TIẾT SẢN PHẨM
    if (isSlugMatched(currentPath, outOfStockProducts)) {
        document.querySelectorAll('.legal-meta div').forEach(div => {
            if (div.textContent.includes('Tình trạng:')) {
                div.innerHTML = '<strong>Tình trạng:</strong> <span class="badge bg-danger">Tạm hết hàng</span>';
            }
        });

        const buyBtn = document.querySelector('.detail-buy-btn, .btn-plum-full, .btn-green-full, .btn-blue-full');
        if (buyBtn) {
            buyBtn.disabled = true;
            buyBtn.classList.add('disabled');
            buyBtn.style.opacity = '0.5';
            buyBtn.style.pointerEvents = 'none';
            buyBtn.innerHTML = '<i class="ti ti-ban me-2"></i> TẠM HẾT HÀNG';
        }
    }

    // 2. TRANG CHỦ & LƯỚI TRANG DANH MỤC
    document.querySelectorAll('.card-product').forEach(card => {
        const detailLink = card.querySelector('a[href]');
        if (!detailLink) return;

        const href = detailLink.getAttribute('href') || "";
        if (!isSlugMatched(href, outOfStockProducts)) return;

        const img = card.querySelector('.card-img-top');
        if (img) img.style.opacity = '0.45';

        const quickBuyBtn = card.querySelector('.quick-buy-btn');
        if (quickBuyBtn) {
            quickBuyBtn.disabled = true;
            quickBuyBtn.style.background = '#64748b';
            quickBuyBtn.style.color = '#ffffff';
            quickBuyBtn.textContent = 'Hết hàng';
        }

        const cardBody = card.querySelector('.card-body');
        if (cardBody && !quickBuyBtn && !cardBody.querySelector('.bpv-oos-badge')) {
            const badge = document.createElement('span');
            badge.className = 'badge bg-danger mt-2 bpv-oos-badge';
            badge.textContent = 'Tạm hết hàng';
            cardBody.insertBefore(badge, cardBody.lastElementChild);
        }
    });

    // 3. KHỐI MORPH CARD (TRANG DANH MỤC)
    const morphCard = document.querySelector('.morph-card');
    if (morphCard) {
        const morphBuyBtn = document.getElementById('morphBuyBtn');
        const morphBuyText = document.getElementById('morphBuyText');
        const variantBtns = morphCard.querySelectorAll('.variant-btn');

        function checkMorphStock(link) {
            if (!morphBuyBtn || !morphBuyText) return;
            if (isSlugMatched(link, outOfStockProducts)) {
                morphBuyBtn.disabled = true;
                morphBuyBtn.style.opacity = '0.5';
                morphBuyBtn.style.cursor = 'not-allowed';
                morphBuyText.textContent = 'Tạm hết hàng';
            } else {
                morphBuyBtn.disabled = false;
                morphBuyBtn.style.opacity = '1';
                morphBuyBtn.style.cursor = 'pointer';
            }
        }

        const activeVariant = morphCard.querySelector('.variant-btn.active');
        if (activeVariant) checkMorphStock(activeVariant.dataset.link);

        if (!morphCard.dataset.stockBound) {
            morphCard.dataset.stockBound = "1";
            variantBtns.forEach(btn => {
                btn.addEventListener('click', () => {
                    const currentList = window.__bpvOutOfStock || outOfStockProducts;
                    setTimeout(() => {
                        if (isSlugMatched(btn.dataset.link, currentList)) {
                            morphBuyBtn.disabled = true;
                            morphBuyBtn.style.opacity = '0.5';
                            morphBuyBtn.style.cursor = 'not-allowed';
                            morphBuyText.textContent = 'Tạm hết hàng';
                        } else {
                            morphBuyBtn.disabled = false;
                            morphBuyBtn.style.opacity = '1';
                            morphBuyBtn.style.cursor = 'pointer';
                        }
                    }, 15);
                });
            });
        }
    }
}

document.addEventListener("DOMContentLoaded", async () => {
    window.__bpvOutOfStock = [...manualOutOfStockProducts];
    if (window.__bpvOutOfStock.length > 0) {
        applyOutOfStockUI(window.__bpvOutOfStock);
    }

    try {
        const resp = await fetch(STOCK_API_URL, { cache: "no-store" });
        if (!resp.ok) return;
        const data = await resp.json();
        if (data.prices && typeof data.prices === "object") {
            window.__bpvPrices = data.prices;
            applyPricesUI(data.prices);
        }
        if (Array.isArray(data.out_of_stock)) {
            const merged = Array.from(new Set([...manualOutOfStockProducts, ...data.out_of_stock]));
            window.__bpvOutOfStock = merged;
            applyOutOfStockUI(merged);
        }
    } catch (err) {
        // Giữ nguyên giao diện mặc định nếu server Render đang ngủ
    }
});