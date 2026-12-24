import type { ChecklistDefaultItem } from "./catalog";

export const DEFAULT_DAILY_CHECKLIST: readonly ChecklistDefaultItem[] = [
  {
    key: "daily-repeatable-quests",
    legacyNameEn: "Daily repeatable quests",
    name: {
      en: "Daily repeatable quests",
      fr: "Quêtes répétables quotidiennes",
      de: "Tägliche wiederholbare Aufträge",
      ja: "デイリークエスト",
    },
  },
  {
    key: "daily-hunt-marks",
    legacyNameEn: "Daily Hunt marks",
    name: {
      en: "Daily Hunt marks",
      fr: "Contrats de chasse quotidiens",
      de: "Tägliche Hohe Jagd",
      ja: "デイリーモブハント",
    },
  },
  {
    key: "daily-squadron-missions",
    legacyNameEn: "Squadron missions",
    name: {
      en: "Squadron missions",
      fr: "Missions d'escouade",
      de: "Kommando-Einsätze",
      ja: "冒険者小隊任務",
    },
  },
  {
    key: "daily-gc-turn-ins",
    legacyNameEn: "Grand Company turn-ins",
    name: {
      en: "Grand Company turn-ins",
      fr: "Livraisons de Grande compagnie",
      de: "Liefereinsätze der Staatlichen Gesellschaft",
      ja: "グランドカンパニー調達任務",
    },
  },
  {
    key: "daily-fc-voyages",
    legacyNameEn: "Free Company voyages",
    name: {
      en: "Free Company voyages",
      fr: "Expéditions de Compagnie libre",
      de: "Freie Gesellschaft Erkundungen",
      ja: "カンパニークラフト探索",
    },
  },
  {
    key: "daily-retainer-ventures",
    legacyNameEn: "Retainer ventures",
    name: {
      en: "Retainer ventures",
      fr: "Tâches de servant",
      de: "Gehilfen-Unternehmungen",
      ja: "リテイナーベンチャー",
    },
  },
  {
    key: "daily-housing-gardening",
    legacyNameEn: "Housing gardening",
    name: {
      en: "Housing gardening",
      fr: "Jardinage",
      de: "Unterkunfts-Gärten",
      ja: "ハウジング栽培",
    },
  },
  {
    key: "daily-tribal-quests",
    legacyNameEn: "Tribal quests",
    name: {
      en: "Allied Society quests",
      fr: "Quêtes de sociétés alliées",
      de: "Stammesvölker-Aufträge",
      ja: "友好部族クエスト",
    },
  },
  {
    key: "daily-treasure-map",
    legacyNameEn: "Treasure map allowance",
    name: {
      en: "Treasure map allowance",
      fr: "Carte au trésor quotidienne",
      de: "Vergilbte Lederkarten-Funde",
      ja: "宝の地図の採集",
    },
  },
  {
    key: "daily-leve-allowance",
    legacyNameEn: "Leve allowance",
    name: {
      en: "Leve allowance",
      fr: "Autorisations de mandats",
      de: "Freibrief-Vollmachten",
      ja: "リーヴ受注権",
    },
  },
  {
    key: "daily-duty-roulettes",
    legacyNameEn: "Duty roulettes",
    name: {
      en: "Duty roulettes",
      fr: "Missions aléatoires",
      de: "Zufallsinhalte",
      ja: "コンテンツルーレット",
    },
  },
  {
    key: "daily-mini-cactpot",
    legacyNameEn: "Mini Cactpot",
    name: {
      en: "Mini Cactpot",
      fr: "Mini Cactpot",
      de: "Mini-Glückskaktor",
      ja: "ミニ・くじテンダー",
    },
  },
  {
    key: "daily-island-sanctuary",
    legacyNameEn: "Island Sanctuary dailies",
    name: {
      en: "Island Sanctuary dailies",
      fr: "Tâches quotidiennes de la Félicité insulaire",
      de: "Tägliche Inselparadies-Aufträge",
      ja: "無人島開拓デイリー",
    },
  },
];

export const DEFAULT_WEEKLY_CHECKLIST: readonly ChecklistDefaultItem[] = [
  {
    key: "weekly-repeatable-quests",
    legacyNameEn: "Weekly repeatable quests",
    name: {
      en: "Weekly repeatable quests",
      fr: "Quêtes répétables hebdomadaires",
      de: "Wöchentliche wiederholbare Aufträge",
      ja: "ウィークリークエスト",
    },
  },
  {
    key: "weekly-hunt-marks",
    legacyNameEn: "Weekly Hunt marks",
    name: {
      en: "Weekly Hunt marks",
      fr: "Contrats de chasse hebdomadaires",
      de: "Wöchentliche Hohe Jagd",
      ja: "リスキーモブ手配書",
    },
  },
  {
    key: "weekly-squadron-priority",
    legacyNameEn: "Squadron priority mission",
    name: {
      en: "Squadron priority mission",
      fr: "Mission prioritaire d'escouade",
      de: "Kommando-Riskante Einsätze",
      ja: "冒険者小隊の重要任務",
    },
  },
  {
    key: "weekly-challenge-logs",
    legacyNameEn: "Challenge logs",
    name: {
      en: "Challenge logs",
      fr: "Carnet d'objectifs",
      de: "Aktuelle Agenda",
      ja: "攻略手帳",
    },
  },
  {
    key: "weekly-custom-delivery",
    legacyNameEn: "Custom delivery",
    name: {
      en: "Custom deliveries",
      fr: "Livraisons spéciales",
      de: "Wunschlieferungen",
      ja: "お得意様取引",
    },
  },
  {
    key: "weekly-wondrous-tails",
    legacyNameEn: "Wondrous Tails",
    name: {
      en: "Wondrous Tails",
      fr: "Aventures imaginaires",
      de: "Khloes Abenteueralbum",
      ja: "クロの空想帳",
    },
  },
  {
    key: "weekly-normal-raid-lockout",
    legacyNameEn: "Normal raid lockout",
    name: {
      en: "Normal raid lockout",
      fr: "Récompenses de raid normal",
      de: "Normale Raid-Vergütungen",
      ja: "ノーマルレイド週制限",
    },
  },
  {
    key: "weekly-savage-raid-lockout",
    legacyNameEn: "Savage raid lockout",
    name: {
      en: "Savage raid lockout",
      fr: "Récompenses de raid sadique",
      de: "Epische Raid-Vergütungen",
      ja: "零式レイド週制限",
    },
  },
  {
    key: "weekly-alliance-raid-lockout",
    legacyNameEn: "Alliance raid lockout",
    name: {
      en: "Alliance raid lockout",
      fr: "Récompenses de raid en alliance",
      de: "Allianz-Raid-Vergütungen",
      ja: "アライアンスレイド週制限",
    },
  },
  {
    key: "weekly-faux-hollows",
    legacyNameEn: "Faux Hollows",
    name: {
      en: "Faux Hollows",
      fr: "Touché-tourné",
      de: "Traumtafel",
      ja: "幻の葉・ソーチョーの幻想盤",
    },
  },
  {
    key: "weekly-tomestone-cap",
    legacyNameEn: "Tomestone cap",
    name: {
      en: "Tomestone cap",
      fr: "Limite de mémoquartz allagois",
      de: "Limit der Allagischen Steine",
      ja: "アラガントームストーン週制限",
    },
  },
  {
    key: "weekly-doman-enclave",
    legacyNameEn: "Doman Enclave donation",
    name: {
      en: "Doman Enclave donation",
      fr: "Dons au quartier enclavé de Doma",
      de: "Domanische Enklave Spenden",
      ja: "ドマ町人地復興寄付",
    },
  },
  {
    key: "weekly-masked-carnivale",
    legacyNameEn: "Masked Carnivale targets",
    name: {
      en: "Masked Carnivale targets",
      fr: "Cibles de la Grande Mascarade",
      de: "Große Maskerade Ziele",
      ja: "マスクカーニバル・ウィークリーターゲット",
    },
  },
  {
    key: "weekly-blue-mage-log",
    legacyNameEn: "Blue Mage Log",
    name: {
      en: "Blue Mage Log",
      fr: "Carnets de mage bleu",
      de: "Journal des Blaumagiers",
      ja: "青魔道士ログ",
    },
  },
  {
    key: "weekly-gold-saucer-tournaments",
    legacyNameEn: "Gold Saucer tournaments",
    name: {
      en: "Gold Saucer tournaments",
      fr: "Tournois du Gold Saucer",
      de: "Gold Saucer-Turniere",
      ja: "ゴールドソーサー大会",
    },
  },
  {
    key: "weekly-fashion-report",
    legacyNameEn: "Fashion Report",
    name: {
      en: "Fashion Report",
      fr: "Revue de mode",
      de: "Kleiderkritik",
      ja: "ファッションチェック",
    },
  },
  {
    key: "weekly-jumbo-cactpot",
    legacyNameEn: "Jumbo Cactpot",
    name: {
      en: "Jumbo Cactpot",
      fr: "Méga Cactpot",
      de: "Jumbo-Glückskaktor",
      ja: "ジャンボ・くじテンダー",
    },
  },
  {
    key: "weekly-island-sanctuary",
    legacyNameEn: "Island Sanctuary weeklies",
    name: {
      en: "Island Sanctuary weeklies",
      fr: "Tâches hebdomadaires de la Félicité insulaire",
      de: "Wöchentliche Inselparadies-Aufträge",
      ja: "無人島開拓ウィークリー",
    },
  },
];

export const DEFAULT_CHECKLISTS_BY_KIND = {
  daily: DEFAULT_DAILY_CHECKLIST,
  weekly: DEFAULT_WEEKLY_CHECKLIST,
} as const;
