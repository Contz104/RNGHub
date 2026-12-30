/**
 * PC RNG — Curated Desktop PC Hardware Dataset (RM Reference Estimates)
 * Generator #23 | Phase 25 | Folder: pcRNG/
 * Developer: CONTZ104 | Studio: STARLESS STUDIO
 *
 * DISCLAIMER: Hardware specifications and estimated RM prices are curated reference data.
 * Real models use accurate public core specifications; custom/fictional items are clearly labeled [Fictional].
 * Verify current specifications, compatibility, and market prices before purchasing.
 */
(function (window) {
  "use strict";

  const DISCLAIMER =
    "Hardware specifications and estimated prices are curated reference data. Verify current specifications, compatibility and market prices before purchasing.";

  // 7 Malaysian Ringgit (RM) Budget Tiers
  const BUDGET_TIERS = [
    { id: "entry", name: "Entry-Level", min: 1000, max: 2000, label: "RM1,000–RM2,000" },
    { id: "budget_gaming", name: "Budget Gaming", min: 2000, max: 3000, label: "RM2,000–RM3,000" },
    { id: "mid", name: "Mid-Range", min: 3000, max: 5000, label: "RM3,000–RM5,000" },
    { id: "upper_mid", name: "Upper Mid-Range", min: 5000, max: 7000, label: "RM5,000–RM7,000" },
    { id: "high", name: "High-End", min: 7000, max: 10000, label: "RM7,000–RM10,000" },
    { id: "enthusiast", name: "Enthusiast", min: 10000, max: 15000, label: "RM10,000–RM15,000" },
    { id: "extreme", name: "Extreme", min: 15000, max: 28000, label: "RM15,000+" },
  ];

  // 12 Intended Usage Categories with component weighting preferences
  const USAGES = [
    { name: "Office PC", category: "Productivity", cpuWeight: 0.35, gpuWeight: 0.1, ramTarget: 16, igpuOk: true, summary: "Prioritizes quiet, reliable everyday productivity, spreadsheets, and web browsing." },
    { name: "Student PC", category: "Everyday & Study", cpuWeight: 0.35, gpuWeight: 0.2, ramTarget: 16, igpuOk: true, summary: "Balances affordability, smooth multitasking, and flexibility for coursework and light gaming." },
    { name: "Programming PC", category: "Development", cpuWeight: 0.45, gpuWeight: 0.15, ramTarget: 32, igpuOk: true, summary: "Emphasizes multi-core compilation speed, fast NVMe storage, and generous RAM for IDEs & containers." },
    { name: "Casual Gaming PC", category: "Gaming", cpuWeight: 0.3, gpuWeight: 0.4, ramTarget: 16, igpuOk: false, summary: "Focused on accessible 1080p esports and indie gaming at a sensible RM budget." },
    { name: "Gaming PC", category: "Gaming", cpuWeight: 0.32, gpuWeight: 0.45, ramTarget: 32, igpuOk: false, summary: "Well-balanced CPU and discrete GPU pairing tailored for modern gaming titles." },
    { name: "High-End Gaming PC", category: "Enthusiast Gaming", cpuWeight: 0.35, gpuWeight: 0.5, ramTarget: 32, igpuOk: false, summary: "High-tier graphics and fast gaming processor built for high-resolution gaming setups." },
    { name: "Streaming PC", category: "Creator & Gaming", cpuWeight: 0.42, gpuWeight: 0.38, ramTarget: 32, igpuOk: false, summary: "Prioritizes multitasking headroom, hardware encoding GPU support, and smooth simultaneous capture." },
    { name: "Content Creation PC", category: "Creative Studio", cpuWeight: 0.42, gpuWeight: 0.36, ramTarget: 32, igpuOk: false, summary: "Strong multi-threaded CPU, ample RAM, and fast storage for photo, audio, and design suites." },
    { name: "Video Editing PC", category: "Production", cpuWeight: 0.45, gpuWeight: 0.35, ramTarget: 64, igpuOk: false, summary: "Prioritizes fast timeline scrubbing, multi-core rendering, high RAM capacity, and dual storage." },
    { name: "3D Rendering PC", category: "3D & CGI", cpuWeight: 0.4, gpuWeight: 0.48, ramTarget: 64, igpuOk: false, summary: "High VRAM graphics acceleration paired with strong multi-core CPU and robust cooling." },
    { name: "Workstation PC", category: "Professional", cpuWeight: 0.48, gpuWeight: 0.34, ramTarget: 64, igpuOk: false, summary: "Sustained heavy compute stability, spacious memory, and high-efficiency power delivery." },
    { name: "All-Rounder PC", category: "Versatile", cpuWeight: 0.36, gpuWeight: 0.36, ramTarget: 32, igpuOk: false, summary: "Versatile hybrid build comfortable across gaming, study, coding, and creative projects." },
  ];

  // Curated CPUs (accurate public core/thread/socket/family specs + approximate RM reference prices)
  const CPUS = [
    { id: "cpu-r5-5500gt", brand: "AMD", model: "Ryzen 5 5500GT", series: "Ryzen 5000", socket: "AM4", family: "Ryzen 5000", cores: 6, threads: 12, tdp: 65, tier: 2, tierLabel: "Entry-Level", hasIgpu: true, priceRM: 460, desc: "Value 6-core AM4 processor with integrated Radeon graphics for affordable entry builds." },
    { id: "cpu-i3-12100f", brand: "Intel", model: "Core i3-12100F", series: "12th Gen Core", socket: "LGA1700", family: "Intel 12th/13th/14th", cores: 4, threads: 8, tdp: 58, tier: 2, tierLabel: "Entry-Level", hasIgpu: false, priceRM: 390, desc: "Snappy quad-core LGA1700 CPU widely favored for entry discrete-GPU gaming rigs." },
    { id: "cpu-r5-5600", brand: "AMD", model: "Ryzen 5 5600", series: "Ryzen 5000", socket: "AM4", family: "Ryzen 5000", cores: 6, threads: 12, tdp: 65, tier: 3, tierLabel: "Budget Gaming", hasIgpu: false, priceRM: 520, desc: "Efficient 6-core / 12-thread AM4 all-rounder offering strong budget gaming value." },
    { id: "cpu-i5-12400f", brand: "Intel", model: "Core i5-12400F", series: "12th Gen Core", socket: "LGA1700", family: "Intel 12th/13th/14th", cores: 6, threads: 12, tdp: 65, tier: 3, tierLabel: "Budget Gaming", hasIgpu: false, priceRM: 560, desc: "Dependable 6-performance-core LGA1700 processor for smooth everyday and gaming use." },
    { id: "cpu-r5-7600", brand: "AMD", model: "Ryzen 5 7600", series: "Ryzen 7000", socket: "AM5", family: "Ryzen 7000/9000", cores: 6, threads: 12, tdp: 65, tier: 4, tierLabel: "Mid-Range", hasIgpu: true, priceRM: 890, desc: "Modern AM5 6-core DDR5 platform CPU balancing low power draw with high gaming responsiveness." },
    { id: "cpu-i5-13600k", brand: "Intel", model: "Core i5-13600K", series: "13th Gen Core", socket: "LGA1700", family: "Intel 12th/13th/14th", cores: 14, threads: 20, tdp: 125, tier: 5, tierLabel: "Upper Mid-Range", hasIgpu: true, priceRM: 1290, desc: "Hybrid 14-core (6P+8E) processor excelling at both multitasking productivity and gaming." },
    { id: "cpu-r7-7700", brand: "AMD", model: "Ryzen 7 7700", series: "Ryzen 7000", socket: "AM5", family: "Ryzen 7000/9000", cores: 8, threads: 16, tdp: 65, tier: 5, tierLabel: "Upper Mid-Range", hasIgpu: true, priceRM: 1280, desc: "Cool-running 8-core / 16-thread AM5 processor suited for coding, streaming, and gaming." },
    { id: "cpu-r7-7800x3d", brand: "AMD", model: "Ryzen 7 7800X3D", series: "Ryzen 7000 X3D", socket: "AM5", family: "Ryzen 7000/9000", cores: 8, threads: 16, tdp: 120, tier: 6, tierLabel: "High-End", hasIgpu: true, priceRM: 1850, desc: "3D V-Cache 8-core AM5 processor celebrated for high-efficiency enthusiast gaming." },
    { id: "cpu-i7-14700k", brand: "Intel", model: "Core i7-14700K", series: "14th Gen Core", socket: "LGA1700", family: "Intel 12th/13th/14th", cores: 20, threads: 28, tdp: 125, tier: 6, tierLabel: "High-End", hasIgpu: true, priceRM: 1920, desc: "20-core (8P+12E) powerhouse built for video editing, 3D rendering, and heavy workloads." },
    { id: "cpu-r9-7950x", brand: "AMD", model: "Ryzen 9 7950X", series: "Ryzen 7000", socket: "AM5", family: "Ryzen 7000/9000", cores: 16, threads: 32, tdp: 170, tier: 7, tierLabel: "Enthusiast", hasIgpu: true, priceRM: 2550, desc: "16-core / 32-thread workstation-class AM5 processor for demanding compilation and rendering." },
    { id: "cpu-r9-9950x", brand: "AMD", model: "Ryzen 9 9950X", series: "Ryzen 9000", socket: "AM5", family: "Ryzen 7000/9000", cores: 16, threads: 32, tdp: 170, tier: 8, tierLabel: "Extreme", hasIgpu: true, priceRM: 2990, desc: "Flagship 16-core Zen 5 AM5 processor engineered for extreme creative and workstation tasks." },
  ];

  // Curated GPUs (with lengthMm for GPU-vs-Case clearance validation & tdp for PSU sizing)
  const GPUS = [
    { id: "gpu-igpu", brand: "Integrated", model: "Onboard CPU Graphics (No Discrete GPU)", vram: "Shared System RAM", category: "Integrated Graphics", tier: 1, tierLabel: "Entry-Level", tdp: 0, lengthMm: 0, colour: "N/A", priceRM: 0, requiresIgpu: true, desc: "Uses built-in processor graphics—ideal for quiet office, study, and entry coding PCs." },
    { id: "gpu-rx6600", brand: "AMD Radeon", model: "RX 6600 8GB", vram: "8 GB GDDR6", category: "Budget Gaming GPU", tier: 2, tierLabel: "Budget Gaming", tdp: 132, lengthMm: 240, colour: "Black", priceRM: 890, desc: "Compact, power-efficient 8GB graphics card suited for entry and budget 1080p gaming." },
    { id: "gpu-rtx3060", brand: "NVIDIA GeForce", model: "RTX 3060 12GB", vram: "12 GB GDDR6", category: "Mid-Entry Creator/Gaming GPU", tier: 3, tierLabel: "Budget Gaming", tdp: 170, lengthMm: 242, colour: "Black & Silver", priceRM: 1220, desc: "12GB VRAM discrete card popular for budget gaming, streaming encoders, and entry 3D work." },
    { id: "gpu-rtx4060", brand: "NVIDIA GeForce", model: "RTX 4060 8GB", vram: "8 GB GDDR6", category: "Mid-Range GPU", tier: 4, tierLabel: "Mid-Range", tdp: 115, lengthMm: 245, colour: "Black / White", priceRM: 1390, desc: "Low-power Ada Lovelace card with modern hardware video encoding for sleek mid-range rigs." },
    { id: "gpu-rx7700xt", brand: "AMD Radeon", model: "RX 7700 XT 12GB", vram: "12 GB GDDR6", category: "Upper Mid-Range GPU", tier: 5, tierLabel: "Upper Mid-Range", tdp: 245, lengthMm: 280, colour: "Black & Red", priceRM: 1990, desc: "12GB RDNA 3 graphics card delivering strong 1440p raster capabilities." },
    { id: "gpu-rtx4070s", brand: "NVIDIA GeForce", model: "RTX 4070 SUPER 12GB", vram: "12 GB GDDR6X", category: "Upper Mid-Range GPU", tier: 6, tierLabel: "Upper Mid-Range", tdp: 220, lengthMm: 295, colour: "Black & Gold", priceRM: 2850, desc: "Balanced enthusiast card for 1440p gaming, streaming, and GPU-accelerated creative apps." },
    { id: "gpu-rx7900xt", brand: "AMD Radeon", model: "RX 7900 XT 20GB", vram: "20 GB GDDR6", category: "High-End GPU", tier: 7, tierLabel: "High-End", tdp: 315, lengthMm: 313, colour: "Matte Black", priceRM: 3550, desc: "20GB high-bandwidth GPU suited for high-resolution gaming and large 3D scenes." },
    { id: "gpu-rtx4080s", brand: "NVIDIA GeForce", model: "RTX 4080 SUPER 16GB", vram: "16 GB GDDR6X", category: "Enthusiast GPU", tier: 7, tierLabel: "Enthusiast", tdp: 320, lengthMm: 328, colour: "Obsidian & Silver", priceRM: 4950, desc: "High-end 16GB graphics card built for 4K gaming, heavy video editing, and CGI rendering." },
    { id: "gpu-rtx4090", brand: "NVIDIA GeForce", model: "RTX 4090 24GB", vram: "24 GB GDDR6X", category: "Flagship GPU", tier: 8, tierLabel: "Extreme", tdp: 450, lengthMm: 340, colour: "Black & Gold", priceRM: 8900, desc: "24GB flagship workstation & extreme gaming graphics card requiring generous case clearance and PSU headroom." },
  ];

  // Curated Motherboards (with explicit socket, supportedFamilies, ramGen, maxRamGB, formFactor, m2Slots, sataPorts)
  const MOTHERBOARDS = [
    { id: "mb-b550m", brand: "MSI", model: "PRO B550M-P GEN3", chipset: "B550", socket: "AM4", supportedFamilies: ["Ryzen 5000"], ramGen: "DDR4", maxRamGB: 128, formFactor: "mATX", m2Slots: 1, sataPorts: 4, tier: 2, priceRM: 360, desc: "Practical micro-ATX AM4 board with DDR4 support for budget and entry Ryzen 5000 systems." },
    { id: "mb-b550-atx", brand: "ASUS", model: "TUF Gaming B550-PLUS WiFi II", chipset: "B550", socket: "AM4", supportedFamilies: ["Ryzen 5000"], ramGen: "DDR4", maxRamGB: 128, formFactor: "ATX", m2Slots: 2, sataPorts: 6, tier: 3, priceRM: 620, desc: "Full-size ATX AM4 motherboard with dual M.2 slots and durable power delivery." },
    { id: "mb-h610m", brand: "Gigabyte", model: "H610M K DDR4", chipset: "H610", socket: "LGA1700", supportedFamilies: ["Intel 12th/13th/14th"], ramGen: "DDR4", maxRamGB: 64, formFactor: "mATX", m2Slots: 1, sataPorts: 2, tier: 2, priceRM: 330, desc: "Compact entry LGA1700 micro-ATX board tailored for affordable DDR4 Intel builds." },
    { id: "mb-b760m-d4", brand: "MSI", model: "PRO B760M-A WiFi DDR4", chipset: "B760", socket: "LGA1700", supportedFamilies: ["Intel 12th/13th/14th"], ramGen: "DDR4", maxRamGB: 128, formFactor: "mATX", m2Slots: 2, sataPorts: 4, tier: 4, priceRM: 640, desc: "Versatile micro-ATX LGA1700 board with dual M.2 NVMe support and built-in wireless." },
    { id: "mb-z790-d5", brand: "ASUS", model: "PRIME Z790-P WiFi", chipset: "Z790", socket: "LGA1700", supportedFamilies: ["Intel 12th/13th/14th"], ramGen: "DDR5", maxRamGB: 192, formFactor: "ATX", m2Slots: 3, sataPorts: 4, tier: 6, priceRM: 1090, desc: "Enthusiast ATX DDR5 LGA1700 motherboard built for high-core Intel K-series processors." },
    { id: "mb-b650m", brand: "ASRock", model: "B650M Pro RS WiFi", chipset: "B650", socket: "AM5", supportedFamilies: ["Ryzen 7000/9000"], ramGen: "DDR5", maxRamGB: 192, formFactor: "mATX", m2Slots: 3, sataPorts: 4, tier: 4, priceRM: 720, desc: "Feature-packed micro-ATX AM5 DDR5 motherboard offering triple M.2 expansion." },
    { id: "mb-b650-atx", brand: "MSI", model: "MAG B650 TOMAHAWK WiFi", chipset: "B650", socket: "AM5", supportedFamilies: ["Ryzen 7000/9000"], ramGen: "DDR5", maxRamGB: 192, formFactor: "ATX", m2Slots: 3, sataPorts: 6, tier: 5, priceRM: 980, desc: "Blackout ATX AM5 motherboard with strong VRM cooling and abundant storage connectivity." },
    { id: "mb-x670e", brand: "ASUS", model: "ROG STRIX X670E-F Gaming WiFi", chipset: "X670E", socket: "AM5", supportedFamilies: ["Ryzen 7000/9000"], ramGen: "DDR5", maxRamGB: 192, formFactor: "ATX", m2Slots: 4, sataPorts: 4, tier: 7, priceRM: 1790, desc: "Flagship AM5 PCIe 5.0 ATX motherboard engineered for enthusiast & workstation Ryzen builds." },
  ];

  // Curated RAM Kits
  const RAMS = [
    { id: "ram-16-d4", brand: "Kingston", model: "FURY Beast 16GB", capacityGB: 16, gen: "DDR4", config: "2×8GB Dual Channel", speedClass: "3200 MT/s", tier: 2, priceRM: 185, desc: "Reliable 16GB DDR4 dual-channel kit for entry and budget builds." },
    { id: "ram-32-d4", brand: "Corsair", model: "Vengeance LPX 32GB", capacityGB: 32, gen: "DDR4", config: "2×16GB Dual Channel", speedClass: "3600 MT/s", tier: 4, priceRM: 320, desc: "Low-profile 32GB DDR4 kit providing ample headroom for coding and gaming." },
    { id: "ram-64-d4", brand: "G.SKILL", model: "Ripjaws V 64GB", capacityGB: 64, gen: "DDR4", config: "2×32GB Dual Channel", speedClass: "3200 MT/s", tier: 5, priceRM: 590, desc: "High-capacity 64GB DDR4 kit for memory-heavy editing and virtual machines." },
    { id: "ram-16-d5", brand: "Crucial", model: "Pro DDR5 16GB", capacityGB: 16, gen: "DDR5", config: "2×8GB Dual Channel", speedClass: "5200 MT/s", tier: 3, priceRM: 260, desc: "Accessible DDR5 kit for modern AM5 and LGA1700 entry configurations." },
    { id: "ram-32-d5", brand: "G.SKILL", model: "Trident Z5 Neo RGB 32GB", capacityGB: 32, gen: "DDR5", config: "2×16GB Dual Channel", speedClass: "6000 MT/s", tier: 5, priceRM: 520, desc: "Sweet-spot 32GB 6000 MT/s DDR5 kit tuned for modern gaming and creator rigs." },
    { id: "ram-64-d5", brand: "Corsair", model: "Dominator Titanium 64GB", capacityGB: 64, gen: "DDR5", config: "2×32GB Dual Channel", speedClass: "6000 MT/s", tier: 7, priceRM: 1090, desc: "Premium 64GB DDR5 dual-channel kit designed for 4K video editing and 3D workstations." },
    { id: "ram-96-d5", brand: "G.SKILL", model: "Trident Z5 RGB 96GB", capacityGB: 96, gen: "DDR5", config: "2×48GB Dual Channel", speedClass: "6400 MT/s", tier: 8, priceRM: 1680, desc: "Extreme 96GB high-density DDR5 kit for heavy workstation rendering and simulations." },
  ];

  // Curated Storage Packages (Primary + Optional Secondary with explicit interface counts)
  const STORAGES = [
    { id: "sto-500-nvme", primary: "500GB PCIe 3.0 NVMe M.2 SSD", secondary: "None", storageType: "NVMe M.2", totalGB: 500, needsM2: 1, needsSata: 0, tier: 1, priceRM: 165, desc: "Fast entry NVMe boot drive for OS and essential applications." },
    { id: "sto-1tb-nvme", primary: "1TB PCIe 4.0 NVMe M.2 SSD", secondary: "None", storageType: "NVMe M.2", totalGB: 1000, needsM2: 1, needsSata: 0, tier: 3, priceRM: 295, desc: "Balanced 1TB Gen4 SSD suited for everyday productivity and a solid game library." },
    { id: "sto-1tb-2tb-hdd", primary: "1TB PCIe 4.0 NVMe M.2 SSD", secondary: "2TB 7200RPM SATA HDD", storageType: "NVMe M.2 + SATA HDD", totalGB: 3000, needsM2: 1, needsSata: 1, tier: 4, priceRM: 540, desc: "Fast NVMe boot drive paired with spacious 2TB archive storage for media files." },
    { id: "sto-2tb-nvme", primary: "2TB PCIe 4.0 NVMe M.2 SSD", secondary: "None", storageType: "NVMe M.2", totalGB: 2000, needsM2: 1, needsSata: 0, tier: 5, priceRM: 560, desc: "High-speed 2TB Gen4 NVMe drive for large modern games and creative assets." },
    { id: "sto-2tb-2tb-nvme", primary: "2TB PCIe 4.0 NVMe M.2 SSD", secondary: "2TB PCIe 4.0 NVMe Scratch SSD", storageType: "Dual NVMe M.2", totalGB: 4000, needsM2: 2, needsSata: 0, tier: 6, priceRM: 1080, desc: "Dual Gen4 NVMe setup separating OS/apps from dedicated video scratch and game storage." },
    { id: "sto-4tb-4tb", primary: "4TB PCIe 4.0 NVMe M.2 SSD", secondary: "4TB SATA Enterprise Archive SSD", storageType: "NVMe M.2 + SATA SSD", totalGB: 8000, needsM2: 1, needsSata: 1, tier: 8, priceRM: 2350, desc: "Massive 8TB all-solid-state workstation storage vault for 4K footage and 3D libraries." },
  ];

  // Curated PSUs
  const PSUS = [
    { id: "psu-500", brand: "MSI", model: "MAG A550BN 550W", wattage: 550, efficiency: "80+ Bronze", category: "Entry / Budget PSU", tier: 2, priceRM: 210, desc: "Dependable 550W Bronze unit suited for entry and modest discrete-GPU systems." },
    { id: "psu-650", brand: "Cooler Master", model: "MWE Gold 650 V2", wattage: 650, efficiency: "80+ Gold", category: "Mid-Range Modular PSU", tier: 4, priceRM: 340, desc: "Quiet 650W Gold power supply with clean cabling for balanced mid-range builds." },
    { id: "psu-750", brand: "Corsair", model: "RM750e ATX 3.0", wattage: 750, efficiency: "80+ Gold", category: "Upper Mid-Range ATX 3.0 PSU", tier: 5, priceRM: 460, desc: "Fully modular 750W ATX 3.0 unit offering modern GPU power headroom." },
    { id: "psu-850", brand: "Seasonic", model: "Focus GX-850 ATX 3.0", wattage: 850, efficiency: "80+ Gold", category: "High-End Modular PSU", tier: 6, priceRM: 620, desc: "High-efficiency 850W power supply engineered for high-end gaming and creator rigs." },
    { id: "psu-1000", brand: "Corsair", model: "RM1000x SHIFT", wattage: 1000, efficiency: "80+ Gold", category: "Enthusiast 1000W PSU", tier: 7, priceRM: 890, desc: "1000W flagship-ready unit with generous wattage reserve for top-tier GPUs and CPUs." },
    { id: "psu-1200", brand: "be quiet!", model: "Straight Power 12 1200W", wattage: 1200, efficiency: "80+ Platinum", category: "Extreme Workstation PSU", tier: 8, priceRM: 1190, desc: "Whisper-quiet 1200W Platinum power supply designed for extreme dual-load workstations." },
  ];

  // Curated PC Cases (with supportedFormFactors and maxGpuMm clearance!)
  const CASES = [
    { id: "case-matx-mesh", brand: "Tecware", model: "Forge M Omni", formFactor: "Micro-ATX Tower", supportedFormFactors: ["mATX", "Mini-ITX"], maxGpuMm: 330, colour: "Matte Black", style: "Airflow-focused", rgb: true, tier: 2, priceRM: 195, desc: "Compact high-airflow micro-ATX mesh chassis delivering strong budget cooling." },
    { id: "case-matx-white", brand: "DeepCool", model: "CH370 White", formFactor: "Micro-ATX Tower", supportedFormFactors: ["mATX", "Mini-ITX"], maxGpuMm: 320, colour: "Clean White", style: "Minimalist", rgb: false, tier: 3, priceRM: 245, desc: "Clean minimalist white micro-ATX case with subtle perforated front airflow." },
    { id: "case-atx-4000d", brand: "Corsair", model: "4000D Airflow", formFactor: "Mid-Tower ATX", supportedFormFactors: ["ATX", "mATX", "Mini-ITX"], maxGpuMm: 360, colour: "Black / White", style: "Airflow-focused", rgb: false, tier: 4, priceRM: 390, desc: "Iconic clean ATX mid-tower featuring spacious cable routing and high airflow." },
    { id: "case-atx-h6", brand: "NZXT", model: "H6 Flow RGB", formFactor: "Dual-Chamber ATX", supportedFormFactors: ["ATX", "mATX", "Mini-ITX"], maxGpuMm: 365, colour: "Black or White", style: "Gaming", rgb: true, tier: 5, priceRM: 560, desc: "Panoramic glass dual-chamber chassis angled for direct GPU airflow and RGB display." },
    { id: "case-atx-north", brand: "Fractal Design", model: "North Charcoal", formFactor: "Mid-Tower ATX", supportedFormFactors: ["ATX", "mATX", "Mini-ITX"], maxGpuMm: 355, colour: "Charcoal & Walnut", style: "Workstation", rgb: false, tier: 6, priceRM: 690, desc: "Refined charcoal-and-wood aesthetic tower combining studio elegance with mesh cooling." },
    { id: "case-atx-o11", brand: "Lian Li", model: "O11 Dynamic EVO XL", formFactor: "Full-Tower Showcase", supportedFormFactors: ["ATX", "mATX", "Mini-ITX"], maxGpuMm: 460, colour: "Obsidian / Silver", style: "Futuristic", rgb: true, tier: 8, priceRM: 1050, desc: "Expansive showcase full-tower supporting flagship GPUs and multi-radiator liquid loops." },
  ];

  // Curated CPU Coolers (with supportedSockets & maxTdp)
  const COOLERS = [
    { id: "clr-stock", brand: "OEM / Bundled", model: "Compact Low-Profile Air Cooler", coolingKind: "Air Cooling", coolerType: "Compact Downdraft Air", supportedSockets: ["AM4", "AM5", "LGA1700"], maxTdp: 75, colour: "Black", category: "Entry Air Cooling", tier: 1, priceRM: 55, desc: "Simple quiet air cooler suitable for 65W entry and office processors." },
    { id: "clr-ak400", brand: "DeepCool", model: "AK400 Zero Dark", coolingKind: "Air Cooling", coolerType: "Single-Tower 120mm Air", supportedSockets: ["AM4", "AM5", "LGA1700"], maxTdp: 140, colour: "Matte Black", category: "Mainstream Tower Air", tier: 3, priceRM: 135, desc: "Crisp blackout single-tower cooler handling mainstream 6–8 core CPUs comfortably." },
    { id: "clr-pa120", brand: "Thermalright", model: "Peerless Assassin 120 SE", coolingKind: "Air Cooling", coolerType: "Dual-Tower 120mm Air", supportedSockets: ["AM4", "AM5", "LGA1700"], maxTdp: 220, colour: "Black / Silver", category: "Performance Dual-Tower Air", tier: 5, priceRM: 185, desc: "High-value dual-tower heatsink capable of taming enthusiast multi-core CPUs." },
    { id: "clr-aio240", brand: "Arctic", model: "Liquid Freezer III 240", coolingKind: "Liquid Cooling", coolerType: "240mm AIO Liquid Cooler", supportedSockets: ["AM4", "AM5", "LGA1700"], maxTdp: 240, colour: "Black / ARGB", category: "Mid-High AIO Liquid", tier: 6, priceRM: 410, desc: "Quiet 240mm all-in-one liquid cooler offering sleek aesthetics and steady thermal headroom." },
    { id: "clr-aio360", brand: "NZXT", model: "Kraken Elite 360 RGB", coolingKind: "Liquid Cooling", coolerType: "360mm LCD AIO Liquid Cooler", supportedSockets: ["AM4", "AM5", "LGA1700"], maxTdp: 300, colour: "Obsidian / White RGB", category: "Flagship 360mm Liquid", tier: 8, priceRM: 1180, desc: "360mm flagship liquid cooler with customizable pixel-display pump cap for extreme builds." },
  ];

  // Optional Peripherals (curated/fictionalized clearly labeled where fictional)
  const PERIPHERALS = {
    fans: ["3× Silent 120mm PWM Airflow Fans", "6× Addressable RGB Ring Fans", "4× Matte Black Static-Pressure Fans", "5× Starless Obsidian Gold ARGB Fans [Fictional]"],
    monitors: ["24\" 1080p 100Hz IPS Productivity Display", "24\" 1080p 165Hz Fast-IPS Gaming Monitor", "27\" 1440p 180Hz IPS Gaming Monitor", "27\" 4K Color-Accurate Studio Display", "34\" Ultrawide 1440p 165Hz Curved OLED"],
    keyboards: ["Compact 75% Tactile Mechanical Keyboard", "Low-Profile Wireless Office Keyboard", "65% Aluminum Custom Gasket Keyboard", "Full-Size Macro Creator Mechanical Board"],
    mice: ["Lightweight 58g Wireless Gaming Mouse", "Ergonomic Multi-Device Productivity Mouse", "Symmetrical Esports Optical Mouse", "Precision Studio Scroll-Wheel Mouse"],
    headsets: ["Closed-Back Studio Monitor Headphones", "Lightweight Wireless 2.4GHz Gaming Headset", "Open-Back Audiophile Listening Headphones", "Compact Desk USB Condenser Mic + IEMs"],
    mousepads: ["Extended 900×400mm Control Desk Mat", "Minimalist Stitched-Edge Speed Pad", "Starless Studio Pixel Constellation Desk Mat [Fictional]"],
    speakers: ["Compact 2.0 USB Desktop Speakers", "Bookshelf Studio Monitor Pair", "Minimalist Under-Monitor Soundbar"],
    controllers: ["None (Keyboard & Mouse Focus)", "Hall-Effect Wireless PC Gamepad", "Retro D-Pad Pixel Arcade Controller"],
    webcams: ["Built-In / None Needed", "1080p 60fps Ring-Light Stream Webcam", "4K HDR Creator Studio Camera"],
  };

  // 8 Customization Presets
  const STYLE_PRESETS = [
    { name: "Black & Gold", mainColour: "Obsidian Black", secondaryColour: "Muted Gold", rgbTheme: "Warm Gold Pulse", designStyle: "Gaming" },
    { name: "Black & Purple", mainColour: "Charcoal Black", secondaryColour: "Royal Purple", rgbTheme: "Amethyst Wave", designStyle: "Futuristic" },
    { name: "White & Silver", mainColour: "Clean White", secondaryColour: "Brushed Silver", rgbTheme: "Ice White Glow", designStyle: "Minimalist" },
    { name: "Black & Red", mainColour: "Matte Black", secondaryColour: "Crimson Red", rgbTheme: "Ember Static", designStyle: "Gaming" },
    { name: "Cyber Blue", mainColour: "Deep Navy Black", secondaryColour: "Electric Cyan", rgbTheme: "Neon Horizon Cycle", designStyle: "Futuristic" },
    { name: "RGB Rainbow", mainColour: "Dark Charcoal", secondaryColour: "Prismatic Spectrum", rgbTheme: "Full ARGB Rainbow", designStyle: "RGB-heavy" },
    { name: "Minimalist Black", mainColour: "Stealth Black", secondaryColour: "Graphite Grey", rgbTheme: "No RGB (Blackout)", designStyle: "Blackout" },
    { name: "Clean White", mainColour: "Snow White", secondaryColour: "Pearl Grey", rgbTheme: "Soft Daylight White", designStyle: "White" },
  ];

  const DESIGN_STYLES = ["Minimalist", "Gaming", "Futuristic", "Retro", "Workstation", "Airflow-focused", "RGB-heavy", "Blackout", "White"];
  const RGB_THEMES = ["Warm Gold Pulse", "Amethyst Wave", "No RGB (Blackout)", "Ice White Glow", "Neon Horizon Cycle", "Full ARGB Rainbow", "Ember Static", "Subtle Mint Breathing"];
  const COLOURS = ["Obsidian Black", "Charcoal Black", "Clean White", "Muted Gold", "Royal Purple", "Crimson Red", "Electric Cyan", "Brushed Silver", "Graphite Grey"];

  const RARITIES = [
    { name: "Common", tier: 1, color: "#94A3B8", border: "#64748B" },
    { name: "Uncommon", tier: 2, color: "#4ADE80", border: "#22C55E" },
    { name: "Rare", tier: 3, color: "#38BDF8", border: "#0EA5E9" },
    { name: "Epic", tier: 4, color: "#C084FC", border: "#A855F7" },
    { name: "Legendary", tier: 5, color: "#D4AF37", border: "#F5D76E" },
    { name: "Mythic", tier: 6, color: "#FB7185", border: "#F43F5E" },
    { name: "Godlike", tier: 7, color: "#FFF7D6", border: "#F5D76E" },
  ];

  const PC_NAME_PREFIXES = ["Starless", "Obsidian", "Valkyrie", "Nebula", "Aegis", "Nova", "Chronos", "Vortex", "Apex", "Monolith", "Cobalt", "Prism"];
  const PC_NAME_SUFFIXES = ["Rig", "Station", "Core", "Forge", "Cube", "Tower", "Pulse", "Nexus", "Deck", "Engine"];

  window.PcData = {
    DISCLAIMER,
    BUDGET_TIERS,
    USAGES,
    CPUS,
    GPUS,
    MOTHERBOARDS,
    RAMS,
    STORAGES,
    PSUS,
    CASES,
    COOLERS,
    PERIPHERALS,
    STYLE_PRESETS,
    DESIGN_STYLES,
    RGB_THEMES,
    COLOURS,
    RARITIES,
    PC_NAME_PREFIXES,
    PC_NAME_SUFFIXES,
  };
})(window);
