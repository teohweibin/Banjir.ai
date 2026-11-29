import { DamageLevel, ConfidenceLevel, ItemCategory, Language, RoomType } from '../types/flood';

export interface CopyBundle {
  brand: string;
  backLabel: string;
  homeLabel: string;
  backToHomeCta: string;
  languageLabel: string;
  steps: {
    scan: string;
    review: string;
    claim: string;
  };
  landing: {
    headline: string;
    subhead: string;
    startCta: string;
    trySamplesCta: string;
    loadingSamplesCta: string;
    samplesError: string;
    trustLine: string;
    stripTitle: string;
    strip: {
      snapTitle: string;
      snapDesc: string;
      reviewTitle: string;
      reviewDesc: string;
      claimTitle: string;
      claimDesc: string;
    };
    savedPacksTitle: string;
    savedPackOpen: string;
    savedPackDelete: string;
    savedPackSavedOn: (date: string) => string;
  };
  scan: {
    openingLine: string;
    helperLine: string;
    uploadTitle: string;
    uploadCount: (count: number, max: number) => string;
    limitReachedNote: string;
    takePhoto: string;
    chooseGallery: string;
    tipsLabel: string;
    tipsText: string;
    compressing: string;
    roomLabel: string;
    photoLabel: (index: number) => string;
    removePhoto: string;
    dismissNotice: string;
    analyseCta: (count: number) => string;
    emptyHint: string;
    errors: {
      nonImage: (count: number) => string;
      tooManyAdded: (added: number, skipped: number, max: number) => string;
      atLimit: (max: number) => string;
      unreadable: string;
    };
    rooms: Record<RoomType, string>;
  };
  review: {
    loadingMessages: [string, string, string];
    loadingSubtext: (photoCount: number) => string;
    errorTitle: string;
    errorFallback: string;
    retryCta: string;
    backToPhotos: string;
    hazardCriticalLabel: string;
    hazardWarningLabel: string;
    hazardActionPrefix: string;
    totalsItemsLabel: string;
    totalsItemCount: (count: number) => string;
    totalsLossLabel: string;
    totalsWaterLineLabel: string;
    waterLineUnknown: string;
    summaryHeading: string;
    itemsHeading: string;
    noItemsMessage: string;
    pleaseCheckTag: string;
    editHint: string;
    addMissedCta: string;
    disclaimer: string;
    buildClaimCta: string;
    comingNextBadge: string;
    aiSummaryTitle: string;
    allRoomsTab: string;
    searchPlaceholder: string;
    clearSearch: string;
    confirmedProgress: (confirmed: number, total: number) => string;
    confirmItemLabel: string;
    statusHighLoss: string;
    statusNeedsReview: string;
    statusReady: string;
    carousel: {
      heading: string;
      hint: string;
      prevPhoto: string;
      nextPhoto: string;
      photoCounter: (current: number, total: number) => string;
      spottedCount: (count: number) => string;
    };
    damageLevels: Record<DamageLevel, string>;
    confidenceLabels: Record<ConfidenceLevel, string>;
    categories: Record<ItemCategory, string>;
    sheet: {
      editTitle: string;
      addTitle: string;
      closeLabel: string;
      nameLabel: string;
      namePlaceholder: string;
      categoryLabel: string;
      roomLabel: string;
      damageLevelLabel: string;
      minRmLabel: string;
      maxRmLabel: string;
      saveCta: string;
      cancelCta: string;
      deleteCta: string;
      validationName: string;
      validationAmounts: string;
    };
  };
  claim: {
    formTitle: string;
    formSubtitle: string;
    nameLabel: string;
    namePlaceholder: string;
    addressLabel: string;
    addressPlaceholder: string;
    stateLabel: string;
    floodDateLabel: string;
    phoneLabel: string;
    phonePlaceholder: string;
    routesLabel: string;
    routesHint: string;
    insurerLabel: string;
    insurerOptionalTag: string;
    insurerPlaceholder: string;
    outputLanguageLabel: string;
    submitCta: string;
    validationMissingFields: string;
    validationMissingRoutes: string;
    progressTitle: string;
    stage1Label: (state: string) => string;
    stage2Label: string;
    stage3Label: string;
    sourcesHeading: string;
    fallbackNotice: string;
    errorTitle: string;
    retryCta: string;
    editDetailsCta: string;
    resultsTitle: string;
    routesHeading: string;
    whoToContactLabel: string;
    howToApplyLabel: string;
    deadlineLabel: string;
    eligibilityLabel: string;
    checklistHeading: string;
    actionPlanHeading: string;
    coverLetterHeading: string;
    subjectLabel: string;
    copyLetterCta: string;
    copiedLetterCta: string;
  };
  claimPack: {
    docSubtitle: string;
    claimantLabel: string;
    addressLabel: string;
    phoneLabel: string;
    floodDateLabel: string;
    generatedLabel: string;
    totalLossLabel: string;
    routesSummaryHeading: string;
    showSection: string;
    hideSection: string;
    section1Title: string;
    section2Title: string;
    section3Title: string;
    section4Title: string;
    section5Title: string;
    letterEditableHint: string;
    tableItemCol: string;
    tableDamageCol: string;
    tableEstimateCol: string;
    tableTotalLabel: string;
    photoEvidenceHeading: string;
    checklistProgress: (checked: number, total: number) => string;
    urgencyToday: string;
    urgencyThisWeek: string;
    urgencyLater: string;
    noSourcesNote: string;
    pdfBtn: string;
    calendarBtn: string;
    whatsappBtn: string;
    copyBtn: string;
    copiedBtn: string;
    saveBtn: string;
    savedBtn: string;
    calendarSheetTitle: string;
    calendarSheetSubtitle: string;
    addToCalendarBtn: string;
    followUpTitle: string;
    tabDocument: string;
    tabHistory: string;
    historyTitle: string;
    historySubtitle: string;
    historyInitialLabel: string;
    historyCurrentLabel: string;
    historyDeltaLabel: string;
    historyEditsCount: (count: number) => string;
    historyNoChange: string;
    historyEmptyTitle: string;
    historyEmptyDesc: string;
    historyGoToInventory: string;
    historyBaselineTitle: string;
    historyActionEdited: string;
    historyActionAdded: string;
    historyActionDeleted: string;
    historyValuationLabel: string;
    historyDamageLabel: string;
    historyClaimTotalLabel: string;
    editItemBtn: string;
    actionsProgress: (done: number, total: number) => string;
    gallerySubtitle: string;
    galleryCountSummary: (photos: number, items: number) => string;
    galleryAllRooms: string;
    galleryNoLinkedItems: string;
    galleryPhotoSubtotal: string;
    galleryZoomHint: string;
    galleryUnlinkedHeading: string;
  };
  safetyGuide: {
    title: string;
    subtitle: string;
    showBtn: string;
    hideBtn: string;
    filterAll: string;
    filterStructures: string;
    filterElectrical: string;
    filterMould: string;
    tailoredPrefix: string;
    waterLineChip: (cm: number) => string;
    scannedHazardsTitle: string;
    matchedItemsLabel: string;
    neverDoLabel: string;
    emergencyHeading: string;
    emergency999: string;
    emergencyTnb: string;
    emergencyGas: string;
    categories: {
      structures: {
        title: string;
        subtitle: string;
        timing: string;
        steps: [string, string, string];
        avoid: string;
      };
      electrical: {
        title: string;
        subtitle: string;
        timing: string;
        steps: [string, string, string];
        avoid: string;
      };
      mould: {
        title: string;
        subtitle: string;
        timing: string;
        steps: [string, string, string];
        avoid: string;
      };
    };
  };
  toast: {
    packSaved: string;
    autoSaved: string;
    letterCopied: string;
    calendarOpened: string;
    saveFailed: string;
    copyFailed: string;
    docsProgress: (done: number, total: number) => string;
    allDocsReady: string;
    actionsProgress: (done: number, total: number) => string;
    allActionsDone: string;
    itemsProgress: (done: number, total: number) => string;
    allItemsConfirmed: string;
  };
}

export const COPY: Record<Language, CopyBundle> = {
  EN: {
    brand: 'Banjir.ai',
    backLabel: 'Back',
    homeLabel: 'Home',
    backToHomeCta: 'Back to home',
    languageLabel: 'Language',
    steps: {
      scan: 'Scan damage',
      review: 'Review inventory',
      claim: 'Claim pack',
    },
    landing: {
      headline: "Flood damaged your home? Snap it. We'll build your claim.",
      subhead: 'Your AI flood loss adjuster.',
      startCta: 'Start scanning',
      trySamplesCta: 'Try with sample photos',
      loadingSamplesCta: 'Loading sample photos…',
      samplesError: 'Could not load sample photos. Please try again.',
      trustLine: 'No account needed.',
      stripTitle: 'How it works',
      strip: {
        snapTitle: 'Snap',
        snapDesc: 'Photograph each affected room',
        reviewTitle: 'Review',
        reviewDesc: 'Check items and damage levels',
        claimTitle: 'Claim',
        claimDesc: 'Download your claim summary',
      },
      savedPacksTitle: 'Saved claim packs',
      savedPackOpen: 'Open',
      savedPackDelete: 'Delete',
      savedPackSavedOn: (date) => `Saved ${date}`,
    },
    scan: {
      openingLine: "We're sorry this happened. Let's get your claim sorted.",
      helperLine: 'Add up to 10 clear photos of the damage. You can change the room on each photo.',
      uploadTitle: 'Add damage photos',
      uploadCount: (count, max) => `${count} of ${max} photos added`,
      limitReachedNote: 'Maximum of 10 photos reached. Remove a photo to add another.',
      takePhoto: 'Take photo',
      chooseGallery: 'Choose from gallery',
      tipsLabel: 'Photo tips',
      tipsText: 'Shoot wide · Include the water line on the wall · One photo per room',
      compressing: 'Preparing your photos...',
      roomLabel: 'Which room is this?',
      photoLabel: (index) => `Photo ${index}`,
      removePhoto: 'Remove',
      dismissNotice: 'Dismiss',
      analyseCta: (count) => (count === 1 ? 'Analyse 1 photo' : `Analyse ${count} photos`),
      emptyHint: 'Add at least 1 photo to continue.',
      errors: {
        nonImage: (count) =>
          count === 1
            ? 'One file was not an image and was skipped. Please choose JPG, PNG, or phone camera photos.'
            : `${count} files were not images and were skipped. Please choose JPG, PNG, or phone camera photos.`,
        tooManyAdded: (added, skipped, max) =>
          `You can add up to ${max} photos in total. We added ${added} ${added === 1 ? 'photo' : 'photos'} and skipped ${skipped}.`,
        atLimit: (max) =>
          `You already have ${max} photos, which is the maximum. Remove a photo first if you want to replace it.`,
        unreadable: 'One of the photos could not be opened. Please try taking or picking another photo.',
      },
      rooms: {
        'Living room': 'Living room',
        Kitchen: 'Kitchen',
        Bedroom: 'Bedroom',
        Bathroom: 'Bathroom',
        Vehicle: 'Vehicle',
        Shop: 'Shop',
        Other: 'Other',
      },
    },
    review: {
      loadingMessages: [
        'Spotting damaged items…',
        'Checking for safety hazards…',
        'Estimating replacement cost…',
      ],
      loadingSubtext: (count) =>
        count === 1
          ? 'Reviewing 1 photo. This usually takes a few seconds.'
          : `Reviewing ${count} photos. This usually takes a few seconds.`,
      errorTitle: 'Could not finish analysing your photos',
      errorFallback: 'Something went wrong while reading your photos. Please try again.',
      retryCta: 'Retry',
      backToPhotos: 'Back to photos',
      hazardCriticalLabel: 'Critical safety hazard',
      hazardWarningLabel: 'Safety warning',
      hazardActionPrefix: 'Action:',
      totalsItemsLabel: 'Items',
      totalsItemCount: (count) => (count === 1 ? '1 item' : `${count} items`),
      totalsLossLabel: 'Estimated loss',
      totalsWaterLineLabel: 'Water line',
      waterLineUnknown: 'Not visible',
      summaryHeading: 'Damage summary',
      itemsHeading: 'Damaged items',
      noItemsMessage: 'No damaged items were spotted in these photos. You can add items manually below.',
      pleaseCheckTag: 'Please check',
      editHint: 'Edit',
      addMissedCta: '+ Add an item we missed',
      disclaimer: 'Estimates are AI-generated guidance, not an official valuation.',
      buildClaimCta: 'Build my claim pack →',
      comingNextBadge: 'Coming next',
      aiSummaryTitle: 'AI damage summary',
      allRoomsTab: 'All',
      searchPlaceholder: 'Filter items…',
      clearSearch: 'Clear',
      confirmedProgress: (confirmed, total) => `${confirmed} of ${total} confirmed`,
      confirmItemLabel: 'Confirm',
      statusHighLoss: 'High loss',
      statusNeedsReview: 'Review',
      statusReady: 'Ready',
      carousel: {
        heading: 'Visual evidence',
        hint: 'Swipe photos · Tap a box to edit that item',
        prevPhoto: 'Prev',
        nextPhoto: 'Next',
        photoCounter: (current, total) => `Photo ${current} of ${total}`,
        spottedCount: (count) => (count === 1 ? '1 item marked' : `${count} items marked`),
      },
      damageLevels: {
        'Total loss': 'Total loss',
        Repairable: 'Repairable',
        Minor: 'Minor',
      },
      confidenceLabels: {
        High: 'High confidence',
        Medium: 'Medium confidence',
        Low: 'Low confidence',
      },
      categories: {
        Furniture: 'Furniture',
        'Electrical appliance': 'Electrical appliance',
        Electronics: 'Electronics',
        Vehicle: 'Vehicle',
        Structure: 'Structure',
        'Personal items': 'Personal items',
        'Business stock': 'Business stock',
        Other: 'Other',
      },
      sheet: {
        editTitle: 'Edit item',
        addTitle: 'Add an item',
        closeLabel: 'Close',
        nameLabel: 'Item name',
        namePlaceholder: 'e.g. 3-seater fabric sofa',
        categoryLabel: 'Category',
        roomLabel: 'Room',
        damageLevelLabel: 'Damage level',
        minRmLabel: 'Minimum (RM)',
        maxRmLabel: 'Maximum (RM)',
        saveCta: 'Save item',
        cancelCta: 'Cancel',
        deleteCta: 'Delete item',
        validationName: 'Please enter an item name.',
        validationAmounts: 'Please enter valid RM amounts where maximum is at least minimum.',
      },
    },
    claim: {
      formTitle: 'Your claim details',
      formSubtitle: 'A few quick details so we can find the right flood aid and draft your claim letter.',
      nameLabel: 'Full name',
      namePlaceholder: 'e.g. Ahmad bin Ismail',
      addressLabel: 'Affected property address',
      addressPlaceholder: 'House number, street, postcode, town',
      stateLabel: 'State / Federal Territory',
      floodDateLabel: 'Flood date',
      phoneLabel: 'Phone number',
      phonePlaceholder: 'e.g. 012-345 6789',
      routesLabel: 'Which claim routes apply to you?',
      routesHint: 'Select all that apply',
      insurerLabel: 'Insurer name',
      insurerOptionalTag: 'Optional',
      insurerPlaceholder: 'e.g. Allianz, Etiqa, Takaful Malaysia',
      outputLanguageLabel: 'Letter & guide language',
      submitCta: 'Generate claim pack →',
      validationMissingFields: 'Please fill in your name, address, flood date, and phone number.',
      validationMissingRoutes: 'Please select at least one claim route.',
      progressTitle: 'Building your claim pack',
      stage1Label: (state) => `Researching flood aid in ${state}…`,
      stage2Label: 'Checking insurance claim rules…',
      stage3Label: 'Drafting your claim letter…',
      sourcesHeading: 'Sources found',
      fallbackNotice: "Couldn't fetch live scheme info — please verify with your insurer or district office.",
      errorTitle: 'Could not finish preparing your claim pack',
      retryCta: 'Retry',
      editDetailsCta: 'Edit claim details',
      resultsTitle: 'Your claim research & draft',
      routesHeading: 'Claim & aid routes',
      whoToContactLabel: 'Who to contact',
      howToApplyLabel: 'How to apply',
      deadlineLabel: 'Deadline',
      eligibilityLabel: 'Eligibility & notes',
      checklistHeading: 'Documents checklist',
      actionPlanHeading: 'Action plan',
      coverLetterHeading: 'Draft cover letter',
      subjectLabel: 'Subject',
      copyLetterCta: 'Copy letter',
      copiedLetterCta: 'Copied',
    },
    claimPack: {
      docSubtitle: 'Flood Damage Claim Pack',
      claimantLabel: 'Claimant',
      addressLabel: 'Address',
      phoneLabel: 'Phone',
      floodDateLabel: 'Flood date',
      generatedLabel: 'Prepared',
      totalLossLabel: 'Estimated total loss',
      routesSummaryHeading: 'Recommended claim & aid routes',
      showSection: 'Show',
      hideSection: 'Hide',
      section1Title: '1. Cover letter',
      section2Title: '2. Damage inventory',
      section3Title: '3. Documents checklist',
      section4Title: '4. Action plan',
      section5Title: '5. Sources',
      letterEditableHint: 'You can edit this letter directly before copying or printing.',
      tableItemCol: 'Item',
      tableDamageCol: 'Damage level',
      tableEstimateCol: 'Estimated RM',
      tableTotalLabel: 'Total estimated loss',
      photoEvidenceHeading: 'Attached photo evidence',
      checklistProgress: (checked, total) => `${checked} of ${total} ready`,
      urgencyToday: 'Today',
      urgencyThisWeek: 'This week',
      urgencyLater: 'Later',
      noSourcesNote: 'No live web sources were attached for this pack. Please confirm details directly with your insurer or district office.',
      pdfBtn: 'PDF',
      calendarBtn: 'Calendar',
      whatsappBtn: 'WhatsApp',
      copyBtn: 'Copy',
      copiedBtn: 'Copied ✓',
      saveBtn: 'Save',
      savedBtn: 'Saved ✓',
      calendarSheetTitle: 'Add deadlines to Google Calendar',
      calendarSheetSubtitle: 'Select a claim route to open Google Calendar.',
      addToCalendarBtn: 'Add reminder',
      followUpTitle: 'Follow up on claim',
      tabDocument: 'Claim pack',
      tabHistory: 'History',
      historyTitle: 'Claim edit history',
      historySubtitle: 'Track every valuation and damage-level adjustment across your claim.',
      historyInitialLabel: 'Initial AI scan',
      historyCurrentLabel: 'Current total',
      historyDeltaLabel: 'Net change',
      historyEditsCount: (count) => (count === 1 ? '1 edit' : `${count} edits`),
      historyNoChange: 'No change',
      historyEmptyTitle: 'No edits recorded yet',
      historyEmptyDesc:
        'Changes to item valuations, damage levels, or added and removed items will appear here.',
      historyGoToInventory: 'Review inventory in Claim pack',
      historyBaselineTitle: 'Initial AI damage assessment',
      historyActionEdited: 'Updated',
      historyActionAdded: 'Added item',
      historyActionDeleted: 'Removed item',
      historyValuationLabel: 'Valuation',
      historyDamageLabel: 'Damage level',
      historyClaimTotalLabel: 'Claim total after edit',
      editItemBtn: 'Edit',
      actionsProgress: (done, total) => `${done} of ${total} done`,
      gallerySubtitle: 'Uploaded scene photos paired with their damaged items for insurer verification.',
      galleryCountSummary: (photos, items) =>
        `${photos} ${photos === 1 ? 'photo' : 'photos'} · ${items} linked ${items === 1 ? 'item' : 'items'}`,
      galleryAllRooms: 'All rooms',
      galleryNoLinkedItems: 'No damaged items linked to this photo yet.',
      galleryPhotoSubtotal: 'Photo subtotal',
      galleryZoomHint: 'View full size',
      galleryUnlinkedHeading: 'Additional manually added items (no photo attached)',
    },
    safetyGuide: {
      title: 'Flood safety & recovery guide',
      subtitle: 'Practical precautions before cleaning, restoring power, or handling damaged items.',
      showBtn: 'Show',
      hideBtn: 'Hide',
      filterAll: 'All',
      filterStructures: 'Structures',
      filterElectrical: 'Electrical',
      filterMould: 'Mould & health',
      tailoredPrefix: 'Tailored to your scan',
      waterLineChip: (cm) => `${cm} cm water line`,
      scannedHazardsTitle: 'Hazards spotted in your photos',
      matchedItemsLabel: 'In your claim',
      neverDoLabel: 'Never do',
      emergencyHeading: 'Emergency & utility hotlines (Malaysia)',
      emergency999: 'MERS 999 (Bomba / Rescue)',
      emergencyTnb: 'TNB CareLine 15454 (Power)',
      emergencyGas: 'Suruhanjaya Tenaga (Registered wireman)',
      categories: {
        structures: {
          title: 'Flood-damaged structures',
          subtitle: 'Walls, ceilings, floors & foundations',
          timing: 'Before re-entry',
          steps: [
            'Inspect exterior walls, pillars, and roof eaves from outside first — stay clear if brickwork has diagonal cracks, walls bulge, or ceilings sag with trapped water.',
            'Clear deep mud and standing water gradually so sudden pressure shifts do not buckle ground-floor walls; test timber floors and stairs for rot or loose joists.',
            'Strip soaked plasterboard, skirting boards, and insulation at least 30 cm above the flood water line so wall cavities can dry completely before repairs.',
          ],
          avoid: 'Never prop up sagging wet ceilings or start hacking damaged walls before photographing everything for your claim and having severe structural cracks checked.',
        },
        electrical: {
          title: 'Electrical appliances & wiring',
          subtitle: 'DB boards, sockets, white goods & electronics',
          timing: 'Lockout first',
          steps: [
            'Turn off the main isolator at the distribution board (DB) only from dry ground with dry hands and rubber shoes — otherwise contact TNB (15454) to isolate supply safely.',
            'Engage a Suruhanjaya Tenaga-registered wireman to test submerged sockets, ELCB/RCD breakers, and wiring insulation resistance before switching power back on.',
            'Keep submerged fridges, washing machines, air-cons, and electronics unplugged with serial plates intact for your adjuster until a technician inspects or certifies them.',
          ],
          avoid: 'Never plug in or switch on a flood-exposed appliance "just to see if it works" — trapped silt and moisture inside motors or circuit boards cause shocks and fires.',
        },
        mould: {
          title: 'Mould & health hazards',
          subtitle: '24–48 hr mould window, PPE & sanitation',
          timing: 'Within 24–48 hrs',
          steps: [
            'Wear an N95 respirator, thick rubber gloves, eye protection, and waterproof boots — floodwater carries sewage bacteria (leptospirosis) and hidden sharp debris.',
            'Ventilate rooms with open windows and dry fans once power is safe; scrub tiles, metal, and concrete with detergent first, then disinfect with diluted household bleach.',
            'Discard porous waterlogged items (mattresses, carpets, fabric upholstery, particleboard furniture) within 24–48 hours if they cannot dry fully, after taking claim photos.',
          ],
          avoid: 'Never mix chlorine bleach with ammonia, vinegar, or toilet cleaners (releases toxic gas), and never consume food, medicine, or unboiled water touched by floodwater.',
        },
      },
    },
    toast: {
      packSaved: 'Claim pack saved',
      autoSaved: 'Changes auto-saved',
      letterCopied: 'Cover letter copied',
      calendarOpened: 'Calendar reminder ready',
      saveFailed: 'Could not save changes',
      copyFailed: 'Could not copy cover letter',
      docsProgress: (done, total) => `${done}/${total} documents ready`,
      allDocsReady: 'All documents ready ✓',
      actionsProgress: (done, total) => `${done}/${total} action steps done`,
      allActionsDone: 'All action steps done ✓',
      itemsProgress: (done, total) => `${done}/${total} items confirmed`,
      allItemsConfirmed: 'All items confirmed ✓',
    },
  },
  BM: {
    brand: 'Banjir.ai',
    backLabel: 'Kembali',
    homeLabel: 'Utama',
    backToHomeCta: 'Kembali ke utama',
    languageLabel: 'Bahasa',
    steps: {
      scan: 'Imbas kerosakan',
      review: 'Semak senarai',
      claim: 'Pek tuntutan',
    },
    landing: {
      headline: 'Rumah anda rosak akibat banjir? Ambil gambar. Kami susun tuntutan anda.',
      subhead: 'Penyelaras kerugian banjir AI anda.',
      startCta: 'Mula imbas',
      trySamplesCta: 'Cuba dengan gambar contoh',
      loadingSamplesCta: 'Memuatkan gambar contoh…',
      samplesError: 'Gambar contoh tidak dapat dimuatkan. Sila cuba lagi.',
      trustLine: 'Tiada akaun diperlukan.',
      stripTitle: 'Cara ia berfungsi',
      strip: {
        snapTitle: 'Ambil gambar',
        snapDesc: 'Rakam setiap ruang yang terjejas',
        reviewTitle: 'Semak',
        reviewDesc: 'Pastikan senarai dan tahap kerosakan',
        claimTitle: 'Tuntut',
        claimDesc: 'Muat turun ringkasan tuntutan',
      },
      savedPacksTitle: 'Pek tuntutan disimpan',
      savedPackOpen: 'Buka',
      savedPackDelete: 'Padam',
      savedPackSavedOn: (date) => `Disimpan ${date}`,
    },
    scan: {
      openingLine: 'Kami simpati atas musibah ini. Mari kita uruskan tuntutan anda.',
      helperLine: 'Tambah sehingga 10 gambar kerosakan yang jelas. Anda boleh pilih ruang bagi setiap gambar.',
      uploadTitle: 'Tambah gambar kerosakan',
      uploadCount: (count, max) => `${count} daripada ${max} gambar ditambah`,
      limitReachedNote: 'Had maksimum 10 gambar telah dicapai. Buang satu gambar untuk tambah yang baharu.',
      takePhoto: 'Ambil gambar',
      chooseGallery: 'Pilih dari galeri',
      tipsLabel: 'Panduan gambar',
      tipsText: 'Ambil gambar luas · Sertakan kesan paras air pada dinding · Satu gambar setiap bilik',
      compressing: 'Menyediakan gambar anda...',
      roomLabel: 'Ini ruang mana?',
      photoLabel: (index) => `Gambar ${index}`,
      removePhoto: 'Buang',
      dismissNotice: 'Tutup',
      analyseCta: (count) => `Analisis ${count} gambar`,
      emptyHint: 'Tambah sekurang-kurangnya 1 gambar untuk teruskan.',
      errors: {
        nonImage: (count) =>
          count === 1
            ? 'Satu fail bukan gambar dan telah dilangkau. Sila pilih fail gambar sahaja.'
            : `${count} fail bukan gambar dan telah dilangkau. Sila pilih fail gambar sahaja.`,
        tooManyAdded: (added, skipped, max) =>
          `Had maksimum ialah ${max} gambar. Kami tambah ${added} gambar dan langkau ${skipped} lagi.`,
        atLimit: (max) =>
          `Anda sudah mempunyai ${max} gambar. Sila buang satu gambar dahulu jika mahu gantikan.`,
        unreadable: 'Satu gambar tidak dapat dibuka. Sila cuba ambil atau pilih gambar lain.',
      },
      rooms: {
        'Living room': 'Ruang tamu',
        Kitchen: 'Dapur',
        Bedroom: 'Bilik tidur',
        Bathroom: 'Bilik air',
        Vehicle: 'Kenderaan',
        Shop: 'Kedai',
        Other: 'Lain-lain',
      },
    },
    review: {
      loadingMessages: [
        'Mengenal pasti barangan rosak…',
        'Memeriksa risiko keselamatan…',
        'Menganggar kos penggantian…',
      ],
      loadingSubtext: (count) => `Menyemak ${count} gambar. Ini mengambil masa beberapa saat.`,
      errorTitle: 'Analisis gambar tidak dapat diselesaikan',
      errorFallback: 'Sesuatu tidak kena semasa menyemak gambar anda. Sila cuba lagi.',
      retryCta: 'Cuba lagi',
      backToPhotos: 'Kembali ke gambar',
      hazardCriticalLabel: 'Bahaya keselamatan kritikal',
      hazardWarningLabel: 'Amaran keselamatan',
      hazardActionPrefix: 'Tindakan:',
      totalsItemsLabel: 'Barangan',
      totalsItemCount: (count) => `${count} barangan`,
      totalsLossLabel: 'Anggaran kerugian',
      totalsWaterLineLabel: 'Paras air',
      waterLineUnknown: 'Tidak jelas',
      summaryHeading: 'Ringkasan kerosakan',
      itemsHeading: 'Senarai barangan rosak',
      noItemsMessage: 'Tiada barangan rosak dikesan dalam gambar ini. Anda boleh tambah secara manual di bawah.',
      pleaseCheckTag: 'Sila semak',
      editHint: 'Ubah',
      addMissedCta: '+ Tambah barangan yang tertinggal',
      disclaimer: 'Anggaran ini ialah panduan janaan AI, bukan penilaian rasmi.',
      buildClaimCta: 'Sediakan pek tuntutan →',
      comingNextBadge: 'Akan datang',
      aiSummaryTitle: 'AI damage summary',
      allRoomsTab: 'Semua',
      searchPlaceholder: 'Cari barangan…',
      clearSearch: 'Padam',
      confirmedProgress: (confirmed, total) => `${confirmed} daripada ${total} disahkan`,
      confirmItemLabel: 'Sah',
      statusHighLoss: 'Kerugian tinggi',
      statusNeedsReview: 'Semak',
      statusReady: 'Sedia',
      carousel: {
        heading: 'Bukti bergambar',
        hint: 'Leret gambar · Ketik kotak untuk ubah barangan',
        prevPhoto: 'Sebelum',
        nextPhoto: 'Seterusnya',
        photoCounter: (current, total) => `Gambar ${current} daripada ${total}`,
        spottedCount: (count) => `${count} barangan ditanda`,
      },
      damageLevels: {
        'Total loss': 'Rosak teruk',
        Repairable: 'Boleh dibaiki',
        Minor: 'Kerosakan kecil',
      },
      confidenceLabels: {
        High: 'Keyakinan tinggi',
        Medium: 'Keyakinan sederhana',
        Low: 'Keyakinan rendah',
      },
      categories: {
        Furniture: 'Perabot',
        'Electrical appliance': 'Peralatan elektrik',
        Electronics: 'Elektronik',
        Vehicle: 'Kenderaan',
        Structure: 'Struktur',
        'Personal items': 'Barangan peribadi',
        'Business stock': 'Stok perniagaan',
        Other: 'Lain-lain',
      },
      sheet: {
        editTitle: 'Ubah barangan',
        addTitle: 'Tambah barangan',
        closeLabel: 'Tutup',
        nameLabel: 'Nama barangan',
        namePlaceholder: 'cth. Sofa kain 3 tempat duduk',
        categoryLabel: 'Kategori',
        roomLabel: 'Ruang',
        damageLevelLabel: 'Tahap kerosakan',
        minRmLabel: 'Minimum (RM)',
        maxRmLabel: 'Maksimum (RM)',
        saveCta: 'Simpan',
        cancelCta: 'Batal',
        deleteCta: 'Padam barangan',
        validationName: 'Sila masukkan nama barangan.',
        validationAmounts: 'Sila masukkan nilai RM yang sah (maksimum sekurang-kurangnya sama dengan minimum).',
      },
    },
    claim: {
      formTitle: 'Butiran tuntutan anda',
      formSubtitle: 'Sedikit maklumat supaya kami dapat semak bantuan banjir dan sediakan surat tuntutan anda.',
      nameLabel: 'Nama penuh',
      namePlaceholder: 'cth. Ahmad bin Ismail',
      addressLabel: 'Alamat rumah / premis terjejas',
      addressPlaceholder: 'Nombor rumah, jalan, poskod, bandar',
      stateLabel: 'Negeri / Wilayah Persekutuan',
      floodDateLabel: 'Tarikh banjir',
      phoneLabel: 'Nombor telefon',
      phonePlaceholder: 'cth. 012-345 6789',
      routesLabel: 'Laluan tuntutan mana yang berkenaan?',
      routesHint: 'Pilih semua yang berkenaan',
      insurerLabel: 'Nama syarikat insurans',
      insurerOptionalTag: 'Pilihan',
      insurerPlaceholder: 'cth. Allianz, Etiqa, Takaful Malaysia',
      outputLanguageLabel: 'Bahasa surat & panduan',
      submitCta: 'Sediakan pek tuntutan →',
      validationMissingFields: 'Sila lengkapkan nama, alamat, tarikh banjir, dan nombor telefon anda.',
      validationMissingRoutes: 'Sila pilih sekurang-kurangnya satu laluan tuntutan.',
      progressTitle: 'Menyediakan pek tuntutan anda',
      stage1Label: (state) => `Mencari bantuan banjir di ${state}…`,
      stage2Label: 'Menyemak peraturan tuntutan insurans…',
      stage3Label: 'Menulis draf surat tuntutan anda…',
      sourcesHeading: 'Sumber ditemui',
      fallbackNotice: "Couldn't fetch live scheme info — please verify with your insurer or district office.",
      errorTitle: 'Tidak dapat menyiapkan pek tuntutan anda',
      retryCta: 'Cuba lagi',
      editDetailsCta: 'Ubah butiran tuntutan',
      resultsTitle: 'Hasil carian & draf tuntutan anda',
      routesHeading: 'Laluan tuntutan & bantuan',
      whoToContactLabel: 'Siapa untuk dihubungi',
      howToApplyLabel: 'Cara memohon',
      deadlineLabel: 'Tarikh akhir',
      eligibilityLabel: 'Kelayakan & nota',
      checklistHeading: 'Senarai semak dokumen',
      actionPlanHeading: 'Pelan tindakan',
      coverLetterHeading: 'Draf surat tuntutan',
      subjectLabel: 'Perkara',
      copyLetterCta: 'Salin surat',
      copiedLetterCta: 'Disalin',
    },
    claimPack: {
      docSubtitle: 'Pek Tuntutan Kerosakan Banjir',
      claimantLabel: 'Penuntut',
      addressLabel: 'Alamat',
      phoneLabel: 'Telefon',
      floodDateLabel: 'Tarikh banjir',
      generatedLabel: 'Disediakan',
      totalLossLabel: 'Anggaran jumlah kerugian',
      routesSummaryHeading: 'Laluan tuntutan & bantuan disyorkan',
      showSection: 'Tunjuk',
      hideSection: 'Sembunyi',
      section1Title: '1. Surat tuntutan',
      section2Title: '2. Senarai kerosakan',
      section3Title: '3. Senarai semak dokumen',
      section4Title: '4. Pelan tindakan',
      section5Title: '5. Sumber rujukan',
      letterEditableHint: 'Anda boleh sunting surat ini terus sebelum menyalin atau mencetak.',
      tableItemCol: 'Barangan',
      tableDamageCol: 'Tahap kerosakan',
      tableEstimateCol: 'Anggaran RM',
      tableTotalLabel: 'Jumlah anggaran kerugian',
      photoEvidenceHeading: 'Bukti gambar dilampirkan',
      checklistProgress: (checked, total) => `${checked} daripada ${total} siap`,
      urgencyToday: 'Hari ini',
      urgencyThisWeek: 'Minggu ini',
      urgencyLater: 'Kemudian',
      noSourcesNote: 'Tiada sumber web langsung dilampirkan. Sila sahkan terus dengan syarikat insurans atau pejabat daerah.',
      pdfBtn: 'PDF',
      calendarBtn: 'Kalendar',
      whatsappBtn: 'WhatsApp',
      copyBtn: 'Salin',
      copiedBtn: 'Disalin ✓',
      saveBtn: 'Simpan',
      savedBtn: 'Disimpan ✓',
      calendarSheetTitle: 'Tambah tarikh akhir ke Google Calendar',
      calendarSheetSubtitle: 'Pilih laluan tuntutan untuk buka Google Calendar.',
      addToCalendarBtn: 'Tambah peringatan',
      followUpTitle: 'Susulan tuntutan banjir',
      tabDocument: 'Pek tuntutan',
      tabHistory: 'Sejarah',
      historyTitle: 'Sejarah suntingan tuntutan',
      historySubtitle: 'Jejaki setiap perubahan penilaian RM dan tahap kerosakan dalam tuntutan anda.',
      historyInitialLabel: 'Imbasan AI awal',
      historyCurrentLabel: 'Jumlah semasa',
      historyDeltaLabel: 'Perubahan bersih',
      historyEditsCount: (count) => `${count} suntingan`,
      historyNoChange: 'Tiada perubahan',
      historyEmptyTitle: 'Belum ada suntingan direkodkan',
      historyEmptyDesc:
        'Perubahan pada anggaran nilai, tahap kerosakan, atau barangan yang ditambah atau dipadam akan dipaparkan di sini.',
      historyGoToInventory: 'Semak senarai dalam Pek tuntutan',
      historyBaselineTitle: 'Penilaian kerosakan AI awal',
      historyActionEdited: 'Dikemas kini',
      historyActionAdded: 'Barangan ditambah',
      historyActionDeleted: 'Barangan dipadam',
      historyValuationLabel: 'Anggaran nilai',
      historyDamageLabel: 'Tahap kerosakan',
      historyClaimTotalLabel: 'Jumlah tuntutan selepas suntingan',
      editItemBtn: 'Ubah',
      actionsProgress: (done, total) => `${done} daripada ${total} selesai`,
      gallerySubtitle: 'Gambar kejadian dipadankan dengan barangan rosak untuk semakan syarikat insurans.',
      galleryCountSummary: (photos, items) => `${photos} gambar · ${items} barangan dipadankan`,
      galleryAllRooms: 'Semua ruang',
      galleryNoLinkedItems: 'Tiada barangan rosak dipadankan dengan gambar ini.',
      galleryPhotoSubtotal: 'Jumlah kecil gambar',
      galleryZoomHint: 'Besarkan gambar',
      galleryUnlinkedHeading: 'Barangan tambahan secara manual (tiada gambar)',
    },
    safetyGuide: {
      title: 'Panduan keselamatan & pemulihan banjir',
      subtitle: 'Langkah berjaga-jaga sebelum membersih, menyambung bekalan elektrik, atau mengurus barangan rosak.',
      showBtn: 'Tunjuk',
      hideBtn: 'Sembunyi',
      filterAll: 'Semua',
      filterStructures: 'Struktur',
      filterElectrical: 'Elektrik',
      filterMould: 'Kulat & kesihatan',
      tailoredPrefix: 'Disesuaikan dengan imbasan anda',
      waterLineChip: (cm) => `Paras air ${cm} cm`,
      scannedHazardsTitle: 'Bahaya dikesan dalam gambar anda',
      matchedItemsLabel: 'Dalam tuntutan anda',
      neverDoLabel: 'Jangan lakukan',
      emergencyHeading: 'Talian kecemasan & utiliti (Malaysia)',
      emergency999: 'MERS 999 (Bomba / Penyelamat)',
      emergencyTnb: 'TNB CareLine 15454 (Elektrik)',
      emergencyGas: 'Suruhanjaya Tenaga (Pendawai berdaftar)',
      categories: {
        structures: {
          title: 'Struktur bangunan terjejas banjir',
          subtitle: 'Dinding, siling, lantai & asas bangunan',
          timing: 'Sebelum masuk semula',
          steps: [
            'Periksa dinding luar, tiang, dan cucur atap dari luar dahulu — jangan masuk jika dinding menggelembung, retak pepenjuru, atau siling melendut menakung air.',
            'Buang lumpur tebal dan air bertakung secara berperingkat supaya perubahan tekanan tidak merosakkan dinding; uji lantai kayu dan tangga sebelum memijak.',
            'Tanggalkan papan kapur, papan skirting, dan penebat yang basah sekurang-kurangnya 30 cm melepasi kesan paras air supaya ruang dinding kering sepenuhnya.',
          ],
          avoid: 'Jangan menongkat siling basah yang melendut atau mengetuk dinding rosak sebelum merakam gambar tuntutan dan mendapatkan pemeriksaan jurutera bertauliah.',
        },
        electrical: {
          title: 'Peralatan & pendawaian elektrik',
          subtitle: 'Papan agihan (DB), soket, perkakas & elektronik',
          timing: 'Putuskan bekalan dahulu',
          steps: [
            'Matikan suis utama pada papan agihan (DB) hanya jika anda berdiri di tempat kering dengan tangan kering dan kasut getah — jika ragu, hubungi TNB (15454).',
            'Panggil pendawai berdaftar Suruhanjaya Tenaga untuk menguji soket terendam, ELCB/RCD, dan rintangan penebat pendawaian sebelum menghidupkan semula bekalan.',
            'Biarkan peti sejuk, mesin basuh, penyaman udara, dan elektronik yang ditenggelami air dicabut palamnya dengan nombor siri jelas untuk semakan penyelaras insurans.',
          ],
          avoid: 'Jangan sekali-kali memasang palam atau menghidupkan perkakas yang pernah tenggelam "sekadar untuk mencuba" — lumpur dan kelembapan boleh menyebabkan renjatan atau kebakaran.',
        },
        mould: {
          title: 'Kulat & risiko kesihatan',
          subtitle: 'Tempoh kulat 24–48 jam, PPE & sanitasi',
          timing: 'Dalam 24–48 jam',
          steps: [
            'Pakai pelitup muka N95, sarung tangan getah tebal, pelindung mata, dan but kalis air — air banjir mengandungi kuman leptospirosis (kencing tikus) dan serpihan tajam.',
            'Buka semua tingkap dan gunakan kipas pengering setelah elektrik disahkan selamat; cuci permukaan keras dengan sabun dahulu sebelum menyahkuman dengan larutan peluntur cair.',
            'Lupuskan barangan berliang yang basah (tilam, permaidani, sofa fabrik, perabot serbuk kayu) dalam tempoh 24–48 jam selepas gambar tuntutan diambil jika tidak boleh dikeringkan sepenuhnya.',
          ],
          avoid: 'Jangan campurkan peluntur klorin dengan ammonia, cuka, atau pencuci tandas (menghasilkan gas beracun), dan jangan makan makanan atau ubat yang terkena air banjir.',
        },
      },
    },
    toast: {
      packSaved: 'Pek tuntutan disimpan',
      autoSaved: 'Perubahan disimpan automatik',
      letterCopied: 'Surat tuntutan disalin',
      calendarOpened: 'Peringatan kalendar dibuka',
      saveFailed: 'Gagal menyimpan perubahan',
      copyFailed: 'Gagal menyalin surat',
      docsProgress: (done, total) => `${done}/${total} dokumen siap`,
      allDocsReady: 'Semua dokumen siap ✓',
      actionsProgress: (done, total) => `${done}/${total} langkah selesai`,
      allActionsDone: 'Semua langkah selesai ✓',
      itemsProgress: (done, total) => `${done}/${total} barangan disahkan`,
      allItemsConfirmed: 'Semua barangan disahkan ✓',
    },
  },
  ZH: {
    brand: 'Banjir.ai',
    backLabel: '返回',
    homeLabel: '首页',
    backToHomeCta: '返回首页',
    languageLabel: '界面语言',
    steps: {
      scan: '拍摄损毁',
      review: '核对清单',
      claim: '索赔资料',
    },
    landing: {
      headline: '洪水受损了您的家？拍下来，我们来帮您整理索赔。',
      subhead: '您的 AI 水灾理赔评估助手。',
      startCta: '开始拍摄',
      trySamplesCta: '试用示例照片',
      loadingSamplesCta: '正在加载示例照片…',
      samplesError: '无法加载示例照片，请重试。',
      trustLine: '无需注册账号。',
      stripTitle: '使用步骤',
      strip: {
        snapTitle: '拍照',
        snapDesc: '拍下每个受灾房间',
        reviewTitle: '核对',
        reviewDesc: '确认物品与受损程度',
        claimTitle: '索赔',
        claimDesc: '保存您的索赔摘要',
      },
      savedPacksTitle: '已保存的索赔资料包',
      savedPackOpen: '打开',
      savedPackDelete: '删除',
      savedPackSavedOn: (date) => `保存于 ${date}`,
    },
    scan: {
      openingLine: '很抱歉发生这样的事。让我们一步步帮您整理索赔资料。',
      helperLine: '最多可添加 10 张清晰的受损照片，并为每张照片选择房间区域。',
      uploadTitle: '添加受损照片',
      uploadCount: (count, max) => `已添加 ${count} / ${max} 张照片`,
      limitReachedNote: '已达到 10 张照片上限。如需更换，请先移除一张照片。',
      takePhoto: '拍照',
      chooseGallery: '从相册选择',
      tipsLabel: '拍摄建议',
      tipsText: '拍摄广角画面 · 拍进墙上的水渍线 · 每个房间拍一张',
      compressing: '正在处理您的照片...',
      roomLabel: '这是哪个区域？',
      photoLabel: (index) => `照片 ${index}`,
      removePhoto: '移除',
      dismissNotice: '关闭',
      analyseCta: (count) => `分析 ${count} 张照片`,
      emptyHint: '请至少添加 1 张照片以继续。',
      errors: {
        nonImage: (count) =>
          `有 ${count} 个文件不是图片，已自动跳过。请选择手机拍摄或相册中的图片文件。`,
        tooManyAdded: (added, skipped, max) =>
          `每次最多上传 ${max} 张照片。已为您添加 ${added} 张，跳过 ${skipped} 张。`,
        atLimit: (max) => `已达到 ${max} 张照片上限。请先移除一张照片再添加。`,
        unreadable: '有一张照片无法读取，请重新拍摄或选择另一张照片。',
      },
      rooms: {
        'Living room': '客厅',
        Kitchen: '厨房',
        Bedroom: '卧室',
        Bathroom: '浴室',
        Vehicle: '车辆',
        Shop: '店铺',
        Other: '其他',
      },
    },
    review: {
      loadingMessages: [
        '正在识别受损物品…',
        '正在检查安全隐患…',
        '正在估算更换费用…',
      ],
      loadingSubtext: (count) => `正在查看 ${count} 张照片，通常只需几秒钟。`,
      errorTitle: '暂时无法完成照片分析',
      errorFallback: '读取照片分析结果时出现问题，请重试。',
      retryCta: '重试',
      backToPhotos: '返回照片',
      hazardCriticalLabel: '严重安全隐患',
      hazardWarningLabel: '安全提示',
      hazardActionPrefix: '建议处理：',
      totalsItemsLabel: '物品数量',
      totalsItemCount: (count) => `${count} 件物品`,
      totalsLossLabel: '预估损失',
      totalsWaterLineLabel: '水渍高度',
      waterLineUnknown: '暂未看清',
      summaryHeading: '灾损摘要',
      itemsHeading: '受损物品清单',
      noItemsMessage: '照片中未识别出明确的受损物品。您可以在下方手动添加遗漏物品。',
      pleaseCheckTag: '请核对',
      editHint: '编辑',
      addMissedCta: '+ 添加遗漏的物品',
      disclaimer: '以上估算为 AI 生成的参考指引，并非正式官方估价。',
      buildClaimCta: '生成索赔资料包 →',
      comingNextBadge: '下一步推出',
      aiSummaryTitle: 'AI damage summary',
      allRoomsTab: '全部',
      searchPlaceholder: '筛选物品…',
      clearSearch: '清除',
      confirmedProgress: (confirmed, total) => `已确认 ${confirmed} / ${total} 件`,
      confirmItemLabel: '确认',
      statusHighLoss: '损失较高',
      statusNeedsReview: '待核对',
      statusReady: '已就绪',
      carousel: {
        heading: '现场照片标注',
        hint: '左右滑动照片 · 点击方框可编辑物品',
        prevPhoto: '上一张',
        nextPhoto: '下一张',
        photoCounter: (current, total) => `第 ${current} / ${total} 张`,
        spottedCount: (count) => `已标出 ${count} 件物品`,
      },
      damageLevels: {
        'Total loss': '完全损毁',
        Repairable: '可维修',
        Minor: '轻微受损',
      },
      confidenceLabels: {
        High: '可信度高',
        Medium: '可信度中',
        Low: '可信度低',
      },
      categories: {
        Furniture: '家具',
        'Electrical appliance': '家用电器',
        Electronics: '电子产品',
        Vehicle: '车辆',
        Structure: '房屋结构',
        'Personal items': '个人物品',
        'Business stock': '商业库存',
        Other: '其他',
      },
      sheet: {
        editTitle: '编辑物品',
        addTitle: '添加物品',
        closeLabel: '关闭',
        nameLabel: '物品名称',
        namePlaceholder: '例如：三人布艺沙发',
        categoryLabel: '类别',
        roomLabel: '房间区域',
        damageLevelLabel: '受损程度',
        minRmLabel: '最低金额 (RM)',
        maxRmLabel: '最高金额 (RM)',
        saveCta: '保存物品',
        cancelCta: '取消',
        deleteCta: '删除物品',
        validationName: '请输入物品名称。',
        validationAmounts: '请输入有效的 RM 金额，且最高金额不能低于最低金额。',
      },
    },
    claim: {
      formTitle: '填写索赔资料',
      formSubtitle: '只需几项资料，我们即可为您查找适用的洪灾援助并起草索赔信函。',
      nameLabel: '申请人姓名',
      namePlaceholder: '例如：Ahmad bin Ismail',
      addressLabel: '受灾房产地址',
      addressPlaceholder: '门牌、街道、邮编、城镇',
      stateLabel: '州属 / 联邦直辖区',
      floodDateLabel: '水灾日期',
      phoneLabel: '联系电话',
      phonePlaceholder: '例如：012-345 6789',
      routesLabel: '您打算申请哪些索赔或援助途径？',
      routesHint: '可多选',
      insurerLabel: '保险公司名称',
      insurerOptionalTag: '选填',
      insurerPlaceholder: '例如：Allianz, Etiqa, Takaful Malaysia',
      outputLanguageLabel: '信函与指南语言',
      submitCta: '生成索赔资料包 →',
      validationMissingFields: '请填写您的姓名、地址、水灾日期和联系电话。',
      validationMissingRoutes: '请至少选择一项索赔或援助途径。',
      progressTitle: '正在为您整理索赔资料',
      stage1Label: (state) => `正在查询 ${state} 的洪灾援助计划…`,
      stage2Label: '正在核对保险索赔规则…',
      stage3Label: '正在起草您的索赔信函…',
      sourcesHeading: '已找到的参考来源',
      fallbackNotice: "Couldn't fetch live scheme info — please verify with your insurer or district office.",
      errorTitle: '暂时无法生成您的索赔资料包',
      retryCta: '重试',
      editDetailsCta: '修改索赔资料',
      resultsTitle: '您的索赔研究与草稿结果',
      routesHeading: '索赔与援助途径',
      whoToContactLabel: '联系机构',
      howToApplyLabel: '申请方式',
      deadlineLabel: '截止期限',
      eligibilityLabel: '资格与注意事项',
      checklistHeading: '所需文件清单',
      actionPlanHeading: '行动计划',
      coverLetterHeading: '正式索赔信草稿',
      subjectLabel: '主题',
      copyLetterCta: '复制信函',
      copiedLetterCta: '已复制',
    },
    claimPack: {
      docSubtitle: '水灾索赔资料包',
      claimantLabel: '申请人',
      addressLabel: '地址',
      phoneLabel: '电话',
      floodDateLabel: '水灾日期',
      generatedLabel: '制作日期',
      totalLossLabel: '预估总损失',
      routesSummaryHeading: '建议索赔与援助途径',
      showSection: '展开',
      hideSection: '收起',
      section1Title: '1. 正式索赔信',
      section2Title: '2. 受损物品清单',
      section3Title: '3. 所需文件清单',
      section4Title: '4. 行动计划',
      section5Title: '5. 参考来源',
      letterEditableHint: '您可以在复制或打印前直接修改信函内容。',
      tableItemCol: '物品',
      tableDamageCol: '受损程度',
      tableEstimateCol: '预估金额 (RM)',
      tableTotalLabel: '预估总损失',
      photoEvidenceHeading: '随附现场照片证据',
      checklistProgress: (checked, total) => `已完成 ${checked} / ${total} 项`,
      urgencyToday: '今天',
      urgencyThisWeek: '本周',
      urgencyLater: '稍后',
      noSourcesNote: '本次未附带实时网页来源，请向您的保险公司或县署核实最新要求。',
      pdfBtn: 'PDF',
      calendarBtn: '日历',
      whatsappBtn: 'WhatsApp',
      copyBtn: '复制',
      copiedBtn: '已复制 ✓',
      saveBtn: '保存',
      savedBtn: '已保存 ✓',
      calendarSheetTitle: '将截止日期添加到 Google 日历',
      calendarSheetSubtitle: '请选择要添加提醒的索赔途径。',
      addToCalendarBtn: '添加提醒',
      followUpTitle: '跟进水灾索赔进度',
      tabDocument: '索赔资料包',
      tabHistory: '修改记录',
      historyTitle: '索赔修改记录',
      historySubtitle: '追踪每项物品估值与受损程度的调整，掌握索赔总额的演变过程。',
      historyInitialLabel: '初始 AI 评估',
      historyCurrentLabel: '当前总额',
      historyDeltaLabel: '净变化',
      historyEditsCount: (count) => `${count} 次修改`,
      historyNoChange: '无变化',
      historyEmptyTitle: '暂无修改记录',
      historyEmptyDesc: '您在核对或索赔页面对物品估值、受损程度所做的修改，以及增删物品都会记录在此。',
      historyGoToInventory: '前往查看受损清单',
      historyBaselineTitle: '初始 AI 灾损评估',
      historyActionEdited: '已更新',
      historyActionAdded: '新增物品',
      historyActionDeleted: '移除物品',
      historyValuationLabel: '估值调整',
      historyDamageLabel: '受损程度',
      historyClaimTotalLabel: '调整后索赔总额',
      editItemBtn: '编辑',
      actionsProgress: (done, total) => `已完成 ${done} / ${total} 项`,
      gallerySubtitle: '将所有现场照片与对应受损物品关联展示，方便保险公司直观核查。',
      galleryCountSummary: (photos, items) => `${photos} 张照片 · 已关联 ${items} 件物品`,
      galleryAllRooms: '全部区域',
      galleryNoLinkedItems: '此照片暂未关联受损物品。',
      galleryPhotoSubtotal: '本张小计',
      galleryZoomHint: '点击放大',
      galleryUnlinkedHeading: '手动补充物品（未附带照片）',
    },
    safetyGuide: {
      title: '水灾安全与善后指南',
      subtitle: '在进入清理、恢复供电或处理受损物品前的实用安全防护建议。',
      showBtn: '展开',
      hideBtn: '收起',
      filterAll: '全部',
      filterStructures: '房屋结构',
      filterElectrical: '电器线路',
      filterMould: '霉菌与健康',
      tailoredPrefix: '已结合您的扫描结果',
      waterLineChip: (cm) => `${cm} cm 水渍线`,
      scannedHazardsTitle: '照片中识别出的安全隐患',
      matchedItemsLabel: '涉及您的索赔物品',
      neverDoLabel: '切勿操作',
      emergencyHeading: '马来西亚紧急与水电热线',
      emergency999: 'MERS 999（消拯局 / 救援）',
      emergencyTnb: 'TNB CareLine 15454（国家能源）',
      emergencyGas: '能源委员会（认证电工检验）',
      categories: {
        structures: {
          title: '受淹房屋结构安全',
          subtitle: '墙体、天花板、地板与地基',
          timing: '入屋前先检查',
          steps: [
            '先从屋外观察承重墙、柱子和屋檐——若墙砖出现斜裂、墙体鼓胀或天花板积水下垂，切勿贸然入内。',
            '分段排出深积水与淤泥，避免水压骤降导致底层墙体失稳；踩踏木地板或楼梯前先试探是否有腐朽或松动。',
            '在水渍线以上至少 30 厘米范围内拆除被泡湿的石膏板、踢脚线和隔热层，确保墙体空腔完全干燥后再修复。',
          ],
          avoid: '在拍好索赔照片并由合格工程师评估严重裂缝前，切勿用木棍支撑下垂的湿天花板或擅自敲拆受损墙体。',
        },
        electrical: {
          title: '电器与电线安全',
          subtitle: '配电箱、插座、大型家电与电子设备',
          timing: '先断电锁定',
          steps: [
            '仅在脚踩干燥地面、双手干燥且穿戴胶鞋时关闭总配电箱（DB）总闸；否则请联系 TNB（15454）从屋外安全断电。',
            '恢复通电前，务必请能源委员会（Suruhanjaya Tenaga）注册电工检测受淹插座、漏电断路器（ELCB/RCD）及线路绝缘电阻。',
            '将受淹冰箱、洗衣机、空调及电子产品保持断电并保留机身序列号铭牌，供理赔员查验，再由专业技师检修压缩机与电路。',
          ],
          avoid: '切勿抱持“插电试试还能不能用”的心态开启泡水电器——电机与电路板内残留的淤泥和湿气极易引发触电或延迟起火。',
        },
        mould: {
          title: '霉菌与健康防护',
          subtitle: '24–48 小时防霉窗口、防护装备与消毒',
          timing: '24–48 小时内处理',
          steps: [
            '清理时全程佩戴 N95 口罩、厚胶手套、护目镜及防水雨靴——洪水常夹带污水细菌（如鼠尿病）及水下尖锐杂物。',
            '确认电力安全后开窗通风并开启抽湿机或干风机；瓷砖、金属和水泥等硬质表面先用清洁剂刷洗淤泥，再用稀释漂白水消毒并冲净。',
            '床垫、地毯、布艺沙发及刨花板家具等多孔吸湿物品若无法彻底洗净烘干，应在拍完索赔照片后的 24–48 小时内及时丢弃以防长霉。',
          ],
          avoid: '切勿将含氯漂白水与氨水、醋或洁厕灵混用（会产生剧毒氯气），也不要食用接触过洪水的食品、药品或未煮沸的自来水。',
        },
      },
    },
    toast: {
      packSaved: '索赔资料包已保存',
      autoSaved: '更改已自动保存',
      letterCopied: '索赔信已复制',
      calendarOpened: '日历提醒已打开',
      saveFailed: '无法保存更改',
      copyFailed: '无法复制索赔信',
      docsProgress: (done, total) => `${done}/${total} 份文件已备齐`,
      allDocsReady: '所有文件已备齐 ✓',
      actionsProgress: (done, total) => `${done}/${total} 项行动已完成`,
      allActionsDone: '所有行动已完成 ✓',
      itemsProgress: (done, total) => `${done}/${total} 件物品已确认`,
      allItemsConfirmed: '所有物品已确认 ✓',
    },
  },
};
