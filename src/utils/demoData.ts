import {
  AnalysisResult,
  ClaimFormData,
  ClaimPackResult,
  DamagedItem,
  GroundingSource,
  Language,
  OutputLanguage,
  UploadedPhoto,
} from '../types/flood';

export function buildDemoFormDefaults(
  language: Language,
  floodDate: string,
): ClaimFormData {
  const outputLanguage: OutputLanguage =
    language === 'BM' ? 'Bahasa Melayu' : language === 'ZH' ? '中文' : 'English';

  return {
    claimantName: 'Ahmad bin Ismail',
    address: 'No. 24, Jalan Taman Sri Muda 25/14, Seksyen 25, 40400 Shah Alam',
    state: 'Selangor',
    floodDate,
    phone: '012-345 6789',
    claimRoutes: ['Home/householder insurance', 'Government flood aid'],
    insurerName: 'Etiqa General Takaful',
    outputLanguage,
  };
}

export function buildDemoAnalysis(
  language: Language,
  photos: UploadedPhoto[],
): AnalysisResult {
  const roomFor = (idx: number, fallback: string) => photos[idx]?.room ?? fallback;

  if (language === 'BM') {
    const items: DamagedItem[] = [
      {
        id: 'demo-lr-sofa',
        name: 'Sofa fabrik 3 tempat duduk',
        category: 'Furniture',
        room: roomFor(0, 'Living room'),
        photoIndex: 0,
        boundingBox: [401, 72, 752, 430],
        damageLevel: 'Total loss',
        visualEvidence: 'Kusyen dan rangka bawah sofa ditenggelami air berlumpur hingga paras tempat duduk.',
        estimatedMinRM: 1400,
        estimatedMaxRM: 2400,
        confidence: 'High',
      },
      {
        id: 'demo-lr-tv',
        name: 'Televisyen skrin rata & dekoder',
        category: 'Electronics',
        room: roomFor(0, 'Living room'),
        photoIndex: 0,
        boundingBox: [312, 795, 588, 922],
        damageLevel: 'Total loss',
        visualEvidence: 'Kabel dan unit dekoder terkena lumpur banjir dengan kelembapan tinggi pada skrin.',
        estimatedMinRM: 1100,
        estimatedMaxRM: 1800,
        confidence: 'High',
      },
      {
        id: 'demo-lr-console',
        name: 'Kabinet konsol TV kayu',
        category: 'Furniture',
        room: roomFor(0, 'Living room'),
        photoIndex: 0,
        boundingBox: [467, 730, 891, 985],
        damageLevel: 'Total loss',
        visualEvidence: 'Bahagian bawah kabinet kembang dan disaluti lumpur tebal.',
        estimatedMinRM: 550,
        estimatedMaxRM: 950,
        confidence: 'High',
      },
      {
        id: 'demo-lr-rug',
        name: 'Permaidani ruang tamu',
        category: 'Furniture',
        room: roomFor(0, 'Living room'),
        photoIndex: 0,
        boundingBox: [825, 226, 998, 686],
        damageLevel: 'Total loss',
        visualEvidence: 'Tenggelam sepenuhnya dalam air banjir bercampur selut.',
        estimatedMinRM: 180,
        estimatedMaxRM: 350,
        confidence: 'High',
      },
      {
        id: 'demo-lr-wall',
        name: 'Dinding plaster & papan skirting ruang tamu',
        category: 'Structure',
        room: roomFor(0, 'Living room'),
        photoIndex: 0,
        boundingBox: [370, 305, 560, 661],
        damageLevel: 'Repairable',
        visualEvidence: 'Kesan garisan air coklat jelas kelihatan sekitar 90 cm pada dinding belakang.',
        estimatedMinRM: 800,
        estimatedMaxRM: 1500,
        confidence: 'Medium',
      },
      {
        id: 'demo-lr-chair',
        name: 'Kerusi sisi berkusyen',
        category: 'Furniture',
        room: roomFor(0, 'Living room'),
        photoIndex: 0,
        boundingBox: [652, 0, 962, 148],
        damageLevel: 'Repairable',
        visualEvidence: 'Kaki kayu terendam lumpur dan kusyen tempat duduk bertompok air.',
        estimatedMinRM: 120,
        estimatedMaxRM: 240,
        confidence: 'Medium',
      },
      {
        id: 'demo-kt-fridge',
        name: 'Peti sejuk dua pintu',
        category: 'Electrical appliance',
        room: roomFor(1, 'Kitchen'),
        photoIndex: 1,
        boundingBox: [45, 722, 738, 1000],
        damageLevel: 'Total loss',
        visualEvidence: 'Kesan paras air berlumpur merentasi bahagian bawah pintu dan ruang pemampat.',
        estimatedMinRM: 1600,
        estimatedMaxRM: 2600,
        confidence: 'High',
      },
      {
        id: 'demo-kt-cabinet',
        name: 'Kabinet dapur binaan dalam (bahagian bawah)',
        category: 'Structure',
        room: roomFor(1, 'Kitchen'),
        photoIndex: 1,
        boundingBox: [285, 65, 634, 755],
        damageLevel: 'Total loss',
        visualEvidence: 'Pintu lamina dan laci kayu mampat membengkak akibat rendaman banjir.',
        estimatedMinRM: 2200,
        estimatedMaxRM: 3800,
        confidence: 'High',
      },
      {
        id: 'demo-kt-stove',
        name: 'Dapur gas dua tungku',
        category: 'Other',
        room: roomFor(1, 'Kitchen'),
        photoIndex: 1,
        boundingBox: [235, 524, 308, 709],
        damageLevel: 'Minor',
        visualEvidence: 'Permukaan atas meja dapur berdebu lumpur tetapi berada di atas paras banjir.',
        estimatedMinRM: 120,
        estimatedMaxRM: 220,
        confidence: 'Medium',
      },
      {
        id: 'demo-kt-boxes',
        name: 'Kotak barangan & perkakas dapur',
        category: 'Personal items',
        room: roomFor(1, 'Kitchen'),
        photoIndex: 1,
        boundingBox: [467, 140, 778, 450],
        damageLevel: 'Repairable',
        visualEvidence: 'Kotak kadbod bertanda BARANG DAPUR basah kuyup dan kotor dengan lumpur.',
        estimatedMinRM: 180,
        estimatedMaxRM: 350,
        confidence: 'Medium',
      },
      {
        id: 'demo-bd-mattress',
        name: 'Tilam spring saiz queen',
        category: 'Furniture',
        room: roomFor(2, 'Bedroom'),
        photoIndex: 2,
        boundingBox: [262, 224, 575, 795],
        damageLevel: 'Total loss',
        visualEvidence: 'Tilam dipenuhi selut dan tercemar air banjir yang tidak selamat untuk digunakan.',
        estimatedMinRM: 900,
        estimatedMaxRM: 1600,
        confidence: 'High',
      },
      {
        id: 'demo-bd-bedframe',
        name: 'Rangka katil kayu saiz queen',
        category: 'Furniture',
        room: roomFor(2, 'Bedroom'),
        photoIndex: 2,
        boundingBox: [146, 208, 726, 813],
        damageLevel: 'Total loss',
        visualEvidence: 'Rangka bawah kayu terendam air banjir berlumpur dan meleding.',
        estimatedMinRM: 700,
        estimatedMaxRM: 1250,
        confidence: 'High',
      },
      {
        id: 'demo-bd-wardrobe',
        name: 'Almari pakaian kayu',
        category: 'Furniture',
        room: roomFor(2, 'Bedroom'),
        photoIndex: 2,
        boundingBox: [0, 0, 695, 255],
        damageLevel: 'Total loss',
        visualEvidence: 'Lapisan venir laci bawah mengelupas dan papan kayu bengkak akibat air.',
        estimatedMinRM: 650,
        estimatedMaxRM: 1100,
        confidence: 'High',
      },
      {
        id: 'demo-bd-ext',
        name: 'Kord sambungan & soket berbilang',
        category: 'Electrical appliance',
        room: roomFor(2, 'Bedroom'),
        photoIndex: 2,
        boundingBox: [758, 840, 956, 1000],
        damageLevel: 'Total loss',
        visualEvidence: 'Soket sambungan terletak terus di atas lantai basah berlumpur.',
        estimatedMinRM: 45,
        estimatedMaxRM: 90,
        confidence: 'High',
      },
      {
        id: 'demo-bd-wall',
        name: 'Panel dinding kayu bilik tidur',
        category: 'Structure',
        room: roomFor(2, 'Bedroom'),
        photoIndex: 2,
        boundingBox: [0, 435, 532, 965],
        damageLevel: 'Repairable',
        visualEvidence: 'Kesan air banjir dan tompokan kulat awal pada panel kayu bahagian bawah.',
        estimatedMinRM: 600,
        estimatedMaxRM: 1150,
        confidence: 'Medium',
      },
    ];

    return {
      items,
      waterLine: {
        heightCm: 90,
        basis: 'Garisan kesan lumpur jelas kelihatan pada dinding ruang tamu dan pintu peti sejuk dapur sekitar 90 cm dari lantai.',
      },
      safetyHazards: [
        {
          hazard: 'Peti sejuk, televisyen, dan kord sambungan elektrik terendam air banjir',
          severity: 'Critical',
          action: 'Jangan hidupkan bekalan elektrik atau palam peralatan sebelum diperiksa pendawai berdaftar.',
        },
        {
          hazard: 'Tilam, sofa fabrik, dan panel kayu basah berisiko kulat serta pencemaran bakteria',
          severity: 'Warning',
          action: 'Pakai pelitup muka N95, sarung tangan getah, dan asingkan barangan berliang dalam 24–48 jam.',
        },
      ],
      summary:
        'Banjir setinggi kira-kira 90 cm melanda ruang tamu, dapur, dan bilik tidur dengan kerosakan ketara pada perabot, kabinet dapur, peralatan elektrik, dan kemasan dinding.',
    };
  }

  if (language === 'ZH') {
    const items: DamagedItem[] = [
      {
        id: 'demo-lr-sofa',
        name: '三人座布艺沙发',
        category: 'Furniture',
        room: roomFor(0, 'Living room'),
        photoIndex: 0,
        boundingBox: [401, 72, 752, 430],
        damageLevel: 'Total loss',
        visualEvidence: '沙发坐垫及木架底座浸泡在泥水中，污渍渗透海绵内部。',
        estimatedMinRM: 1400,
        estimatedMaxRM: 2400,
        confidence: 'High',
      },
      {
        id: 'demo-lr-tv',
        name: '平板电视与机顶盒',
        category: 'Electronics',
        room: roomFor(0, 'Living room'),
        photoIndex: 0,
        boundingBox: [312, 795, 588, 922],
        damageLevel: 'Total loss',
        visualEvidence: '线缆与机顶盒沾满泥水，电视受潮存在短路风险。',
        estimatedMinRM: 1100,
        estimatedMaxRM: 1800,
        confidence: 'High',
      },
      {
        id: 'demo-lr-console',
        name: '木质电视柜',
        category: 'Furniture',
        room: roomFor(0, 'Living room'),
        photoIndex: 0,
        boundingBox: [467, 730, 891, 985],
        damageLevel: 'Total loss',
        visualEvidence: '电视柜下半部浸水膨胀并覆盖厚层淤泥。',
        estimatedMinRM: 550,
        estimatedMaxRM: 950,
        confidence: 'High',
      },
      {
        id: 'demo-lr-rug',
        name: '客厅地毯',
        category: 'Furniture',
        room: roomFor(0, 'Living room'),
        photoIndex: 0,
        boundingBox: [825, 226, 998, 686],
        damageLevel: 'Total loss',
        visualEvidence: '完全浸泡在泥水中，纤维已严重污染。',
        estimatedMinRM: 180,
        estimatedMaxRM: 350,
        confidence: 'High',
      },
      {
        id: 'demo-lr-wall',
        name: '客厅灰泥墙体及踢脚线',
        category: 'Structure',
        room: roomFor(0, 'Living room'),
        photoIndex: 0,
        boundingBox: [370, 305, 560, 661],
        damageLevel: 'Repairable',
        visualEvidence: '后方白墙留有约 90 厘米高的明显褐色洪水浸渍线。',
        estimatedMinRM: 800,
        estimatedMaxRM: 1500,
        confidence: 'Medium',
      },
      {
        id: 'demo-lr-chair',
        name: '布艺软垫边椅',
        category: 'Furniture',
        room: roomFor(0, 'Living room'),
        photoIndex: 0,
        boundingBox: [652, 0, 962, 148],
        damageLevel: 'Repairable',
        visualEvidence: '木质椅腿泡水及坐垫边缘沾染水渍。',
        estimatedMinRM: 120,
        estimatedMaxRM: 240,
        confidence: 'Medium',
      },
      {
        id: 'demo-kt-fridge',
        name: '双门冰箱',
        category: 'Electrical appliance',
        room: roomFor(1, 'Kitchen'),
        photoIndex: 1,
        boundingBox: [45, 722, 738, 1000],
        damageLevel: 'Total loss',
        visualEvidence: '冰箱下部箱体及压缩机区域留有厚泥水线。',
        estimatedMinRM: 1600,
        estimatedMaxRM: 2600,
        confidence: 'High',
      },
      {
        id: 'demo-kt-cabinet',
        name: '定制厨房下柜',
        category: 'Structure',
        room: roomFor(1, 'Kitchen'),
        photoIndex: 1,
        boundingBox: [285, 65, 634, 755],
        damageLevel: 'Total loss',
        visualEvidence: '木质柜门和抽屉吸水发胀并残留淤泥水渍。',
        estimatedMinRM: 2200,
        estimatedMaxRM: 3800,
        confidence: 'High',
      },
      {
        id: 'demo-kt-stove',
        name: '双头煤气灶台',
        category: 'Other',
        room: roomFor(1, 'Kitchen'),
        photoIndex: 1,
        boundingBox: [235, 524, 308, 709],
        damageLevel: 'Minor',
        visualEvidence: '位于台面较高处，表面仅溅有泥点，清理检修后可继续使用。',
        estimatedMinRM: 120,
        estimatedMaxRM: 220,
        confidence: 'Medium',
      },
      {
        id: 'demo-kt-boxes',
        name: '厨房用具纸箱及餐具',
        category: 'Personal items',
        room: roomFor(1, 'Kitchen'),
        photoIndex: 1,
        boundingBox: [467, 140, 778, 450],
        damageLevel: 'Repairable',
        visualEvidence: '标有 BARANG DAPUR 的纸箱浸水塌陷，内部餐具需消毒或替换。',
        estimatedMinRM: 180,
        estimatedMaxRM: 350,
        confidence: 'Medium',
      },
      {
        id: 'demo-bd-mattress',
        name: 'Queen 尺寸弹簧床垫',
        category: 'Furniture',
        room: roomFor(2, 'Bedroom'),
        photoIndex: 2,
        boundingBox: [262, 224, 575, 795],
        damageLevel: 'Total loss',
        visualEvidence: '床垫表面及内部填充层被泥水浸透，存在卫生与霉菌隐患。',
        estimatedMinRM: 900,
        estimatedMaxRM: 1600,
        confidence: 'High',
      },
      {
        id: 'demo-bd-bedframe',
        name: '木质 Queen 床架',
        category: 'Furniture',
        room: roomFor(2, 'Bedroom'),
        photoIndex: 2,
        boundingBox: [146, 208, 726, 813],
        damageLevel: 'Total loss',
        visualEvidence: '床架底座长期泡水变形并附着污泥。',
        estimatedMinRM: 700,
        estimatedMaxRM: 1250,
        confidence: 'High',
      },
      {
        id: 'demo-bd-wardrobe',
        name: '木质大衣柜',
        category: 'Furniture',
        room: roomFor(2, 'Bedroom'),
        photoIndex: 2,
        boundingBox: [0, 0, 695, 255],
        damageLevel: 'Total loss',
        visualEvidence: '底部抽屉贴皮剥落且板材吸水严重膨胀。',
        estimatedMinRM: 650,
        estimatedMaxRM: 1100,
        confidence: 'High',
      },
      {
        id: 'demo-bd-ext',
        name: '地面拖线板及多孔插座',
        category: 'Electrical appliance',
        room: roomFor(2, 'Bedroom'),
        photoIndex: 2,
        boundingBox: [758, 840, 956, 1000],
        damageLevel: 'Total loss',
        visualEvidence: '浸泡在卧室积水泥浆地上，严禁再次通电。',
        estimatedMinRM: 45,
        estimatedMaxRM: 90,
        confidence: 'High',
      },
      {
        id: 'demo-bd-wall',
        name: '卧室木质护墙板',
        category: 'Structure',
        room: roomFor(2, 'Bedroom'),
        photoIndex: 2,
        boundingBox: [0, 435, 532, 965],
        damageLevel: 'Repairable',
        visualEvidence: '下部木墙板可见高水渍线及初期霉斑痕迹。',
        estimatedMinRM: 600,
        estimatedMaxRM: 1150,
        confidence: 'Medium',
      },
    ];

    return {
      items,
      waterLine: {
        heightCm: 90,
        basis: '客厅墙面与厨房冰箱门体可见约 90 厘米高的清晰泥水线。',
      },
      safetyHazards: [
        {
          hazard: '冰箱、电视及地面插座曾浸泡在洪水中',
          severity: 'Critical',
          action: '在注册电工检测配电箱与插座绝缘前，切勿通电或插电试用。',
        },
        {
          hazard: '泡水床垫、布艺沙发与木墙板极易滋生霉菌及细菌',
          severity: 'Warning',
          action: '清理时佩戴 N95 口罩与胶手套，并在 24–48 小时内清运丢弃多孔受潮物品。',
        },
      ],
      summary:
        '约 90 厘米深的洪水波及客厅、厨房与卧室，导致大型家具、定制橱柜、家用电器及室内墙面装饰严重受损。',
    };
  }

  // English (default)
  const items: DamagedItem[] = [
    {
      id: 'demo-lr-sofa',
      name: '3-seater fabric sofa',
      category: 'Furniture',
      room: roomFor(0, 'Living room'),
      photoIndex: 0,
      boundingBox: [401, 72, 752, 430],
      damageLevel: 'Total loss',
      visualEvidence: 'Muddy floodwater soaked seat cushions, armrests, and internal timber frame.',
      estimatedMinRM: 1400,
      estimatedMaxRM: 2400,
      confidence: 'High',
    },
    {
      id: 'demo-lr-tv',
      name: 'Flat-screen TV & decoder set',
      category: 'Electronics',
      room: roomFor(0, 'Living room'),
      photoIndex: 0,
      boundingBox: [312, 795, 588, 922],
      damageLevel: 'Total loss',
      visualEvidence: 'Set-top decoder and power leads coated in silt with heavy moisture exposure.',
      estimatedMinRM: 1100,
      estimatedMaxRM: 1800,
      confidence: 'High',
    },
    {
      id: 'demo-lr-console',
      name: 'Wooden TV console cabinet',
      category: 'Furniture',
      room: roomFor(0, 'Living room'),
      photoIndex: 0,
      boundingBox: [467, 730, 891, 985],
      damageLevel: 'Total loss',
      visualEvidence: 'Lower cabinet panels swollen and heavily caked in dried flood mud.',
      estimatedMinRM: 550,
      estimatedMaxRM: 950,
      confidence: 'High',
    },
    {
      id: 'demo-lr-rug',
      name: 'Living room area rug',
      category: 'Furniture',
      room: roomFor(0, 'Living room'),
      photoIndex: 0,
      boundingBox: [825, 226, 998, 686],
      damageLevel: 'Total loss',
      visualEvidence: 'Fully submerged in muddy floodwater and contaminated with silt.',
      estimatedMinRM: 180,
      estimatedMaxRM: 350,
      confidence: 'High',
    },
    {
      id: 'demo-lr-wall',
      name: 'Interior plaster wall & skirting',
      category: 'Structure',
      room: roomFor(0, 'Living room'),
      photoIndex: 0,
      boundingBox: [370, 305, 560, 661],
      damageLevel: 'Repairable',
      visualEvidence: 'Distinct brown flood water line visible at roughly 90 cm across rear wall.',
      estimatedMinRM: 800,
      estimatedMaxRM: 1500,
      confidence: 'Medium',
    },
    {
      id: 'demo-lr-chair',
      name: 'Upholstered side chair',
      category: 'Furniture',
      room: roomFor(0, 'Living room'),
      photoIndex: 0,
      boundingBox: [652, 0, 962, 148],
      damageLevel: 'Repairable',
      visualEvidence: 'Timber legs submerged and fabric seat edge stained by muddy splash.',
      estimatedMinRM: 120,
      estimatedMaxRM: 240,
      confidence: 'Medium',
    },
    {
      id: 'demo-kt-fridge',
      name: 'Two-door refrigerator',
      category: 'Electrical appliance',
      room: roomFor(1, 'Kitchen'),
      photoIndex: 1,
      boundingBox: [45, 722, 738, 1000],
      damageLevel: 'Total loss',
      visualEvidence: 'Thick mud tide line across lower door and rear compressor compartment.',
      estimatedMinRM: 1600,
      estimatedMaxRM: 2600,
      confidence: 'High',
    },
    {
      id: 'demo-kt-cabinet',
      name: 'Built-in kitchen base cabinets',
      category: 'Structure',
      room: roomFor(1, 'Kitchen'),
      photoIndex: 1,
      boundingBox: [285, 65, 634, 755],
      damageLevel: 'Total loss',
      visualEvidence: 'Laminated chipboard doors and lower drawers swollen from prolonged immersion.',
      estimatedMinRM: 2200,
      estimatedMaxRM: 3800,
      confidence: 'High',
    },
    {
      id: 'demo-kt-stove',
      name: 'Double-burner gas stove',
      category: 'Other',
      room: roomFor(1, 'Kitchen'),
      photoIndex: 1,
      boundingBox: [235, 524, 308, 709],
      damageLevel: 'Minor',
      visualEvidence: 'Positioned on upper counter above peak water line with light mud splatter.',
      estimatedMinRM: 120,
      estimatedMaxRM: 220,
      confidence: 'Medium',
    },
    {
      id: 'demo-kt-boxes',
      name: 'Packed kitchenware boxes & utensils',
      category: 'Personal items',
      room: roomFor(1, 'Kitchen'),
      photoIndex: 1,
      boundingBox: [467, 140, 778, 450],
      damageLevel: 'Repairable',
      visualEvidence: 'Collapsed cardboard boxes labelled BARANG DAPUR soaked in muddy water.',
      estimatedMinRM: 180,
      estimatedMaxRM: 350,
      confidence: 'Medium',
    },
    {
      id: 'demo-bd-mattress',
      name: 'Queen spring mattress',
      category: 'Furniture',
      room: roomFor(2, 'Bedroom'),
      photoIndex: 2,
      boundingBox: [262, 224, 575, 795],
      damageLevel: 'Total loss',
      visualEvidence: 'Porous mattress saturated with muddy floodwater and contamination.',
      estimatedMinRM: 900,
      estimatedMaxRM: 1600,
      confidence: 'High',
    },
    {
      id: 'demo-bd-bedframe',
      name: 'Wooden queen bed frame',
      category: 'Furniture',
      room: roomFor(2, 'Bedroom'),
      photoIndex: 2,
      boundingBox: [146, 208, 726, 813],
      damageLevel: 'Total loss',
      visualEvidence: 'Base rails and side boards soaked and warped from muddy standing water.',
      estimatedMinRM: 700,
      estimatedMaxRM: 1250,
      confidence: 'High',
    },
    {
      id: 'demo-bd-wardrobe',
      name: 'Timber bedroom wardrobe',
      category: 'Furniture',
      room: roomFor(2, 'Bedroom'),
      photoIndex: 2,
      boundingBox: [0, 0, 695, 255],
      damageLevel: 'Total loss',
      visualEvidence: 'Lower drawer veneer peeling and timber base swollen from water immersion.',
      estimatedMinRM: 650,
      estimatedMaxRM: 1100,
      confidence: 'High',
    },
    {
      id: 'demo-bd-ext',
      name: 'Floor extension cord & power strip',
      category: 'Electrical appliance',
      room: roomFor(2, 'Bedroom'),
      photoIndex: 2,
      boundingBox: [758, 840, 956, 1000],
      damageLevel: 'Total loss',
      visualEvidence: 'Multi-socket extension strip submerged directly on muddy tiled floor.',
      estimatedMinRM: 45,
      estimatedMaxRM: 90,
      confidence: 'High',
    },
    {
      id: 'demo-bd-wall',
      name: 'Bedroom timber wall panelling',
      category: 'Structure',
      room: roomFor(2, 'Bedroom'),
      photoIndex: 2,
      boundingBox: [0, 435, 532, 965],
      damageLevel: 'Repairable',
      visualEvidence: 'Water tide marks and early dark mould spotting along lower timber panels.',
      estimatedMinRM: 600,
      estimatedMaxRM: 1150,
      confidence: 'Medium',
    },
  ];

  return {
    items,
    waterLine: {
      heightCm: 90,
      basis: 'Clear brown mud tide mark across the living room plaster wall and lower kitchen refrigerator door (~90 cm above floor tiles).',
    },
    safetyHazards: [
      {
        hazard: 'Flood-exposed refrigerator, TV console, and floor power strip',
        severity: 'Critical',
        action: 'Do not restore mains power or plug in wet appliances until a Suruhanjaya Tenaga-registered wireman tests insulation.',
      },
      {
        hazard: 'Waterlogged mattress, fabric sofa, and timber panelling at high mould risk',
        severity: 'Warning',
        action: 'Wear an N95 mask and rubber gloves, and discard porous soaked items within 24–48 hours after photographing.',
      },
    ],
    summary:
      'Flooding reached roughly 90 cm across the living room, kitchen, and bedroom, causing heavy damage to upholstered furniture, built-in cabinetry, major electrical appliances, and lower wall finishes.',
  };
}

function addDaysFormatted(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, (d || 1) + days));
  return dt.toISOString().slice(0, 10);
}

export function buildDemoClaimPack(
  form: ClaimFormData,
  analysis: AnalysisResult,
): { claimPack: ClaimPackResult; sources: GroundingSource[] } {
  const totalMin = analysis.items.reduce((sum, it) => sum + it.estimatedMinRM, 0);
  const totalMax = analysis.items.reduce((sum, it) => sum + it.estimatedMaxRM, 0);
  const totalRange = `RM ${totalMin.toLocaleString('en-MY')} – RM ${totalMax.toLocaleString('en-MY')}`;
  const insurerDisplay = form.insurerName.trim() || 'Householder Takaful / Insurance Provider';
  const insurerDeadlineISO = addDaysFormatted(form.floodDate, 14);
  const aidDeadlineISO = addDaysFormatted(form.floodDate, 30);

  const sources: GroundingSource[] = [
    {
      title: 'NADMA — Bantuan Wang Ihsan (BWI) & Pengurusan Bencana',
      url: 'https://www.nadma.gov.my',
    },
    {
      title: 'Jabatan Kebajikan Masyarakat (JKM) — InfoBencana & Bantuan Mangsa',
      url: 'https://www.jkm.gov.my',
    },
    {
      title: 'Bank Negara Malaysia — Flood Insurance & Takaful Relief Guide',
      url: 'https://www.bnm.gov.my',
    },
    {
      title: 'PIAM — General Insurance Flood Claim Guidelines',
      url: 'https://www.piam.org.my',
    },
  ];

  const includeVehicle = form.claimRoutes.includes('Vehicle insurance');

  if (form.outputLanguage === 'Bahasa Melayu') {
    const routes = [
      {
        name: `Tuntutan Insurans / Takaful Isi Rumah (${insurerDisplay})`,
        whoToContact: `${insurerDisplay} — Talian tuntutan kecemasan 24 jam atau ejen/cawangan berdaftar anda`,
        howToApply:
          'Maklumkan kejadian banjir dengan segera, serahkan gambar kerosakan bertarikh, laporan polis, dan senarai inventori yang disahkan untuk lawatan penyelaras kerugian.',
        deadlineText: 'Notis awal dalam 7–14 hari dari tarikh banjir',
        deadlineDateISO: insurerDeadlineISO,
        eligibilityNote:
          'Sah bagi polisi Kebakaran/Pemilik Rumah/Isi Rumah yang mempunyai perlindungan tambahan Bencana Khas (banjir).',
      },
      {
        name: `Bantuan Wang Ihsan (BWI) NADMA — ${form.state}`,
        whoToContact: `Pejabat Daerah & Tanah ${form.state} / Pusat Kawalan Operasi Bencana (PKOB) / JKM`,
        howToApply:
          'Daftar ketua isi rumah di PPS berdekatan atau melalui penghulu/ketua kampung bersama laporan polis dan salinan MyKad.',
        deadlineText: 'Kemukakan pendaftaran dalam tempoh 30 hari selepas kejadian',
        deadlineDateISO: aidDeadlineISO,
        eligibilityNote:
          'Bantuan tunai RM 1,000 bagi setiap ketua isi rumah warganegara Malaysia yang terjejas banjir (tertakluk kepada pengesahan PKOB).',
      },
    ];

    if (includeVehicle) {
      routes.push({
        name: 'Tuntutan Insurans Kenderaan (Perlindungan Bencana Khas)',
        whoToContact: `${insurerDisplay} atau penanggung insurans motor anda (talian tunda panel)`,
        howToApply:
          'Jangan hidupkan enjin. Minta trak tunda panel ke bengkel bertauliah dan serahkan laporan polis bersama gambar paras air pada kenderaan.',
        deadlineText: 'Maklumkan dalam 7 hari sebelum pembaikan dimulakan',
        deadlineDateISO: addDaysFormatted(form.floodDate, 7),
        eligibilityNote: 'Memerlukan endorsement Special Perils (Bencana Khas) pada polisi motor aktif.',
      });
    }

    return {
      sources,
      claimPack: {
        routes,
        documentsChecklist: [
          {
            document: 'Salinan MyKad Ketua Isi Rumah & ahli keluarga terlibat',
            why: 'Untuk pengesahan identiti bagi pendaftaran BWI NADMA dan tuntutan insurans.',
          },
          {
            document: 'Laporan Polis Kerosakan Banjir (Balai Polis Daerah berhampiran)',
            why: 'Dokumen wajib oleh penanggung insurans serta Pejabat Daerah untuk pengesahan rasmi musibah.',
          },
          {
            document: 'Gambar kerosakan & paras air sebelum pembersihan (disertakan dalam pek ini)',
            why: 'Bukti visual bertanda kotak dan paras air 90 cm bagi penilaian penyelaras kerugian.',
          },
          {
            document: 'Jadual Polisi / Sijil Takaful serta resit pembelian asal (jika ada)',
            why: 'Membuktikan perlindungan banjir aktif dan menyokong nilai penggantian barangan utama.',
          },
          {
            document: 'Sebut harga pembaikan pendawaian & kabinet/dinding daripada kontraktor berdaftar',
            why: 'Menyokong anggaran kos pemulihan struktur dan keselamatan elektrik.',
          },
        ],
        actionPlan: [
          {
            title: 'Putuskan bekalan elektrik utama & simpan gambar bukti asal',
            detail:
              'Jangan hidupkan peralatan elektrik basah. Simpan pek gambar bertanda ini sebelum membuang tilam atau perabot berkulat.',
            urgency: 'Today',
          },
          {
            title: 'Buat laporan polis & hubungi talian tuntutan insurans',
            detail: `Hubungi ${insurerDisplay} untuk nombor rujukan tuntutan dan sahkan sama ada barangan rosak boleh dilupuskan selepas gambar dirakam.`,
            urgency: 'Today',
          },
          {
            title: `Daftar bantuan banjir di Pejabat Daerah / PPS ${form.state}`,
            detail: 'Kemukakan laporan polis dan pengesahan alamat bagi permohonan Bantuan Wang Ihsan (RM 1,000).',
            urgency: 'This week',
          },
          {
            title: 'Dapatkan ujian pendawaian Suruhanjaya Tenaga & sebut harga baiki',
            detail: 'Lantik pendawai berdaftar untuk menguji DB board dan dapatkan sekurang-kurangnya 2 sebut harga pembaikan.',
            urgency: 'This week',
          },
          {
            title: 'Susulan jadual lawatan penyelaras kerugian (adjuster)',
            detail: 'Serahkan pek tuntutan penuh bersama surat iringan dan inventori barangan yang telah dikemas kini.',
            urgency: 'Later',
          },
        ],
        coverLetter: {
          subject: `Notis Tuntutan Kerosakan Banjir & Permohonan Bantuan — ${form.claimantName} (${form.floodDate})`,
          body: `Kepada Pihak Berkenaan (${insurerDisplay} / Pejabat Daerah ${form.state}),

Saya yang bernama di bawah ingin memaklumkan dan mengemukakan tuntutan/permohonan bantuan berkaitan kerosakan harta benda akibat banjir yang melanda kediaman saya pada ${form.floodDate}:

Nama Penuntut: ${form.claimantName}
Alamat Terjejas: ${form.address}, ${form.state}
No. Telefon: ${form.phone}

Paras air banjir telah mencapai kira-kira ${analysis.waterLine.heightCm ?? 90} cm di dalam rumah dan menjejaskan ruang tamu, dapur, serta bilik tidur. Berdasarkan inventori bergambar yang dilampirkan, sebanyak ${analysis.items.length} barangan dan komponen struktur mengalami kerosakan dengan anggaran jumlah kerugian sebanyak ${totalRange}.

Bersama surat ini dilampirkan senarai inventori kerosakan serta bukti gambar bertanda bagi memudahkan semakan dan lawatan penyelaras kerugian. Saya bersedia memberi kerjasama penuh dan membekalkan laporan polis serta dokumen sokongan tambahan sekiranya diperlukan.

Sekian, terima kasih.

Yang benar,
${form.claimantName}
${form.phone}`,
        },
      },
    };
  }

  if (form.outputLanguage === '中文') {
    const routes = [
      {
        name: `家居与财产水灾保险理赔（${insurerDisplay}）`,
        whoToContact: `${insurerDisplay} — 24 小时理赔热线或您的保险代理`,
        howToApply:
          '第一时间报备水灾损失并获取理赔档案号，提交带日期的受损照片、报案纸（Polis Report）及本资料包清单，安排理赔查勘员上门评估。',
        deadlineText: '建议于水灾发生后 7–14 天内提交初步通知',
        deadlineDateISO: insurerDeadlineISO,
        eligibilityNote: '适用于已附加水灾/天灾保障（Flood / Special Perils）的屋主或家居保险/回教保险保单。',
      },
      {
        name: `NADMA 国家天灾援助金（BWI）— ${form.state}`,
        whoToContact: `${form.state} 县署与土地局（Pejabat Daerah）/ 社会福利局（JKM）/ 社区村长`,
        howToApply:
          '携一家之主身份证（MyKad）、水灾报案纸及住址证明，在临时疏散中心（PPS）或通过当地村长/县署登记。',
        deadlineText: '需于灾后 30 天内完成核实登记',
        deadlineDateISO: aidDeadlineISO,
        eligibilityNote: '受水灾影响的大马公民户主可获 RM 1,000 现金援助（须经 PKOB 灾害委员会核实）。',
      },
    ];

    if (includeVehicle) {
      routes.push({
        name: '汽车水灾险（Special Perils 天灾保障）',
        whoToContact: `${insurerDisplay} 或您的车险公司拖车专线`,
        howToApply: '切勿尝试启动泡水车辆引擎，直接联系指定拖车拖往授权修车厂，并提交报案纸与水渍照片。',
        deadlineText: '维修动工前 7 天内报备',
        deadlineDateISO: addDaysFormatted(form.floodDate, 7),
        eligibilityNote: '须保单包含 Special Perils（特别天灾保障）附加险。',
      });
    }

    return {
      sources,
      claimPack: {
        routes,
        documentsChecklist: [
          {
            document: '户主身份证（MyKad）及家庭成员资料复印件',
            why: '用于 NADMA 援助登记及保险公司核实受保人身份。',
          },
          {
            document: '水灾损失警方报案纸（Polis Report）',
            why: '保险理赔与县署发放天灾援助金的必备官方凭证。',
          },
          {
            document: '清理前的受损照片及水渍高度证据（已附于本资料包）',
            why: '清楚展示受损物品明细及约 90 厘米浸水线，供查勘员核价。',
          },
          {
            document: '保单明细表（Policy Schedule）及主要家电购买收据（如有）',
            why: '确认水灾保障范围并支持高价家电置换估值。',
          },
          {
            document: '注册电工检测报告与厨房橱柜/墙体维修报价单',
            why: '作为房屋结构及电路修复费用的理赔依据。',
          },
        ],
        actionPlan: [
          {
            title: '先锁定配电箱总闸并保存完整现场证据',
            detail: '切勿直接给泡水家电通电。先保存本份图文索赔清单，再清理发霉床垫或损坏家具。',
            urgency: 'Today',
          },
          {
            title: '前往警局报案并通知保险公司',
            detail: `致电 ${insurerDisplay} 报备水灾损失获取索赔编号，并确认丢弃严重污损家具前是否需保留实物。`,
            urgency: 'Today',
          },
          {
            title: `向 ${form.state} 县署或 JKM 登记水灾援助金`,
            detail: '递交报案纸与受灾地址证明，申请 RM 1,000 国家天灾援助金及州级补助。',
            urgency: 'This week',
          },
          {
            title: '安排注册电工检修并获取修缮报价',
            detail: '请能源委员会认证电工检测插座与漏电开关，并向承包商索取至少两份维修报价单。',
            urgency: 'This week',
          },
          {
            title: '配合保险查勘员现场核实并提交索赔包',
            detail: '递交更新后的受损清单、报价单与本正式索赔信函，持续跟进赔付进度。',
            urgency: 'Later',
          },
        ],
        coverLetter: {
          subject: `水灾财产损失索赔通知暨援助申请 — ${form.claimantName}（${form.floodDate}）`,
          body: `致 ${insurerDisplay} 理赔部 / ${form.state} 县署灾害管理委员会：

本人特此正式通知并提交于 ${form.floodDate} 发生的住宅水灾损失索赔及援助申请，相关资料如下：

申请人：${form.claimantName}
受灾地址：${form.address}, ${form.state}
联系电话：${form.phone}

本次洪水进入屋内约 ${analysis.waterLine.heightCm ?? 90} 厘米，造成客厅、厨房及卧室多处受损。依据随附之受损清单及现场照片证据，共计 ${analysis.items.length} 项物品与室内结构受损，初步预估总损失范围为 ${totalRange}。

随函附上完整物品明细表及带标注的现场照片，方便贵方审核及安排查勘员现场核实。如须补充警方报案纸、保单副本或维修报价单，本人定当全力配合。

此致
敬礼！

申请人：${form.claimantName}
电话：${form.phone}`,
        },
      },
    };
  }

  // English output
  const routes = [
    {
      name: `Homeowner / Householder Flood Claim (${insurerDisplay})`,
      whoToContact: `${insurerDisplay} — 24-hour flood claims hotline or your servicing agent`,
      howToApply:
        'Log a claim notification immediately to obtain a reference number, then submit timestamped photos, the police report, and this itemised inventory for loss adjuster inspection.',
      deadlineText: 'Initial notice within 7–14 days of flood incident',
      deadlineDateISO: insurerDeadlineISO,
      eligibilityNote:
        'Covered under Fire / Houseowner / Householder policies with Flood or Special Perils coverage.',
    },
    {
      name: `NADMA Bantuan Wang Ihsan (BWI) — ${form.state}`,
      whoToContact: `${form.state} District Office (Pejabat Daerah & Tanah) / PKOB / JKM`,
      howToApply:
        'Register the head of household at your nearest relief centre (PPS) or via your Ketua Kampung / Penghulu with a police report and MyKad copy.',
      deadlineText: 'Submit household verification within 30 days',
      deadlineDateISO: aidDeadlineISO,
      eligibilityNote:
        'RM 1,000 cash assistance per flood-affected Malaysian household subject to PKOB verification.',
    },
  ];

  if (includeVehicle) {
    routes.push({
      name: 'Motor Insurance Special Perils Flood Claim',
      whoToContact: `${insurerDisplay} or your motor insurer panel towing line`,
      howToApply:
        'Do not crank the engine. Request panel towing to an authorised workshop and submit a police report plus water-line photos.',
      deadlineText: 'Notify within 7 days before repairs start',
      deadlineDateISO: addDaysFormatted(form.floodDate, 7),
      eligibilityNote: 'Requires active Special Perils endorsement on your motor policy.',
    });
  }

  return {
    sources,
    claimPack: {
      routes,
      documentsChecklist: [
        {
          document: 'Copy of Head of Household MyKad & utility bill',
          why: 'Verifies identity and residential address for NADMA BWI and insurer claims.',
        },
        {
          document: 'Police Report for Flood Damage (nearest IPD / Balai Polis)',
          why: 'Mandatory official confirmation required by both insurers and District Offices.',
        },
        {
          document: 'Timestamped pre-cleanup photos & water-line evidence (included in this pack)',
          why: 'Demonstrates 90 cm flood watermark and item-by-item damage for adjuster valuation.',
        },
        {
          document: 'Insurance / Takaful Policy Schedule & available appliance receipts',
          why: 'Confirms flood peril coverage limits and supports replacement-value estimates.',
        },
        {
          document: 'Licensed wireman test report & contractor repair quotations',
          why: 'Substantiates rewiring, kitchen cabinet replacement, and wall plastering costs.',
        },
      ],
      actionPlan: [
        {
          title: 'Isolate mains power & preserve photographic evidence',
          detail:
            'Keep submerged appliances unplugged and retain this annotated claim pack before discarding mould-prone mattresses or upholstery.',
          urgency: 'Today',
        },
        {
          title: 'File a flood police report & notify your insurer',
          detail: `Contact ${insurerDisplay} for a claim reference number and confirm whether ruined furniture can be cleared once photographed.`,
          urgency: 'Today',
        },
        {
          title: `Register for NADMA BWI & ${form.state} flood relief`,
          detail:
            'Submit your police report and proof of residence at the District Office or Penghulu to claim RM 1,000 household assistance.',
          urgency: 'This week',
        },
        {
          title: 'Obtain Suruhanjaya Tenaga electrical check & repair quotes',
          detail:
            'Have a registered wireman inspect sockets/ELCB and collect at least two itemised quotes for cabinets and wall replastering.',
          urgency: 'This week',
        },
        {
          title: 'Meet loss adjuster & submit complete claim pack',
          detail:
            'Share this signed cover letter, updated inventory table, photo gallery, and contractor quotes for final settlement review.',
          urgency: 'Later',
        },
      ],
      coverLetter: {
        subject: `Notice of Flood Damage Claim & Assistance Application — ${form.claimantName} (${form.floodDate})`,
        body: `Dear Claims Department (${insurerDisplay}) / ${form.state} District Disaster Committee,

I am writing to formally notify you of flood damage sustained at my residence on ${form.floodDate} and to submit my supporting claim inventory and request for assistance.

Claimant Name: ${form.claimantName}
Affected Address: ${form.address}, ${form.state}
Contact Number: ${form.phone}

Floodwater entered the property to a height of approximately ${analysis.waterLine.heightCm ?? 90} cm, affecting the living room, kitchen, and bedroom. Based on the attached itemised inventory and annotated photographs, ${analysis.items.length} damaged items and structural finishes have been documented with an estimated total loss of ${totalRange}.

Please find attached the itemised damage inventory and photographic evidence for your adjuster review and verification. I will gladly provide the police report, policy schedule, and repair quotations upon request.

Thank you for your urgent attention and support.

Yours sincerely,
${form.claimantName}
${form.phone}`,
      },
    },
  };
}
