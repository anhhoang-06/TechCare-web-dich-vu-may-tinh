// Trang "Xây dựng cấu hình PC". Dữ liệu linh kiện nằm trong pc-parts-data.js
// (cần nạp trước file này: PC_PARTS, PC_PRESETS).
(() => {
    const STORAGE_KEY = "techcare-pc-config";
    const DEFAULT_RAM_SLOTS = 4;
    const PSU_LOAD_LIMIT = 0.8;
    const BASE_SYSTEM_WATT = 100;

    const partsContainer = document.getElementById("pc-builder-parts");
    if (!partsContainer) {
        return;
    }

    const summaryList = document.getElementById("pc-summary-list");
    const totalPriceEl = document.getElementById("pc-total-price");
    const mobileTotalEl = document.getElementById("pc-mobile-total");
    const warningEl = document.getElementById("pc-warning");
    const powerEl = document.getElementById("pc-power");
    const missingEl = document.getElementById("pc-missing");
    const feedbackEl = document.getElementById("pc-feedback");
    const addAllButton = document.getElementById("pc-add-all");
    const resetButton = document.getElementById("pc-reset");
    const shareButton = document.getElementById("pc-share");
    const presetsContainer = document.getElementById("pc-presets");

    // partId -> option đang chọn
    const selected = {};
    let ramQty = 1;
    const controls = {};
    let qtyControl = null;

    function formatPrice(value) {
        return `${value.toLocaleString("vi-VN")} VNĐ`;
    }

    function findPart(partId) {
        return PC_PARTS.find((part) => part.id === partId);
    }

    // ===== Quy tắc tương thích =====
    // Mỗi hàm nhận một option và trả về lý do không tương thích (chuỗi) hoặc null nếu hợp.
    // Chỉ so với các linh kiện KHÁC đã chọn, nên có thể lọc hai chiều.
    const COMPAT = {
        cpu(option) {
            const { mainboard, ram } = selected;
            if (mainboard && option.socket !== mainboard.socket) {
                return `không khớp socket ${mainboard.socket}`;
            }
            if (ram && !option.ddr.includes(ram.ddr)) {
                return `không hỗ trợ ${ram.ddr}`;
            }
            return null;
        },
        mainboard(option) {
            const { cpu, ram, case: pcCase } = selected;
            if (cpu && option.socket !== cpu.socket) {
                return `không khớp socket ${cpu.socket}`;
            }
            if (ram && option.ddr !== ram.ddr) {
                return `không hỗ trợ ${ram.ddr}`;
            }
            if (pcCase && !pcCase.forms.includes(option.formFactor)) {
                return `không vừa case đã chọn`;
            }
            return null;
        },
        ram(option) {
            const { cpu, mainboard } = selected;
            if (cpu && !cpu.ddr.includes(option.ddr)) {
                return `CPU không hỗ trợ ${option.ddr}`;
            }
            if (mainboard && mainboard.ddr !== option.ddr) {
                return `mainboard dùng ${mainboard.ddr}`;
            }
            return null;
        },
        vga(option) {
            if (option.none && selected.cpu && !selected.cpu.igpu) {
                return "CPU không có đồ họa tích hợp";
            }
            return null;
        },
        case(option) {
            const { mainboard } = selected;
            if (mainboard && !option.forms.includes(mainboard.formFactor)) {
                return `không vừa mainboard ${mainboard.formFactor}`;
            }
            return null;
        },
        cooler(option) {
            if (option.stock && selected.cpu && !selected.cpu.stockCooler) {
                return "CPU không kèm tản";
            }
            return null;
        }
    };

    function getIncompatibility(partId, option) {
        const rule = COMPAT[partId];
        return rule ? rule(option) : null;
    }

    // Bỏ các lựa chọn không còn tương thích (chỉ xảy ra với dữ liệu khôi phục bị lệch).
    function dropIncompatible() {
        PC_PARTS.forEach((part) => {
            const current = selected[part.id];
            if (current && getIncompatibility(part.id, current)) {
                delete selected[part.id];
            }
        });
    }

    function getMaxRamKits() {
        const slots = selected.mainboard ? selected.mainboard.ramSlots : DEFAULT_RAM_SLOTS;
        const sticks = selected.ram ? selected.ram.sticks : 2;
        return Math.max(1, Math.floor(slots / sticks));
    }

    // ===== Dựng giao diện (chỉ một lần) =====
    function describeOption(part, option, reason) {
        let text = `${option.name} - ${formatPrice(option.price)}`;
        if ((part.id === "cpu" || part.id === "vga") && option.watt) {
            text += ` · ${option.watt}W`;
        }
        if (reason) {
            text += ` (${reason})`;
        }
        return text;
    }

    function buildParts() {
        PC_PARTS.forEach((part) => {
            const group = document.createElement("div");
            group.className = "pc-part-group";

            const label = document.createElement("label");
            label.className = "pc-part-label";
            label.setAttribute("for", `pc-part-${part.id}`);
            label.textContent = part.label + (part.required ? " *" : " (tùy chọn)");

            const select = document.createElement("select");
            select.id = `pc-part-${part.id}`;
            select.className = "pc-part-select";
            select.dataset.partId = part.id;
            select.setAttribute("aria-describedby", `pc-hint-${part.id}`);

            const placeholder = document.createElement("option");
            placeholder.value = "";
            placeholder.textContent = `-- Chọn ${part.label} --`;
            select.append(placeholder);

            const hint = document.createElement("small");
            hint.className = "pc-part-hint";
            hint.id = `pc-hint-${part.id}`;

            select.addEventListener("change", () => {
                const option = part.options.find((item) => item.id === select.value);
                if (option) {
                    selected[part.id] = option;
                } else {
                    delete selected[part.id];
                }
                hideFeedback();
                refreshAll();
            });

            group.append(label, select);

            if (part.id === "ram") {
                group.append(buildQtyControl());
            }

            group.append(hint);
            partsContainer.append(group);
            controls[part.id] = { select, hint };
        });
    }

    function buildQtyControl() {
        const container = document.createElement("div");
        container.className = "pc-part-qty";
        container.hidden = true;

        const label = document.createElement("label");
        label.setAttribute("for", "ram-quantity");
        label.textContent = "Số bộ:";

        const select = document.createElement("select");
        select.id = "ram-quantity";
        select.className = "pc-part-qty-select";
        select.addEventListener("change", () => {
            ramQty = Number(select.value);
            hideFeedback();
            refreshAll();
        });

        container.append(label, select);
        qtyControl = { container, select, maxKits: 0, sticks: 0 };
        return container;
    }

    // ===== Cập nhật giao diện (tái sử dụng DOM, không dựng lại cả form) =====
    function updateSelect(part) {
        const { select, hint } = controls[part.id];
        const entries = part.options.map((option) => ({
            option,
            reason: getIncompatibility(part.id, option)
        }));

        // Chỉ dựng lại danh sách khi tập tùy chọn thay đổi, để dropdown đang mở không bị đóng.
        const signature = entries.map((entry) => `${entry.option.id}:${entry.reason || ""}`).join("|");
        if (select.dataset.signature !== signature) {
            while (select.options.length > 1) {
                select.remove(1);
            }
            entries.forEach(({ option, reason }) => {
                const element = document.createElement("option");
                element.value = option.id;
                element.textContent = describeOption(part, option, reason);
                element.disabled = Boolean(reason);
                select.append(element);
            });
            select.dataset.signature = signature;
        }

        const current = selected[part.id];
        select.value = current ? current.id : "";

        const blocked = entries.filter((entry) => entry.reason).length;
        const notes = [];
        if (blocked > 0) {
            notes.push(`${blocked} sản phẩm bị khóa vì không tương thích với linh kiện đã chọn. Bỏ chọn linh kiện đó để mở khóa.`);
        }
        if (part.id === "vga" && selected.cpu && !selected.cpu.igpu) {
            notes.push("CPU đã chọn không có đồ họa tích hợp, cần chọn card đồ họa.");
        }
        if (part.id === "cooler" && selected.cpu && !selected.cpu.stockCooler) {
            notes.push("CPU đã chọn không kèm tản nhiệt, hãy chọn một tản nhiệt.");
        }
        hint.textContent = notes.join(" ");
        hint.hidden = notes.length === 0;
    }

    function updateQty() {
        if (!qtyControl) {
            return;
        }

        const sticks = selected.ram ? selected.ram.sticks : 2;
        const maxKits = getMaxRamKits();
        ramQty = Math.min(Math.max(ramQty, 1), maxKits);

        if (qtyControl.maxKits !== maxKits || qtyControl.sticks !== sticks) {
            qtyControl.select.replaceChildren();
            for (let count = 1; count <= maxKits; count += 1) {
                const option = document.createElement("option");
                option.value = String(count);
                option.textContent = `${count} bộ (${count * sticks} thanh)`;
                qtyControl.select.append(option);
            }
            qtyControl.maxKits = maxKits;
            qtyControl.sticks = sticks;
        }

        qtyControl.select.value = String(ramQty);
        qtyControl.container.hidden = !selected.ram;
    }

    // ===== Kiểm tra cảnh báo =====
    function estimatePower() {
        const { cpu, vga } = selected;
        if (!cpu) {
            return null;
        }
        const estimated = BASE_SYSTEM_WATT + (cpu.watt || 0) + (vga && vga.watt ? vga.watt : 0);
        const recommended = Math.ceil(estimated / PSU_LOAD_LIMIT / 50) * 50;
        return { estimated, recommended };
    }

    function checkWarnings() {
        const warnings = [];
        const { cpu, vga, psu, cooler, mainboard, ram } = selected;

        if (cpu && !cpu.igpu && (!vga || vga.none)) {
            warnings.push("CPU này không có đồ họa tích hợp, cấu hình cần có card đồ họa để xuất hình.");
        }

        if (cpu && !cpu.stockCooler && (!cooler || cooler.stock)) {
            warnings.push("CPU này không kèm tản nhiệt, hãy chọn tản nhiệt CPU.");
        }

        if (ram && mainboard && ramQty * ram.sticks > mainboard.ramSlots) {
            warnings.push(`Mainboard chỉ có ${mainboard.ramSlots} khe RAM, không đủ cho ${ramQty * ram.sticks} thanh.`);
        }

        const power = estimatePower();
        if (psu && power && power.estimated > psu.watt * PSU_LOAD_LIMIT) {
            warnings.push(`Công suất ước tính (~${power.estimated}W) cao so với nguồn ${psu.watt}W. Nên chọn nguồn từ ${power.recommended}W trở lên.`);
        }

        return warnings;
    }

    function renderWarnings(warnings) {
        warningEl.replaceChildren();
        if (warnings.length === 0) {
            warningEl.hidden = true;
            return;
        }

        const list = document.createElement("ul");
        warnings.forEach((message) => {
            const item = document.createElement("li");
            item.textContent = message;
            list.append(item);
        });
        warningEl.append(list);
        warningEl.hidden = false;
    }

    function renderSummary() {
        summaryList.replaceChildren();
        let total = 0;
        let count = 0;

        PC_PARTS.forEach((part) => {
            const item = selected[part.id];
            if (!item) {
                return;
            }

            count += 1;
            const qty = part.id === "ram" ? ramQty : 1;
            const lineTotal = item.price * qty;
            total += lineTotal;

            const row = document.createElement("li");
            row.className = "pc-summary-item";

            const name = document.createElement("span");
            name.textContent = `${part.label}: ${item.name}`;
            if (qty > 1) {
                const quantity = document.createElement("strong");
                quantity.textContent = ` (x${qty} bộ)`;
                name.append(quantity);
            }

            const price = document.createElement("span");
            price.textContent = formatPrice(lineTotal);

            row.append(name, price);
            summaryList.append(row);
        });

        if (count === 0) {
            const empty = document.createElement("li");
            empty.className = "pc-summary-empty";
            empty.textContent = "Chưa chọn linh kiện nào.";
            summaryList.append(empty);
        }

        totalPriceEl.textContent = formatPrice(total);
        if (mobileTotalEl) {
            mobileTotalEl.textContent = formatPrice(total);
        }

        const power = estimatePower();
        if (power) {
            powerEl.textContent = `Công suất ước tính ~${power.estimated}W · nguồn khuyến nghị từ ${power.recommended}W`;
            powerEl.hidden = false;
        } else {
            powerEl.hidden = true;
        }

        renderWarnings(checkWarnings());

        const missing = PC_PARTS
            .filter((part) => part.required && !selected[part.id])
            .map((part) => part.label);
        addAllButton.disabled = missing.length > 0;
        missingEl.textContent = missing.length > 0 ? `Còn thiếu: ${missing.join(", ")}` : "";
        missingEl.hidden = missing.length === 0;
    }

    // ===== Lưu / khôi phục cấu hình =====
    function serializeState() {
        const parts = {};
        PC_PARTS.forEach((part) => {
            if (selected[part.id]) {
                parts[part.id] = selected[part.id].id;
            }
        });
        return { parts, ramQty };
    }

    function applyState(state) {
        Object.keys(selected).forEach((key) => delete selected[key]);
        PC_PARTS.forEach((part) => {
            const id = state && state.parts ? state.parts[part.id] : undefined;
            const option = part.options.find((item) => item.id === id);
            if (option) {
                selected[part.id] = option;
            }
        });
        ramQty = state && Number.isInteger(state.ramQty) && state.ramQty > 0 ? state.ramQty : 1;
    }

    function saveState() {
        try {
            const state = serializeState();
            if (Object.keys(state.parts).length === 0) {
                localStorage.removeItem(STORAGE_KEY);
            } else {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
            }
        } catch (error) {
            console.warn("Không thể lưu cấu hình PC.", error);
        }
    }

    function readStateFromUrl() {
        const params = new URLSearchParams(window.location.search);
        const parts = {};
        let found = false;
        PC_PARTS.forEach((part) => {
            const value = params.get(part.id);
            if (value) {
                parts[part.id] = value;
                found = true;
            }
        });
        return found ? { parts, ramQty: Number(params.get("ramQty")) } : null;
    }

    function readStateFromStorage() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) {
                return null;
            }
            const state = JSON.parse(raw);
            return state && typeof state.parts === "object" && state.parts !== null ? state : null;
        } catch (error) {
            console.warn("Cấu hình PC đã lưu không hợp lệ, bỏ qua.", error);
            return null;
        }
    }

    function buildShareUrl() {
        const url = new URL(window.location.href);
        url.search = "";
        url.hash = "";
        const state = serializeState();
        Object.entries(state.parts).forEach(([partId, optionId]) => url.searchParams.set(partId, optionId));
        if (state.ramQty > 1) {
            url.searchParams.set("ramQty", String(state.ramQty));
        }
        return url.toString();
    }

    // ===== Phản hồi cho người dùng =====
    let feedbackTimer = null;

    function showFeedback(message) {
        window.clearTimeout(feedbackTimer);
        feedbackEl.textContent = message;
        feedbackEl.hidden = false;
        feedbackTimer = window.setTimeout(hideFeedback, 4000);
    }

    function hideFeedback() {
        window.clearTimeout(feedbackTimer);
        feedbackEl.textContent = "";
        feedbackEl.hidden = true;
    }

    // ===== Điều phối =====
    function refreshAll() {
        dropIncompatible();
        PC_PARTS.forEach(updateSelect);
        updateQty();
        renderSummary();
        saveState();
    }

    function buildPresets() {
        if (!presetsContainer || !Array.isArray(PC_PRESETS)) {
            return;
        }

        PC_PRESETS.forEach((preset) => {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "pc-preset-button";
            button.textContent = preset.label;
            button.title = preset.description;
            button.addEventListener("click", () => {
                applyState({ parts: preset.parts, ramQty: preset.ramQty });
                refreshAll();
                showFeedback(`Đã áp dụng cấu hình mẫu "${preset.label}". Bạn vẫn có thể thay đổi từng linh kiện.`);
            });
            presetsContainer.append(button);
        });
    }

    addAllButton.addEventListener("click", () => {
        const items = [];
        PC_PARTS.forEach((part) => {
            const item = selected[part.id];
            if (!item || item.free) {
                return;
            }

            const qty = part.id === "ram" ? ramQty : 1;
            for (let index = 1; index <= qty; index += 1) {
                const suffix = qty > 1 ? ` (Bộ ${index}/${qty})` : "";
                items.push({ name: `[PC] ${part.label}: ${item.name}${suffix}`, price: item.price });
            }
        });

        if (items.length === 0) {
            return;
        }

        // Cấu hình đã được tự lưu, nên nếu chuyển sang trang đăng nhập thì quay lại vẫn còn nguyên.
        if (!window.TechCareCart.addItems(items)) {
            return;
        }

        const originalText = addAllButton.textContent;
        addAllButton.textContent = "Đã thêm vào giỏ";
        showFeedback(`Đã thêm ${items.length} sản phẩm vào giỏ hàng.`);
        window.setTimeout(() => {
            addAllButton.textContent = originalText;
        }, 1500);
    });

    resetButton.addEventListener("click", () => {
        applyState(null);
        hideFeedback();
        refreshAll();
    });

    shareButton.addEventListener("click", async () => {
        if (Object.keys(selected).length === 0) {
            showFeedback("Hãy chọn ít nhất một linh kiện trước khi chia sẻ.");
            return;
        }

        const url = buildShareUrl();
        try {
            await navigator.clipboard.writeText(url);
            showFeedback("Đã sao chép liên kết cấu hình.");
        } catch (error) {
            console.warn("Không thể ghi vào clipboard.", error);
            window.prompt("Sao chép liên kết cấu hình:", url);
        }
    });

    buildParts();
    buildPresets();
    applyState(readStateFromUrl() || readStateFromStorage());
    refreshAll();
})();