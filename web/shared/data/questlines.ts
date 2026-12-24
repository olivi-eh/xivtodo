import type { DutyEntry, DutyGroupRef } from "./catalog";

export type QuestlineCategoryKey =
  | "mainStoryQuest"
  | "sideStoryQuests"
  | "dutiesQuests"
  | "beastTribeQuests"
  | "alliedBeastTribeQuests"
  | "customDeliveryQuests"
  | "combatJobQuests"
  | "gathererJobQuests"
  | "crafterJobQuests"
  | "shbRoleQuests"
  | "ewRoleQuests"
  | "dtRoleQuests"
  | "relicQuests"
  | "crystallineMeanQuests"
  | "studiumDeliveryQuests"
  | "wachumeqimeqiDeliveryQuests";

export interface QuestlineSectionLayout {
  id: string;
  titleKey: string;
  columns: ReadonlyArray<ReadonlyArray<DutyGroupRef<QuestlineCategoryKey>>>;
  profileGroups: ReadonlyArray<DutyGroupRef<QuestlineCategoryKey>>;
}

export const QUESTLINE_CATEGORIES: Record<QuestlineCategoryKey, readonly DutyEntry[]> = {
  "mainStoryQuest": [
    {
      "uuid": 500,
      "name": {
        "en": "A Realm Reborn",
        "ja": "新生エオルゼア"
      },
      "achievementId": 788,
      "isMsq": true,
      "bold": true
    },
    {
      "uuid": 501,
      "name": {
        "en": "A Realm Awoken"
      },
      "achievementId": 898,
      "expansion": "2x"
    },
    {
      "uuid": 502,
      "name": {
        "en": "Through the Maelstrom"
      },
      "achievementId": 899,
      "expansion": "2x"
    },
    {
      "uuid": 503,
      "name": {
        "en": "Defenders of Eorzea"
      },
      "achievementId": 1001,
      "expansion": "2x"
    },
    {
      "uuid": 504,
      "name": {
        "en": "Dreams of Ice"
      },
      "achievementId": 1029,
      "expansion": "2x"
    },
    {
      "uuid": 505,
      "name": {
        "en": "Before the Fall - Part I"
      },
      "minAchievementId": 1029,
      "maxAchievementOneOf": [
        1129
      ],
      "expansion": "2x"
    },
    {
      "uuid": 506,
      "name": {
        "en": "Before the Fall - Part II"
      },
      "achievementId": 1129,
      "expansion": "2x"
    },
    {
      "uuid": 507,
      "name": {
        "en": "Heavensward",
        "ja": "蒼天のイシュガルド"
      },
      "achievementId": 1139,
      "isMsq": true,
      "bold": true
    },
    {
      "uuid": 508,
      "name": {
        "en": "As Goes Light, So Goes Darkness"
      },
      "achievementId": 1387,
      "expansion": "3x"
    },
    {
      "uuid": 509,
      "name": {
        "en": "The Gears of Change"
      },
      "achievementId": 1493,
      "expansion": "3x"
    },
    {
      "uuid": 510,
      "name": {
        "en": "Revenge of the Horde"
      },
      "achievementId": 1594,
      "expansion": "3x"
    },
    {
      "uuid": 511,
      "name": {
        "en": "Soul Surrender"
      },
      "achievementId": 1630,
      "expansion": "3x"
    },
    {
      "uuid": 512,
      "name": {
        "en": "The Far Edge of Fate - Part I"
      },
      "achievementId": 1690,
      "expansion": "3x"
    },
    {
      "uuid": 513,
      "name": {
        "en": "The Far Edge of Fate - Part II"
      },
      "achievementId": 1691,
      "expansion": "3x"
    },
    {
      "uuid": 514,
      "name": {
        "en": "Stormblood",
        "ja": "紅蓮のリベレーター"
      },
      "achievementId": 1794,
      "isMsq": true,
      "bold": true
    },
    {
      "uuid": 515,
      "name": {
        "en": "The Legend Returns"
      },
      "achievementId": 1990,
      "expansion": "4x"
    },
    {
      "uuid": 516,
      "name": {
        "en": "Rise of a New Sun"
      },
      "achievementId": 2013,
      "expansion": "4x"
    },
    {
      "uuid": 517,
      "name": {
        "en": "Under the Moonlight"
      },
      "achievementId": 2098,
      "expansion": "4x"
    },
    {
      "uuid": 518,
      "name": {
        "en": "Prelude in Violet"
      },
      "achievementId": 2124,
      "expansion": "4x"
    },
    {
      "uuid": 519,
      "name": {
        "en": "A Requiem for Heroes - Part I"
      },
      "achievementId": 2160,
      "expansion": "4x"
    },
    {
      "uuid": 520,
      "name": {
        "en": "A Requiem for Heroes - Part II"
      },
      "achievementId": 2233,
      "expansion": "4x"
    },
    {
      "uuid": 521,
      "name": {
        "en": "Shadowbringers",
        "ja": "漆黒のヴィランズ"
      },
      "achievementId": 2298,
      "isMsq": true,
      "bold": true
    },
    {
      "uuid": 522,
      "name": {
        "en": "Vows of Virtue, Deeds of Cruelty"
      },
      "achievementId": 2424,
      "expansion": "5x"
    },
    {
      "uuid": 523,
      "name": {
        "en": "Echoes of a Fallen Star"
      },
      "achievementId": 2587,
      "expansion": "5x"
    },
    {
      "uuid": 524,
      "name": {
        "en": "Reflections in Crystal"
      },
      "achievementId": 2642,
      "expansion": "5x"
    },
    {
      "uuid": 525,
      "name": {
        "en": "Futures Rewritten"
      },
      "achievementId": 2714,
      "expansion": "5x"
    },
    {
      "uuid": 526,
      "name": {
        "en": "Death Unto Dawn - Part I"
      },
      "achievementId": 2850,
      "expansion": "5x"
    },
    {
      "uuid": 527,
      "name": {
        "en": "Death Unto Dawn - Part II"
      },
      "achievementId": 2851,
      "expansion": "5x"
    },
    {
      "uuid": 528,
      "name": {
        "en": "Endwalker",
        "ja": "暁月のフィナーレ"
      },
      "achievementId": 2958,
      "isMsq": true,
      "bold": true
    },
    {
      "uuid": 529,
      "name": {
        "en": "Newfound Adventure"
      },
      "achievementId": 3075,
      "expansion": "6x"
    },
    {
      "uuid": 645,
      "name": {
        "en": "Buried Memory"
      },
      "achievementId": 3105,
      "expansion": "6x"
    },
    {
      "uuid": 654,
      "name": {
        "en": "Gods Revel, Lands Tremble"
      },
      "achievementId": 3157,
      "expansion": "6x"
    },
    {
      "uuid": 662,
      "name": {
        "en": "The Dark Throne"
      },
      "achievementId": 3244,
      "expansion": "6x"
    },
    {
      "uuid": 670,
      "name": {
        "en": "Growing Light - Part I"
      },
      "achievementId": 3413,
      "expansion": "6x"
    },
    {
      "uuid": 674,
      "name": {
        "en": "Growing Light - Part II"
      },
      "achievementId": 3414,
      "expansion": "6x"
    },
    {
      "uuid": 679,
      "name": {
        "en": "Dawntrail",
        "ja": "黄金のレガシー"
      },
      "achievementId": 3496,
      "isMsq": true,
      "bold": true
    },
    {
      "uuid": 693,
      "name": {
        "en": "Crossroads"
      },
      "achievementId": 3607,
      "expansion": "7x"
    },
    {
      "uuid": 700,
      "name": {
        "en": "Seekers of Eternity"
      },
      "achievementId": 3633,
      "expansion": "7x"
    },
    {
      "uuid": 707,
      "name": {
        "en": "The Promise of Tomorrow"
      },
      "achievementId": 3773,
      "expansion": "7x"
    },
    {
      "uuid": 713,
      "name": {
        "en": "Into the Mist"
      },
      "achievementId": 3863,
      "expansion": "7x"
    },
    {
      "uuid": 716,
      "name": {
        "en": "Trail to the Heavens - Part I"
      },
      "achievementId": 3942,
      "expansion": "7x"
    },
    {
      "uuid": 724,
      "name": {
        "en": "Trail to the Heavens - Part II"
      },
      "achievementId": 3943,
      "expansion": "7x"
    }
  ],
  "sideStoryQuests": [
    {
      "uuid": 530,
      "name": {
        "en": "Hildibrand"
      },
      "achievementId": 1061,
      "expansion": "2x"
    },
    {
      "uuid": 531,
      "name": {
        "en": "Delivery Moogle"
      },
      "achievementId": 1130,
      "expansion": "2x"
    },
    {
      "uuid": 532,
      "name": {
        "en": "Winebaud's Riddles"
      },
      "achievementId": 1005,
      "expansion": "2x"
    },
    {
      "uuid": 669,
      "name": {
        "en": "Tales from the Calamity"
      },
      "achievementId": 3282,
      "expansion": "2x"
    },
    {
      "uuid": 533,
      "name": {
        "en": "Further Hildibrand Adventures"
      },
      "achievementId": 1693,
      "expansion": "3x"
    },
    {
      "uuid": 534,
      "name": {
        "en": "Scholasticate"
      },
      "achievementId": 1692,
      "expansion": "3x"
    },
    {
      "uuid": 535,
      "name": {
        "en": "Tales of the Dragonsong War"
      },
      "achievementId": 1595,
      "expansion": "3x"
    },
    {
      "uuid": 536,
      "name": {
        "en": "Ishgardian Restoration"
      },
      "achievementId": 2818,
      "expansion": "3x"
    },
    {
      "uuid": 537,
      "name": {
        "en": "Even Further Hildibrand Adventures"
      },
      "achievementId": 2234,
      "expansion": "4x"
    },
    {
      "uuid": 538,
      "name": {
        "en": "Doman Adventurers' Guild"
      },
      "minAchievementId": 1794,
      "maxAchievementOneOf": [
        2080
      ],
      "expansion": "4x"
    },
    {
      "uuid": 539,
      "name": {
        "en": "Doman Reconstruction"
      },
      "achievementId": 2131,
      "expansion": "4x"
    },
    {
      "uuid": 648,
      "name": {
        "en": "Tales from the Shadows"
      },
      "minAchievementId": 2424,
      "expansion": "5x"
    },
    {
      "uuid": 675,
      "name": {
        "en": "Somehow Further Hildibrand Adventures"
      },
      "achievementId": 3415,
      "expansion": "6x"
    },
    {
      "uuid": 676,
      "name": {
        "en": "Tataru’s Grand Endeavor"
      },
      "achievementId": 3410,
      "expansion": "6x"
    },
    {
      "uuid": 542,
      "name": {
        "en": "Omega: Beyond the Rift"
      },
      "minAchievementId": 2958,
      "expansion": "6x"
    },
    {
      "uuid": 656,
      "name": {
        "en": "Tales of Newfound Adventure"
      },
      "minAchievementId": 3105,
      "expansion": "6x"
    },
    {
      "uuid": 721,
      "name": {
        "en": "Inconceivably Further Hildibrand Adventures"
      },
      "achievementId": 3941,
      "expansion": "7x"
    }
  ],
  "dutiesQuests": [
    {
      "uuid": 543,
      "name": {
        "en": "The Coils of Bahamut"
      },
      "achievementId": 1030,
      "expansion": "2x"
    },
    {
      "uuid": 544,
      "name": {
        "en": "Crystal Tower"
      },
      "achievementId": 1060,
      "expansion": "2x"
    },
    {
      "uuid": 545,
      "name": {
        "en": "Primals"
      },
      "minAchievementId": 788,
      "maxAchievementAllOf": [
        1064,
        855,
        856,
        857,
        893,
        894,
        1045
      ],
      "expansion": "2x"
    },
    {
      "uuid": 546,
      "name": {
        "en": "Alexander"
      },
      "achievementId": 1629,
      "expansion": "3x"
    },
    {
      "uuid": 547,
      "name": {
        "en": "Shadow of Mhach"
      },
      "achievementId": 1689,
      "expansion": "3x"
    },
    {
      "uuid": 548,
      "name": {
        "en": "The Warring Triad"
      },
      "minAchievementId": 1139,
      "maxAchievementOneOf": [
        1685
      ],
      "expansion": "3x"
    },
    {
      "uuid": 549,
      "name": {
        "en": "Omega"
      },
      "minAchievementId": 1794,
      "maxAchievementOneOf": [
        2118,
        2121
      ],
      "expansion": "4x"
    },
    {
      "uuid": 550,
      "name": {
        "en": "Return to Ivalice"
      },
      "achievementId": 2243,
      "expansion": "4x"
    },
    {
      "uuid": 551,
      "name": {
        "en": "The Four Lords"
      },
      "minAchievementId": 2057,
      "maxAchievementOneOf": [
        2165
      ],
      "expansion": "4x"
    },
    {
      "uuid": 552,
      "name": {
        "en": "The Forbidden Land, Eureka"
      },
      "achievementId": 2231,
      "expansion": "4x"
    },
    {
      "uuid": 553,
      "name": {
        "en": "Eden"
      },
      "minAchievementId": 2298,
      "maxAchievementOneOf": [
        2719,
        2722
      ],
      "expansion": "5x"
    },
    {
      "uuid": 554,
      "name": {
        "en": "YoRHa: Dark Apocalypse"
      },
      "achievementId": 2852,
      "expansion": "5x"
    },
    {
      "uuid": 555,
      "name": {
        "en": "The Sorrow of Werlyt"
      },
      "achievementId": 2887,
      "expansion": "5x"
    },
    {
      "uuid": 556,
      "name": {
        "en": "Save the Queen: Blades of Gunnhildr"
      },
      "achievementId": 2884,
      "expansion": "5x"
    },
    {
      "uuid": 663,
      "name": {
        "en": "Pandæmonium"
      },
      "achievementId": 3247,
      "expansion": "6x"
    },
    {
      "uuid": 671,
      "name": {
        "en": "Myths of the Realm"
      },
      "achievementId": 3408,
      "expansion": "6x"
    },
    {
      "uuid": 714,
      "name": {
        "en": "The Arcadion"
      },
      "achievementId": 3864,
      "expansion": "7x"
    },
    {
      "uuid": 717,
      "name": {
        "en": "Echoes of Vana'diel"
      },
      "achievementId": 3940,
      "expansion": "7x"
    },
    {
      "uuid": 722,
      "name": {
        "en": "Occult Crescent"
      },
      "achievementId": 3937,
      "expansion": "7x"
    }
  ],
  "beastTribeQuests": [
    {
      "uuid": 564,
      "name": {
        "en": "Amalj'aa"
      },
      "achievementId": 866
    },
    {
      "uuid": 565,
      "name": {
        "en": "Sylphs"
      },
      "achievementId": 870
    },
    {
      "uuid": 566,
      "name": {
        "en": "Kobolds"
      },
      "achievementId": 907
    },
    {
      "uuid": 567,
      "name": {
        "en": "Sahagin"
      },
      "achievementId": 911
    },
    {
      "uuid": 568,
      "name": {
        "en": "Ixal"
      },
      "achievementId": 1025
    },
    {
      "uuid": 569,
      "name": {
        "en": "Vanu Vanu"
      },
      "achievementId": 1398,
      "expansion": "3x"
    },
    {
      "uuid": 570,
      "name": {
        "en": "Vath"
      },
      "achievementId": 1498,
      "expansion": "3x"
    },
    {
      "uuid": 571,
      "name": {
        "en": "Moogles"
      },
      "achievementId": 1621,
      "expansion": "3x"
    },
    {
      "uuid": 572,
      "name": {
        "en": "Kojin"
      },
      "achievementId": 2000,
      "expansion": "4x"
    },
    {
      "uuid": 573,
      "name": {
        "en": "Ananta"
      },
      "achievementId": 2017,
      "expansion": "4x"
    },
    {
      "uuid": 574,
      "name": {
        "en": "Namazu"
      },
      "achievementId": 2102,
      "expansion": "4x"
    },
    {
      "uuid": 575,
      "name": {
        "en": "Pixies"
      },
      "achievementId": 2439,
      "expansion": "5x"
    },
    {
      "uuid": 576,
      "name": {
        "en": "Qitari"
      },
      "achievementId": 2600,
      "expansion": "5x"
    },
    {
      "uuid": 577,
      "name": {
        "en": "Dwarves"
      },
      "achievementId": 2641,
      "expansion": "5x"
    },
    {
      "uuid": 578,
      "name": {
        "en": "Arkasodara"
      },
      "achievementId": 3058,
      "expansion": "6x"
    },
    {
      "uuid": 651,
      "name": {
        "en": "Omicrons"
      },
      "achievementId": 3126,
      "expansion": "6x"
    },
    {
      "uuid": 661,
      "name": {
        "en": "Loporrit"
      },
      "achievementId": 3191,
      "expansion": "6x"
    },
    {
      "uuid": 695,
      "name": {
        "en": "Pelupelu"
      },
      "achievementId": 3591,
      "expansion": "7x"
    },
    {
      "uuid": 705,
      "name": {
        "en": "Mamool Ja"
      },
      "achievementId": 3624,
      "expansion": "7x"
    },
    {
      "uuid": 712,
      "name": {
        "en": "Yok Huy"
      },
      "achievementId": 3777,
      "expansion": "7x"
    }
  ],
  "alliedBeastTribeQuests": [
    {
      "uuid": 579,
      "name": {
        "en": "A Realm Reborn Allied Society Quests"
      },
      "achievementId": 1026,
      "expansion": "2x"
    },
    {
      "uuid": 580,
      "name": {
        "en": "Heavensward Allied Society Quests"
      },
      "achievementId": 1627,
      "expansion": "3x"
    },
    {
      "uuid": 581,
      "name": {
        "en": "Stormblood Allied Society Quests"
      },
      "achievementId": 2235,
      "expansion": "4x"
    },
    {
      "uuid": 678,
      "name": {
        "en": "Endwalker Allied Society Quests"
      },
      "achievementId": 3411,
      "expansion": "6x"
    },
    {
      "uuid": 720,
      "name": {
        "en": "Dawntrail Allied Society Quests"
      },
      "achievementId": 3939,
      "expansion": "7x"
    }
  ],
  "customDeliveryQuests": [
    {
      "uuid": 582,
      "name": {
        "en": "Zhloe Aliapoh"
      },
      "achievementId": 1778,
      "expansion": "3x"
    },
    {
      "uuid": 583,
      "name": {
        "en": "M'naago"
      },
      "achievementId": 1973,
      "expansion": "4x"
    },
    {
      "uuid": 584,
      "name": {
        "en": "Kurenai"
      },
      "achievementId": 2071,
      "expansion": "4x"
    },
    {
      "uuid": 585,
      "name": {
        "en": "Adkiragh"
      },
      "achievementId": 2187,
      "expansion": "4x"
    },
    {
      "uuid": 586,
      "name": {
        "en": "Kai-Shirr"
      },
      "achievementId": 2429,
      "expansion": "5x"
    },
    {
      "uuid": 587,
      "name": {
        "en": "Ehll Tou"
      },
      "achievementId": 2627,
      "expansion": "3x"
    },
    {
      "uuid": 588,
      "name": {
        "en": "Charlemend"
      },
      "achievementId": 2839,
      "expansion": "3x"
    },
    {
      "uuid": 589,
      "name": {
        "en": "Ameliance"
      },
      "achievementId": 3063,
      "expansion": "6x"
    },
    {
      "uuid": 657,
      "name": {
        "en": "Anden"
      },
      "achievementId": 3167,
      "expansion": "6x"
    },
    {
      "uuid": 672,
      "name": {
        "en": "Margrat"
      },
      "achievementId": 3355,
      "expansion": "6x"
    },
    {
      "uuid": 697,
      "name": {
        "en": "Nitowikwe"
      },
      "achievementId": 3596,
      "expansion": "7x"
    },
    {
      "uuid": 718,
      "name": {
        "en": "Tiisol Ja"
      },
      "achievementId": 3990,
      "expansion": "7x"
    }
  ],
  "combatJobQuests": [
    {
      "uuid": 590,
      "name": {
        "en": "Paladin",
        "fr": "Paladin",
        "de": "Paladin",
        "ja": "ナイト"
      },
      "achievementId": 2306
    },
    {
      "uuid": 591,
      "name": {
        "en": "Warrior",
        "fr": "Guerrier",
        "de": "Krieger",
        "ja": "戦士"
      },
      "achievementId": 2308
    },
    {
      "uuid": 592,
      "name": {
        "en": "Dark Knight",
        "fr": "Chevalier noir",
        "de": "Dunkelritter",
        "ja": "暗黒騎士"
      },
      "achievementId": 2316
    },
    {
      "uuid": 593,
      "name": {
        "en": "Gunbreaker",
        "fr": "Pistosabreur",
        "de": "Revolverklinge",
        "ja": "ガンブレイカー"
      },
      "achievementId": 2321
    },
    {
      "uuid": 594,
      "name": {
        "en": "White Mage",
        "fr": "Mage blanc",
        "de": "Weißmagier",
        "ja": "白魔道士"
      },
      "achievementId": 2311
    },
    {
      "uuid": 595,
      "name": {
        "en": "Scholar",
        "fr": "Érudit",
        "de": "Gelehrter",
        "ja": "学者"
      },
      "achievementId": 2314
    },
    {
      "uuid": 596,
      "name": {
        "en": "Astrologian",
        "fr": "Astromancien",
        "de": "Astrologe",
        "ja": "占星術師"
      },
      "achievementId": 2318
    },
    {
      "uuid": 597,
      "name": {
        "en": "Sage",
        "fr": "Sage",
        "de": "Weiser",
        "ja": "賢者"
      },
      "achievementId": 2960
    },
    {
      "uuid": 598,
      "name": {
        "en": "Monk",
        "fr": "Moine",
        "de": "Mönch",
        "ja": "モンク"
      },
      "achievementId": 2307
    },
    {
      "uuid": 599,
      "name": {
        "en": "Dragoon",
        "fr": "Chevalier dragon",
        "de": "Dragoon",
        "ja": "竜騎士"
      },
      "achievementId": 2309
    },
    {
      "uuid": 600,
      "name": {
        "en": "Ninja",
        "fr": "Ninja",
        "de": "Ninja",
        "ja": "忍者"
      },
      "achievementId": 2315
    },
    {
      "uuid": 601,
      "name": {
        "en": "Samurai",
        "fr": "Samouraï",
        "de": "Samurai",
        "ja": "侍"
      },
      "achievementId": 2320
    },
    {
      "uuid": 602,
      "name": {
        "en": "Reaper",
        "fr": "Faucheur",
        "de": "Schnitter",
        "ja": "リーパー"
      },
      "achievementId": 2959
    },
    {
      "uuid": 680,
      "name": {
        "en": "Viper",
        "fr": "Rôdeur vipère",
        "de": "Viper",
        "ja": "ヴァイパー"
      },
      "achievementId": 3497
    },
    {
      "uuid": 725,
      "name": {
        "en": "Beastmaster",
        "fr": "Dresseur",
        "de": "Bestienbändiger",
        "ja": "魔獣使い"
      },
      "minAchievementId": 4027
    },
    {
      "uuid": 603,
      "name": {
        "en": "Bard",
        "fr": "Barde",
        "de": "Barde",
        "ja": "吟遊詩人"
      },
      "achievementId": 2310
    },
    {
      "uuid": 604,
      "name": {
        "en": "Machinist",
        "fr": "Machiniste",
        "de": "Maschinist",
        "ja": "機工士"
      },
      "achievementId": 2317
    },
    {
      "uuid": 605,
      "name": {
        "en": "Dancer",
        "fr": "Danseur",
        "de": "Tänzer",
        "ja": "踊り子"
      },
      "achievementId": 2322
    },
    {
      "uuid": 606,
      "name": {
        "en": "Black Mage",
        "fr": "Mage noir",
        "de": "Schwarzmagier",
        "ja": "黒魔道士"
      },
      "achievementId": 2312
    },
    {
      "uuid": 607,
      "name": {
        "en": "Summoner",
        "fr": "Invocateur",
        "de": "Beschwörer",
        "ja": "召喚士"
      },
      "achievementId": 2313
    },
    {
      "uuid": 608,
      "name": {
        "en": "Red Mage",
        "fr": "Mage rouge",
        "de": "Rotmagier",
        "ja": "赤魔道士"
      },
      "achievementId": 2319
    },
    {
      "uuid": 681,
      "name": {
        "en": "Pictomancer",
        "fr": "Pictomancien",
        "de": "Piktomant",
        "ja": "ピクトマンサー"
      },
      "achievementId": 3498
    },
    {
      "uuid": 668,
      "name": {
        "en": "Blue Mage",
        "fr": "Mage bleu",
        "de": "Blaumagier",
        "ja": "青魔道士"
      },
      "minAchievementId": 2725
    }
  ],
  "gathererJobQuests": [
    {
      "uuid": 610,
      "name": {
        "en": "Miner",
        "fr": "Mineur",
        "de": "Minenarbeiter",
        "ja": "採掘師"
      },
      "minAchievementId": 1844
    },
    {
      "uuid": 611,
      "name": {
        "en": "Botanist",
        "fr": "Botaniste",
        "de": "Gärtner",
        "ja": "園芸師"
      },
      "minAchievementId": 1843
    },
    {
      "uuid": 612,
      "name": {
        "en": "Fisher",
        "fr": "Pêcheur",
        "de": "Fischer",
        "ja": "漁師"
      },
      "minAchievementId": 1845
    }
  ],
  "crafterJobQuests": [
    {
      "uuid": 613,
      "name": {
        "en": "Carpenter",
        "fr": "Menuisier",
        "de": "Zimmerer",
        "ja": "木工師"
      },
      "minAchievementId": 1835
    },
    {
      "uuid": 614,
      "name": {
        "en": "Blacksmith",
        "fr": "Forgeron",
        "de": "Grobschmied",
        "ja": "鍛冶師"
      },
      "minAchievementId": 1836
    },
    {
      "uuid": 615,
      "name": {
        "en": "Armorer",
        "fr": "Armurier",
        "de": "Plattner",
        "ja": "甲冑師"
      },
      "minAchievementId": 1837
    },
    {
      "uuid": 616,
      "name": {
        "en": "Goldsmith",
        "fr": "Orfèvre",
        "de": "Goldschmied",
        "ja": "彫金師"
      },
      "minAchievementId": 1838
    },
    {
      "uuid": 617,
      "name": {
        "en": "Leatherworker",
        "fr": "Tanneur",
        "de": "Gerber",
        "ja": "革細工師"
      },
      "minAchievementId": 1839
    },
    {
      "uuid": 618,
      "name": {
        "en": "Weaver",
        "fr": "Couturier",
        "de": "Weber",
        "ja": "裁縫師"
      },
      "minAchievementId": 1840
    },
    {
      "uuid": 619,
      "name": {
        "en": "Alchemist",
        "fr": "Alchimiste",
        "de": "Alchemist",
        "ja": "錬金術師"
      },
      "minAchievementId": 1841
    },
    {
      "uuid": 620,
      "name": {
        "en": "Culinarian",
        "fr": "Cuisinier",
        "de": "Gourmet",
        "ja": "調理師"
      },
      "minAchievementId": 1842
    }
  ],
  "shbRoleQuests": [
    {
      "uuid": 621,
      "name": {
        "en": "Role Quests (Tank)"
      },
      "achievementId": 2301,
      "expansion": "5x"
    },
    {
      "uuid": 622,
      "name": {
        "en": "Role Quests (Healer)"
      },
      "achievementId": 2302,
      "expansion": "5x"
    },
    {
      "uuid": 623,
      "name": {
        "en": "Role Quests (Physical DPS)"
      },
      "achievementId": 2303,
      "expansion": "5x"
    },
    {
      "uuid": 624,
      "name": {
        "en": "Role Quests (Magical DPS)"
      },
      "achievementId": 2304,
      "expansion": "5x"
    },
    {
      "uuid": 625,
      "name": {
        "en": "Role Quests"
      },
      "minAchievementId": 2305,
      "maxAchievementOneOf": [
        2715
      ],
      "expansion": "5x"
    },
    {
      "uuid": 626,
      "name": {
        "en": "Void Quests"
      },
      "achievementId": 2715,
      "expansion": "5x"
    }
  ],
  "ewRoleQuests": [
    {
      "uuid": 627,
      "name": {
        "en": "Role Quests (Tank)"
      },
      "achievementId": 2961,
      "expansion": "6x"
    },
    {
      "uuid": 628,
      "name": {
        "en": "Role Quests (Healer)"
      },
      "achievementId": 2962,
      "expansion": "6x"
    },
    {
      "uuid": 629,
      "name": {
        "en": "Role Quests (Melee DPS)"
      },
      "achievementId": 2963,
      "expansion": "6x"
    },
    {
      "uuid": 630,
      "name": {
        "en": "Role Quests (Ranged DPS)"
      },
      "achievementId": 2964,
      "expansion": "6x"
    },
    {
      "uuid": 631,
      "name": {
        "en": "Role Quests (Magical DPS)"
      },
      "achievementId": 2965,
      "expansion": "6x"
    },
    {
      "uuid": 632,
      "name": {
        "en": "Role Quests"
      },
      "achievementId": 3076,
      "expansion": "6x"
    }
  ],
  "dtRoleQuests": [
    {
      "uuid": 682,
      "name": {
        "en": "Role Quests (Tank)"
      },
      "achievementId": 3499,
      "expansion": "7x"
    },
    {
      "uuid": 683,
      "name": {
        "en": "Role Quests (Healer)"
      },
      "achievementId": 3500,
      "expansion": "7x"
    },
    {
      "uuid": 684,
      "name": {
        "en": "Role Quests (Melee DPS)"
      },
      "achievementId": 3501,
      "expansion": "7x"
    },
    {
      "uuid": 685,
      "name": {
        "en": "Role Quests (Ranged DPS)"
      },
      "achievementId": 3502,
      "expansion": "7x"
    },
    {
      "uuid": 686,
      "name": {
        "en": "Role Quests (Magical DPS)"
      },
      "achievementId": 3503,
      "expansion": "7x"
    },
    {
      "uuid": 699,
      "name": {
        "en": "Role Quests"
      },
      "achievementId": 3608,
      "expansion": "7x"
    }
  ],
  "relicQuests": [
    {
      "uuid": 559,
      "name": {
        "en": "Zodiac Weapons"
      },
      "achievementId": 1081,
      "expansion": "2x"
    },
    {
      "uuid": 560,
      "name": {
        "en": "Anima Weapons"
      },
      "maxAchievementOneOf": [
        1708,
        1709,
        1710,
        1711,
        1712,
        1713,
        1714,
        1715,
        1716,
        1717,
        1718,
        1719,
        1720
      ],
      "expansion": "3x"
    },
    {
      "uuid": 561,
      "name": {
        "en": "Eureka Weapons"
      },
      "maxAchievementOneOf": [
        2212,
        2213,
        2214,
        2215,
        2216,
        2217,
        2218,
        2219,
        2220,
        2221,
        2222,
        2223,
        2224,
        2225,
        2226
      ],
      "expansion": "4x"
    },
    {
      "uuid": 562,
      "name": {
        "en": "Resistance Weapons"
      },
      "maxAchievementOneOf": [
        2857,
        2858,
        2859,
        2860,
        2861,
        2862,
        2863,
        2864,
        2865,
        2866,
        2867,
        2868,
        2869,
        2870,
        2871,
        2872,
        2873
      ],
      "expansion": "5x"
    },
    {
      "uuid": 563,
      "name": {
        "en": "Skysteel Tools"
      },
      "achievementId": 2798,
      "expansion": "5x"
    },
    {
      "uuid": 677,
      "name": {
        "en": "Manderville Weapons"
      },
      "achievementId": 3374,
      "expansion": "6x"
    },
    {
      "uuid": 673,
      "name": {
        "en": "Splendorous Tools"
      },
      "achievementId": 3373,
      "expansion": "6x"
    },
    {
      "uuid": 723,
      "name": {
        "en": "Phantom Weapons"
      },
      "achievementId": 3938,
      "expansion": "7x"
    },
    {
      "uuid": 719,
      "name": {
        "en": "Cosmic Tools"
      },
      "achievementId": 3935,
      "expansion": "7x"
    }
  ],
  "crystallineMeanQuests": [
    {
      "uuid": 633,
      "name": {
        "en": "Facet of Forging"
      },
      "achievementId": 2323,
      "expansion": "5x"
    },
    {
      "uuid": 634,
      "name": {
        "en": "Facet of Crafting"
      },
      "achievementId": 2324,
      "expansion": "5x"
    },
    {
      "uuid": 635,
      "name": {
        "en": "Facet of Nourishing"
      },
      "achievementId": 2325,
      "expansion": "5x"
    },
    {
      "uuid": 636,
      "name": {
        "en": "Facet of Gathering"
      },
      "achievementId": 2326,
      "expansion": "5x"
    },
    {
      "uuid": 637,
      "name": {
        "en": "Facet of Fishing"
      },
      "achievementId": 2327,
      "expansion": "5x"
    },
    {
      "uuid": 638,
      "name": {
        "en": "Crystalline Mean"
      },
      "achievementId": 2328,
      "expansion": "5x"
    }
  ],
  "studiumDeliveryQuests": [
    {
      "uuid": 639,
      "name": {
        "en": "Faculty of Archaeology"
      },
      "achievementId": 2966,
      "expansion": "6x"
    },
    {
      "uuid": 640,
      "name": {
        "en": "Faculty of Astronomy"
      },
      "achievementId": 2967,
      "expansion": "6x"
    },
    {
      "uuid": 641,
      "name": {
        "en": "Faculty of Medicine"
      },
      "achievementId": 2968,
      "expansion": "6x"
    },
    {
      "uuid": 642,
      "name": {
        "en": "Faculty of Anthropology"
      },
      "achievementId": 2969,
      "expansion": "6x"
    },
    {
      "uuid": 643,
      "name": {
        "en": "Faculty of Aetherology"
      },
      "achievementId": 2970,
      "expansion": "6x"
    },
    {
      "uuid": 644,
      "name": {
        "en": "Studium Deliveries"
      },
      "achievementId": 2971,
      "expansion": "6x"
    }
  ],
  "wachumeqimeqiDeliveryQuests": [
    {
      "uuid": 687,
      "name": {
        "en": "XRral Soj Metalwares"
      },
      "achievementId": 3504,
      "expansion": "7x"
    },
    {
      "uuid": 688,
      "name": {
        "en": "Epistles by Pameka"
      },
      "achievementId": 3505,
      "expansion": "7x"
    },
    {
      "uuid": 689,
      "name": {
        "en": "Xeerol Ja Juicecraft"
      },
      "achievementId": 3506,
      "expansion": "7x"
    },
    {
      "uuid": 690,
      "name": {
        "en": "Shunye's Apothecary"
      },
      "achievementId": 3507,
      "expansion": "7x"
    },
    {
      "uuid": 691,
      "name": {
        "en": "Fish Fancies Donuhanu"
      },
      "achievementId": 3508,
      "expansion": "7x"
    },
    {
      "uuid": 698,
      "name": {
        "en": "Wachumeqimeqi Deliveries"
      },
      "achievementId": 3609,
      "expansion": "7x"
    }
  ]
};

export const QUESTLINE_SECTIONS: readonly QuestlineSectionLayout[] = [
  {
    id: "stories",
    titleKey: "questlines.stories",
    columns: [
      [{ key: "mainStoryQuest", titleKey: "questlines.mainScenarioQuests", icon: "msq" }],
      [
        { key: "sideStoryQuests", titleKey: "questlines.sideStoryQuests", icon: "sidequest" },
        { key: "dutiesQuests", titleKey: "questlines.encounterQuests", icon: "encounterquest" },
      ],
      [
        { key: "beastTribeQuests", titleKey: "questlines.tribalQuests", icon: "tribal" },
        { key: "alliedBeastTribeQuests", titleKey: "questlines.alliedTribalQuests", icon: "tribal" },
        { key: "customDeliveryQuests", titleKey: "questlines.customDeliveryQuests", icon: "deliveries" },
      ],
    ],
    profileGroups: [
      { key: "mainStoryQuest", titleKey: "questlines.mainScenarioQuests", icon: "msq" },
      { key: "sideStoryQuests", titleKey: "questlines.sideStoryQuests", icon: "sidequest" },
      { key: "dutiesQuests", titleKey: "questlines.encounterQuests", icon: "encounterquest" },
      { key: "beastTribeQuests", titleKey: "questlines.tribalQuests", icon: "tribal" },
      { key: "alliedBeastTribeQuests", titleKey: "questlines.alliedTribalQuests", icon: "tribal" },
      { key: "customDeliveryQuests", titleKey: "questlines.customDeliveryQuests", icon: "deliveries" },
    ],
  },
  {
    id: "jobs-roles-relics",
    titleKey: "questlines.jobsRolesRelics",
    columns: [
      [
        { key: "combatJobQuests", titleKey: "questlines.combatJobQuests", icon: "combat" },
        { key: "gathererJobQuests", titleKey: "questlines.gathererJobQuests", icon: "gathering" },
        { key: "crafterJobQuests", titleKey: "questlines.crafterJobQuests", icon: "crafting" },
      ],
      [
        { key: "shbRoleQuests", titleKey: "questlines.roleQuestsShB", icon: "combat" },
        { key: "ewRoleQuests", titleKey: "questlines.roleQuestsEW", icon: "combat" },
        { key: "dtRoleQuests", titleKey: "questlines.roleQuestsDT", icon: "combat" },
        { key: "relicQuests", titleKey: "questlines.relicQuests", icon: "relic" },
      ],
      [
        { key: "crystallineMeanQuests", titleKey: "questlines.crystallineMeanQuests", icon: "leveling" },
        { key: "studiumDeliveryQuests", titleKey: "questlines.studiumDeliveryQuests", icon: "leveling" },
        { key: "wachumeqimeqiDeliveryQuests", titleKey: "questlines.wachumeqimeqiDeliveryQuests", icon: "leveling" },
      ],
    ],
    profileGroups: [
      { key: "combatJobQuests", titleKey: "questlines.combatJobQuests", icon: "combat" },
      { key: "gathererJobQuests", titleKey: "questlines.gathererJobQuests", icon: "gathering" },
      { key: "crafterJobQuests", titleKey: "questlines.crafterJobQuests", icon: "crafting" },
      { key: "shbRoleQuests", titleKey: "questlines.roleQuestsShB", icon: "combat" },
      { key: "ewRoleQuests", titleKey: "questlines.roleQuestsEW", icon: "combat" },
      { key: "dtRoleQuests", titleKey: "questlines.roleQuestsDT", icon: "combat" },
      { key: "relicQuests", titleKey: "questlines.relicQuests", icon: "relic" },
      { key: "crystallineMeanQuests", titleKey: "questlines.crystallineMeanQuests", icon: "leveling" },
      { key: "studiumDeliveryQuests", titleKey: "questlines.studiumDeliveryQuests", icon: "leveling" },
      { key: "wachumeqimeqiDeliveryQuests", titleKey: "questlines.wachumeqimeqiDeliveryQuests", icon: "leveling" },
    ],
  },
];
