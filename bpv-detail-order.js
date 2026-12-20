// =========================================================================
// MODULE ĐẶT HÀNG COD ĐỒNG BỘ & TRỢ LÝ AI DÙNG CHUNG CHO 28 TRANG SẢN PHẨM
// Tuân thủ Nghị định 52/2013/NĐ-CP & Nghị định 85/2021/NĐ-CP - CÔNG TY TNHH B.P.V
// =========================================================================
(function () {
	const API_BASE = "https://bot-webste.onrender.com";
	const API_CHAT_URL = `${API_BASE}/api/chat`;
	const API_ORDER_URL = `${API_BASE}/api/order`;
	const API_CANCEL_URL = `${API_BASE}/api/order/cancel`;
	const CHAT_KEY = "bpv_chat_history";

	function getCurrentSlug() {
		const path = (window.location.pathname || "").split("?")[0].split("#")[0];
		return path.substring(path.lastIndexOf("/") + 1).trim();
	}

	// Xuất sẵn tiện ích dùng chung nếu trang chủ hoặc script khác cần gọi
	window.BPVOrderSync = {
		API_BASE,
		getCurrentSlug,
		async submitOrder(payload) {
			const res = await fetch(API_ORDER_URL, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(payload)
			});
			const data = await res.json().catch(() => ({}));
			if (!res.ok || data.status !== "success") {
				throw new Error(data.detail || data.error || "Không thể tạo đơn hàng, vui lòng thử lại.");
			}
			return data;
		},
		async cancelOrder(orderId) {
			const res = await fetch(API_CANCEL_URL, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ order_id: String(orderId || "").trim().toUpperCase(), source: "Website" })
			});
			const data = await res.json().catch(() => ({}));
			if (!res.ok || data.status !== "success") {
				throw new Error(data.detail || data.error || "Không thể hủy đơn hàng.");
			}
			return data;
		}
	};

	// 1. Nạp tự động SweetAlert2 nếu trang chi tiết chưa khai báo trong <head>
	if (typeof window.Swal === "undefined") {
		const swalCss = document.createElement("link");
		swalCss.rel = "stylesheet";
		swalCss.href = "https://cdn.jsdelivr.net/npm/sweetalert2@11.7.3/dist/sweetalert2.min.css";
		document.head.appendChild(swalCss);

		const swalJs = document.createElement("script");
		swalJs.src = "https://cdn.jsdelivr.net/npm/sweetalert2@11.7.3/dist/sweetalert2.all.min.js";
		document.head.appendChild(swalJs);
	}

	function showAlert(title, text, icon) {
		if (typeof window.Swal !== "undefined") {
			window.Swal.fire(title, text, icon);
		} else {
			alert(title + "\n" + text);
		}
	}

	// 2. Tiêm CSS đồng bộ cho cả 3 thương hiệu (Body&Mind, Beauty Formulas, Bioxcin)
	const styleEl = document.createElement("style");
	styleEl.textContent = `
		:root {
			--bpv-accent: #00ff88;
			--bpv-accent-dark: #008542;
		}
		.swal2-container { z-index: 20000 !important; }
		.policy-modal-overlay { z-index: 10050 !important; }

		.modal-close-circle {
			width: 34px; height: 34px; border-radius: 50%;
			background: rgba(255, 255, 255, 0.1) !important; color: #ffffff !important;
			display: flex; align-items: center; justify-content: center; transition: 0.2s;
		}
		.modal-close-circle:hover { background: var(--bpv-accent) !important; color: #000 !important; }
		body.light-mode .modal-close-circle { background: #f1f5f9 !important; color: #333333 !important; }
		body.light-mode .modal-close-circle:hover { background: var(--bpv-accent-dark) !important; color: #ffffff !important; }

		/* Order Modal */
		.order-modal-overlay {
			position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
			background: rgba(0, 0, 0, 0.75); backdrop-filter: blur(12px);
			z-index: 9999; display: flex; align-items: center; justify-content: center;
			opacity: 0; visibility: hidden; transition: all 0.3s ease; padding: 15px;
		}
		.order-modal-overlay.active { opacity: 1; visibility: visible; }
		.order-modal-box {
			width: 100%; max-width: 500px; max-height: 92vh; overflow-y: auto; padding: 26px 28px;
			background: rgba(20, 22, 28, 0.96) !important; border: 1px solid rgba(0, 255, 136, 0.3) !important;
			border-radius: 24px; box-shadow: 0 25px 60px rgba(0,0,0,0.8) !important;
			transform: translateY(20px) scale(0.95); transition: all 0.3s ease; color: #fff;
		}
		.order-modal-overlay.active .order-modal-box { transform: translateY(0) scale(1); }
		body.light-mode .order-modal-box { background: #ffffff !important; color: #222 !important; border: 1px solid rgba(0, 133, 66, 0.25) !important; }

		.order-summary-tag {
			background: rgba(0, 255, 136, 0.1); border: 1px solid rgba(0, 255, 136, 0.3);
			border-radius: 14px; padding: 12px 15px; margin-bottom: 16px;
		}
		body.light-mode .order-summary-tag { background: rgba(0, 133, 66, 0.08); border-color: rgba(0, 133, 66, 0.25); }

		.detail-qty-box {
			display: flex; align-items: center; background: rgba(255, 255, 255, 0.08);
			border: 1px solid rgba(255, 255, 255, 0.15); border-radius: 12px; padding: 2px 8px;
		}
		body.light-mode .detail-qty-box { background: rgba(0, 0, 0, 0.05); border-color: rgba(0, 0, 0, 0.15); }
		.detail-qty-btn { background: none; border: none; color: #ccc; font-size: 1.1rem; font-weight: 700; width: 28px; height: 28px; cursor: pointer; }
		.detail-qty-btn:hover { color: var(--bpv-accent); }
		body.light-mode .detail-qty-btn { color: #444; }
		.detail-qty-num { width: 30px; text-align: center; font-weight: 700; font-size: 0.95rem; }

		.order-modal-box label, .order-modal-box .small, .order-modal-box .order-summary-tag { color: #e0e0e0 !important; }
		.order-modal-box .form-control {
			background: rgba(255, 255, 255, 0.07) !important; border: 1px solid rgba(255, 255, 255, 0.15) !important;
			color: #fff !important; border-radius: 12px; padding: 10px 14px;
		}
		.order-modal-box .form-control::placeholder { color: rgba(255, 255, 255, 0.5) !important; opacity: 1; }
		.order-modal-box .form-check-input { background-color: rgba(255,255,255,0.12); border: 1px solid rgba(255,255,255,0.45); cursor: pointer; }
		.order-modal-box .form-check-input:checked { background-color: var(--bpv-accent-dark); border-color: var(--bpv-accent); }

		body.light-mode .order-modal-box label, body.light-mode .order-modal-box .small { color: #333333 !important; }
		body.light-mode .order-modal-box .order-summary-tag { color: #111111 !important; }
		body.light-mode .order-modal-box .form-control { background: #ffffff !important; border-color: rgba(0, 0, 0, 0.2) !important; color: #111 !important; }
		body.light-mode .order-modal-box .form-control::placeholder { color: #888 !important; }
		body.light-mode .order-modal-box .form-check-input { background-color: #fff; border-color: rgba(0,0,0,0.35); }
		body.light-mode .order-modal-box .form-check-input:checked { background-color: var(--bpv-accent-dark); border-color: var(--bpv-accent-dark); }

		.text-bpv-accent { color: var(--bpv-accent) !important; }
		body.light-mode .text-bpv-accent { color: var(--bpv-accent-dark) !important; }

		.btn-detail-confirm {
			background: linear-gradient(135deg, var(--bpv-accent-dark), var(--bpv-accent));
			color: #050505 !important; font-weight: 700; border: none; border-radius: 30px; transition: 0.3s;
		}
		.btn-detail-confirm:hover { box-shadow: 0 0 18px rgba(0, 255, 136, 0.5); transform: translateY(-2px); }
		body.light-mode .btn-detail-confirm { background: var(--bpv-accent-dark); color: #ffffff !important; }

		/* Floating Chat Button & AI Chat Overlay */
		.floating-chat-btn {
			position: fixed; bottom: 90px; right: 30px; width: 60px; height: 60px; border-radius: 50%;
			background: linear-gradient(135deg, var(--bpv-accent-dark), var(--bpv-accent));
			color: #11111b; border: none; box-shadow: 0 10px 25px rgba(0, 255, 136, 0.4);
			display: flex; align-items: center; justify-content: center; font-size: 1.8rem;
			cursor: pointer; z-index: 9998; transition: all 0.3s ease; animation: bpvPulseGlow 2s infinite;
		}
		.floating-chat-btn:hover { transform: translateY(-5px) scale(1.05); }
		body.light-mode .floating-chat-btn { background: var(--bpv-accent-dark); color: #ffffff; box-shadow: 0 10px 25px rgba(0, 133, 66, 0.3); }
		@keyframes bpvPulseGlow {
			0% { box-shadow: 0 0 0 0 rgba(0, 255, 136, 0.7); }
			70% { box-shadow: 0 0 0 15px rgba(0, 255, 136, 0); }
			100% { box-shadow: 0 0 0 0 rgba(0, 255, 136, 0); }
		}

		.ai-chat-overlay {
			position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
			background: rgba(0, 0, 0, 0.8); backdrop-filter: blur(10px);
			z-index: 10000; display: flex; align-items: center; justify-content: center;
			opacity: 0; visibility: hidden; transition: all 0.3s ease;
		}
		.ai-chat-overlay.active { opacity: 1; visibility: visible; }
		.ai-chat-box {
			width: 95%; max-width: 500px; height: 80vh; max-height: 650px;
			background: #1e1e2e; border: 1px solid #45475a; border-radius: 20px;
			display: flex; flex-direction: column; overflow: hidden;
			box-shadow: 0 20px 50px rgba(0,0,0,0.5); transform: translateY(20px) scale(0.95); transition: all 0.3s ease;
		}
		.ai-chat-overlay.active .ai-chat-box { transform: translateY(0) scale(1); }
		body.light-mode .ai-chat-box { background: #f8f9fa; border-color: #dee2e6; }
		.ai-chat-header { background: #313244; padding: 15px 20px; border-bottom: 1px solid #45475a; display: flex; justify-content: space-between; align-items: center; }
		body.light-mode .ai-chat-header { background: #ffffff; border-color: #dee2e6; }
		.ai-chat-title { font-weight: 700; color: var(--bpv-accent); margin: 0; display: flex; align-items: center; gap: 8px; font-size: 1.1rem; }
		body.light-mode .ai-chat-title { color: var(--bpv-accent-dark); }
		.ai-chat-close { background: none; border: none; color: #a6adc8; font-size: 1.2rem; cursor: pointer; }
		body.light-mode .ai-chat-close { color: #6c757d; }
		.ai-chat-messages { flex: 1; padding: 20px; overflow-y: auto; display: flex; flex-direction: column; gap: 15px; background: #181825; }
		body.light-mode .ai-chat-messages { background: #f4f7f9; }
		.ai-msg { max-width: 85%; padding: 12px 16px; border-radius: 16px; font-size: 0.95rem; line-height: 1.5; white-space: pre-wrap; word-break: break-word; }
		.ai-msg.user { background: #89b4fa; color: #11111b; align-self: flex-end; border-bottom-right-radius: 4px; }
		.ai-msg.bot { background: #313244; color: #cdd6f4; align-self: flex-start; border-bottom-left-radius: 4px; border: 1px solid #45475a; }
		body.light-mode .ai-msg.user { background: var(--bpv-accent-dark); color: #ffffff; }
		body.light-mode .ai-msg.bot { background: #ffffff; color: #333333; border-color: #dee2e6; }
		.ai-chat-input-area { padding: 15px; background: #28283d; border-top: 1px solid #45475a; display: flex; gap: 10px; }
		body.light-mode .ai-chat-input-area { background: #ffffff; border-color: #dee2e6; }
		.ai-chat-input { flex: 1; background: #181825; color: #cdd6f4; border: 1px solid #45475a; border-radius: 20px; padding: 10px 15px; font-size: 0.95rem; outline: none; }
		body.light-mode .ai-chat-input { background: #f8f9fa; color: #333; border-color: #dee2e6; }
		.ai-chat-send { background: var(--bpv-accent); color: #11111b; border: none; width: 42px; height: 42px; border-radius: 50%; display: flex; align-items: center; justify-content: center; cursor: pointer; }
		body.light-mode .ai-chat-send { background: var(--bpv-accent-dark); color: #ffffff; }

		@media (max-width: 768px) {
			.floating-chat-btn { bottom: 90px; right: 20px; width: 55px; height: 55px; font-size: 1.6rem; }
		}
	`;
	document.head.appendChild(styleEl);

	document.addEventListener("DOMContentLoaded", () => {
		// 3. Tiêm HTML của Order Modal & Khung Chat nếu trang chưa có
		if (!document.getElementById("orderModal")) {
			const wrapper = document.createElement("div");
			wrapper.innerHTML = `
				<div class="order-modal-overlay" id="orderModal">
					<div class="order-modal-box">
						<div class="d-flex justify-content-between align-items-center mb-3">
							<h4 class="mb-0 text-bpv-accent fs-5 fw-bold"><i class="ti ti-shopping-cart-check me-2"></i>Xác Nhận Đặt Hàng (COD)</h4>
							<button type="button" class="btn border-0 p-0 modal-close-circle" id="closeOrderModal"><i class="ti ti-x fs-5"></i></button>
						</div>

						<div class="order-summary-tag">
							<div class="fw-bold fs-6" id="modalProdName">Tên sản phẩm</div>
							<div class="d-flex justify-content-between align-items-center mt-2">
								<div class="d-flex align-items-center gap-2">
									<span class="small">Số lượng:</span>
									<div class="detail-qty-box">
										<button type="button" class="detail-qty-btn" id="modalQtyMinus">−</button>
										<span class="detail-qty-num" id="modalProdQty">1</span>
										<button type="button" class="detail-qty-btn" id="modalQtyPlus">+</button>
									</div>
								</div>
								<span class="fs-5 fw-bold text-bpv-accent" id="modalProdTotal">0đ</span>
							</div>
							<div class="mt-2 pt-2 border-top border-secondary border-opacity-25 small" style="font-size: 0.78rem; line-height: 1.45;">
								<div><i class="ti ti-check text-bpv-accent me-1"></i>Giá sản phẩm <strong>đã bao gồm thuế VAT</strong> · Thanh toán tiền mặt khi nhận hàng (<strong>COD</strong> – hỗ trợ đồng kiểm ngoại quan).</div>
								<div id="modalShipNote" class="mt-1"><i class="ti ti-truck-delivery text-bpv-accent me-1"></i>Chưa gồm phí vận chuyển (Nhất Tín Logistics tính theo khu vực; <strong>Miễn phí ship</strong> đơn trên 500.000đ).</div>
							</div>
						</div>

						<form id="formDatHangNhanh">
							<input type="hidden" id="order_sanPham">
							<input type="hidden" id="order_soLuong">

							<div class="mb-2">
								<label class="small fw-bold mb-1" for="order_hoTen">Họ và tên người nhận *</label>
								<input type="text" class="form-control" id="order_hoTen" required placeholder="Nhập họ tên của bạn">
							</div>
							<div class="mb-2">
								<label class="small fw-bold mb-1" for="order_soDienThoai">Số điện thoại liên hệ (10 số) *</label>
								<input type="tel" class="form-control" id="order_soDienThoai" required placeholder="Ví dụ: 0912345678">
							</div>
							<div class="mb-2">
								<label class="small fw-bold mb-1" for="order_diaChi">Địa chỉ nhận hàng chi tiết *</label>
								<input type="text" class="form-control" id="order_diaChi" required placeholder="Số nhà, tên đường, Phường/Xã, Quận/Huyện, Tỉnh/TP">
							</div>
							<div class="mb-2">
								<label class="small fw-bold mb-1" for="order_email">Email nhận thông báo đơn hàng (Tùy chọn)</label>
								<input type="email" class="form-control" id="order_email" placeholder="Ví dụ: khachhang@gmail.com">
							</div>
							<div class="mb-3">
								<label class="small fw-bold mb-1" for="order_ghiChu">Ghi chú thêm (Tùy chọn)</label>
								<input type="text" class="form-control" id="order_ghiChu" placeholder="VD: Giao giờ hành chính...">
							</div>

							<div class="form-check mb-3">
								<input class="form-check-input" type="checkbox" id="order_dongY" required>
								<label class="form-check-label small" for="order_dongY" style="font-size: 0.8rem; line-height: 1.45;">
									Tôi đã rà soát thông tin và đồng ý với <a href="/dieu-khoan" target="_blank" rel="noopener noreferrer" class="text-green text-decoration-underline">Điều khoản sử dụng</a>, <a href="/chinh-sach-bao-mat" target="_blank" rel="noopener noreferrer" class="text-green text-decoration-underline">Chính sách bảo mật</a>, <a href="/chinh-sach-hoan-tien-cham-dut-dich-vu" target="_blank" rel="noopener noreferrer" class="text-green text-decoration-underline">Chính sách đổi trả &amp; hoàn tiền</a> và <a href="/quyen-va-nghia-vu-cua-cac-ben" target="_blank" rel="noopener noreferrer" class="text-green text-decoration-underline">Quyền và nghĩa vụ của các bên</a>.
								</label>
							</div>

							<button type="submit" class="btn btn-detail-confirm w-100 py-3" id="submitOrderBtn">
								<i class="ti ti-shopping-cart-check me-2"></i> XÁC NHẬN ĐẶT HÀNG (COD)
							</button>
						</form>
					</div>
				</div>

				<button id="floatingChatBtn" type="button" class="floating-chat-btn" title="Mở Trợ lý B.P.V & Hỗ trợ đặt hàng">
					<i class="ti ti-message-chatbot"></i>
				</button>

				<div class="ai-chat-overlay" id="aiChatOverlay">
					<div class="ai-chat-box">
						<div class="ai-chat-header">
							<h5 class="ai-chat-title"><i class="ti ti-robot"></i> Trợ lý B.P.V</h5>
							<button type="button" class="ai-chat-close" id="closeAiChat"><i class="ti ti-x"></i></button>
						</div>
						<div class="ai-chat-messages" id="aiChatMessages"></div>
						<div class="ai-chat-input-area">
							<input type="text" class="ai-chat-input" id="aiChatInputText" placeholder="Nhập tin nhắn..." autocomplete="off">
							<button type="button" class="ai-chat-send" id="aiChatSendBtn"><i class="ti ti-send"></i></button>
						</div>
					</div>
				</div>
			`;
			document.body.appendChild(wrapper);
		}

		// 4. Khởi tạo logic Popup Đặt hàng & Khung Chat AI
		const orderModal = document.getElementById("orderModal");
		const closeOrderModal = document.getElementById("closeOrderModal");
		const aiChatOverlay = document.getElementById("aiChatOverlay");
		const aiChatMessages = document.getElementById("aiChatMessages");
		const aiChatInputText = document.getElementById("aiChatInputText");
		const aiChatSendBtn = document.getElementById("aiChatSendBtn");
		const closeAiChat = document.getElementById("closeAiChat");
		const floatingChatBtn = document.getElementById("floatingChatBtn");

		let currentUserId = localStorage.getItem("bpv_user_id");
		if (!currentUserId) {
			currentUserId = "khach_web_" + Date.now();
			localStorage.setItem("bpv_user_id", currentUserId);
		}

		let modalUnitPrice = 0;
		let modalQty = 1;

		function formatVND(amount) {
			return Number(amount || 0).toLocaleString("vi-VN") + "đ";
		}

		function updateModalSummary() {
			const total = modalUnitPrice * modalQty;
			document.getElementById("modalProdQty").textContent = modalQty;
			document.getElementById("modalProdTotal").textContent = formatVND(total);
			document.getElementById("order_soLuong").value = modalQty;

			const shipNoteEl = document.getElementById("modalShipNote");
			if (shipNoteEl) {
				if (total > 500000) {
					shipNoteEl.innerHTML = '<i class="ti ti-truck-delivery text-bpv-accent me-1"></i><strong>Miễn phí vận chuyển toàn quốc</strong> (Đơn hàng trên 500.000đ).';
				} else {
					shipNoteEl.innerHTML = '<i class="ti ti-truck-delivery text-bpv-accent me-1"></i>Chưa gồm phí vận chuyển (Nhất Tín Logistics tính theo khu vực; <strong>Miễn phí ship</strong> đơn trên 500.000đ).';
				}
			}
		}

		function openDetailOrderPopup(prodName, unitPrice) {
			modalUnitPrice = unitPrice;
			modalQty = 1;
			document.getElementById("modalProdName").textContent = prodName;
			document.getElementById("order_sanPham").value = prodName;
			updateModalSummary();
			orderModal.classList.add("active");
		}

		// Bắt sự kiện cho nút Đặt Mua trên trang chi tiết
		const buyButtons = document.querySelectorAll(".detail-buy-btn, .product-info .btn-green-full, .product-info .btn-plum-full, .product-info .btn-blue-full");
		buyButtons.forEach((btn) => {
			btn.addEventListener("click", function (e) {
				e.preventDefault();
				if (this.classList.contains("disabled") || this.disabled) return;

				let prodName = this.dataset.name;
				if (!prodName) {
					const h1 = document.querySelector(".product-info h1");
					prodName = h1 ? h1.textContent.trim() : document.title.split("-")[0].trim();
				}

				let unitPrice = parseInt(this.dataset.price || "0", 10);
				if (!unitPrice) {
					const priceEl = document.querySelector(".legal-price-box .fs-3");
					const digits = priceEl ? priceEl.textContent.replace(/\D/g, "") : "0";
					unitPrice = parseInt(digits || "0", 10);
				}

				openDetailOrderPopup(prodName, unitPrice);
			});
		});

		document.getElementById("modalQtyMinus").addEventListener("click", () => {
			if (modalQty > 1) { modalQty--; updateModalSummary(); }
		});
		document.getElementById("modalQtyPlus").addEventListener("click", () => {
			modalQty++; updateModalSummary();
		});
		closeOrderModal.addEventListener("click", () => orderModal.classList.remove("active"));
		orderModal.addEventListener("click", (e) => {
			if (e.target === orderModal) orderModal.classList.remove("active");
		});

		function escapeHtml(str) {
			const div = document.createElement("div");
			div.textContent = str;
			return div.innerHTML;
		}

		function addChatMessage(sender, text, isSave = true) {
			const msgDiv = document.createElement("div");
			msgDiv.className = "ai-msg " + sender;
			if (sender === "bot") {
				msgDiv.innerHTML = escapeHtml(String(text)).replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
			} else {
				msgDiv.textContent = String(text);
			}
			aiChatMessages.appendChild(msgDiv);
			aiChatMessages.scrollTop = aiChatMessages.scrollHeight;

			if (isSave) {
				let messages = [];
				try {
					const history = localStorage.getItem(CHAT_KEY);
					messages = history ? JSON.parse(history) : [];
				} catch (err) { messages = []; }
				messages.push({ sender: sender, text: String(text) });
				if (messages.length > 30) messages = messages.slice(-30);
				localStorage.setItem(CHAT_KEY, JSON.stringify(messages));
			}
		}

		function renderChatHistoryOrWelcome() {
			aiChatMessages.innerHTML = "";
			try {
				const savedHistory = localStorage.getItem(CHAT_KEY);
				if (savedHistory) {
					const messages = JSON.parse(savedHistory);
					if (Array.isArray(messages) && messages.length > 0) {
						messages.forEach((m) => addChatMessage(m.sender, m.text, false));
						return;
					}
				}
			} catch (err) {}
			addChatMessage("bot", "Xin chào! Mình là trợ lý của CÔNG TY TNHH B.P.V. Mình có thể hỗ trợ thông tin sản phẩm hay đặt hàng cho bạn?", false);
		}

		closeAiChat.addEventListener("click", () => aiChatOverlay.classList.remove("active"));
		floatingChatBtn.addEventListener("click", () => {
			renderChatHistoryOrWelcome();
			aiChatOverlay.classList.add("active");
			setTimeout(() => aiChatInputText.focus(), 250);
		});

		async function sendChatMessage() {
			const text = aiChatInputText.value.trim();
			if (!text) return;

			addChatMessage("user", text);
			aiChatInputText.value = "";
			aiChatInputText.disabled = true;
			aiChatSendBtn.disabled = true;

			const typingDiv = document.createElement("div");
			typingDiv.className = "ai-msg bot";
			typingDiv.innerHTML = '<i class="ti ti-dots ti-spin"></i> Bạn đợi B.P.V một chút nhé...';
			aiChatMessages.appendChild(typingDiv);
			aiChatMessages.scrollTop = aiChatMessages.scrollHeight;

			try {
				const resp = await fetch(API_CHAT_URL, {
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({ user_id: currentUserId, message: text })
				});
				const data = await resp.json();
				typingDiv.remove();
				addChatMessage("bot", data.reply || "Cảm ơn bạn, B.P.V đã ghi nhận thông tin.");
			} catch (err) {
				typingDiv.remove();
				addChatMessage("bot", "Hệ thống đang bận một chút, bạn vui lòng gọi Hotline +028.3519.3043 hoặc thử lại sau nhé.", false);
			} finally {
				aiChatInputText.disabled = false;
				aiChatSendBtn.disabled = false;
				aiChatInputText.focus();
			}
		}

		aiChatSendBtn.addEventListener("click", sendChatMessage);
		aiChatInputText.addEventListener("keypress", (e) => {
			if (e.key === "Enter") sendChatMessage();
		});

		// 5. GỬI ĐƠN TRỰC TIẾP VỀ /api/order (ĐỒNG BỘ SHEETS + KHO + TELEGRAM + EMAIL)
		document.getElementById("formDatHangNhanh").addEventListener("submit", async function (e) {
			e.preventDefault();
			const hoTen = document.getElementById("order_hoTen").value.trim();
			const soDienThoai = document.getElementById("order_soDienThoai").value.trim().replace(/\D/g, "");
			const diaChi = document.getElementById("order_diaChi").value.trim();
			const email = document.getElementById("order_email").value.trim();
			const ghiChu = document.getElementById("order_ghiChu").value.trim();
			const dongY = document.getElementById("order_dongY").checked;
			const sanPham = document.getElementById("order_sanPham").value;
			const soLuong = parseInt(document.getElementById("order_soLuong").value || "1", 10);
			const currentSlug = getCurrentSlug();

			if (!/^0\d{9}$/.test(soDienThoai)) {
				showAlert("Số điện thoại chưa hợp lệ", "Vui lòng nhập số điện thoại gồm đúng 10 chữ số và bắt đầu bằng số 0.", "warning");
				return;
			}
			if (diaChi.length < 10) {
				showAlert("Địa chỉ chưa đầy đủ", "Vui lòng nhập rõ Số nhà/Tên đường, Phường/Xã, Quận/Huyện và Tỉnh/Thành phố để giao hàng chính xác.", "warning");
				return;
			}
			if (!dongY) {
				showAlert("Xác nhận điều khoản", "Vui lòng tích chọn đồng ý với Điều kiện giao dịch chung & Chính sách bảo mật của B.P.V.", "warning");
				return;
			}

			const submitBtn = document.getElementById("submitOrderBtn");
			const oldText = submitBtn.innerHTML;
			submitBtn.innerHTML = '<i class="ti ti-loader ti-spin me-2"></i> ĐANG XỬ LÝ ĐƠN HÀNG...';
			submitBtn.disabled = true;

			try {
				const data = await window.BPVOrderSync.submitOrder({
					customer_name: hoTen,
					phone: soDienThoai,
					email: email || "Không có",
					address: diaChi,
					note: ghiChu,
					source: `Trang SP (${currentSlug || "bpvco.vn"})`,
					slug: currentSlug,
					product_name: sanPham,
					quantity: soLuong
				});

				const orderedItem = (data.items && data.items[0]) ? data.items[0] : { product_name: sanPham, quantity: soLuong };
				const confirmMsg =
					`ĐẶT HÀNG THÀNH CÔNG!\n` +
					`Mã đơn: ${data.order_id}\n` +
					`Sản phẩm: ${orderedItem.product_name} (SL: ${orderedItem.quantity})\n` +
					`Tổng tiền: ${data.total_price}\n` +
					`Người nhận: ${hoTen} - ${soDienThoai}\n` +
					`Địa chỉ: ${diaChi}\n` +
					`Vận chuyển: ${data.shipping_fee_note}\n` +
					`${data.delivery_note}\n\n` +
					`Nhân viên B.P.V sẽ sớm gọi xác nhận đơn trước khi gửi hàng. Nếu cần hủy đơn, anh/chị chỉ cần nhắn "hủy ${data.order_id}" ngay tại khung chat này hoặc gọi hotline 028.3519.3043 ạ.`;

				this.reset();
				orderModal.classList.remove("active");

				renderChatHistoryOrWelcome();
				aiChatOverlay.classList.add("active");
				addChatMessage("user", `Đặt mua: ${orderedItem.product_name} (SL: ${orderedItem.quantity}) - Người nhận: ${hoTen} (${soDienThoai})`);
				addChatMessage("bot", confirmMsg);
			} catch (err) {
				showAlert("Không thể đặt hàng", err.message || "Kết nối tạm thời gián đoạn, bạn vui lòng thử lại hoặc gọi Hotline +028.3519.3043.", "error");
			} finally {
				submitBtn.innerHTML = oldText;
				submitBtn.disabled = false;
			}
		});
	});
})();