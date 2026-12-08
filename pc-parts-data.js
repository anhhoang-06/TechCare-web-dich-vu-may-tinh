// Dữ liệu linh kiện cho trang "Xây dựng cấu hình PC".
// Muốn đổi giá hoặc thêm sản phẩm chỉ cần sửa file này.
//
// Giá cập nhật theo niêm yết của các cửa hàng bán lẻ tại Việt Nam (GearVN, Phong Vũ,
// Cellphones, Hoàng Hà PC, MemoryZone) trong khoảng tháng 10 - 12/2026.
// Dòng nào có chú thích [CHƯA XÁC MINH GIÁ] là giá cũ, chưa tìm được niêm yết hiện tại,
// cần đối chiếu lại trước khi dùng thật.
//
// Thuộc tính dùng để kiểm tra tương thích:
//   cpu:       socket, ddr (các chuẩn RAM CPU hỗ trợ), igpu, stockCooler, watt
//   mainboard: socket, ddr, ramSlots (số khe RAM), formFactor
//   ram:       ddr, sticks (số thanh trong 1 bộ)
//   vga:       none (tùy chọn "không dùng card rời"), watt
//   cooler:    stock (tản kèm CPU)
//   case:      forms (các cỡ mainboard case hỗ trợ)
//   free:      true = mục giá 0đ, không đưa vào giỏ hàng
//
// Lưu ý về "watt" của CPU: dùng công suất cơ bản (TDP/PBP) để ước tính nguồn. Các CPU Intel
// đuôi K có thể tiêu thụ cao hơn nhiều khi turbo (khoảng 180 - 250W), nên nếu dùng bộ K
// nên chọn nguồn dư công suất.
// Thông số igpu / stockCooler / ramSlots nên được đối chiếu với sản phẩm thực tế.

const PC_PARTS = [
    {
        id: "cpu",
        label: "CPU",
        required: true,
        options: [
            // ----- AMD AM4 -----
            { id: "r5-5600", name: "AMD Ryzen 5 5600 (AM4)", price: 3729000, socket: "AM4", ddr: ["DDR4"], watt: 65, igpu: false, stockCooler: true },
            { id: "r7-5700x", name: "AMD Ryzen 7 5700X Tray (AM4)", price: 4290000, socket: "AM4", ddr: ["DDR4"], watt: 65, igpu: false, stockCooler: false },
            { id: "r7-5800x3d", name: "AMD Ryzen 7 5800X3D (AM4)", price: 9559000, socket: "AM4", ddr: ["DDR4"], watt: 105, igpu: false, stockCooler: false },
            // ----- AMD AM5 -----
            { id: "r5-7600", name: "AMD Ryzen 5 7600 (AM5)", price: 5790000, socket: "AM5", ddr: ["DDR5"], watt: 65, igpu: true, stockCooler: true },
            { id: "r7-7800x3d", name: "AMD Ryzen 7 7800X3D (AM5)", price: 11990000, socket: "AM5", ddr: ["DDR5"], watt: 120, igpu: true, stockCooler: false },
            { id: "r7-9700x", name: "AMD Ryzen 7 9700X (AM5)", price: 9990000, socket: "AM5", ddr: ["DDR5"], watt: 65, igpu: true, stockCooler: false },
            // ----- Intel LGA1700 (12th / 14th gen, ghép được mainboard DDR4 hoặc DDR5) -----
            { id: "i3-12100", name: "Intel Core i3-12100 (LGA1700)", price: 3390000, socket: "LGA1700", ddr: ["DDR4", "DDR5"], watt: 60, igpu: true, stockCooler: true },
            { id: "i3-12100f", name: "Intel Core i3-12100F (LGA1700)", price: 3290000, socket: "LGA1700", ddr: ["DDR4", "DDR5"], watt: 58, igpu: false, stockCooler: true },
            { id: "i5-12400f", name: "Intel Core i5-12400F (LGA1700)", price: 4390000, socket: "LGA1700", ddr: ["DDR4", "DDR5"], watt: 65, igpu: false, stockCooler: true },
            { id: "i5-14400", name: "Intel Core i5-14400 (LGA1700)", price: 5990000, socket: "LGA1700", ddr: ["DDR4", "DDR5"], watt: 65, igpu: true, stockCooler: true },
            { id: "i5-14400f", name: "Intel Core i5-14400F (LGA1700)", price: 4490000, socket: "LGA1700", ddr: ["DDR4", "DDR5"], watt: 65, igpu: false, stockCooler: true },
            { id: "i5-14600k", name: "Intel Core i5-14600K (LGA1700)", price: 7490000, socket: "LGA1700", ddr: ["DDR4", "DDR5"], watt: 125, igpu: true, stockCooler: false },
            { id: "i7-14700", name: "Intel Core i7-14700 (LGA1700)", price: 10990000, socket: "LGA1700", ddr: ["DDR4", "DDR5"], watt: 65, igpu: true, stockCooler: true },
            { id: "i7-14700k", name: "Intel Core i7-14700K (LGA1700)", price: 12290000, socket: "LGA1700", ddr: ["DDR4", "DDR5"], watt: 125, igpu: true, stockCooler: false }
        ]
    },
    {
        id: "mainboard",
        label: "Mainboard",
        required: true,
        options: [
            // ----- AM4 -----
            { id: "msi-b450m-pro-max", name: "MSI B450M-A PRO MAX II (AM4)", price: 1790000, socket: "AM4", ddr: "DDR4", ramSlots: 2, formFactor: "mATX" },
            { id: "asus-b550m-plus", name: "ASUS TUF B550M-PLUS (AM4)", price: 2600000, socket: "AM4", ddr: "DDR4", ramSlots: 4, formFactor: "mATX" }, // [CHƯA XÁC MINH GIÁ]
            // ----- AM5 -----
            { id: "msi-b650m-gaming-wifi", name: "MSI B650M GAMING WIFI (AM5)", price: 3990000, socket: "AM5", ddr: "DDR5", ramSlots: 4, formFactor: "mATX" },
            { id: "asus-b650m-plus-wifi", name: "ASUS TUF B650M-PLUS WIFI (AM5)", price: 5990000, socket: "AM5", ddr: "DDR5", ramSlots: 4, formFactor: "mATX" },
            // ----- LGA1700 DDR4 -----
            { id: "msi-h610m-e-d4", name: "MSI PRO H610M-E DDR4 (LGA1700)", price: 1600000, socket: "LGA1700", ddr: "DDR4", ramSlots: 2, formFactor: "mATX" },
            { id: "asus-b760m-plus-d4", name: "ASUS TUF B760M-PLUS WIFI D4 (LGA1700)", price: 3550000, socket: "LGA1700", ddr: "DDR4", ramSlots: 4, formFactor: "mATX" },
            // ----- LGA1700 DDR5 -----
            { id: "asus-prime-b760m-k-d5", name: "ASUS PRIME B760M-K DDR5 (LGA1700)", price: 2490000, socket: "LGA1700", ddr: "DDR5", ramSlots: 2, formFactor: "mATX" },
            { id: "msi-b760m-gaming-plus-wifi-d5", name: "MSI B760M GAMING PLUS WIFI DDR5 (LGA1700)", price: 3500000, socket: "LGA1700", ddr: "DDR5", ramSlots: 4, formFactor: "mATX" },
            { id: "gigabyte-z790-eagle-ax-d5", name: "GIGABYTE Z790 EAGLE AX DDR5 (LGA1700)", price: 5890000, socket: "LGA1700", ddr: "DDR5", ramSlots: 4, formFactor: "ATX" }
        ]
    },
    {
        id: "ram",
        label: "RAM",
        required: true,
        options: [
            { id: "kingston-16-ddr4-3200", name: "Kingston Fury 16GB (2x8) DDR4 3200", price: 1050000, ddr: "DDR4", sticks: 2 }, // [CHƯA XÁC MINH GIÁ]
            { id: "corsair-16-ddr4-3600", name: "Corsair Vengeance 16GB (2x8) DDR4 3600", price: 1350000, ddr: "DDR4", sticks: 2 }, // [CHƯA XÁC MINH GIÁ]
            // Cellphones báo tạm hết hàng; GearVN niêm yết bộ 32GB (bên dưới) rẻ hơn bộ 16GB này.
            { id: "kingston-16-ddr5-5600", name: "Kingston Fury Beast RGB 16GB (2x8) DDR5 5600", price: 7690000, ddr: "DDR5", sticks: 2 },
            { id: "kingston-32-ddr5-5600", name: "Kingston Fury Beast 32GB (2x16) DDR5 5600", price: 5990000, ddr: "DDR5", sticks: 2 },
            { id: "corsair-32-ddr5-6000", name: "Corsair Vengeance RGB 32GB (2x16) DDR5 6000", price: 13990000, ddr: "DDR5", sticks: 2 }
        ]
    },
    {
        id: "storage",
        label: "Ổ cứng",
        required: true,
        options: [
            { id: "kingston-nv3-500", name: "Kingston NV3 500GB NVMe Gen4", price: 3890000 },
            { id: "kingston-nv3-1tb", name: "Kingston NV3 1TB NVMe Gen4", price: 4990000 },
            { id: "samsung-990-pro-1tb", name: "Samsung 990 PRO 1TB NVMe Gen4", price: 8990000 }
        ]
    },
    {
        id: "vga",
        label: "Card đồ họa (VGA)",
        required: false,
        options: [
            { id: "none", name: "Không cần VGA (dùng iGPU)", price: 0, watt: 0, none: true, free: true },
            { id: "rx-7600", name: "AMD Radeon RX 7600", price: 6500000, watt: 165 }, // [CHƯA XÁC MINH GIÁ]
            { id: "rx-7800-xt", name: "AMD Radeon RX 7800 XT", price: 12000000, watt: 263 }, // [CHƯA XÁC MINH GIÁ]
            { id: "rx-9070-xt", name: "AMD Radeon RX 9070 XT", price: 31990000, watt: 304 },
            { id: "rtx-5060", name: "NVIDIA GeForce RTX 5060", price: 11490000, watt: 145 },
            { id: "rtx-5070", name: "NVIDIA GeForce RTX 5070", price: 29990000, watt: 250 },
            // Giá của bản ASUS ROG Astral OC White, là bản duy nhất tìm thấy trên GearVN.
            { id: "rtx-5090", name: "NVIDIA GeForce RTX 5090", price: 234990000, watt: 575 }
        ]
    },
    {
        id: "psu",
        label: "Nguồn (PSU)",
        required: true,
        options: [
            { id: "xigmatek-500", name: "Xigmatek X-Power 500W", price: 650000, watt: 500 }, // [CHƯA XÁC MINH GIÁ]
            { id: "corsair-cv550", name: "Corsair CV550 550W", price: 1050000, watt: 550 }, // [CHƯA XÁC MINH GIÁ]
            { id: "coolermaster-mwe-650", name: "Cooler Master MWE 650W Bronze", price: 1450000, watt: 650 }, // [CHƯA XÁC MINH GIÁ]
            { id: "corsair-rm850e", name: "Corsair RM850e 850W Gold", price: 3090000, watt: 850 },
            { id: "corsair-hx1200i", name: "Corsair HX1200i 1200W Platinum", price: 7500000, watt: 1200 } // [CHƯA XÁC MINH GIÁ]
        ]
    },
    {
        id: "case",
        label: "Vỏ case",
        required: true,
        options: [
            { id: "xigmatek-trio-3f", name: "Xigmatek Trio 3F", price: 750000, forms: ["mATX", "ATX"] }, // [CHƯA XÁC MINH GIÁ]
            { id: "nzxt-h5-flow", name: "NZXT H5 Flow", price: 1950000, forms: ["mATX", "ATX"] }, // [CHƯA XÁC MINH GIÁ]
            { id: "corsair-4000d", name: "Corsair 4000D Airflow", price: 2200000, forms: ["mATX", "ATX"] } // [CHƯA XÁC MINH GIÁ]
        ]
    },
    {
        id: "cooler",
        label: "Tản nhiệt CPU",
        required: false,
        options: [
            { id: "stock", name: "Tản nhiệt khí stock (kèm CPU)", price: 0, stock: true, free: true },
            { id: "assassin-x-120", name: "Thermalright Assassin X 120", price: 450000 }, // [CHƯA XÁC MINH GIÁ]
            { id: "deepcool-ak400", name: "DeepCool AK400", price: 590000 }
        ]
    }
];

// Cấu hình mẫu: chỉ cần liệt kê id linh kiện.
// Nhóm "Văn phòng" xếp từ thấp đến cao theo CPU Intel không có hậu tố (i3-12100, i5-14400, i7-14700),
// tất cả dùng đồ họa tích hợp nên không cần card rời.
const PC_PRESETS = [
    {
        id: "van-phong-co-ban",
        label: "Văn phòng cơ bản (i3-12100)",
        description: "Core i3-12100, RAM DDR4 16GB, SSD 500GB. Đủ cho soạn thảo, web, học online.",
        ramQty: 1,
        parts: {
            cpu: "i3-12100",
            mainboard: "msi-h610m-e-d4",
            ram: "kingston-16-ddr4-3200",
            storage: "kingston-nv3-500",
            vga: "none",
            psu: "corsair-cv550",
            case: "xigmatek-trio-3f",
            cooler: "stock"
        }
    },
    {
        id: "van-phong-tam-trung",
        label: "Văn phòng tầm trung (i5-14400)",
        description: "Core i5-14400, RAM DDR5 32GB, SSD 1TB. Làm việc nhiều tab, Excel lớn, thiết kế nhẹ.",
        ramQty: 1,
        parts: {
            cpu: "i5-14400",
            mainboard: "asus-prime-b760m-k-d5",
            ram: "kingston-32-ddr5-5600",
            storage: "kingston-nv3-1tb",
            vga: "none",
            psu: "coolermaster-mwe-650",
            case: "nzxt-h5-flow",
            cooler: "stock"
        }
    },
    {
        id: "van-phong-cao-cap",
        label: "Văn phòng cao cấp (i7-14700)",
        description: "Core i7-14700, RAM DDR5 64GB (2 bộ), SSD 1TB, tản AK400. Đa nhiệm nặng, dựng hình, chạy máy ảo.",
        ramQty: 2,
        parts: {
            cpu: "i7-14700",
            mainboard: "msi-b760m-gaming-plus-wifi-d5",
            ram: "kingston-32-ddr5-5600",
            storage: "kingston-nv3-1tb",
            vga: "none",
            psu: "coolermaster-mwe-650",
            case: "corsair-4000d",
            cooler: "deepcool-ak400"
        }
    },
    {
        id: "van-phong-amd",
        label: "Văn phòng AMD (Ryzen 5 7600)",
        description: "Ryzen 5 7600 dùng đồ họa tích hợp, RAM DDR5 16GB, SSD 500GB.",
        ramQty: 1,
        parts: {
            cpu: "r5-7600",
            mainboard: "msi-b650m-gaming-wifi",
            ram: "kingston-16-ddr5-5600",
            storage: "kingston-nv3-500",
            vga: "none",
            psu: "corsair-cv550",
            case: "xigmatek-trio-3f",
            cooler: "stock"
        }
    },
    {
        id: "gaming-1080p",
        label: "Gaming 1080p",
        description: "Ryzen 5 5600 + RTX 5060, chơi mượt game ở Full HD.",
        ramQty: 1,
        parts: {
            cpu: "r5-5600",
            mainboard: "asus-b550m-plus",
            ram: "corsair-16-ddr4-3600",
            storage: "kingston-nv3-1tb",
            vga: "rtx-5060",
            psu: "coolermaster-mwe-650",
            case: "nzxt-h5-flow",
            cooler: "deepcool-ak400"
        }
    },
    {
        id: "gaming-cao-cap",
        label: "Gaming cao cấp",
        description: "Ryzen 7 7800X3D + RTX 5070, RAM DDR5 32GB.",
        ramQty: 1,
        parts: {
            cpu: "r7-7800x3d",
            mainboard: "asus-b650m-plus-wifi",
            ram: "corsair-32-ddr5-6000",
            storage: "samsung-990-pro-1tb",
            vga: "rtx-5070",
            psu: "corsair-rm850e",
            case: "corsair-4000d",
            cooler: "deepcool-ak400"
        }
    }
];
