import type {
  CameraPreset,
  ConstructionStage,
  HotspotId,
  Language,
  QualitySetting,
  TimeOfDay,
} from '@/store/useSceneStore';

export interface StageTranslation {
  title: string;
  short: string;
  description: string;
}

export interface HotspotTranslation {
  title: string;
  subtitle: string;
  description: string;
}

export interface SiteTranslation {
  header: {
    title: string;
    subtitle: string;
    temple: string;
    location: string;
    infoButton: string;
    languageLabel: string;
    hotspotsToggle: string;
    peopleToggle: string;
    controlsExpand: string;
    controlsCollapse: string;
  };
  stages: Record<ConstructionStage, StageTranslation> & {
    sectionTitle: string;
    baySliderLabel: string;
    bayCountUnit: string;
    plankCountLabel: string;
    selectedBayPrefix: string;
    bayHint: string;
  };
  timeOfDay: Record<TimeOfDay, string> & {
    sectionTitle: string;
  };
  cameraPresets: Record<CameraPreset, string> & {
    sectionTitle: string;
  };
  walkMode: {
    sectionTitle: string;
    orbitLabel: string;
    walkLabel: string;
    autoWalkStart: string;
    autoWalkStop: string;
    hintDesktop: string;
    hintMobile: string;
    blockedStage1: string;
    blockedUnpaved: string;
    exitWalk: string;
    circumambulateHint: string;
  };
  droneMode: {
    droneLabel: string;
    droneShort: string;
    pause: string;
    resume: string;
    altHigh: string;
    altLow: string;
    hint: string;
  };
  quality: Record<QualitySetting, string> & {
    sectionTitle: string;
    currentLabel: string;
    highBadge: string;
    lowBadge: string;
  };
  donation: {
    sectionTitle: string;
    modalTitle: string;
    modalSubtitle: string;
    close: string;
    templeName: string;
    address: string;
    projectSummary: string;
    stats: {
      pondLabel: string;
      pondValue: string;
      bridgeLabel: string;
      bridgeValue: string;
      platformLabel: string;
      platformValue: string;
      statueLabel: string;
      statueValue: string;
      sponsorsLabel: string;
      sponsorsValue: string;
      plankPriceLabel: string;
      plankPriceValue: string;
      totalBudgetLabel: string;
      totalBudgetValue: string;
    };
    sponsorBreakdownTitle: string;
    sponsorBreakdownNote: string;
    bayStatusPaved: string;
    bayStatusUnpaved: string;
  };
  hotspots: Record<HotspotId, HotspotTranslation>;
  loading: {
    title: string;
    subtitle: string;
    preparingScene: string;
  };
  controls: {
    orbitHint: string;
    resetView: string;
    close: string;
    panelTitle: string;
    showHotspots: string;
    hideHotspots: string;
    showPeople: string;
    hidePeople: string;
    expandSheet: string;
    collapseSheet: string;
  };
}

export const TRANSLATIONS: Record<Language, SiteTranslation> = {
  th: {
    header: {
      title: 'พระนาคปรกกลางน้ำ',
      subtitle: 'จำลองโครงการก่อสร้างแบบโต้ตอบ 3 มิติ',
      temple: 'วัดปรือพันไถ',
      location: 'ต.ช่องลม อ.ลานกระบือ จ.กำแพงเพชร',
      infoButton: 'ข้อมูลโครงการ',
      languageLabel: 'ภาษา',
      hotspotsToggle: 'ตัวเลขจุดข้อมูล',
      peopleToggle: 'คนเทียบขนาด',
      controlsExpand: 'เปิดแผงควบคุม',
      controlsCollapse: 'ย่อแผงควบคุม',
    },
    stages: {
      sectionTitle: 'ระยะการก่อสร้าง',
      baySliderLabel: 'ความคืบหน้าการปูแผ่นพื้นสำเร็จรูป',
      bayCountUnit: 'ช่อง',
      plankCountLabel: 'จำนวนแผ่นพื้น',
      selectedBayPrefix: 'ช่องที่เลือก',
      bayHint: 'แตะหรือคลิกช่องทางเดินเพื่อดูสถานะเจ้าภาพ',
      1: {
        title: 'ระยะที่ 1: โครงสร้างคานเปิด',
        short: 'ระยะ 1',
        description:
          'งานเสาเข็ม ตอม่อ และคานคอนกรีตเสริมเหล็กกลางสระน้ำขนาด 31 × 60 ม. พร้อมบันไดทางขึ้นลง 4 ขั้นฝั่งทิศใต้',
      },
      2: {
        title: 'ระยะที่ 2: ปูแผ่นพื้นสำเร็จรูป',
        short: 'ระยะ 2',
        description:
          'วางแผ่นพื้นคอนกรีตสำเร็จรูปกว้าง 0.35 ม. ช่องละ 11 แผ่น รวม 13 ช่อง (143 แผ่น) และฐานพระ 18 ช่อง (6×3)',
      },
      3: {
        title: 'ระยะที่ 3: แล้วเสร็จสมบูรณ์',
        short: 'ระยะ 3',
        description:
          'ปูพื้นไม้สลับหินอ่อนลายไทย ราวกันตกกระจกใส เสาหงส์ทองคำริมสะพาน และองค์พระนาคปรก 7 เศียร สูง 9.6 ม.',
      },
    },
    timeOfDay: {
      sectionTitle: 'ช่วงเวลาและแสง',
      day: 'กลางวัน',
      sunset: 'อัสดง',
      night: 'กลางคืน',
    },
    cameraPresets: {
      sectionTitle: 'มุมกล้อง',
      bridge: 'หน้าสะพาน',
      overview: 'มุมสูง 3/4',
      statue: 'องค์พระ',
      aerial: 'มุมโดรน',
    },
    walkMode: {
      sectionTitle: 'โหมดการสำรวจ',
      orbitLabel: 'หมุนชมรอบทิศ',
      walkLabel: 'เดินชมสะพาน',
      autoWalkStart: 'นำทางอัตโนมัติ',
      autoWalkStop: 'หยุดนำทาง',
      hintDesktop: 'ใช้ W A S D / ลูกศร เดินได้ทั้งบนสะพาน ลานพระ และรอบขอบบ่อ (ลากเมาส์หันมอง)',
      hintMobile: 'ใช้จอยซ้ายหรือแตะพื้นเพื่อเดินชมได้ทั้งบนสะพานและรอบขอบบ่อ',
      blockedStage1: 'ยังไม่สามารถเดินข้ามได้ — อยู่ในระยะที่ 1 โครงสร้างคานเปิด',
      blockedUnpaved: 'สิ้นสุดช่วงที่ปูแผ่นพื้นแล้ว — ปรับแถบช่องเพื่อดูความคืบหน้า',
      exitWalk: 'กลับโหมดหมุนชม',
      circumambulateHint: 'สามารถเดินประทักษิณรอบฐานพระได้ครบ 360 องศา',
    },
    droneMode: {
      droneLabel: 'โดรนบินวน',
      droneShort: 'โดรน',
      pause: 'หยุดบิน',
      resume: 'บินต่อ',
      altHigh: 'บินสูงมุมกว้าง',
      altLow: 'บินต่ำใกล้พระ',
      hint: 'กล้องโดรนกำลังบินวน 360° รอบองค์พระกลางน้ำ (ลากเพื่อหมุนมุมได้)',
    },
    quality: {
      sectionTitle: 'คุณภาพภาพ',
      auto: 'อัตโนมัติ',
      high: 'สูง',
      low: 'ประหยัด',
      currentLabel: 'กำลังใช้',
      highBadge: 'สูง',
      lowBadge: 'ประหยัด',
    },
    donation: {
      sectionTitle: 'ร่วมบุญสร้างทางเดิน',
      modalTitle: 'โครงการสร้างพระนาคปรกกลางน้ำ',
      modalSubtitle: 'วัดปรือพันไถ ต.ช่องลม อ.ลานกระบือ จ.กำแพงเพชร',
      close: 'ปิดหน้าต่าง',
      templeName: 'วัดปรือพันไถ',
      address: 'ตำบลช่องลม อำเภอลานกระบือ จังหวัดกำแพงเพชร',
      projectSummary:
        'ร่วมเป็นเจ้าภาพปูแผ่นพื้นคอนกรีตสำเร็จรูปทางเดินสะพานกลางน้ำ สู่ลานประทักษิณยกพื้นสูงองค์พระพุทธปางนาคปรก 7 เศียร กลางสระน้ำวัดปรือพันไถ',
      stats: {
        pondLabel: 'ขนาดสระน้ำ',
        pondValue: '31 × 60 ม. (ลึก 2 ม.)',
        bridgeLabel: 'ทางเดินสะพาน',
        bridgeValue: '13 ช่อง × 11 แผ่น = 143 แผ่น',
        platformLabel: 'ลานฐานพระ',
        platformValue: '18 ช่อง (6 × 3) ขนาด 12 × 9 ม. (ยกสูง +1 ม.)',
        statueLabel: 'องค์พระนาคปรก',
        statueValue: '7 เศียร ความสูงรวม 9.6 ม.',
        sponsorsLabel: 'เจ้าภาพช่องทางเดิน',
        sponsorsValue: '13 เจ้าภาพ เจ้าภาพละ 4,900 บาท',
        plankPriceLabel: 'ร่วมบุญรายแผ่น',
        plankPriceValue: 'แผ่นละ 440 บาท',
        totalBudgetLabel: 'รวม 13 เจ้าภาพ',
        totalBudgetValue: '63,700 บาท',
      },
      sponsorBreakdownTitle: 'รายละเอียดโครงสร้างทางเดิน 13 ช่อง',
      sponsorBreakdownNote:
        'แต่ละช่องยาว 3.00 ม. กว้าง 4.00 ม. ใช้แผ่นพื้นสำเร็จรูป 11 แผ่น (แผ่นละ 440 บาท หรือเหมาทั้งช่อง 4,900 บาท) รวมทั้งสิ้น 143 แผ่นตลอดความยาว 39.00 ม.',
      bayStatusPaved: 'ปูแผ่นพื้นแล้ว',
      bayStatusUnpaved: 'รอร่วมบุญปูแผ่นพื้น',
    },
    hotspots: {
      statue: {
        title: 'องค์พระนาคปรก 7 เศียร',
        subtitle: 'ประธานกลางสระน้ำ',
        description:
          'พระพุทธรูปปางนาคปรกประทับบนขนดพญานาค 7 เศียร ความสูงรวมจากฐานถึงยอดเศียรประมาณ 9.6 เมตร หันพระพักตร์ตรงตามแนวสะพานเพื่อความเป็นสิริมงคล',
      },
      platform: {
        title: 'ลานประทักษิณ 18 ช่อง',
        subtitle: 'ขนาด 12 × 9 ม. (ยกสูง +1 ม. เหนือทางเดิน)',
        description:
          'ฐานลานกว้างยกสูงกว่าทางเดิน 1 เมตร พร้อมบันไดเชื่อมขึ้น 5 ขั้น รองรับการเดินเวียนประทักษิณรอบองค์พระได้ครบ 360 องศา ตกแต่งด้วยพื้นไม้สลับหินอ่อนในระยะสมบูรณ์',
      },
      bridge: {
        title: 'สะพานทางเดิน 13 ช่อง',
        subtitle: 'ยาว 39 ม. กว้าง 4 ม. (143 แผ่น)',
        description:
          'โครงสร้างคานคอนกรีตเสริมเหล็ก 13 ช่อง ช่องละ 11 แผ่นพื้นสำเร็จรูป เชื่อมต่อจากบันได 4 ขั้นฝั่งทิศใต้สู่ลานองค์พระ',
      },
      lamps: {
        title: 'เสาโคมไฟหงส์ทองคำ',
        subtitle: 'ประดับแนวราวกันตกกระจก',
        description:
          'เสาไฟประติมากรรมรูปหงส์สีทองเรียงรายขนาบสองข้างสะพาน ส่องสว่างสะท้อนผิวน้ำอย่างวิจิตรในยามอัสดงและค่ำคืน',
      },
    },
    loading: {
      title: 'กำลังเตรียมฉาก 3 มิติ',
      subtitle: 'วัดปรือพันไถ จ.กำแพงเพชร',
      preparingScene: 'กำลังโหลดพื้นผิวและแสงสะท้อนผิวน้ำ...',
    },
    controls: {
      orbitHint: 'ลากเพื่อหมุน • เลื่อนเพื่อซูม',
      resetView: 'รีเซ็ตมุมมอง',
      close: 'ปิด',
      panelTitle: 'แผงควบคุม',
      showHotspots: 'แสดงตัวเลขจุดข้อมูล',
      hideHotspots: 'ซ่อนตัวเลขจุดข้อมูล',
      showPeople: 'แสดงคนเทียบขนาด',
      hidePeople: 'ซ่อนคนเทียบขนาด',
      expandSheet: 'เปิดตัวเลือกเพิ่มเติม',
      collapseSheet: 'พับแผงตัวเลือก',
    },
  },
  en: {
    header: {
      title: 'Water Buddha Pavilion',
      subtitle: 'Interactive 3D Construction Visualization',
      temple: 'Wat Prue Phan Thai',
      location: 'Chong Lom, Lan Krabue, Kamphaeng Phet',
      infoButton: 'Project Info',
      languageLabel: 'Language',
      hotspotsToggle: 'Pin Numbers',
      peopleToggle: 'Scale People',
      controlsExpand: 'Open Controls',
      controlsCollapse: 'Collapse Controls',
    },
    stages: {
      sectionTitle: 'Construction Stage',
      baySliderLabel: 'Precast Plank Paving Progress',
      bayCountUnit: 'bays',
      plankCountLabel: 'Precast Planks',
      selectedBayPrefix: 'Selected Bay',
      bayHint: 'Click or tap any bridge bay to view sponsorship status',
      1: {
        title: 'Stage 1: Open Concrete Beams',
        short: 'Stage 1',
        description:
          'Reinforced concrete piers and open beam grid across the 31 × 60 m pond, connected to the 4-step south entry stair.',
      },
      2: {
        title: 'Stage 2: Precast Concrete Planks',
        short: 'Stage 2',
        description:
          'Precast 0.35 m planks laid 11 per bay across 13 bridge bays (143 planks total) plus the 18-bay (6×3) statue platform.',
      },
      3: {
        title: 'Stage 3: Completed Sanctuary',
        short: 'Stage 3',
        description:
          'Finished teak-and-marble Thai inlay deck, tempered glass balustrades, golden Hongsa lamps, and the 9.6 m Phra Nak Prok statue.',
      },
    },
    timeOfDay: {
      sectionTitle: 'Time & Lighting',
      day: 'Day',
      sunset: 'Sunset',
      night: 'Night',
    },
    cameraPresets: {
      sectionTitle: 'Camera View',
      bridge: 'Bridge Hero',
      overview: '3/4 Overview',
      statue: 'Statue',
      aerial: 'Aerial',
    },
    walkMode: {
      sectionTitle: 'Explore Mode',
      orbitLabel: 'Orbit View',
      walkLabel: 'Walk Bridge',
      autoWalkStart: 'Guided Tour',
      autoWalkStop: 'Stop Tour',
      hintDesktop: 'Use W A S D / arrows to walk the bridge, platform, and all 4 pond banks (drag to look)',
      hintMobile: 'Use left joystick or tap to walk the bridge and around the pond banks',
      blockedStage1: 'Bridge is closed in Stage 1 — open concrete beams only',
      blockedUnpaved: 'End of paved bays — adjust the bay slider to continue',
      exitWalk: 'Exit Walk Mode',
      circumambulateHint: 'Walk 360° around the statue pedestal on the platform',
    },
    droneMode: {
      droneLabel: 'Drone Orbit',
      droneShort: 'Drone',
      pause: 'Pause',
      resume: 'Resume',
      altHigh: 'High Wide',
      altLow: 'Low Close',
      hint: 'Cinematic 360° drone flyover around the Water Buddha (drag to scrub angle)',
    },
    quality: {
      sectionTitle: 'Graphics Quality',
      auto: 'Auto',
      high: 'High',
      low: 'Low',
      currentLabel: 'Active',
      highBadge: 'High',
      lowBadge: 'Low',
    },
    donation: {
      sectionTitle: 'Sponsorship & Specs',
      modalTitle: 'Phra Nak Prok Water Buddha Project',
      modalSubtitle: 'Wat Prue Phan Thai, Chong Lom, Lan Krabue, Kamphaeng Phet',
      close: 'Close',
      templeName: 'Wat Prue Phan Thai',
      address: 'Chong Lom Subdistrict, Lan Krabue District, Kamphaeng Phet',
      projectSummary:
        'Support the precast concrete walkway spanning the temple pond toward the elevated 7-headed Naga Buddha statue (Phra Nak Prok), surrounded by serene pond waters and greenery.',
      stats: {
        pondLabel: 'Pond Dimensions',
        pondValue: '31 × 60 m (2 m depth)',
        bridgeLabel: 'Walkway Bridge',
        bridgeValue: '13 bays × 11 planks = 143 planks',
        platformLabel: 'Statue Platform',
        platformValue: '18 bays (6 × 3), 12 × 9 m (+1 m raised)',
        statueLabel: 'Buddha Statue',
        statueValue: '7-headed Naga, 9.6 m total height',
        sponsorsLabel: 'Bay Sponsorships',
        sponsorsValue: '13 sponsors × 4,900 THB / bay',
        plankPriceLabel: 'Per Precast Plank',
        plankPriceValue: '440 THB / plank',
        totalBudgetLabel: 'Total (13 Sponsors)',
        totalBudgetValue: '63,700 THB',
      },
      sponsorBreakdownTitle: '13-Bay Walkway Structure',
      sponsorBreakdownNote:
        'Each bay measures 3.00 m long × 4.00 m wide and takes 11 precast planks (440 THB per plank, or 4,900 THB to sponsor an entire bay), totaling 143 planks over 39.00 m.',
      bayStatusPaved: 'Planks installed',
      bayStatusUnpaved: 'Open for sponsorship',
    },
    hotspots: {
      statue: {
        title: 'Phra Nak Prok (7-Headed Naga)',
        subtitle: 'Centerpiece Over the Water',
        description:
          'A sacred seated Buddha sheltered by a 7-headed Naga hood rising approximately 9.6 meters above the platform, aligned along the central bridge axis.',
      },
      platform: {
        title: '18-Bay Sanctuary Platform',
        subtitle: '12 × 9 m (+1 m above walkway)',
        description:
          'Elevated 1 meter above the bridge walkway via 5 connecting steps, this spacious platform allows full 360-degree circumambulation around the pedestal, finished with teak-framed marble inlay panels.',
      },
      bridge: {
        title: '13-Bay Walkway Bridge',
        subtitle: '39 m long × 4 m wide (143 planks)',
        description:
          'Reinforced concrete beam bridge carrying 11 precast planks per bay from the 4-step southern landing directly to the statue platform.',
      },
      lamps: {
        title: 'Golden Hongsa Lamp Posts',
        subtitle: 'Along the Glass Balustrade',
        description:
          'Ornate golden Thai swan lamp posts lining both edges of the walkway, casting warm reflections across the pond at sunset and night.',
      },
    },
    loading: {
      title: 'Preparing 3D Sanctuary',
      subtitle: 'Wat Prue Phan Thai, Kamphaeng Phet',
      preparingScene: 'Generating procedural textures and water reflections...',
    },
    controls: {
      orbitHint: 'Drag to orbit • Scroll to zoom',
      resetView: 'Reset View',
      close: 'Close',
      panelTitle: 'Controls',
      showHotspots: 'Show Pin Numbers',
      hideHotspots: 'Hide Pin Numbers',
      showPeople: 'Show Scale People',
      hidePeople: 'Hide Scale People',
      expandSheet: 'Show more controls',
      collapseSheet: 'Collapse controls',
    },
  },
};
