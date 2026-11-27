import { LanguageCode } from '../types/studio';

export interface TranslationDictionary {
  dir: 'rtl' | 'ltr';
  langName: string;
  shortCode: string;
  nav: {
    singleMode: string;
    batchMode: string;
    engineLabel: string;
    privacyBadge: string;
  };
  engines: {
    birefnet: { name: string; badge: string; desc: string };
    rmbg: { name: string; badge: string; desc: string };
    imgly: { name: string; badge: string; desc: string };
    cloud: { name: string; badge: string; desc: string };
  };
  hero: {
    pill: string;
    title: string;
    subtitle: string;
    dropTitle: string;
    dropSub: string;
    selectFiles: string;
    trySample: string;
    pasteHint: string;
    supports: string;
  };
  progress: {
    firstRunNotice: string;
    loadingRuntime: string;
    downloadingModel: string;
    initializing: string;
    processing: string;
    fallbackNotice: string;
    cancel: string;
  };
  studio: {
    tabs: {
      background: string;
      text: string;
      effects: string;
      brush: string;
      adjust: string;
      export: string;
    };
    toolbar: {
      compare: string;
      uploadNew: string;
      reprocess: string;
      undo: string;
      redo: string;
      resetView: string;
      before: string;
      after: string;
    };
    background: {
      transparent: string;
      solid: string;
      gradient: string;
      customImage: string;
      bokeh: string;
      presets: string;
      amazonWhite: string;
      studioGray: string;
      warmIvory: string;
      obsidianDark: string;
      uploadBg: string;
      bokehIntensity: string;
      bokehHint: string;
    };
    text: {
      addLayer: string;
      emptyState: string;
      content: string;
      behindSubject: string;
      inFront: string;
      font: string;
      size: string;
      color: string;
      outline: string;
      outlineWidth: string;
      shadow: string;
      rotation: string;
      dragHint: string;
      duplicate: string;
      delete: string;
      defaultText: string;
    };
    effects: {
      stickerTitle: string;
      stickerDesc: string;
      width: string;
      color: string;
      shadowTitle: string;
      shadowDesc: string;
      offsetX: string;
      offsetY: string;
      softness: string;
      opacity: string;
      subjectPosition: string;
      scale: string;
      resetPosition: string;
    };
    brush: {
      title: string;
      desc: string;
      enable: string;
      erase: string;
      restore: string;
      size: string;
      softness: string;
      resetMask: string;
      shortcutHint: string;
    };
    adjust: {
      targetSubject: string;
      targetBg: string;
      brightness: string;
      contrast: string;
      saturation: string;
      warmth: string;
      resetAdjust: string;
      aspectTitle: string;
      presets: {
        original: string;
        square: string;
        youtube: string;
        reels: string;
        passport: string;
      };
    };
    export: {
      format: string;
      quality: string;
      estimatedSize: string;
      dimensions: string;
      downloadBtn: string;
      copyClipboard: string;
      copied: string;
    };
  };
  batch: {
    title: string;
    subtitle: string;
    addMore: string;
    startBatch: string;
    processingQueue: string;
    clearAll: string;
    downloadZip: string;
    zipping: string;
    globalSettings: string;
    bgMode: string;
    aspectRatio: string;
    watermark: string;
    watermarkPlaceholder: string;
    format: string;
    editInStudio: string;
    downloadOne: string;
    queued: string;
    processing: string;
    done: string;
    error: string;
    emptyTitle: string;
    emptyDesc: string;
    completedCount: string;
  };
  landing: {
    trustBadges: {
      private: string;
      free: string;
      hd: string;
      bulk: string;
    };
    howTitle: string;
    steps: { title: string; desc: string }[];
    featuresTitle: string;
    features: { title: string; desc: string }[];
    faqTitle: string;
    faqs: { q: string; a: string }[];
    adLabel: string;
    footerRights: string;
  };
  toasts: {
    cutoutDone: string;
    fallbackUsed: string;
    invalidFile: string;
    zipReady: string;
  };
}

export const TRANSLATIONS: Record<LanguageCode, TranslationDictionary> = {
  ar: {
    dir: 'rtl',
    langName: 'العربية',
    shortCode: 'AR',
    nav: {
      singleMode: 'الاستوديو الفردي',
      batchMode: 'المعالجة الجماعية (Bulk)',
      engineLabel: 'محرك الذكاء الاصطناعي',
      privacyBadge: 'يعمل 100% داخل متصفحك بخصوصية تامة',
    },
    engines: {
      birefnet: { name: "BiRefNet Lite محلي", badge: "موصى به", desc: "مجاني ومحلي بترخيص MIT. يتم تنزيل النموذج مرة واحدة وتبقى الصور على جهازك." },
      rmbg: {
        name: 'RMBG-1.4 محلي ذكي',
        badge: 'بديل',
        desc: 'دقة فائقة للشعر والتفاصيل عبر Transformers.js محلياً ومجاناً للأبد',
      },
      imgly: {
        name: 'IMG.LY ISNet محلي',
        badge: 'استوديو',
        desc: 'قص احترافي 100% على جهازك بدون رفع أي صور للإنترنت',
      },
      cloud: {
        name: 'السحابة الفائقة (ZeroGPU)',
        badge: 'سحابي',
        desc: 'معالجة سحابية مجانية فائقة السرعة مع تحويل تلقائي للمحلي عند الضغط',
      },
    },
    hero: {
      pill: 'بدون خادم · مجاني للأبد · دقة 4K',
      title: 'أزل خلفيات الصور بالذكاء الاصطناعي وصمّم كالمحترفين',
      subtitle:
        'استوديو متكامل يعمل مباشرة داخل متصفحك: تفريغ فائق الدقة، معالجة جماعية لعشرات الصور، كتابة خلف العنصر، وعزل بورتريه DSLR.',
      dropTitle: 'اسحب وأفلت صورك هنا للبدء فوراً',
      dropSub: 'صورة واحدة للاستوديو أو حتى 50+ صورة للمعالجة الجماعية دفعة واحدة',
      selectFiles: 'اختر صورة أو عدة صور',
      trySample: 'جرّب بصورة استوديو جاهزة',
      pasteHint: 'أو الصق صورة مباشرة عبر Ctrl + V',
      supports: 'يدعم JPG, PNG, WebP, AVIF حتى دقة 4K',
    },
    progress: {
      firstRunNotice: 'جاري تهيئة محرك الذكاء الاصطناعي لأول مرة فقط - يعمل مجاناً للأبد...',
      loadingRuntime: 'جاري تحميل نواة الذكاء الاصطناعي الآمنة...',
      downloadingModel: 'جاري تنزيل نموذج القص العصبي',
      initializing: 'جاري تشغيل الشبكة العصبية (WASM)...',
      processing: 'جاري تحليل الحواف وتفريغ الخلفية بدقة عالية...',
      fallbackNotice: 'جاري التحويل التلقائي لمحرك الذكاء الاصطناعي الاحتياطي لضمان إتمام الصورة...',
      cancel: 'إلغاء',
    },
    studio: {
      tabs: {
        background: 'الخلفية والبوكيه',
        text: 'النص خلف العنصر',
        effects: 'الحدود والظل',
        brush: 'الفرشاة السحرية',
        adjust: 'الألوان والمقاس',
        export: 'التصدير',
      },
      toolbar: {
        compare: 'مقارنة قبل / بعد',
        uploadNew: 'صورة جديدة',
        reprocess: 'إعادة التفريغ',
        undo: 'تراجع',
        redo: 'إعادة',
        resetView: 'إعادة الضبط',
        before: 'الأصلية',
        after: 'بعد التفريغ',
      },
      background: {
        transparent: 'شفاف',
        solid: 'لون ثابت',
        gradient: 'تدرج لوني',
        customImage: 'صورة مخصصة',
        bokeh: 'عزل DSLR',
        presets: 'قوالب المتاجر السريعة',
        amazonWhite: 'أبيض أمازون',
        studioGray: 'رمادي استوديو',
        warmIvory: 'عاجي دافئ',
        obsidianDark: 'داكن احترافي',
        uploadBg: 'ارفع صورة خلفية من جهازك',
        bokehIntensity: 'قوة العزل الضبابي (Bokeh)',
        bokehHint: 'يقوم بطمس الخلفية الأصلية مع إبقاء العنصر حاداً كعدسات البورتريه.',
      },
      text: {
        addLayer: 'إضافة طبقة نص جديدة',
        emptyState: 'أضف نصاً لإنشاء صور مصغرة ليوتيوب أو بوسترات مع ميزة وضعه خلف العنصر.',
        content: 'محتوى النص',
        behindSubject: 'النص خلف العنصر',
        inFront: 'النص أمام العنصر',
        font: 'نوع الخط',
        size: 'حجم الخط',
        color: 'لون النص',
        outline: 'لون الحد الخارجي',
        outlineWidth: 'سمك الحد',
        shadow: 'ظل النص',
        rotation: 'زاوية الدوران',
        dragHint: 'اسحب النص مباشرة فوق اللوحة لتغيير موضعه بحرية',
        duplicate: 'تكرار',
        delete: 'حذف',
        defaultText: 'تصميم احترافي',
      },
      effects: {
        stickerTitle: 'حد الملصق / يوتيوب (Sticker Stroke)',
        stickerDesc: 'إطار أبيض أو ملون ناعم حول العنصر المفرّغ',
        width: 'سمك الإطار',
        color: 'لون الإطار',
        shadowTitle: 'ظل الاستوديو الواقعي',
        shadowDesc: 'إضافة عمق واقعي خلف العنصر المفرّغ',
        offsetX: 'الإزاحة الأفقية (X)',
        offsetY: 'الإزاحة العمودية (Y)',
        softness: 'نعومة الظل',
        opacity: 'الشفافية',
        subjectPosition: 'حجم وموضع العنصر',
        scale: 'حجم العنصر',
        resetPosition: 'توسيط العنصر',
      },
      brush: {
        title: 'فرشاة التعديل الدقيق (Magic Brush)',
        desc: 'ارسم مباشرة على الصورة لمسح زوائد الخلفية أو استعادة أجزاء من الأصل.',
        enable: 'تفعيل وضع الرسم بالفرشاة',
        erase: 'مسح (إخفاء)',
        restore: 'استعادة الأصل',
        size: 'حجم الفرشاة',
        softness: 'حدة الحواف',
        resetMask: 'استرجاع قص الذكاء الاصطناعي الأصلي',
        shortcutHint: 'اختصارات: Ctrl+Z للتراجع و Ctrl+Y للإعادة',
      },
      adjust: {
        targetSubject: 'تعديل العنصر',
        targetBg: 'تعديل الخلفية',
        brightness: 'السطوع',
        contrast: 'التباين',
        saturation: 'التشبع اللوني',
        warmth: 'الدفء اللوني',
        resetAdjust: 'إعادة الألوان للطبيعي',
        aspectTitle: 'مقاسات المتاجر والسوشيال الذكية',
        presets: {
          original: 'الأصلي',
          square: 'مربع 1:1 (أمازون)',
          youtube: 'يوتيوب 16:9',
          reels: 'ريلز / تيك توك 9:16',
          passport: 'صورة شخصية 3.5×4.5',
        },
      },
      export: {
        format: 'صيغة الملف',
        quality: 'جودة الضغط',
        estimatedSize: 'الحجم التقريبي',
        dimensions: 'الأبعاد النهائية',
        downloadBtn: 'تحميل التصميم بجودة عالية',
        copyClipboard: 'نسخ الصورة للحافظة',
        copied: 'تم النسخ بنجاح!',
      },
    },
    batch: {
      title: 'استوديو المعالجة الجماعية (Bulk Cutout)',
      subtitle: 'أفرغ خلفيات عشرات الصور تلقائياً بتتابع آمن على الذاكرة، وحمّلها بضغطة واحدة كملف ZIP.',
      addMore: 'إضافة صور أخرى',
      startBatch: 'بدء التفريغ الجماعي',
      processingQueue: 'جاري معالجة القائمة...',
      clearAll: 'مسح القائمة',
      downloadZip: 'تحميل الكل كملف ZIP',
      zipping: 'جاري ضغط ملف ZIP...',
      globalSettings: 'إعدادات موحدة لجميع الصور',
      bgMode: 'خلفية موحدة',
      aspectRatio: 'المقاس الموحد',
      watermark: 'علامة مائية نصية (اختياري)',
      watermarkPlaceholder: 'مثال: @متجري',
      format: 'صيغة التصدير',
      editInStudio: 'تعديل في الاستوديو',
      downloadOne: 'تحميل',
      queued: 'في الانتظار',
      processing: 'جاري التفريغ...',
      done: 'جاهز',
      error: 'تعذّر',
      emptyTitle: 'لا توجد صور في قائمة المعالجة الجماعية',
      emptyDesc: 'اسحب حتى 50+ صورة هنا لتفريغها دفعة واحدة وتجهيزها لمتجرك الإلكتروني',
      completedCount: 'مكتملة',
    },
    landing: {
      trustBadges: {
        private: 'خصوصية 100% — صورك لا تغادر جهازك',
        free: 'مجاني بالكامل بدون اشتراكات أو علامات مائية',
        hd: 'دقة أصلية كاملة حتى 4K بدون تقليل الجودة',
        bulk: 'معالجة جماعية وتصدير ZIP لمتاجر التجارة الإلكترونية',
      },
      howTitle: 'ثلاث خطوات لنتائج استوديو فورية',
      steps: [
        {
          title: '1. ارفع صورة أو 50 صورة',
          desc: 'اسحب صورك أو الصقها مباشرة من الحافظة بجميع الصيغ الحديثة JPG و PNG و WebP و AVIF.',
        },
        {
          title: '2. تفريغ عصبي ثلاثي المحركات',
          desc: 'يختار الاستوديو أدق شبكة عصبية (RMBG-1.4 أو ISNet) محلياً داخل متصفحك لحواف شعر وتفاصيل مثالية.',
        },
        {
          title: '3. صمّم وصدّر بضغطة زر',
          desc: 'أضف نصاً خلف العنصر، إطار يوتيوب، عزل DSLR، أو خلفيات متاجر وحمّل صورك فوراً أو كملف ZIP.',
        },
      ],
      featuresTitle: 'كل أدوات المصمم والتاجر في مساحة واحدة',
      features: [
        {
          title: 'النص خلف العنصر (Text Behind Subject)',
          desc: 'صمم أغلفة يوتيوب وبوسترات فيروسية بنظام الطبقات الحقيقي مع دعم كامل لأجمل الخطوط العربية.',
        },
        {
          title: 'عزل بورتريه DSLR واقعي',
          desc: 'حافظ على الخلفية الأصلية مع تطبيق عزل ضبابي ناعم (Bokeh) يبرز العنصر كأنه مصوّر بكاميرا احترافية.',
        },
        {
          title: 'فرشاة سحرية مع تراجع غير محدود',
          desc: 'تحكم يدوي دقيق لمسح أو استعادة أي تفصيل صغير في القناع الشفاف مع Zoom و Ctrl+Z.',
        },
        {
          title: 'مقاسات أمازون وسوشيال بضغطة',
          desc: 'حوّل صور منتجاتك إلى مربع أبيض 1:1 أو ريلز 9:16 أو صورة جواز سفر تلقائياً وبجودة عالية.',
        },
      ],
      faqTitle: 'الأسئلة الشائعة',
      faqs: [
        {
          q: 'هل يتم رفع صوري إلى أي خادم خارجي؟',
          a: 'عند استخدام المحرك المحلي الافتراضي (RMBG-1.4 أو IMG.LY)، تتم جميع عمليات الذكاء الاصطناعي بنسبة 100% داخل متصفحك على جهازك ولا تُرسل صورك لأي خادم إطلاقاً.',
        },
        {
          q: 'لماذا يستغرق التشغيل الأول بضع ثوانٍ إضافية؟',
          a: 'في أول استخدام فقط، يقوم المتصفح بتنزيل نموذج الذكاء الاصطناعي وحفظه في الذاكرة المحلية (Browser Cache)، وبعدها يعمل التفريغ بسرعة فائقة ومجاناً للأبد.',
        },
        {
          q: 'كم عدد الصور التي يمكنني تفريغها في الوضع الجماعي؟',
          a: 'يمكنك إضافة عشرات الصور دفعة واحدة (حتى 60 صورة في الدفعة)، حيث يعالجها النظام بالتتابع لحماية ذاكرة جهازك ثم يجمعها في ملف ZIP واحد.',
        },
        {
          q: 'هل يمكنني استخدام الصور الناتجة تجارياً في متجري أو قناتي؟',
          a: 'نعم بالتأكيد! جميع الصور المفرّغة والتصاميم ملكك بالكامل بدقتها الأصلية وبدون أي علامة مائية إجبارية.',
        },
      ],
      adLabel: 'مساحة إعلانية / راعي',
      footerRights: 'جميع الحقوق محفوظة — يعمل بتقنيات الذكاء الاصطناعي المحلية داخل المتصفح.',
    },
    toasts: {
      cutoutDone: 'تم تفريغ الخلفية بنجاح!',
      fallbackUsed: 'كان المحرك المختار مشغولاً — تم إتمام الصورة تلقائياً عبر المحرك المحلي الذكي.',
      invalidFile: 'يرجى اختيار ملفات صور صالحة (JPG, PNG, WebP, AVIF).',
      zipReady: 'تم تجهيز وتحميل ملف ZIP بنجاح!',
    },
  },

  en: {
    dir: 'ltr',
    langName: 'English',
    shortCode: 'EN',
    nav: {
      singleMode: 'Single Studio',
      batchMode: 'Bulk Batch',
      engineLabel: 'AI Engine',
      privacyBadge: '100% On-Device Private AI',
    },
    engines: {
      birefnet: { name: "BiRefNet Lite Local", badge: "Recommended", desc: "Free, local matting with MIT-licensed weights. The model downloads on first use; photos stay on your device." },
      rmbg: {
        name: 'RMBG-1.4 Local AI',
        badge: 'Alternative',
        desc: 'Studio-grade hair & edge matting via Transformers.js locally in-browser',
      },
      imgly: {
        name: 'IMG.LY ISNet Local',
        badge: 'On-Device',
        desc: '100% on-device neural matting with zero server uploads',
      },
      cloud: {
        name: 'ZeroGPU Cloud Ultra',
        badge: 'Cloud',
        desc: 'Free Hugging Face ZeroGPU space with instant local fallback',
      },
    },
    hero: {
      pill: 'Zero Backend · Free Forever · Up to 4K',
      title: 'AI Background Remover & Creative Photo Studio',
      subtitle:
        'A daylight-crafted design studio running entirely inside your browser: neural alpha matting, bulk cutout queues, text behind subject, and realistic DSLR bokeh.',
      dropTitle: 'Drag & drop photos here to start instantly',
      dropSub: 'Drop 1 photo for Single Studio or 50+ photos for Bulk Batch processing',
      selectFiles: 'Choose Image(s)',
      trySample: 'Try Studio Sample Photo',
      pasteHint: 'Or paste directly from clipboard with Ctrl + V',
      supports: 'Supports JPG, PNG, WebP, AVIF up to 4K resolution',
    },
    progress: {
      firstRunNotice: 'Initializing AI engine for the first time only — cached locally & free forever...',
      loadingRuntime: 'Loading secure client-side AI runtime...',
      downloadingModel: 'Downloading neural matting model',
      initializing: 'Warming up WASM neural network...',
      processing: 'Analyzing fine edges & generating alpha matte...',
      fallbackNotice: 'Automatically switching to backup local AI engine to complete your image...',
      cancel: 'Cancel',
    },
    studio: {
      tabs: {
        background: 'Backdrop & Bokeh',
        text: 'Text Behind',
        effects: 'Outline & Shadow',
        brush: 'Magic Brush',
        adjust: 'Color & Resize',
        export: 'Export',
      },
      toolbar: {
        compare: 'Before / After',
        uploadNew: 'New Photo',
        reprocess: 'Re-Cutout',
        undo: 'Undo',
        redo: 'Redo',
        resetView: 'Reset View',
        before: 'Original',
        after: 'Cutout',
      },
      background: {
        transparent: 'Transparent',
        solid: 'Solid Color',
        gradient: 'Mesh Gradient',
        customImage: 'Custom Photo',
        bokeh: 'DSLR Bokeh',
        presets: 'Marketplace Presets',
        amazonWhite: 'Amazon White',
        studioGray: 'Studio Gray',
        warmIvory: 'Warm Ivory',
        obsidianDark: 'Obsidian Dark',
        uploadBg: 'Upload Background Image',
        bokehIntensity: 'DSLR Bokeh Blur Strength',
        bokehHint: 'Blurs your original photo backdrop while keeping the subject razor-sharp.',
      },
      text: {
        addLayer: 'Add Text Layer',
        emptyState: 'Add typography for YouTube thumbnails or posters and place it behind your subject in one click.',
        content: 'Text Content',
        behindSubject: 'Behind Subject',
        inFront: 'In Front',
        font: 'Font Family',
        size: 'Font Size',
        color: 'Fill Color',
        outline: 'Outline Color',
        outlineWidth: 'Outline Width',
        shadow: 'Text Shadow',
        rotation: 'Rotation',
        dragHint: 'Drag text directly on the canvas to position freely',
        duplicate: 'Duplicate',
        delete: 'Delete',
        defaultText: 'STUDIO CUT',
      },
      effects: {
        stickerTitle: 'YouTube Sticker Border',
        stickerDesc: 'Smooth alpha-dilated outline around your cutout subject',
        width: 'Border Width',
        color: 'Border Color',
        shadowTitle: 'Realistic Studio Shadow',
        shadowDesc: 'Add directional soft depth beneath your subject',
        offsetX: 'Offset X',
        offsetY: 'Offset Y',
        softness: 'Softness Blur',
        opacity: 'Opacity',
        subjectPosition: 'Subject Transform',
        scale: 'Subject Scale',
        resetPosition: 'Center Subject',
      },
      brush: {
        title: 'Interactive Magic Brush',
        desc: 'Paint directly on the canvas to erase stray background artifacts or restore original details.',
        enable: 'Enable Mask Brush Mode',
        erase: 'Erase Mask',
        restore: 'Restore Original',
        size: 'Brush Size',
        softness: 'Edge Hardness',
        resetMask: 'Reset to Original AI Matte',
        shortcutHint: 'Shortcuts: Ctrl+Z to Undo, Ctrl+Y to Redo',
      },
      adjust: {
        targetSubject: 'Subject',
        targetBg: 'Background',
        brightness: 'Brightness',
        contrast: 'Contrast',
        saturation: 'Saturation',
        warmth: 'Warmth',
        resetAdjust: 'Reset Color Adjustments',
        aspectTitle: 'Smart E-Commerce & Social Presets',
        presets: {
          original: 'Original',
          square: '1:1 Amazon Square',
          youtube: '16:9 YouTube',
          reels: '9:16 Reels / TikTok',
          passport: '3.5×4.5 ID / Passport',
        },
      },
      export: {
        format: 'File Format',
        quality: 'Compression Quality',
        estimatedSize: 'Estimated File Size',
        dimensions: 'Output Dimensions',
        downloadBtn: 'Download High-Res Image',
        copyClipboard: 'Copy to Clipboard',
        copied: 'Copied!',
      },
    },
    batch: {
      title: 'Bulk Batch Cutout Studio',
      subtitle: 'Process dozens of product photos sequentially without exhausting RAM, apply unified styling, and export as a ZIP.',
      addMore: 'Add More Images',
      startBatch: 'Start Batch Processing',
      processingQueue: 'Processing Queue...',
      clearAll: 'Clear Queue',
      downloadZip: 'Download All as ZIP',
      zipping: 'Building ZIP Archive...',
      globalSettings: 'Global Batch Styling',
      bgMode: 'Unified Backdrop',
      aspectRatio: 'Target Aspect Ratio',
      watermark: 'Watermark Text (Optional)',
      watermarkPlaceholder: 'e.g. @mybrand',
      format: 'Export Format',
      editInStudio: 'Open in Studio',
      downloadOne: 'Download',
      queued: 'Queued',
      processing: 'Removing BG...',
      done: 'Done',
      error: 'Error',
      emptyTitle: 'Your Bulk Queue is Empty',
      emptyDesc: 'Drag & drop up to 50+ images here to remove backgrounds in bulk and download as a ZIP',
      completedCount: 'completed',
    },
    landing: {
      trustBadges: {
        private: '100% Private — Images never leave your device',
        free: 'Free Forever — No subscriptions or watermarks',
        hd: 'Full 4K Original Resolution Export',
        bulk: 'Bulk Queue & 1-Click ZIP Export for E-Commerce',
      },
      howTitle: 'Studio-Grade Cutouts in Three Simple Steps',
      steps: [
        {
          title: '1. Drop One or 50+ Photos',
          desc: 'Drag images or paste directly from your clipboard in JPG, PNG, WebP, or AVIF format.',
        },
        {
          title: '2. Triple-Engine Neural Matting',
          desc: 'Our on-device RMBG-1.4 & ISNet AI models preserve fine hair, glass edges, and product silhouettes.',
        },
        {
          title: '3. Compose & Export Instantly',
          desc: 'Add text behind your subject, sticker outlines, DSLR bokeh, or clean marketplace backdrops and download.',
        },
      ],
      featuresTitle: 'Built for Creators, Designers & Online Sellers',
      features: [
        {
          title: 'Text Behind Subject Layering',
          desc: 'Create viral YouTube thumbnails and editorial posters with true multi-layer depth in Arabic & Latin fonts.',
        },
        {
          title: 'Portrait DSLR Bokeh Blur',
          desc: 'Keep your real environment and dial in silky optical lens blur behind your razor-sharp subject.',
        },
        {
          title: 'Interactive Alpha Magic Brush',
          desc: 'Fine-tune any tricky edge with Erase & Restore brushes, zoom controls, and full Undo/Redo history.',
        },
        {
          title: '1-Click Marketplace Resizer',
          desc: 'Format products for Amazon 1:1 pure white, YouTube 16:9, Reels 9:16, or ID photos in one click.',
        },
      ],
      faqTitle: 'Frequently Asked Questions',
      faqs: [
        {
          q: 'Are my photos uploaded to any server?',
          a: 'With our default local AI engines (RMBG-1.4 and IMG.LY ISNet), 100% of neural network inference happens directly inside your browser. Your photos never leave your device.',
        },
        {
          q: 'Why does the very first image take a few extra seconds?',
          a: 'On your first visit, the browser downloads and caches the neural network weights locally. Every cutout after that runs rapidly offline and free forever.',
        },
        {
          q: 'How many images can I process in Bulk Mode?',
          a: 'You can queue up to 60 images at once. Our sequential processor protects browser RAM and packages all styled cutouts into a single ZIP file.',
        },
        {
          q: 'Can I use exported images commercially?',
          a: 'Yes! All exported cutouts and compositions are 100% yours at full resolution with zero forced watermarks.',
        },
      ],
      adLabel: 'Sponsored / Ad Slot',
      footerRights: 'All rights reserved — Powered by client-side WebAssembly AI.',
    },
    toasts: {
      cutoutDone: 'Background removed successfully!',
      fallbackUsed: 'Selected engine was busy — completed seamlessly using Local Smart AI.',
      invalidFile: 'Please select valid image files (JPG, PNG, WebP, AVIF).',
      zipReady: 'ZIP archive downloaded successfully!',
    },
  },

  pt: {
    dir: 'ltr',
    langName: 'Português',
    shortCode: 'PT',
    nav: {
      singleMode: 'Estúdio Individual',
      batchMode: 'Lote em Massa',
      engineLabel: 'Motor de IA',
      privacyBadge: 'IA 100% Local e Privada no Navegador',
    },
    engines: {
      birefnet: { name: "BiRefNet Lite Local", badge: "Recomendado", desc: "Recorte local gratuito com modelo MIT. O modelo é baixado no primeiro uso; as fotos ficam no dispositivo." },
      rmbg: {
        name: 'RMBG-1.4 IA Local',
        badge: 'Alternativa',
        desc: 'Recorte ultra preciso de cabelos e bordas via Transformers.js no navegador',
      },
      imgly: {
        name: 'IMG.LY ISNet Local',
        badge: 'No Dispositivo',
        desc: 'Recorte neural 100% no seu dispositivo sem enviar fotos para servidores',
      },
      cloud: {
        name: 'ZeroGPU Nuvem Ultra',
        badge: 'Nuvem',
        desc: 'Processamento gratuito Hugging Face ZeroGPU com fallback local automático',
      },
    },
    hero: {
      pill: 'Sem Servidor · Grátis Para Sempre · Até 4K',
      title: 'Removedor de Fundo com IA e Estúdio Criativo',
      subtitle:
        'Um estúdio fotográfico completo rodando 100% no seu navegador: recorte neural em 4K, processamento em lote, texto atrás do objeto e desfoque DSLR.',
      dropTitle: 'Arraste e solte suas fotos aqui para começar',
      dropSub: '1 foto para o Estúdio ou até 50+ fotos para recorte em lote',
      selectFiles: 'Escolher Imagem(ns)',
      trySample: 'Testar Foto de Exemplo',
      pasteHint: 'Ou cole direto da área de transferência com Ctrl + V',
      supports: 'Suporta JPG, PNG, WebP e AVIF até resolução 4K',
    },
    progress: {
      firstRunNotice: 'Inicializando o motor de IA apenas na primeira vez — fica em cache e grátis para sempre...',
      loadingRuntime: 'Carregando núcleo seguro de IA local...',
      downloadingModel: 'Baixando modelo neural de recorte',
      initializing: 'Iniciando rede neural (WASM)...',
      processing: 'Analisando bordas finas e removendo o fundo...',
      fallbackNotice: 'Alternando automaticamente para o motor local de reserva para concluir sua foto...',
      cancel: 'Cancelar',
    },
    studio: {
      tabs: {
        background: 'Fundo e Bokeh',
        text: 'Texto Atrás',
        effects: 'Borda e Sombra',
        brush: 'Pincel Mágico',
        adjust: 'Cores e Tamanho',
        export: 'Exportar',
      },
      toolbar: {
        compare: 'Antes / Depois',
        uploadNew: 'Nova Foto',
        reprocess: 'Reprocessar',
        undo: 'Desfazer',
        redo: 'Refazer',
        resetView: 'Resetar Zoom',
        before: 'Original',
        after: 'Recortada',
      },
      background: {
        transparent: 'Transparente',
        solid: 'Cor Sólida',
        gradient: 'Gradiente',
        customImage: 'Imagem Própria',
        bokeh: 'Desfoque DSLR',
        presets: 'Fundos para E-commerce',
        amazonWhite: 'Branco Amazon',
        studioGray: 'Cinza Estúdio',
        warmIvory: 'Marfim Suave',
        obsidianDark: 'Escuro Pro',
        uploadBg: 'Enviar Imagem de Fundo',
        bokehIntensity: 'Intensidade do Desfoque (Bokeh)',
        bokehHint: 'Desfoca o fundo original mantendo o sujeito principal extremamente nítido.',
      },
      text: {
        addLayer: 'Adicionar Camada de Texto',
        emptyState: 'Adicione textos para capas do YouTube ou pôsteres e posicione atrás do sujeito com 1 clique.',
        content: 'Texto',
        behindSubject: 'Atrás do Sujeito',
        inFront: 'Na Frente',
        font: 'Fonte',
        size: 'Tamanho',
        color: 'Cor do Texto',
        outline: 'Cor do Contorno',
        outlineWidth: 'Espessura do Contorno',
        shadow: 'Sombra do Texto',
        rotation: 'Rotação',
        dragHint: 'Arraste o texto diretamente na tela para posicionar',
        duplicate: 'Duplicar',
        delete: 'Excluir',
        defaultText: 'ESTÚDIO PRO',
      },
      effects: {
        stickerTitle: 'Contorno Adesivo / YouTube',
        stickerDesc: 'Borda suave ao redor do recorte para miniaturas e stickers',
        width: 'Largura da Borda',
        color: 'Cor da Borda',
        shadowTitle: 'Sombra de Estúdio Realista',
        shadowDesc: 'Adicione profundidade natural atrás do sujeito recortado',
        offsetX: 'Deslocamento X',
        offsetY: 'Deslocamento Y',
        softness: 'Suavidade',
        opacity: 'Opacidade',
        subjectPosition: 'Posição do Sujeito',
        scale: 'Escala',
        resetPosition: 'Centralizar',
      },
      brush: {
        title: 'Pincel Mágico Interativo',
        desc: 'Pinte diretamente sobre a imagem para apagar sobras ou restaurar partes originais.',
        enable: 'Ativar Modo Pincel',
        erase: 'Apagar (Ocultar)',
        restore: 'Restaurar Original',
        size: 'Tamanho do Pincel',
        softness: 'Dureza da Borda',
        resetMask: 'Restaurar Recorte Original da IA',
        shortcutHint: 'Atalhos: Ctrl+Z Desfazer, Ctrl+Y Refazer',
      },
      adjust: {
        targetSubject: 'Sujeito',
        targetBg: 'Fundo',
        brightness: 'Brilho',
        contrast: 'Contraste',
        saturation: 'Saturação',
        warmth: 'Temperatura',
        resetAdjust: 'Resetar Cores',
        aspectTitle: 'Proporções para Lojas e Redes',
        presets: {
          original: 'Original',
          square: '1:1 Quadrado (Loja)',
          youtube: '16:9 YouTube',
          reels: '9:16 Reels / TikTok',
          passport: '3,5×4,5 Documento',
        },
      },
      export: {
        format: 'Formato do Arquivo',
        quality: 'Qualidade',
        estimatedSize: 'Tamanho Estimado',
        dimensions: 'Dimensões Finais',
        downloadBtn: 'Baixar Imagem em Alta',
        copyClipboard: 'Copiar Imagem',
        copied: 'Copiado!',
      },
    },
    batch: {
      title: 'Estúdio de Recorte em Lote (Bulk)',
      subtitle: 'Remova o fundo de dezenas de fotos em sequência segura, aplique estilo global e baixe tudo em ZIP.',
      addMore: 'Adicionar Mais Fotos',
      startBatch: 'Iniciar Lote',
      processingQueue: 'Processando Fila...',
      clearAll: 'Limpar Tudo',
      downloadZip: 'Baixar Tudo em ZIP',
      zipping: 'Gerando arquivo ZIP...',
      globalSettings: 'Estilo Global para o Lote',
      bgMode: 'Fundo Padrão',
      aspectRatio: 'Proporção',
      watermark: 'Marca d’água (Opcional)',
      watermarkPlaceholder: 'Ex: @minhaloja',
      format: 'Formato',
      editInStudio: 'Editar no Estúdio',
      downloadOne: 'Baixar',
      queued: 'Na fila',
      processing: 'Recortando...',
      done: 'Concluído',
      error: 'Erro',
      emptyTitle: 'Fila de Lote Vazia',
      emptyDesc: 'Arraste até 50+ imagens para remover fundos em massa e baixar em um único ZIP',
      completedCount: 'concluídas',
    },
    landing: {
      trustBadges: {
        private: '100% Privado — Suas fotos não saem do dispositivo',
        free: 'Grátis Para Sempre — Sem assinaturas ou marcas d’água',
        hd: 'Qualidade Original até 4K Sem Compressão Forçada',
        bulk: 'Recorte em Massa com Download em ZIP',
      },
      howTitle: 'Resultados de Estúdio em Três Passos',
      steps: [
        {
          title: '1. Envie 1 ou 50+ Fotos',
          desc: 'Arraste imagens ou cole da área de transferência em JPG, PNG, WebP ou AVIF.',
        },
        {
          title: '2. IA Neural de Três Motores',
          desc: 'Modelos RMBG-1.4 e ISNet rodam direto no navegador preservando fios de cabelo e contornos.',
        },
        {
          title: '3. Personalize e Exporte',
          desc: 'Coloque texto atrás do objeto, borda estilo YouTube, bokeh DSLR ou baixe seu lote em ZIP.',
        },
      ],
      featuresTitle: 'Feito para Criadores, Designers e Lojistas',
      features: [
        {
          title: 'Texto Atrás do Objeto',
          desc: 'Crie capas virais do YouTube e pôsteres modernos com camadas reais em um clique.',
        },
        {
          title: 'Desfoque Retrato DSLR',
          desc: 'Mantenha o cenário real com desfoque óptico ajustável destacando o assunto principal.',
        },
        {
          title: 'Pincel Mágico com Histórico',
          desc: 'Refine qualquer detalhe apagando ou restaurando a máscara alfa com Ctrl+Z ilimitado.',
        },
        {
          title: 'Formatos de Loja em 1 Clique',
          desc: 'Padronize produtos em fundo branco 1:1, capas 16:9, Reels 9:16 ou fotos 3x4.',
        },
      ],
      faqTitle: 'Perguntas Frequentes',
      faqs: [
        {
          q: 'Minhas fotos são enviadas para algum servidor?',
          a: 'Nos motores locais padrão (RMBG-1.4 e IMG.LY), todo o processamento acontece 100% dentro do seu navegador com privacidade absoluta.',
        },
        {
          q: 'Por que a primeira imagem demora alguns segundos extras?',
          a: 'Apenas no primeiro uso o navegador baixa e salva o modelo de IA em cache. Depois disso, funciona instantaneamente e grátis para sempre.',
        },
        {
          q: 'Quantas imagens posso processar no modo em lote?',
          a: 'Você pode processar até 60 fotos por lote de forma sequencial para economizar memória RAM e baixar todas em um único ZIP.',
        },
        {
          q: 'Posso usar as imagens comercialmente?',
          a: 'Sim! Todas as criações são 100% livres para uso comercial sem marca d’água.',
        },
      ],
      adLabel: 'Publicidade / Parceiro',
      footerRights: 'Todos os direitos reservados — Alimentado por IA WebAssembly no navegador.',
    },
    toasts: {
      cutoutDone: 'Fundo removido com sucesso!',
      fallbackUsed: 'Motor ocupado — concluído automaticamente com a IA Local Inteligente.',
      invalidFile: 'Selecione arquivos de imagem válidos (JPG, PNG, WebP, AVIF).',
      zipReady: 'Arquivo ZIP baixado com sucesso!',
    },
  },

  fr: {
    dir: 'ltr',
    langName: 'Français',
    shortCode: 'FR',
    nav: {
      singleMode: 'Studio Solo',
      batchMode: 'Traitement par Lot',
      engineLabel: 'Moteur IA',
      privacyBadge: 'IA 100 % Locale et Confidentielle',
    },
    engines: {
      birefnet: { name: "BiRefNet Lite Local", badge: "Recommandé", desc: "Détourage local gratuit, modèle sous licence MIT. Téléchargement au premier usage ; les photos restent sur l’appareil." },
      rmbg: {
        name: 'RMBG-1.4 IA Locale',
        badge: 'Alternative',
        desc: 'Détourage haute précision des cheveux via Transformers.js dans votre navigateur',
      },
      imgly: {
        name: 'IMG.LY ISNet Local',
        badge: 'Sur Appareil',
        desc: 'Détourage neuronal 100 % local sans aucun envoi vers un serveur',
      },
      cloud: {
        name: 'ZeroGPU Cloud Ultra',
        badge: 'Cloud',
        desc: 'Espace Hugging Face ZeroGPU gratuit avec bascule locale automatique',
      },
    },
    hero: {
      pill: 'Zéro Serveur · Gratuit à Vie · Jusqu’en 4K',
      title: 'Suppression d’Arrière-Plan IA & Studio Photo Créatif',
      subtitle:
        'Un studio créatif complet directement dans votre navigateur : détourage IA 4K, traitement par lot, texte derrière le sujet et flou bokeh DSLR.',
      dropTitle: 'Glissez-déposez vos photos ici pour commencer',
      dropSub: '1 photo pour le Studio ou jusqu’à 50+ photos pour le détourage en lot',
      selectFiles: 'Choisir des Images',
      trySample: 'Essayer une Photo Démo',
      pasteHint: 'Ou collez depuis le presse-papiers avec Ctrl + V',
      supports: 'Prend en charge JPG, PNG, WebP, AVIF jusqu’en 4K',
    },
    progress: {
      firstRunNotice: 'Initialisation du moteur IA pour la première fois uniquement — mis en cache et gratuit à vie...',
      loadingRuntime: 'Chargement du moteur IA local sécurisé...',
      downloadingModel: 'Téléchargement du modèle neuronal',
      initializing: 'Démarrage du réseau neuronal (WASM)...',
      processing: 'Analyse des contours fins et détourage en cours...',
      fallbackNotice: 'Bascule automatique vers le moteur IA local de secours pour finaliser votre image...',
      cancel: 'Annuler',
    },
    studio: {
      tabs: {
        background: 'Fond & Bokeh',
        text: 'Texte Derrière',
        effects: 'Contour & Ombre',
        brush: 'Pinceau Magique',
        adjust: 'Couleurs & Format',
        export: 'Exporter',
      },
      toolbar: {
        compare: 'Avant / Après',
        uploadNew: 'Nouvelle Photo',
        reprocess: 'Redétourer',
        undo: 'Annuler',
        redo: 'Rétablir',
        resetView: 'Réinitialiser',
        before: 'Originale',
        after: 'Détourée',
      },
      background: {
        transparent: 'Transparent',
        solid: 'Couleur Unie',
        gradient: 'Dégradé',
        customImage: 'Image Perso',
        bokeh: 'Bokeh DSLR',
        presets: 'Préréglages E-Commerce',
        amazonWhite: 'Blanc Amazon',
        studioGray: 'Gris Studio',
        warmIvory: 'Ivoire Doux',
        obsidianDark: 'Sombre Pro',
        uploadBg: 'Importer un Arrière-Plan',
        bokehIntensity: 'Intensité du Flou (Bokeh)',
        bokehHint: 'Floute l’arrière-plan d’origine tout en gardant le sujet parfaitement net.',
      },
      text: {
        addLayer: 'Ajouter un Calque Texte',
        emptyState: 'Ajoutez du texte pour vos miniatures YouTube ou affiches et placez-le derrière le sujet en un clic.',
        content: 'Contenu du Texte',
        behindSubject: 'Derrière le Sujet',
        inFront: 'Devant le Sujet',
        font: 'Police',
        size: 'Taille',
        color: 'Couleur',
        outline: 'Couleur du Contour',
        outlineWidth: 'Épaisseur du Contour',
        shadow: 'Ombre du Texte',
        rotation: 'Rotation',
        dragHint: 'Faites glisser le texte directement sur le canevas',
        duplicate: 'Dupliquer',
        delete: 'Supprimer',
        defaultText: 'STUDIO PRO',
      },
      effects: {
        stickerTitle: 'Contour Sticker / YouTube',
        stickerDesc: 'Bordure lisse autour du sujet détouré pour vos vignettes',
        width: 'Épaisseur',
        color: 'Couleur',
        shadowTitle: 'Ombre de Studio Réaliste',
        shadowDesc: 'Ajoutez une profondeur douce derrière votre sujet',
        offsetX: 'Décalage X',
        offsetY: 'Décalage Y',
        softness: 'Flou',
        opacity: 'Opacité',
        subjectPosition: 'Position du Sujet',
        scale: 'Échelle',
        resetPosition: 'Centrer le Sujet',
      },
      brush: {
        title: 'Pinceau Magique Interactif',
        desc: 'Peignez directement sur l’image pour effacer des résidus ou restaurer des détails.',
        enable: 'Activer le Mode Pinceau',
        erase: 'Effacer',
        restore: 'Restaurer l’Original',
        size: 'Taille du Pinceau',
        softness: 'Dureté',
        resetMask: 'Réinitialiser le Masque IA',
        shortcutHint: 'Raccourcis : Ctrl+Z Annuler, Ctrl+Y Rétablir',
      },
      adjust: {
        targetSubject: 'Sujet',
        targetBg: 'Arrière-plan',
        brightness: 'Luminosité',
        contrast: 'Contraste',
        saturation: 'Saturation',
        warmth: 'Chaleur',
        resetAdjust: 'Réinitialiser les Couleurs',
        aspectTitle: 'Formats E-Commerce & Réseaux',
        presets: {
          original: 'Original',
          square: '1:1 Carré (Amazon)',
          youtube: '16:9 YouTube',
          reels: '9:16 Reels / TikTok',
          passport: '3,5×4,5 Passeport',
        },
      },
      export: {
        format: 'Format de Fichier',
        quality: 'Qualité',
        estimatedSize: 'Taille Estimée',
        dimensions: 'Dimensions Finales',
        downloadBtn: 'Télécharger en Haute Définition',
        copyClipboard: 'Copier l’Image',
        copied: 'Copié !',
      },
    },
    batch: {
      title: 'Studio de Détourage par Lot (Bulk)',
      subtitle: 'Traitez des dizaines de photos en séquence sans saturer la RAM, unifiez le fond et téléchargez en ZIP.',
      addMore: 'Ajouter des Images',
      startBatch: 'Lancer le Lot',
      processingQueue: 'Traitement en cours...',
      clearAll: 'Tout Effacer',
      downloadZip: 'Tout Télécharger (ZIP)',
      zipping: 'Création de l’archive ZIP...',
      globalSettings: 'Style Global du Lot',
      bgMode: 'Fond Unifié',
      aspectRatio: 'Format Cible',
      watermark: 'Filigrane Texte (Optionnel)',
      watermarkPlaceholder: 'Ex : @maboutique',
      format: 'Format',
      editInStudio: 'Éditer au Studio',
      downloadOne: 'Télécharger',
      queued: 'En attente',
      processing: 'Détourage...',
      done: 'Terminé',
      error: 'Erreur',
      emptyTitle: 'Aucune Image dans la File',
      emptyDesc: 'Glissez jusqu’à 50+ photos ici pour les détourer en masse et les exporter en ZIP',
      completedCount: 'terminées',
    },
    landing: {
      trustBadges: {
        private: '100 % Privé — Vos photos ne quittent jamais votre appareil',
        free: 'Gratuit à Vie — Aucun abonnement ni filigrane',
        hd: 'Export Pleine Résolution jusqu’en 4K',
        bulk: 'Traitement par Lot & Export ZIP en 1 Clic',
      },
      howTitle: 'Un Résultat Studio en Trois Étapes',
      steps: [
        {
          title: '1. Importez 1 ou 50+ Photos',
          desc: 'Glissez vos fichiers ou collez depuis le presse-papiers en JPG, PNG, WebP ou AVIF.',
        },
        {
          title: '2. Détourage Neuronal Triple Moteur',
          desc: 'Nos modèles locaux RMBG-1.4 et ISNet préservent les cheveux fins et chaque bord avec précision.',
        },
        {
          title: '3. Créez et Exportez',
          desc: 'Ajoutez du texte derrière le sujet, un contour YouTube, un flou bokeh DSLR ou téléchargez en ZIP.',
        },
      ],
      featuresTitle: 'Conçu pour les Créateurs, Designers et E-Commerçants',
      features: [
        {
          title: 'Texte Derrière le Sujet',
          desc: 'Créez des miniatures YouTube et affiches percutantes avec de vrais calques de profondeur.',
        },
        {
          title: 'Flou Bokeh Portrait DSLR',
          desc: 'Conservez votre décor réel avec un flou optique progressif derrière votre sujet net.',
        },
        {
          title: 'Pinceau Magique avec Historique',
          desc: 'Retouchez manuellement chaque détail du masque alpha avec Ctrl+Z illimité.',
        },
        {
          title: 'Recadrage E-Commerce en 1 Clic',
          desc: 'Adaptez instantanément vos visuels pour Amazon 1:1, YouTube 16:9, Reels 9:16 ou photo d’identité.',
        },
      ],
      faqTitle: 'Questions Fréquentes',
      faqs: [
        {
          q: 'Mes photos sont-elles envoyées sur un serveur ?',
          a: 'Avec les moteurs locaux par défaut (RMBG-1.4 et IMG.LY), 100 % de l’inférence IA s’exécute directement dans votre navigateur. Aucune image ne quitte votre appareil.',
        },
        {
          q: 'Pourquoi la première image prend-elle quelques secondes de plus ?',
          a: 'Lors de la toute première utilisation, le navigateur télécharge et met en cache le modèle IA localement. Tous les détourages suivants sont ultra rapides.',
        },
        {
          q: 'Combien d’images puis-je détourer en mode Lot ?',
          a: 'Jusqu’à 60 photos par lot, traitées séquentiellement pour protéger la mémoire RAM puis regroupées dans une seule archive ZIP.',
        },
        {
          q: 'Puis-je utiliser mes créations à des fins commerciales ?',
          a: 'Oui ! Vos images exportées vous appartiennent entièrement, en pleine définition et sans filigrane imposé.',
        },
      ],
      adLabel: 'Espace Sponsor / Annonce',
      footerRights: 'Tous droits réservés — Propulsé par l’IA WebAssembly locale dans le navigateur.',
    },
    toasts: {
      cutoutDone: 'Arrière-plan supprimé avec succès !',
      fallbackUsed: 'Moteur occupé — détourage terminé automatiquement via l’IA Locale.',
      invalidFile: 'Veuillez sélectionner des fichiers image valides (JPG, PNG, WebP, AVIF).',
      zipReady: 'Archive ZIP téléchargée avec succès !',
    },
  },
};
