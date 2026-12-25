import { Language, NavRoute, PaymentStatus } from '../types/portal';

export const LANGUAGE_OPTIONS: { code: Language; label: string; nativeLabel: string }[] = [
  { code: 'en', label: 'English', nativeLabel: 'English' },
  { code: 'am', label: 'Amharic', nativeLabel: 'አማርኛ' },
  { code: 'sid', label: 'Sidama', nativeLabel: 'Sidaamu Afoo' },
];

export interface TranslationDict {
  brandTitle: string;
  municipality: string;
  regionLabel: string;
  department: string;
  nav: Record<Exclude<NavRoute, 'citation-detail'>, string>;
  navGroups: {
    operations: string;
    reference: string;
    services: string;
  };
  actions: {
    issueCitation: string;
    telebirrSim: string;
    exportCsv: string;
    exportExcel: string;
    applyFilters: string;
    reset: string;
    backToCitations: string;
    printChargeSheet: string;
    signIn: string;
    signOut: string;
    payNow: string;
    viewDetails: string;
    delete: string;
    cancel: string;
    save: string;
    confirm: string;
  };
  kpi: {
    collectedRevenue: string;
    gracePeriod: string;
    overdueDelinquent: string;
    collectionRate: string;
    averageFine: string;
  };
  timeframes: {
    today: string;
    week: string;
    month: string;
    year: string;
    all: string;
  };
  statuses: Record<PaymentStatus, string>;
  login: {
    heading: string;
    subheading: string;
    email: string;
    password: string;
    forgotPassword: string;
    demoAccessTitle: string;
    portalTitle: string;
    portalSubtitle: string;
  };
}

export const TRANSLATIONS: Record<Language, TranslationDict> = {
  en: {
    brandTitle: 'Hawassa Traffic',
    municipality: 'Hawassa City Administration',
    regionLabel: 'Sidama National Regional State',
    department: 'Transport & Road Safety Department',
    nav: {
      dashboard: 'Dashboard',
      citations: 'Citations',
      drivers: 'Driver Profiles',
      catalogs: 'Violation Catalogs',
      categories: 'Road User Categories',
      matrix: 'Violation Matrix',
      telebirr: 'Telebirr Simulator',
      helpdesk: 'Help Desk',
      cases: 'Cases',
      calendar: 'Calendar',
      news: 'News',
    },
    navGroups: {
      operations: 'Operations',
      reference: 'Statutory Reference',
      services: 'Support & Public',
    },
    actions: {
      issueCitation: 'Issue citation',
      telebirrSim: 'Telebirr simulator',
      exportCsv: 'Export CSV',
      exportExcel: 'Export Excel',
      applyFilters: 'Apply filters',
      reset: 'Reset',
      backToCitations: 'Back to citations',
      printChargeSheet: 'Print charge sheet',
      signIn: 'Sign in',
      signOut: 'Log out',
      payNow: 'Pay via Telebirr',
      viewDetails: 'View charge sheet',
      delete: 'Delete',
      cancel: 'Cancel',
      save: 'Save',
      confirm: 'Confirm',
    },
    kpi: {
      collectedRevenue: 'Collected revenue',
      gracePeriod: 'Grace period (10 days)',
      overdueDelinquent: 'Overdue balance',
      collectionRate: 'Collection rate',
      averageFine: 'Average fine',
    },
    timeframes: {
      today: 'Today',
      week: 'This week',
      month: 'This month',
      year: 'This year',
      all: 'All time',
    },
    statuses: {
      paid: 'Paid',
      grace: 'Grace period',
      overdue: 'Overdue',
      contested: 'Contested',
    },
    login: {
      heading: 'Welcome back',
      subheading: 'Sign in to access the Hawassa traffic enforcement ledger and payment reconciliation tools.',
      email: 'Email address',
      password: 'Password',
      forgotPassword: 'Forgot password?',
      demoAccessTitle: 'Quick demo sign-in',
      portalTitle: 'Traffic Penalty & Enforcement Portal',
      portalSubtitle: 'Official municipal citation recording, FDRE Proclamation 1274/2022 & Regulation 557/2024 fine calculations, and direct Telebirr / CBE settlement.',
    },
  },
  am: {
    brandTitle: 'ሀዋሳ ትራፊክ',
    municipality: 'የሐዋሳ ከተማ አስተዳደር',
    regionLabel: 'የሲዳማ ብሔራዊ ክልላዊ መንግሥት',
    department: 'ትራንስፖርትና መንገድ ደህንነት መምሪያ',
    nav: {
      dashboard: 'ዳሽቦርድ',
      citations: 'ቅጣቶች',
      drivers: 'የአሽከርካሪዎች መረጃ',
      catalogs: 'የጥፋት ዝርዝር',
      categories: 'የመንገድ ተጠቃሚ ምድቦች',
      matrix: 'የቅጣት ሰንጠረዥ',
      telebirr: 'ቴሌብር ሲሙሌተር',
      helpdesk: 'የእርዳታ ማዕከል',
      cases: 'ቅሬታዎች',
      calendar: 'ቀን መቁጠሪያ',
      news: 'ማስታወቂያዎች',
    },
    navGroups: {
      operations: 'የዕለት ተዕለት ሥራ',
      reference: 'ሕጋዊ መመሪያ',
      services: 'ድጋፍና መረጃ',
    },
    actions: {
      issueCitation: 'አዲስ ቅጣት መዝግብ',
      telebirrSim: 'ቴሌብር ክፍያ ሙከራ',
      exportCsv: 'CSV አውርድ',
      exportExcel: 'Excel አውርድ',
      applyFilters: 'አጣራ',
      reset: 'ዳግም አስጀምር',
      backToCitations: 'ወደ ቅጣቶች ተመለስ',
      printChargeSheet: 'የክስ ወረቀት አትም',
      signIn: 'ግባ',
      signOut: 'ውጣ',
      payNow: 'በቴሌብር ክፈል',
      viewDetails: 'ዝርዝር ይመልከቱ',
      delete: 'ሰርዝ',
      cancel: 'ይቅር',
      save: 'አስቀምጥ',
      confirm: 'አረጋግጥ',
    },
    kpi: {
      collectedRevenue: 'የተሰበሰበ ገቢ',
      gracePeriod: 'የምሕረት ጊዜ (10 ቀን)',
      overdueDelinquent: 'ጊዜው ያለፈበት',
      collectionRate: 'የአሰባሰብ ምጣኔ',
      averageFine: 'አማካይ ቅጣት',
    },
    timeframes: {
      today: 'ዛሬ',
      week: 'በዚህ ሳምንት',
      month: 'በዚህ ወር',
      year: 'በዚህ ዓመት',
      all: 'ሁሉም ጊዜ',
    },
    statuses: {
      paid: 'ተከፍሏል',
      grace: 'በምሕረት ጊዜ',
      overdue: 'ጊዜው ያለፈበት',
      contested: 'በቅሬታ ላይ',
    },
    login: {
      heading: 'እንኳን ደህና መጡ',
      subheading: 'የሐዋሳ ትራፊክ ቅጣት መመዝገቢያና የክፍያ ማስታረቂያ ሥርዓት ለመግባት መለያዎን ያስገቡ።',
      email: 'ኢሜይል',
      password: 'የይለፍ ቃል',
      forgotPassword: 'የይለፍ ቃል ረስተዋል?',
      demoAccessTitle: 'ፈጣን የሙከራ መግቢያ',
      portalTitle: 'የትራፊክ ቅጣትና ቁጥጥር ፖርታል',
      portalSubtitle: 'ይፋዊ የከተማ ትራፊክ ቅጣት ምዝገባ፣ በአዋጅ 1274/2022 እና ደንብ 557/2024 መሰረት ቀጥተኛ የቴሌብር እና ሲቢኢ ብር ክፍያ።',
    },
  },
  sid: {
    brandTitle: 'Hawaasi Tiraafike',
    municipality: 'Hawaasi Quchumi Gashshooti',
    regionLabel: 'Sidaamu Dagoomi Qoqqowi Mootimma',
    department: 'Hodhishshunna Doogote Keere Biiro',
    nav: {
      dashboard: 'Daashboorde',
      citations: 'Qixxaawo',
      drivers: 'Kaaʼlaano Mashalaqqe',
      catalogs: 'Soʼrote Dirto',
      categories: 'Doogo Horonsiraano',
      matrix: 'Qixxaawote Gaamo',
      telebirr: 'Telebirr Simulator',
      helpdesk: 'Kaaʼlote Minira',
      cases: 'Hajajote Daga',
      calendar: 'Barrisso',
      news: 'Duduwu',
    },
    navGroups: {
      operations: 'Looqqo',
      reference: 'Seeru Biddatenni',
      services: 'Kaaʼlonna Duduwu',
    },
    actions: {
      issueCitation: 'Haaro qixxaawo',
      telebirrSim: 'Telebirr kaffaltine',
      exportCsv: 'CSV soyi',
      exportExcel: 'Excel soyi',
      applyFilters: 'Meessi',
      reset: 'Qoli',
      backToCitations: 'Qixxaawora qoli',
      printChargeSheet: 'Qixxaawote woraqata attami',
      signIn: 'Eʼi',
      signOut: 'Fuli',
      payNow: 'Telebirr-nni kaffali',
      viewDetails: 'Tirre laʼi',
      delete: 'Huni',
      cancel: 'Aguri',
      save: 'Suuqi',
      confirm: 'Buuxi',
    },
    kpi: {
      collectedRevenue: 'Gambo woxe',
      gracePeriod: 'Maaro barra (10)',
      overdueDelinquent: 'Saʼino qixxaawo',
      collectionRate: 'Gambo bikka',
      averageFine: 'Mereerima qixxaawo',
    },
    timeframes: {
      today: 'Techo',
      week: 'Tenne lamalara',
      month: 'Konni aganira',
      year: 'Konni dirira',
      all: 'Baalanka yanna',
    },
    statuses: {
      paid: 'Kaffalino',
      grace: 'Maaro yanna',
      overdue: 'Saʼino',
      contested: 'Hajajote aana',
    },
    login: {
      heading: 'Keere dagginoonni',
      subheading: 'Hawaasi tiraafike qixxaawote poortaalera eʼate emailinna passworde worte.',
      email: 'Email',
      password: 'Password',
      forgotPassword: 'Password hawittinoni?',
      demoAccessTitle: 'Mude eʼate dooro',
      portalTitle: 'Tiraafike Qixxaawonna Kaffaltote Poortaale',
      portalSubtitle: 'Hawaasi quchumi qixxaawo maareekko, Seeru 1274/2022 bikkinni shallagonna Telebirr/CBE kaffalto.',
    },
  },
};
