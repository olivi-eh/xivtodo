import type { DutyEntry, DutyGroupRef } from "./catalog";

export type EncounterCategoryKey =
  | "arrDungeons"
  | "arrTrials"
  | "arrTrialsEx"
  | "arrRaids"
  | "arrRaidsSavUlt"
  | "arrGuildhests"
  | "hwDungeons"
  | "hwTrials"
  | "hwTrialsEx"
  | "hwRaids"
  | "hwRaidsSavUlt"
  | "sbDungeons"
  | "sbTrials"
  | "sbTrialsEx"
  | "sbRaids"
  | "sbRaidsSavUlt"
  | "sbExploratory"
  | "shbDungeons"
  | "shbTrials"
  | "shbTrialsEx"
  | "shbRaids"
  | "shbRaidsSavUlt"
  | "shbExploratory"
  | "ewDungeons"
  | "ewVariantsCriterions"
  | "ewTrials"
  | "ewTrialsEx"
  | "ewRaids"
  | "ewRaidsSavUlt"
  | "dtDungeons"
  | "dtVariantsCriterions"
  | "dtTrials"
  | "dtTrialsEx"
  | "dtRaids"
  | "dtRaidsSavUlt"
  | "dtExploratory";

export interface EncounterExpansionLayout {
  id: string;
  titleKey: string;
  columns: ReadonlyArray<ReadonlyArray<DutyGroupRef<EncounterCategoryKey>>>;
  profileGroups: ReadonlyArray<DutyGroupRef<EncounterCategoryKey>>;
}

export const ENCOUNTER_CATEGORIES: Record<EncounterCategoryKey, readonly DutyEntry[]> = {
  "arrDungeons": [
    {
      "uuid": 0,
      "name": {
        "en": "Sastasha",
        "fr": "Sastasha",
        "de": "Sastasha",
        "ja": "天然要害 サスタシャ浸食洞"
      },
      "minAchievementId": 789,
      "maxAchievementOneOf": [
        783,
        663,
        669,
        667
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "b229b89b3a8"
    },
    {
      "uuid": 1,
      "name": {
        "en": "The Tam-Tara Deepcroft",
        "fr": "L'Hypogée de Tam-Tara",
        "de": "Totenacker Tam-Tara",
        "ja": "地下霊殿 タムタラの墓所"
      },
      "achievementId": 669,
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "29e71c3b0a0"
    },
    {
      "uuid": 2,
      "name": {
        "en": "Copperbell Mines",
        "fr": "Les Mines de Clochecuivre",
        "de": "Kupferglocken-Mine",
        "ja": "封鎖坑道 カッパーベル銅山"
      },
      "minAchievementId": 789,
      "maxAchievementOneOf": [
        783,
        666,
        667
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "619923ac984"
    },
    {
      "uuid": 3,
      "name": {
        "en": "Halatali",
        "fr": "Halatali",
        "de": "Halatali",
        "ja": "魔獣領域 ハラタリ修練所"
      },
      "achievementId": 667,
      "spoilers": true,
      "spoilersUntil": 789,
      "lodestoneId": "98319325b98"
    },
    {
      "uuid": 4,
      "name": {
        "en": "The Thousand Maws of Toto-Rak",
        "fr": "Les Mille Gueules de Toto-Rak",
        "de": "Tausend Löcher von Toto-Rak",
        "ja": "監獄廃墟 トトラクの千獄"
      },
      "minAchievementId": 789,
      "maxAchievementOneOf": [
        783,
        673
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "cf7612fa294"
    },
    {
      "uuid": 5,
      "name": {
        "en": "Haukke Manor",
        "fr": "Le Manoir des Haukke",
        "de": "Haukke-Herrenhaus",
        "ja": "名門屋敷 ハウケタ御用邸"
      },
      "minAchievementId": 783,
      "maxAchievementOneOf": [
        784,
        670
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "e9740dde26c"
    },
    {
      "uuid": 6,
      "name": {
        "en": "Brayflox's Longstop",
        "fr": "Le Bivouac de Brayflox",
        "de": "Brüllvolx' Langrast",
        "ja": "奪還支援 ブレイフロクスの野営地"
      },
      "minAchievementId": 784,
      "maxAchievementOneOf": [
        785,
        664
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "e371c7ab919"
    },
    {
      "uuid": 7,
      "name": {
        "en": "The Sunken Temple of Qarn",
        "fr": "Le Temple enseveli de Qarn",
        "de": "Versunkener Tempel von Qarn",
        "ja": "遺跡探索 カルン埋没寺院"
      },
      "minAchievementId": 783,
      "maxAchievementOneOf": [
        668
      ],
      "spoilers": true,
      "spoilersUntil": 789,
      "lodestoneId": "b7a48152df9"
    },
    {
      "uuid": 8,
      "name": {
        "en": "Cutter's Cry",
        "fr": "Le Gouffre hurlant",
        "de": "Sägerschrei",
        "ja": "流砂迷宮 カッターズクライ"
      },
      "achievementId": 674,
      "spoilers": true,
      "spoilersUntil": 789,
      "lodestoneId": "d601f85dc1e"
    },
    {
      "uuid": 9,
      "name": {
        "en": "The Stone Vigil",
        "fr": "Le Vigile de Pierre",
        "de": "Steinerne Wacht",
        "ja": "城塞攻略 ストーンヴィジル"
      },
      "achievementId": 672,
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "b6491e1b508"
    },
    {
      "uuid": 10,
      "name": {
        "en": "Dzemael Darkhold",
        "fr": "La Forteresse de Dzemael",
        "de": "Die Feste Dzemael",
        "ja": "掃討作戦 ゼーメル要塞"
      },
      "minAchievementId": 784,
      "maxAchievementOneOf": [
        675
      ],
      "spoilers": true,
      "spoilersUntil": 789,
      "lodestoneId": "4a36cbca533"
    },
    {
      "uuid": 11,
      "name": {
        "en": "The Aurum Vale",
        "fr": "Le Val d'Aurum",
        "de": "Goldklamm",
        "ja": "霧中行軍 オーラムヴェイル"
      },
      "achievementId": 676,
      "spoilers": true,
      "spoilersUntil": 789,
      "lodestoneId": "f507633618c",
      "minions": [
        12
      ]
    },
    {
      "uuid": 12,
      "name": {
        "en": "The Wanderer's Palace",
        "fr": "Le Palais du Vagabond",
        "de": "Palast des Wanderers",
        "ja": "旅神聖域 ワンダラーパレス"
      },
      "achievementId": 665,
      "spoilers": true,
      "spoilersUntil": 789,
      "lodestoneId": "3fd66be47b2",
      "minions": [
        42
      ]
    },
    {
      "uuid": 13,
      "name": {
        "en": "Castrum Meridianum",
        "fr": "Castrum Meridianum",
        "de": "Castrum Meridianum - Außenbereich",
        "ja": "外郭攻略 カストルム・メリディアヌム"
      },
      "minAchievementId": 787,
      "maxAchievementOneOf": [
        788,
        678
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "59c2b3b84fa"
    },
    {
      "uuid": 14,
      "name": {
        "en": "The Praetorium",
        "fr": "Le Praetorium",
        "de": "Castrum Meridianum - Praetorium",
        "ja": "最終決戦 魔導城プラエトリウム"
      },
      "minAchievementId": 787,
      "maxAchievementOneOf": [
        788,
        679
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "f6de0165484"
    },
    {
      "uuid": 15,
      "name": {
        "en": "Amdapor Keep",
        "fr": "Le Château d'Amdapor",
        "de": "Die Ruinen von Amdapor",
        "ja": "邪教排撃 古城アムダプール"
      },
      "achievementId": 671,
      "spoilers": true,
      "spoilersUntil": 788,
      "lodestoneId": "ae8a92122ec",
      "minions": [
        44
      ]
    },
    {
      "uuid": 16,
      "name": {
        "en": "Pharos Sirius",
        "fr": "Le Phare de Sirius",
        "de": "Pharos Sirius",
        "ja": "怪鳥巨塔 シリウス大灯台"
      },
      "minAchievementId": 788,
      "maxAchievementOneOf": [
        873
      ],
      "spoilers": true,
      "spoilersUntil": 788,
      "lodestoneId": "a8dd3748467"
    },
    {
      "uuid": 17,
      "name": {
        "en": "Copperbell Mines (Hard)",
        "fr": "Les Mines de Clochecuivre (brutal)",
        "de": "Kupferglocken-Mine (schwer)",
        "ja": "騒乱坑道 カッパーベル銅山 (Hard)"
      },
      "achievementId": 871,
      "spoilers": true,
      "spoilersUntil": 783,
      "lodestoneId": "a780ca9b970",
      "minions": [
        47
      ]
    },
    {
      "uuid": 18,
      "name": {
        "en": "Haukke Manor (Hard)",
        "fr": "Le Manoir des Haukke (brutal)",
        "de": "Haukke-Herrenhaus (schwer)",
        "ja": "妖異屋敷 ハウケタ御用邸 (Hard)"
      },
      "achievementId": 872,
      "spoilers": true,
      "spoilersUntil": 784,
      "lodestoneId": "61c74c68e00"
    },
    {
      "uuid": 19,
      "name": {
        "en": "The Lost City of Amdapor",
        "fr": "Les Vestiges de la cité d'Amdapor",
        "de": "Historisches Amdapor",
        "ja": "腐敗遺跡 古アムダプール市街"
      },
      "achievementId": 897,
      "spoilers": true,
      "spoilersUntil": 788,
      "lodestoneId": "87d3b951d3d"
    },
    {
      "uuid": 20,
      "name": {
        "en": "Halatali (Hard)",
        "fr": "Halatali (brutal)",
        "de": "Halatali (schwer)",
        "ja": "剣闘領域 ハラタリ修練所 (Hard)"
      },
      "achievementId": 895,
      "spoilers": true,
      "spoilersUntil": 788,
      "lodestoneId": "d536b8f0cc8"
    },
    {
      "uuid": 21,
      "name": {
        "en": "Brayflox's Longstop (Hard)",
        "fr": "Le Bivouac de Brayflox (brutal)",
        "de": "Brüllvolx' Langrast (schwer)",
        "ja": "盟友支援 ブレイフロクスの野営地 (Hard)"
      },
      "achievementId": 896,
      "spoilers": true,
      "spoilersUntil": 785,
      "lodestoneId": "40681f6c94a",
      "minions": [
        80
      ]
    },
    {
      "uuid": 22,
      "name": {
        "en": "Hullbreaker Isle",
        "fr": "L'Île de Crèvecarène",
        "de": "Schiffbrecher-Insel",
        "ja": "財宝伝説 ハルブレーカー・アイル"
      },
      "achievementId": 993,
      "spoilers": true,
      "spoilersUntil": 788,
      "lodestoneId": "18aeffad7c5",
      "minions": [
        102
      ]
    },
    {
      "uuid": 23,
      "name": {
        "en": "The Tam-Tara Deepcroft (Hard)",
        "fr": "L'Hypogée de Tam-Tara (brutal)",
        "de": "Totenacker Tam-Tara (schwer)",
        "ja": "惨劇霊殿 タムタラの墓所 (Hard)"
      },
      "achievementId": 991,
      "spoilers": true,
      "spoilersUntil": 783,
      "lodestoneId": "84d01fe5b6c"
    },
    {
      "uuid": 24,
      "name": {
        "en": "The Stone Vigil (Hard)",
        "fr": "Le Vigile de Pierre (brutal)",
        "de": "Steinerne Wacht (schwer)",
        "ja": "城塞奪回 ストーンヴィジル (Hard)"
      },
      "achievementId": 992,
      "spoilers": true,
      "spoilersUntil": 786,
      "lodestoneId": "418628edfbf"
    },
    {
      "uuid": 25,
      "name": {
        "en": "Snowcloak",
        "fr": "Manteneige",
        "de": "Das Schneekleid",
        "ja": "氷結潜窟 スノークローク大氷壁"
      },
      "achievementId": 1039,
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "6f1778eb631"
    },
    {
      "uuid": 26,
      "name": {
        "en": "Sastasha (Hard)",
        "fr": "Sastasha (brutal)",
        "de": "Sastasha (schwer)",
        "ja": "逆襲要害 サスタシャ浸食洞 (Hard)"
      },
      "achievementId": 1038,
      "spoilers": true,
      "spoilersUntil": 783,
      "lodestoneId": "df38ed5c808",
      "minions": [
        57
      ]
    },
    {
      "uuid": 27,
      "name": {
        "en": "The Sunken Temple of Qarn (Hard)",
        "fr": "Le Temple enseveli de Qarn (brutal)",
        "de": "Versunkener Tempel von Qarn (schwer)",
        "ja": "遺跡救援 カルン埋没寺院 (Hard)"
      },
      "minAchievementId": 788,
      "maxAchievementOneOf": [
        1037
      ],
      "spoilers": true,
      "spoilersUntil": 788,
      "lodestoneId": "6b35d4a1179",
      "minions": [
        112
      ]
    },
    {
      "uuid": 28,
      "name": {
        "en": "The Keeper of the Lake",
        "fr": "Le Gardien du lac",
        "de": "Hüter des Sees",
        "ja": "幻龍残骸 黙約の塔"
      },
      "achievementId": 1072,
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "5e75d2059af"
    },
    {
      "uuid": 29,
      "name": {
        "en": "The Wanderer's Palace (Hard)",
        "fr": "Le Palais du Vagabond (brutal)",
        "de": "Palast des Wanderers (schwer)",
        "ja": "武装聖域 ワンダラーパレス (Hard)"
      },
      "achievementId": 1071,
      "spoilers": true,
      "spoilersUntil": 788,
      "lodestoneId": "7c11b0ba080"
    },
    {
      "uuid": 30,
      "name": {
        "en": "Amdapor Keep (Hard)",
        "fr": "Le Château d'Amdapor (brutal)",
        "de": "Die Ruinen von Amdapor (schwer)",
        "ja": "邪念排撃 古城アムダプール (Hard)"
      },
      "achievementId": 1070,
      "spoilers": true,
      "spoilersUntil": 788,
      "lodestoneId": "a4288ecf826"
    }
  ],
  "arrTrials": [
    {
      "uuid": 31,
      "name": {
        "en": "The Bowl of Embers",
        "fr": "Le Cratère des tisons",
        "de": "Das Grab der Lohe",
        "ja": "イフリート討伐戦"
      },
      "minAchievementId": 789,
      "maxAchievementOneOf": [
        783,
        673
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "c3e6020e9e6"
    },
    {
      "uuid": 32,
      "name": {
        "en": "The Navel",
        "fr": "Le Nombril",
        "de": "Der Nabel",
        "ja": "タイタン討伐戦"
      },
      "minAchievementId": 784,
      "maxAchievementOneOf": [
        785
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "859d01176cd"
    },
    {
      "uuid": 33,
      "name": {
        "en": "The Howling Eye",
        "fr": "Hurlœil",
        "de": "Das Tosende Auge",
        "ja": "ガルーダ討伐戦"
      },
      "minAchievementId": 786,
      "maxAchievementOneOf": [
        787
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "9c8db3d95b6"
    },
    {
      "uuid": 35,
      "name": {
        "en": "The Porta Decumana",
        "fr": "Porta Decumana",
        "de": "Porta Decumana",
        "ja": "アルテマウェポン破壊作戦"
      },
      "minAchievementId": 787,
      "maxAchievementOneOf": [
        788
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "f369418dbf8"
    },
    {
      "uuid": 34,
      "name": {
        "en": "The Chrysalis",
        "fr": "La Chrysalide",
        "de": "Chrysalis",
        "ja": "アシエン・ナプリアレス討伐戦"
      },
      "achievementId": 1067,
      "minAchievementId": 1029,
      "maxAchievementOneOf": [
        1129
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "2fac3746c16"
    },
    {
      "uuid": 37,
      "name": {
        "en": "A Relic Reborn: The Chimera",
        "fr": "La chimère dhorme du Coerthas",
        "de": "Kampf gegen die Dhorme-Chimära",
        "ja": "ドルムキマイラ討伐戦"
      },
      "minAchievementId": 788,
      "maxAchievementOneOf": [
        925,
        129,
        130,
        131,
        132,
        133,
        134,
        135,
        597,
        598,
        1053
      ],
      "spoilers": true,
      "spoilersUntil": 788,
      "lodestoneId": "decf353d4e7"
    },
    {
      "uuid": 38,
      "name": {
        "en": "A Relic Reborn: The Hydra",
        "fr": "L'hydre d'Halatali",
        "de": "Kampf gegen die Hydra",
        "ja": "ハイドラ討伐戦"
      },
      "minAchievementId": 788,
      "maxAchievementOneOf": [
        925,
        129,
        130,
        131,
        132,
        133,
        134,
        135,
        597,
        598,
        1053
      ],
      "spoilers": true,
      "spoilersUntil": 788,
      "lodestoneId": "c87fbc421a0"
    },
    {
      "uuid": 39,
      "name": {
        "en": "Battle on the Big Bridge",
        "fr": "Affrontement sur le grand pont",
        "de": "Duell auf der großen Brücke",
        "ja": "ギルガメッシュ討伐戦"
      },
      "minAchievementId": 788,
      "maxAchievementOneOf": [
        1061
      ],
      "spoilers": true,
      "spoilersUntil": 788,
      "lodestoneId": "c370021f429"
    },
    {
      "uuid": 40,
      "name": {
        "en": "The Dragon's Neck",
        "fr": "Le Col du dragon",
        "de": "Das Drachenhals-Kolosseum",
        "ja": "アマジナ杯闘技会決勝戦"
      },
      "minAchievementId": 788,
      "maxAchievementOneOf": [
        1061
      ],
      "spoilers": true,
      "spoilersUntil": 788,
      "lodestoneId": "a74020d08e8",
      "minions": [
        104
      ]
    },
    {
      "uuid": 41,
      "name": {
        "en": "Battle in the Big Keep",
        "fr": "Revanche au vieux château",
        "de": "Revanche in den Ruinen",
        "ja": "真ギルガメッシュ討滅戦"
      },
      "achievementId": 1066,
      "spoilers": true,
      "spoilersUntil": 788,
      "lodestoneId": "cb876745bce",
      "minions": [
        122
      ]
    },
    {
      "uuid": 42,
      "name": {
        "en": "The Bowl of Embers (Hard)",
        "fr": "Le Cratère des tisons (brutal)",
        "de": "Götterdämmerung - Ifrit",
        "ja": "真イフリート討滅戦"
      },
      "minAchievementId": 788,
      "maxAchievementOneOf": [
        747,
        855,
        856,
        857
      ],
      "spoilers": true,
      "spoilersUntil": 783,
      "lodestoneId": "2640986aff3"
    },
    {
      "uuid": 43,
      "name": {
        "en": "The Howling Eye (Hard)",
        "fr": "Hurlœil (brutal)",
        "de": "Götterdämmerung - Garuda",
        "ja": "真ガルーダ討滅戦"
      },
      "minAchievementId": 788,
      "maxAchievementOneOf": [
        747,
        855,
        856,
        857
      ],
      "spoilers": true,
      "spoilersUntil": 787,
      "lodestoneId": "b74b4328a17"
    },
    {
      "uuid": 44,
      "name": {
        "en": "The Navel (Hard)",
        "fr": "Le Nombril (brutal)",
        "de": "Götterdämmerung - Titan",
        "ja": "真タイタン討滅戦"
      },
      "minAchievementId": 788,
      "maxAchievementOneOf": [
        747,
        855,
        856,
        857
      ],
      "spoilers": true,
      "spoilersUntil": 785,
      "lodestoneId": "349d6ca4465"
    },
    {
      "uuid": 45,
      "name": {
        "en": "Thornmarch (Hard)",
        "fr": "La Lisière de ronces (brutal)",
        "de": "Königliche Konfrontation (schwer)",
        "ja": "善王モグル・モグXII世討滅戦"
      },
      "minAchievementId": 788,
      "maxAchievementOneOf": [
        898
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "6a88aecaec1"
    },
    {
      "uuid": 46,
      "name": {
        "en": "The Whorleater (Hard)",
        "fr": "Le Briseur de marées (brutal)",
        "de": "Götterdämmerung - Leviathan",
        "ja": "真リヴァイアサン討滅戦"
      },
      "minAchievementId": 898,
      "maxAchievementOneOf": [
        899
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "a9147177b7a"
    },
    {
      "uuid": 47,
      "name": {
        "en": "The Striking Tree (Hard)",
        "fr": "L'Arbre du jugement (brutal)",
        "de": "Götterdämmerung - Ramuh",
        "ja": "真ラムウ討滅戦"
      },
      "minAchievementId": 899,
      "maxAchievementOneOf": [
        1001
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "520ffafb60d"
    },
    {
      "uuid": 48,
      "name": {
        "en": "Akh Afah Amphitheatre (Hard)",
        "fr": "L'Amphithéâtre d'Akh Afah (brutal)",
        "de": "Götterdämmerung - Shiva",
        "ja": "真シヴァ討滅戦"
      },
      "minAchievementId": 1001,
      "maxAchievementOneOf": [
        1029
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "c38bedcfa46"
    },
    {
      "uuid": 49,
      "name": {
        "en": "Urth's Fount",
        "fr": "La Fontaine d'Urth",
        "de": "Jenseits Urths Quelle",
        "ja": "闘神オーディン討滅戦"
      },
      "achievementId": 1064,
      "spoilers": true,
      "spoilersUntil": 788,
      "lodestoneId": "21d8c5bd54b"
    }
  ],
  "arrTrialsEx": [
    {
      "uuid": 50,
      "name": {
        "en": "The Minstrel's Ballad: Ultima's Bane",
        "fr": "Le fléau d'Ultima",
        "de": "Heldenlied von Ultima",
        "ja": "究極幻想 アルテマウェポン破壊作戦"
      },
      "minAchievementId": 788,
      "maxAchievementOneOf": [
        1000
      ],
      "spoilers": true,
      "spoilersUntil": 788,
      "lodestoneId": "0de44d2eccf"
    },
    {
      "uuid": 51,
      "name": {
        "en": "The Howling Eye (Extreme)",
        "fr": "Hurlœil (extrême)",
        "de": "Zenit der Götter - Garuda",
        "ja": "極ガルーダ討滅戦"
      },
      "achievementId": 856,
      "spoilers": true,
      "spoilersUntil": 788,
      "lodestoneId": "7c17ae70cc6",
      "mounts": [
        29,
        22
      ]
    },
    {
      "uuid": 52,
      "name": {
        "en": "The Navel (Extreme)",
        "fr": "Le Nombril (extrême)",
        "de": "Zenit der Götter - Titan",
        "ja": "極タイタン討滅戦"
      },
      "achievementId": 857,
      "spoilers": true,
      "spoilersUntil": 788,
      "lodestoneId": "589c727302e",
      "mounts": [
        30,
        22
      ]
    },
    {
      "uuid": 53,
      "name": {
        "en": "The Bowl of Embers (Extreme)",
        "fr": "Le Cratère des tisons (extrême)",
        "de": "Zenit der Götter - Ifrit",
        "ja": "極イフリート討滅戦"
      },
      "achievementId": 855,
      "spoilers": true,
      "spoilersUntil": 788,
      "lodestoneId": "6af1a94ccca",
      "mounts": [
        28,
        22
      ]
    },
    {
      "uuid": 54,
      "name": {
        "en": "Thornmarch (Extreme)",
        "fr": "La Lisière de ronces (extrême)",
        "de": "Königliche Konfrontation (extrem)",
        "ja": "極王モグル・モグXII世討滅戦"
      },
      "achievementId": 894,
      "spoilers": true,
      "spoilersUntil": 898,
      "lodestoneId": "b7c47c44490"
    },
    {
      "uuid": 55,
      "name": {
        "en": "The Whorleater (Extreme)",
        "fr": "Le Briseur de marées (extrême)",
        "de": "Zenit der Götter - Leviathan",
        "ja": "極リヴァイアサン討滅戦"
      },
      "achievementId": 893,
      "spoilers": true,
      "spoilersUntil": 899,
      "lodestoneId": "0850a8627aa",
      "mounts": [
        31
      ]
    },
    {
      "uuid": 56,
      "name": {
        "en": "The Striking Tree (Extreme)",
        "fr": "L'Arbre du jugement (extrême)",
        "de": "Zenit der Götter - Ramuh",
        "ja": "極ラムウ討滅戦"
      },
      "achievementId": 994,
      "spoilers": true,
      "spoilersUntil": 1001,
      "lodestoneId": "4d8cae741db",
      "mounts": [
        40
      ]
    },
    {
      "uuid": 57,
      "name": {
        "en": "Akh Afah Amphitheatre (Extreme)",
        "fr": "L'Amphithéâtre d'Akh Afah (extrême)",
        "de": "Zenit der Götter - Shiva",
        "ja": "極シヴァ討滅戦"
      },
      "achievementId": 1045,
      "spoilers": true,
      "spoilersUntil": 1029,
      "lodestoneId": "5f786d57228",
      "mounts": [
        43
      ]
    }
  ],
  "arrRaids": [
    {
      "uuid": 58,
      "name": {
        "en": "Labyrinth of the Ancients",
        "fr": "La Tour de Cristal - Dédale antique",
        "de": "Kristallturm - Das Labyrinth der Alten",
        "ja": "クリスタルタワー：古代の民の迷宮"
      },
      "achievementId": 883,
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "d9f4e986d0e"
    },
    {
      "uuid": 59,
      "name": {
        "en": "Syrcus Tower",
        "fr": "La Tour de Cristal - Tour de Syrcus",
        "de": "Kristallturm - Der Syrcus-Turm",
        "ja": "クリスタルタワー：シルクスの塔"
      },
      "achievementId": 995,
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "47eb1d018b6",
      "minions": [
        92
      ]
    },
    {
      "uuid": 60,
      "name": {
        "en": "The World of Darkness",
        "fr": "La Tour de Cristal - Monde des Ténèbres",
        "de": "Die Welt der Dunkelheit",
        "ja": "クリスタルタワー：闇の世界"
      },
      "achievementId": 1068,
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "7f0a3551ab6",
      "minions": [
        101
      ]
    },
    {
      "uuid": 61,
      "name": {
        "en": "The Binding Coil of Bahamut",
        "fr": "Le Labyrinthe de Bahamut",
        "de": "Verschlungene Schatten",
        "ja": "大迷宮バハムート：邂逅"
      },
      "achievementId": 747,
      "spoilers": true,
      "spoilersUntil": 788,
      "lodestoneId": "7134211f501"
    },
    {
      "uuid": 62,
      "name": {
        "en": "The Second Coil of Bahamut",
        "fr": "Les Méandres de Bahamut",
        "de": "Verschlungene Schatten 2",
        "ja": "大迷宮バハムート：侵攻"
      },
      "achievementId": 887,
      "spoilers": true,
      "spoilersUntil": 788,
      "lodestoneId": "1fed5f286f0"
    },
    {
      "uuid": 63,
      "name": {
        "en": "The Final Coil of Bahamut",
        "fr": "L'Abîme de Bahamut",
        "de": "Verschlungene Schatten 3",
        "ja": "大迷宮バハムート：真成"
      },
      "achievementId": 1040,
      "spoilers": true,
      "spoilersUntil": 788,
      "lodestoneId": "f086f0517d0"
    }
  ],
  "arrRaidsSavUlt": [
    {
      "uuid": 64,
      "name": {
        "en": "The Second Coil of Bahamut (Savage)",
        "fr": "Les Méandres de Bahamut (sadique)",
        "de": "Verschlungene Schatten 2 (episch)",
        "ja": "大迷宮バハムート零式：侵攻"
      },
      "achievementId": 1000,
      "spoilers": true,
      "spoilersUntil": 788,
      "lodestoneId": "0065196fbe4"
    }
  ],
  "arrGuildhests": [
    {
      "uuid": 259,
      "name": {
        "en": "Basic Training: Enemy Parties",
        "fr": "Entraînement : groupes d'ennemis",
        "de": "Einer für alle, alle für einen",
        "ja": "集団戦訓練をくぐり抜けろ！"
      },
      "minAchievementId": 789,
      "maxAchievementOneOf": [
        644
      ],
      "spoilers": true,
      "spoilersUntil": 789,
      "lodestoneId": "870b0ba875b"
    },
    {
      "uuid": 260,
      "name": {
        "en": "Under the Armor",
        "fr": "Chasse au fantôme fantoche",
        "de": "Bockmanns Gefolge",
        "ja": "彷徨う死霊を討て！"
      },
      "minAchievementId": 789,
      "maxAchievementOneOf": [
        644
      ],
      "spoilers": true,
      "spoilersUntil": 789,
      "lodestoneId": "45ceed354ba"
    },
    {
      "uuid": 261,
      "name": {
        "en": "Basic Training: Enemy Strongholds",
        "fr": "Entraînement : infiltration en base ennemie",
        "de": "Sturmkommando",
        "ja": "全関門を突破し、最深部の敵を討て！"
      },
      "minAchievementId": 789,
      "maxAchievementOneOf": [
        644
      ],
      "spoilers": true,
      "spoilersUntil": 789,
      "lodestoneId": "62b08358b7f"
    },
    {
      "uuid": 262,
      "name": {
        "en": "Hero on the Half Shell",
        "fr": "Reconquête d'une carapace escamotée",
        "de": "Gil oder Leben",
        "ja": "ギルガメを捕獲せよ！"
      },
      "minAchievementId": 644,
      "maxAchievementOneOf": [
        645
      ],
      "spoilers": true,
      "spoilersUntil": 789,
      "lodestoneId": "c50aa0b76f2"
    },
    {
      "uuid": 263,
      "name": {
        "en": "Pulling Poison Posies",
        "fr": "Opération fleurs du mal",
        "de": "Unkraut jäten",
        "ja": "有毒妖花を駆除せよ！"
      },
      "minAchievementId": 644,
      "maxAchievementOneOf": [
        645
      ],
      "spoilers": true,
      "spoilersUntil": 789,
      "lodestoneId": "843f9dde819"
    },
    {
      "uuid": 264,
      "name": {
        "en": "Stinging Back",
        "fr": "Expédition punitive contre les Ventrerouge",
        "de": "Ins Wespennest stechen",
        "ja": "無法者「似我蜂団」を撃滅せよ！"
      },
      "minAchievementId": 644,
      "maxAchievementOneOf": [
        645
      ],
      "spoilers": true,
      "spoilersUntil": 789,
      "lodestoneId": "d5aad9309de"
    },
    {
      "uuid": 265,
      "name": {
        "en": "All's Well that Ends in the Well",
        "fr": "Briaxio à bras raccourcis",
        "de": "Briaxio ausschalten",
        "ja": "夢幻のブラキシオを討て！"
      },
      "minAchievementId": 644,
      "maxAchievementOneOf": [
        645
      ],
      "spoilers": true,
      "spoilersUntil": 789,
      "lodestoneId": "a26d5953167"
    },
    {
      "uuid": 266,
      "name": {
        "en": "Flicking Sticks and Taking Names",
        "fr": "Les Gobelins bombardiers",
        "de": "Bombige Goblins",
        "ja": "爆弾魔ゴブリン軍団を撃滅せよ！"
      },
      "minAchievementId": 645,
      "maxAchievementOneOf": [
        646
      ],
      "spoilers": true,
      "spoilersUntil": 789,
      "lodestoneId": "17ae2cd194e"
    },
    {
      "uuid": 267,
      "name": {
        "en": "More than a Feeler",
        "fr": "Sus au morbol pollueur",
        "de": "Tödliches Rankenspiel",
        "ja": "汚染源モルボルを討て！"
      },
      "minAchievementId": 645,
      "maxAchievementOneOf": [
        646
      ],
      "spoilers": true,
      "spoilersUntil": 789,
      "lodestoneId": "8aba424456e"
    },
    {
      "uuid": 268,
      "name": {
        "en": "Annoy the Void",
        "fr": "Buso l'immolateur",
        "de": "Gefahr aus dem Nichts",
        "ja": "坑道に現れた妖異ブソを討て！"
      },
      "minAchievementId": 645,
      "maxAchievementOneOf": [
        646
      ],
      "spoilers": true,
      "spoilersUntil": 789,
      "lodestoneId": "c488afabbbf"
    },
    {
      "uuid": 269,
      "name": {
        "en": "Shadow and Claw",
        "fr": "Ombres et griffes",
        "de": "Kampf gegen Schatten",
        "ja": "無敵の眷属を従えし、大型妖異を討て！"
      },
      "minAchievementId": 645,
      "maxAchievementOneOf": [
        646
      ],
      "spoilers": true,
      "spoilersUntil": 789,
      "lodestoneId": "80a48425be4"
    },
    {
      "uuid": 270,
      "name": {
        "en": "Long Live the Queen",
        "fr": "Longue vie à la Reine",
        "de": "Miss Bombastic",
        "ja": "ボムを率いる「ボムクイーン」を討て！"
      },
      "minAchievementId": 645,
      "maxAchievementOneOf": [
        646
      ],
      "spoilers": true,
      "spoilersUntil": 789,
      "lodestoneId": "943de2c3264"
    },
    {
      "uuid": 271,
      "name": {
        "en": "Ward Up",
        "fr": "Quintettes infernaux",
        "de": "Unzertrennlich",
        "ja": "不気味な陣形を組む妖異をせん滅せよ！"
      },
      "minAchievementId": 645,
      "maxAchievementOneOf": [
        646
      ],
      "spoilers": true,
      "spoilersUntil": 789,
      "lodestoneId": "cfb548fa0c9"
    },
    {
      "uuid": 272,
      "name": {
        "en": "Solemn Trinity",
        "fr": "Trinité sinistre",
        "de": "Wuchtige Dreifaltigkeit",
        "ja": "三つ巴の巨人族を制し、遺物を守れ！"
      },
      "minAchievementId": 645,
      "maxAchievementOneOf": [
        646
      ],
      "spoilers": true,
      "spoilersUntil": 789,
      "lodestoneId": "7a556805107"
    }
  ],
  "hwDungeons": [
    {
      "uuid": 65,
      "name": {
        "en": "The Dusk Vigil",
        "fr": "Le Vigile du Crépuscule",
        "de": "Abendrot-Wacht",
        "ja": "廃砦捜索 ダスクヴィジル"
      },
      "maxAchievementOneOf": [
        1208,
        1209
      ],
      "spoilers": true,
      "lodestoneId": "df5ab8bfd61"
    },
    {
      "uuid": 66,
      "name": {
        "en": "Sohm Al",
        "fr": "Sohm Al",
        "de": "Sohm Al",
        "ja": "霊峰踏破 ソーム・アル"
      },
      "maxAchievementOneOf": [
        1209,
        1210
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "eed0add7a62",
      "minions": [
        139
      ]
    },
    {
      "uuid": 67,
      "name": {
        "en": "The Aery",
        "fr": "L'Aire",
        "de": "Nest des Drachen",
        "ja": "邪竜血戦 ドラゴンズエアリー"
      },
      "maxAchievementOneOf": [
        1210,
        1211
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "339c4923556",
      "minions": [
        141
      ]
    },
    {
      "uuid": 68,
      "name": {
        "en": "The Vault",
        "fr": "La Voûte",
        "de": "Erzbasilika",
        "ja": "強硬突入 イシュガルド教皇庁"
      },
      "maxAchievementOneOf": [
        1211,
        1212
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "a62f7ee3718",
      "minions": [
        134
      ]
    },
    {
      "uuid": 69,
      "name": {
        "en": "The Great Gubal Library",
        "fr": "La Grande bibliothèque de Gubal",
        "de": "Große Gubal-Bibliothek",
        "ja": "禁書回収 グブラ幻想図書館"
      },
      "maxAchievementOneOf": [
        1212,
        1213
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "f368b40c648",
      "minions": [
        142
      ]
    },
    {
      "uuid": 70,
      "name": {
        "en": "The Aetherochemical Research Facility",
        "fr": "Le Laboratoire de magismologie",
        "de": "Ätherochemisches Forschungslabor",
        "ja": "蒼天聖戦 魔科学研究所"
      },
      "maxAchievementOneOf": [
        1213,
        1139
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "923e0a1d1d0"
    },
    {
      "uuid": 71,
      "name": {
        "en": "Neverreap",
        "fr": "Nalloncques",
        "de": "Nimmerreich",
        "ja": "神域浮島 ネバーリープ"
      },
      "achievementId": 1214,
      "spoilers": true,
      "spoilersUntil": 1139,
      "lodestoneId": "618168354ea",
      "minions": [
        138
      ]
    },
    {
      "uuid": 72,
      "name": {
        "en": "The Fractal Continuum",
        "fr": "Le Continuum fractal",
        "de": "Die Fraktal-Kontinuum",
        "ja": "博物戦艦 フラクタル・コンティニアム"
      },
      "achievementId": 1215,
      "spoilers": true,
      "spoilersUntil": 1139,
      "lodestoneId": "c39cf50a6a5",
      "minions": [
        137
      ]
    },
    {
      "uuid": 73,
      "name": {
        "en": "Saint Mocianne's Arboretum",
        "fr": "L'Arboretum Sainte-Mocianne",
        "de": "Sankt Mocianne-Arboretum",
        "ja": "草木庭園 聖モシャーヌ植物園"
      },
      "achievementId": 1402,
      "spoilers": true,
      "spoilersUntil": 1139,
      "lodestoneId": "cdad1cb65e8",
      "minions": [
        166
      ]
    },
    {
      "uuid": 74,
      "name": {
        "en": "Pharos Sirius (Hard)",
        "fr": "Le Phare de Sirius (brutal)",
        "de": "Pharos Sirius (schwer)",
        "ja": "制圧巨塔 シリウス大灯台 (Hard)"
      },
      "achievementId": 1403,
      "spoilers": true,
      "spoilersUntil": 1139,
      "lodestoneId": "cd500c08682"
    },
    {
      "uuid": 75,
      "name": {
        "en": "The Antitower",
        "fr": "L'Antitour",
        "de": "Antiturm",
        "ja": "星海観測 逆さの塔"
      },
      "maxAchievementOneOf": [
        1486,
        1493
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "36e172ff46c",
      "minions": [
        178,
        179
      ]
    },
    {
      "uuid": 76,
      "name": {
        "en": "The Lost City of Amdapor (Hard)",
        "fr": "Les Vestiges de la cité d'Amdapor (brutal)",
        "de": "Historisches Amdapor (schwer)",
        "ja": "神聖遺跡 古アムダプール市街 (Hard)"
      },
      "achievementId": 1487,
      "spoilers": true,
      "spoilersUntil": 1139,
      "lodestoneId": "193a96b0fa4",
      "minions": [
        180
      ]
    },
    {
      "uuid": 77,
      "name": {
        "en": "Sohr Khai",
        "fr": "Sohr Khai",
        "de": "Sohr Khai",
        "ja": "天竜宮殿 ソール・カイ"
      },
      "maxAchievementOneOf": [
        1599,
        1594
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "a8c7c5c13bd"
    },
    {
      "uuid": 78,
      "name": {
        "en": "Hullbreaker Isle (Hard)",
        "fr": "L'Île de Crèvecarène (brutal)",
        "de": "Schiffbrecher-Insel (schwer)",
        "ja": "黒渦伝説 ハルブレーカー・アイル (Hard)"
      },
      "achievementId": 1600,
      "spoilers": true,
      "spoilersUntil": 1139,
      "lodestoneId": "313b1415d0f",
      "minions": [
        189
      ]
    },
    {
      "uuid": 79,
      "name": {
        "en": "Xelphatol",
        "fr": "Xelphatol",
        "de": "Xelphatol",
        "ja": "峻厳渓谷 ゼルファトル"
      },
      "maxAchievementOneOf": [
        1637,
        1630
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "1d95a773990",
      "minions": [
        216
      ]
    },
    {
      "uuid": 80,
      "name": {
        "en": "The Great Gubal Library (Hard)",
        "fr": "La Grande bibliothèque de Gubal (brutal)",
        "de": "Große Gubal-Bibliothek (schwer)",
        "ja": "稀書回収 グブラ幻想図書館 (Hard)"
      },
      "achievementId": 1638,
      "spoilers": true,
      "spoilersUntil": 1139,
      "lodestoneId": "d6e98e35e6f"
    },
    {
      "uuid": 81,
      "name": {
        "en": "Baelsar's Wall",
        "fr": "La Muraille de Baelsar",
        "de": "Baelsar-Wall",
        "ja": "巨大防壁 バエサルの長城"
      },
      "maxAchievementOneOf": [
        1686,
        1691
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "bc72ef27ade",
      "minions": [
        226
      ]
    },
    {
      "uuid": 82,
      "name": {
        "en": "Sohm Al (Hard)",
        "fr": "Sohm Al (brutal)",
        "de": "Sohm Al (schwer)",
        "ja": "霊峰浄化 ソーム・アル (Hard)"
      },
      "achievementId": 1687,
      "spoilers": true,
      "spoilersUntil": 1139,
      "lodestoneId": "9bd9004a140"
    }
  ],
  "hwTrials": [
    {
      "uuid": 83,
      "name": {
        "en": "Thok ast Thok (Hard)",
        "fr": "Thok ast Thok (brutal)",
        "de": "Götterdämmerung - Ravana",
        "ja": "真ラーヴァナ討滅戦"
      },
      "minAchievementId": 1134,
      "maxAchievementOneOf": [
        1135,
        1209
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "f55bdb9e34e"
    },
    {
      "uuid": 84,
      "name": {
        "en": "The Limitless Blue (Hard)",
        "fr": "L'Immensité bleue (brutal)",
        "de": "Götterdämmerung - Bismarck",
        "ja": "真ビスマルク討滅戦"
      },
      "minAchievementId": 1136,
      "maxAchievementOneOf": [
        1137
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "26fe48f4631"
    },
    {
      "uuid": 85,
      "name": {
        "en": "The Singularity Reactor",
        "fr": "Le Réacteur de singularité",
        "de": "Singularitäts-Reaktor",
        "ja": "ナイツ・オブ・ラウンド討滅戦"
      },
      "minAchievementId": 1138,
      "maxAchievementOneOf": [
        1139
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "12c172943bc"
    },
    {
      "uuid": 86,
      "name": {
        "en": "The Final Steps of Faith",
        "fr": "La Dernière avancée de la Foi",
        "de": "Der letzte Schicksalsweg",
        "ja": "ニーズヘッグ征竜戦"
      },
      "minAchievementId": 1493,
      "maxAchievementOneOf": [
        1594
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "2caf2e26f12"
    },
    {
      "uuid": 87,
      "name": {
        "en": "Containment Bay S1T7",
        "fr": "Unité de contention S1P7",
        "de": "Götterdämmerung - Sephirot",
        "ja": "魔神セフィロト討滅戦"
      },
      "minAchievementId": 1139,
      "maxAchievementOneOf": [
        1485,
        1636,
        1685
      ],
      "spoilers": true,
      "spoilersUntil": 1139,
      "lodestoneId": "08c9d224d28"
    },
    {
      "uuid": 88,
      "name": {
        "en": "Containment Bay P1T6",
        "fr": "Unité de contention P1P6",
        "de": "Götterdämmerung - Sophia",
        "ja": "女神ソフィア討滅戦"
      },
      "minAchievementId": 1139,
      "maxAchievementOneOf": [
        1636,
        1685
      ],
      "spoilers": true,
      "spoilersUntil": 1139,
      "lodestoneId": "83e0064270d"
    },
    {
      "uuid": 89,
      "name": {
        "en": "Containment Bay Z1T9",
        "fr": "Unité de contention Z1P9",
        "de": "Götterdämmerung - Zurvan",
        "ja": "鬼神ズルワーン討滅戦"
      },
      "minAchievementId": 1139,
      "maxAchievementOneOf": [
        1685
      ],
      "spoilers": true,
      "spoilersUntil": 1139,
      "lodestoneId": "8ff3c52798c"
    }
  ],
  "hwTrialsEx": [
    {
      "uuid": 90,
      "name": {
        "en": "The Limitless Blue (Extreme)",
        "fr": "L'Immensité bleue (extrême)",
        "de": "Zenit der Götter - Bismarck",
        "ja": "極ビスマルク討滅戦"
      },
      "achievementId": 1220,
      "spoilers": true,
      "spoilersUntil": 1139,
      "lodestoneId": "e9bb63551a4",
      "mounts": [
        75
      ]
    },
    {
      "uuid": 91,
      "name": {
        "en": "Thok ast Thok (Extreme)",
        "fr": "Thok ast Thok (extrême)",
        "de": "Zenit der Götter - Ravana",
        "ja": "極ラーヴァナ討滅戦"
      },
      "achievementId": 1221,
      "spoilers": true,
      "spoilersUntil": 1139,
      "lodestoneId": "83f028575c8",
      "mounts": [
        76
      ]
    },
    {
      "uuid": 92,
      "name": {
        "en": "The Minstrel's Ballad: Thordan's Reign",
        "fr": "Le règne de Thordan",
        "de": "Heldenlied von Thordans Fall",
        "ja": "蒼天幻想 ナイツ・オブ・ラウンド討滅戦"
      },
      "achievementId": 1400,
      "spoilers": true,
      "spoilersUntil": 1139,
      "lodestoneId": "a8a4860068c",
      "mounts": [
        77
      ]
    },
    {
      "uuid": 93,
      "name": {
        "en": "The Minstrel's Ballad: Nidhogg's Rage",
        "fr": "L'ire de Nidhogg",
        "de": "Das Lied von Nidhoggs letztem Ruf",
        "ja": "極ニーズヘッグ征竜戦"
      },
      "achievementId": 1601,
      "spoilers": true,
      "spoilersUntil": 1594,
      "lodestoneId": "0e880006330",
      "mounts": [
        90
      ]
    },
    {
      "uuid": 94,
      "name": {
        "en": "Containment Bay S1T7 (Extreme)",
        "fr": "Unité de contention S1P7 (extrême)",
        "de": "Zenit der Götter - Sephirot",
        "ja": "極魔神セフィロト討滅戦"
      },
      "achievementId": 1485,
      "spoilers": true,
      "spoilersUntil": 1493,
      "lodestoneId": "e05c982993d",
      "mounts": [
        78
      ]
    },
    {
      "uuid": 95,
      "name": {
        "en": "Containment Bay P1T6 (Extreme)",
        "fr": "Unité de contention P1P6 (extrême)",
        "de": "Zenit der Götter - Sophia",
        "ja": "極女神ソフィア討滅戦"
      },
      "achievementId": 1636,
      "spoilers": true,
      "spoilersUntil": 1630,
      "lodestoneId": "212ceb19a34",
      "mounts": [
        98
      ]
    },
    {
      "uuid": 96,
      "name": {
        "en": "Containment Bay Z1T9 (Extreme)",
        "fr": "Unité de contention Z1P9 (extrême)",
        "de": "Zenit der Götter - Zurvan",
        "ja": "極鬼神ズルワーン討滅戦"
      },
      "achievementId": 1685,
      "spoilers": true,
      "spoilersUntil": 1690,
      "lodestoneId": "26a86785be9",
      "mounts": [
        104
      ]
    }
  ],
  "hwRaids": [
    {
      "uuid": 97,
      "name": {
        "en": "The Void Ark",
        "fr": "L'Arche du néant",
        "de": "Die Nichts-Arche",
        "ja": "魔航船ヴォイドアーク"
      },
      "achievementId": 1399,
      "spoilers": true,
      "spoilersUntil": 1139,
      "lodestoneId": "07fc9cb5bc8",
      "minions": [
        160
      ]
    },
    {
      "uuid": 98,
      "name": {
        "en": "The Weeping City of Mhach",
        "fr": "La Cité défendue de Mhach",
        "de": "Die Stadt der Tränen",
        "ja": "禁忌都市マハ"
      },
      "achievementId": 1574,
      "spoilers": true,
      "spoilersUntil": 1139,
      "lodestoneId": "b0a1515fd3d",
      "minions": [
        195
      ]
    },
    {
      "uuid": 99,
      "name": {
        "en": "Dun Scaith",
        "fr": "Dun Scaith",
        "de": "Dun Scaith",
        "ja": "影の国ダン・スカー"
      },
      "achievementId": 1689,
      "spoilers": true,
      "spoilersUntil": 1139,
      "lodestoneId": "35a8825ed8e",
      "minions": [
        232
      ]
    },
    {
      "uuid": 100,
      "name": {
        "en": "Alexander: Gordias",
        "fr": "Alexander - Gordias",
        "de": "Alexander - Gordios",
        "ja": "機工城アレキサンダー：起動"
      },
      "achievementId": 1228,
      "spoilers": true,
      "spoilersUntil": 1139,
      "lodestoneId": "0e9dbcd3e88"
    },
    {
      "uuid": 101,
      "name": {
        "en": "Alexander: Midas",
        "fr": "Alexander - Midas",
        "de": "Alexander - Midas",
        "ja": "機工城アレキサンダー：律動"
      },
      "achievementId": 1476,
      "spoilers": true,
      "spoilersUntil": 1139,
      "lodestoneId": "d3146ecb9f8"
    },
    {
      "uuid": 102,
      "name": {
        "en": "Alexander: The Creator",
        "fr": "Alexander - le Créateur",
        "de": "Alexander - Der Schöpfer",
        "ja": "機工城アレキサンダー：天動"
      },
      "achievementId": 1639,
      "spoilers": true,
      "spoilersUntil": 1139,
      "lodestoneId": "5516e8fd14f",
      "minions": [
        215
      ]
    }
  ],
  "hwRaidsSavUlt": [
    {
      "uuid": 103,
      "name": {
        "en": "Alexander: Gordias (Savage)",
        "fr": "Alexander - Le Fardeau du Père (sadique)",
        "de": "Alexander - Last des Vaters (episch)",
        "ja": "機工城アレキサンダー零式：起動"
      },
      "achievementId": 1231,
      "spoilers": true,
      "spoilersUntil": 1139,
      "lodestoneId": "fd7aa157f29",
      "mounts": [
        58
      ]
    },
    {
      "uuid": 104,
      "name": {
        "en": "Alexander: Midas (Savage)",
        "fr": "Alexander - Le Fardeau du Fils (sadique)",
        "de": "Alexander - Last des Sohnes (episch)",
        "ja": "機工城アレキサンダー零式：律動"
      },
      "achievementId": 1479,
      "spoilers": true,
      "spoilersUntil": 1139,
      "lodestoneId": "f93d68d7d3c",
      "minions": [
        176
      ]
    },
    {
      "uuid": 105,
      "name": {
        "en": "Alexander: The Creator (Savage)",
        "fr": "Alexander - L'Âme du Créateur (sadique)",
        "de": "Alexander - Seele des Schöpfers (episch)",
        "ja": "機工城アレキサンダー零式：天動"
      },
      "achievementId": 1642,
      "spoilers": true,
      "spoilersUntil": 1139,
      "lodestoneId": "def61a894af",
      "mounts": [
        101
      ],
      "minions": [
        215
      ]
    }
  ],
  "sbDungeons": [
    {
      "uuid": 106,
      "name": {
        "en": "The Sirensong Sea",
        "fr": "La Mer du Chant des sirènes",
        "de": "Sirenen-See",
        "ja": "漂流海域 セイレーン海"
      },
      "maxAchievementOneOf": [
        1883,
        1884
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "471227e1ee7",
      "minions": [
        258
      ]
    },
    {
      "uuid": 107,
      "name": {
        "en": "Shisui of the Violet Tides",
        "fr": "Le Palais aux Marées violettes",
        "de": "Shisui",
        "ja": "海底宮殿 紫水宮"
      },
      "maxAchievementOneOf": [
        1884,
        1885
      ],
      "spoilers": true,
      "lodestoneId": "39ba54ada1c",
      "minions": [
        245
      ]
    },
    {
      "uuid": 108,
      "name": {
        "en": "Bardam's Mettle",
        "fr": "La Force de Bardam",
        "de": "Bardams Probe",
        "ja": "伝統試練 バルダム覇道"
      },
      "maxAchievementOneOf": [
        1885,
        1886
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "53d7100d839",
      "minions": [
        247
      ]
    },
    {
      "uuid": 109,
      "name": {
        "en": "Doma Castle",
        "fr": "Le Château de Doma",
        "de": "Burg Doma",
        "ja": "解放決戦 ドマ城"
      },
      "maxAchievementOneOf": [
        1886,
        1887
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "cd924bd8eac",
      "minions": [
        252
      ]
    },
    {
      "uuid": 110,
      "name": {
        "en": "Castrum Abania",
        "fr": "Castrum Abania",
        "de": "Castrum Abania",
        "ja": "巨砲要塞 カストルム・アバニア"
      },
      "maxAchievementOneOf": [
        1887,
        1888
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "e635797754f",
      "minions": [
        257
      ]
    },
    {
      "uuid": 111,
      "name": {
        "en": "Ala Mhigo",
        "fr": "Ala Mhigo",
        "de": "Ala Mhigo",
        "ja": "紅蓮決戦 アラミゴ"
      },
      "maxAchievementOneOf": [
        1888,
        1794
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "c71bb06e67b",
      "mounts": [
        121
      ]
    },
    {
      "uuid": 112,
      "name": {
        "en": "Kugane Castle",
        "fr": "Le Château de Kugane",
        "de": "Schloss Kugane",
        "ja": "悪党成敗 クガネ城"
      },
      "achievementId": 1889,
      "spoilers": true,
      "spoilersUntil": 1794,
      "lodestoneId": "37d0e83919d",
      "minions": [
        249
      ]
    },
    {
      "uuid": 113,
      "name": {
        "en": "The Temple of the Fist",
        "fr": "Le Temple du Poing",
        "de": "Tempel der Faust",
        "ja": "壊神修行 星導山寺院"
      },
      "achievementId": 1890,
      "spoilers": true,
      "spoilersUntil": 1794,
      "lodestoneId": "23edcb0d626",
      "minions": [
        254
      ]
    },
    {
      "uuid": 114,
      "name": {
        "en": "The Drowned City of Skalla",
        "fr": "La Cité engloutie de Skalla",
        "de": "Die versunkene Stadt Skalla",
        "ja": "水没遺構 スカラ"
      },
      "maxAchievementOneOf": [
        1988,
        1990
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "47ef709fb04",
      "minions": [
        272
      ]
    },
    {
      "uuid": 115,
      "name": {
        "en": "Hells' Lid",
        "fr": "Le Couvercle des enfers",
        "de": "Höllenspund",
        "ja": "紅玉火山 獄之蓋"
      },
      "achievementId": 2021,
      "spoilers": true,
      "spoilersUntil": 1794,
      "lodestoneId": "f9ab5899e9d",
      "minions": [
        279
      ]
    },
    {
      "uuid": 116,
      "name": {
        "en": "The Fractal Continuum (Hard)",
        "fr": "Le Continuum fractal (brutal)",
        "de": "Die Fraktal-Kontinuum (schwer)",
        "ja": "暴走戦艦 フラクタル・コンティニアム (Hard)"
      },
      "achievementId": 2022,
      "spoilers": true,
      "spoilersUntil": 1794,
      "lodestoneId": "b8bea03880d"
    },
    {
      "uuid": 117,
      "name": {
        "en": "The Swallow's Compass",
        "fr": "Le Compas de l'Hirondelle",
        "de": "Kompass der Schwalbe",
        "ja": "風水霊殿 ガンエン廟"
      },
      "achievementId": 2057,
      "spoilers": true,
      "spoilersUntil": 1794,
      "lodestoneId": "35ed52cf463",
      "minions": [
        290
      ]
    },
    {
      "uuid": 118,
      "name": {
        "en": "The Burn",
        "fr": "L'Escarre",
        "de": "Das Kargland",
        "ja": "永久焦土 ザ・バーン"
      },
      "maxAchievementOneOf": [
        2115,
        2124
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "c8608c977a6"
    },
    {
      "uuid": 119,
      "name": {
        "en": "Saint Mocianne's Arboretum (Hard)",
        "fr": "L'Arboretum Sainte-Mocianne (brutal)",
        "de": "Sankt Mocianne-Arboretum (schwer)",
        "ja": "草木汚染 聖モシャーヌ植物園 (Hard)"
      },
      "achievementId": 2116,
      "spoilers": true,
      "spoilersUntil": 1794,
      "lodestoneId": "25cf070eeb4",
      "minions": [
        312
      ]
    },
    {
      "uuid": 120,
      "name": {
        "en": "The Ghimlyt Dark",
        "fr": "Les Ténèbres de Ghimlyt",
        "de": "Die Ghimlyt-Finsternis",
        "ja": "境界戦線 ギムリトダーク"
      },
      "maxAchievementOneOf": [
        2162,
        2233
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "33a05f144e4",
      "minions": [
        321
      ]
    }
  ],
  "sbTrials": [
    {
      "uuid": 121,
      "name": {
        "en": "The Pool of Tribute",
        "fr": "La Crique aux tributs",
        "de": "Götterdämmerung - Susano",
        "ja": "スサノオ討滅戦"
      },
      "minAchievementId": 1788,
      "maxAchievementOneOf": [
        1789
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "5806cb2d995"
    },
    {
      "uuid": 122,
      "name": {
        "en": "Emanation",
        "fr": "Émanation",
        "de": "Götterdämmerung - Lakshmi",
        "ja": "ラクシュミ討滅戦"
      },
      "minAchievementId": 1792,
      "maxAchievementOneOf": [
        1793,
        1887
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "7992a4eab66"
    },
    {
      "uuid": 123,
      "name": {
        "en": "The Royal Menagerie",
        "fr": "La Ménagerie royale",
        "de": "Königliche Menagerie",
        "ja": "神龍討滅戦"
      },
      "minAchievementId": 1793,
      "maxAchievementOneOf": [
        1794
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "13be0500007"
    },
    {
      "uuid": 124,
      "name": {
        "en": "Castrum Fluminis",
        "fr": "Castrum Fluminis",
        "de": "Götterdämmerung - Tsukuyomi",
        "ja": "ツクヨミ討滅戦"
      },
      "minAchievementId": 2013,
      "maxAchievementOneOf": [
        2098
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "10fe97ad942"
    },
    {
      "uuid": 125,
      "name": {
        "en": "Kugane Ohashi",
        "fr": "Le Pont Ohashi",
        "de": "Duell auf der Kugane-Brücke",
        "ja": "真ヨウジンボウ討滅戦"
      },
      "achievementId": 2236,
      "spoilers": true,
      "spoilersUntil": 1794,
      "lodestoneId": "bad56c435a5"
    },
    {
      "uuid": 126,
      "name": {
        "en": "The Great Hunt",
        "fr": "Chasse au Rathalos",
        "de": "Jagd auf Rathalos",
        "ja": "リオレウス狩猟戦"
      },
      "achievementId": 2108,
      "spoilers": true,
      "spoilersUntil": 1794,
      "lodestoneId": "a8b065d443b"
    },
    {
      "uuid": 127,
      "name": {
        "en": "The Jade Stoa",
        "fr": "La Clairière de Jade",
        "de": "Seelentanz - Byakko",
        "ja": "白虎征魂戦"
      },
      "minAchievementId": 2057,
      "maxAchievementOneOf": [
        2023,
        2117,
        2165
      ],
      "spoilers": true,
      "spoilersUntil": 1794,
      "lodestoneId": "f1fc9fb6093"
    },
    {
      "uuid": 128,
      "name": {
        "en": "Hells' Kier",
        "fr": "Le Nid des Lamentations",
        "de": "Seelentanz - Suzaku",
        "ja": "朱雀征魂戦"
      },
      "minAchievementId": 2057,
      "maxAchievementOneOf": [
        2117,
        2165
      ],
      "spoilers": true,
      "spoilersUntil": 1794,
      "lodestoneId": "ea0f6440546"
    },
    {
      "uuid": 129,
      "name": {
        "en": "The Wreath of Snakes",
        "fr": "L'Îlot des Amertumes",
        "de": "Seelentanz - Seiryu",
        "ja": "青龍征魂戦"
      },
      "minAchievementId": 2057,
      "maxAchievementOneOf": [
        2165
      ],
      "spoilers": true,
      "spoilersUntil": 1794,
      "lodestoneId": "c19b83441e4"
    }
  ],
  "sbTrialsEx": [
    {
      "uuid": 130,
      "name": {
        "en": "The Pool of Tribute (Extreme)",
        "fr": "La Crique aux tributs (extrême)",
        "de": "Zenit der Götter - Susano",
        "ja": "極スサノオ討滅戦"
      },
      "achievementId": 1902,
      "spoilers": true,
      "spoilersUntil": 1794,
      "lodestoneId": "b28f61e6212",
      "mounts": [
        116
      ]
    },
    {
      "uuid": 131,
      "name": {
        "en": "Emanation (Extreme)",
        "fr": "Émanation (extrême)",
        "de": "Zenit der Götter - Lakshmi",
        "ja": "極ラクシュミ討滅戦"
      },
      "achievementId": 1901,
      "spoilers": true,
      "spoilersUntil": 1794,
      "lodestoneId": "7de6a27d145",
      "mounts": [
        115
      ]
    },
    {
      "uuid": 132,
      "name": {
        "en": "The Minstrel's Ballad: Shinryu's Domain",
        "fr": "Le domaine de Shinryu",
        "de": "Heldenlied von Shinryu",
        "ja": "極神龍討滅戦"
      },
      "achievementId": 1989,
      "spoilers": true,
      "spoilersUntil": 1794,
      "lodestoneId": "8c829b8dd8c",
      "mounts": [
        133
      ]
    },
    {
      "uuid": 133,
      "name": {
        "en": "The Minstrel's Ballad: Tsukuyomi's Pain",
        "fr": "Castrum Fluminis (extrême)",
        "de": "Zenit der Götter - Tsukuyomi",
        "ja": "極ツクヨミ討滅戦"
      },
      "achievementId": 2060,
      "spoilers": true,
      "spoilersUntil": 2098,
      "lodestoneId": "0919d2674e0",
      "mounts": [
        158
      ]
    },
    {
      "uuid": 134,
      "name": {
        "en": "The Great Hunt (Extreme)",
        "fr": "Chasse au Rathalos (extrême)",
        "de": "Jagd auf Rathalos (schwer)",
        "ja": "極リオレウス狩猟戦"
      },
      "achievementId": 2109,
      "spoilers": true,
      "spoilersUntil": 2098,
      "lodestoneId": "52328939737",
      "mounts": [
        161
      ],
      "minions": [
        301
      ]
    },
    {
      "uuid": 135,
      "name": {
        "en": "The Jade Stoa (Extreme)",
        "fr": "La Clairière de Jade (extrême)",
        "de": "Seelensturm - Byakko",
        "ja": "極白虎征魂戦"
      },
      "achievementId": 2023,
      "spoilers": true,
      "spoilersUntil": 2013,
      "lodestoneId": "44fc4abc0eb",
      "mounts": [
        144
      ]
    },
    {
      "uuid": 136,
      "name": {
        "en": "Hells' Kier (Extreme)",
        "fr": "Le Nid des Lamentations (extrême)",
        "de": "Seelensturm - Suzaku",
        "ja": "極朱雀征魂戦"
      },
      "achievementId": 2117,
      "spoilers": true,
      "spoilersUntil": 2124,
      "lodestoneId": "628e9a05d34",
      "mounts": [
        172
      ]
    },
    {
      "uuid": 137,
      "name": {
        "en": "The Wreath of Snakes (Extreme)",
        "fr": "L'Îlot des Amertumes (extrême)",
        "de": "Seelensturm - Seiryu",
        "ja": "極青龍征魂戦"
      },
      "achievementId": 2165,
      "spoilers": true,
      "spoilersUntil": 2160,
      "lodestoneId": "c79d50c803d",
      "mounts": [
        182
      ]
    }
  ],
  "sbRaids": [
    {
      "uuid": 138,
      "name": {
        "en": "The Royal City of Rabanastre",
        "fr": "La Cité royale de Rabanastre",
        "de": "Rabanastre",
        "ja": "失われた都 ラバナスタ"
      },
      "achievementId": 1992,
      "spoilers": true,
      "spoilersUntil": 1794,
      "lodestoneId": "56209386296"
    },
    {
      "uuid": 139,
      "name": {
        "en": "The Ridorana Lighthouse",
        "fr": "Le Phare de Ridorana",
        "de": "Richtfeuer von Ridorana",
        "ja": "封じられた聖塔 リドルアナ"
      },
      "achievementId": 2106,
      "spoilers": true,
      "spoilersUntil": 1794,
      "lodestoneId": "390fb10fd68",
      "minions": [
        299
      ]
    },
    {
      "uuid": 140,
      "name": {
        "en": "The Orbonne Monastery",
        "fr": "Le Monastère d'Orbonne",
        "de": "Kloster von Orbonne",
        "ja": "楽欲の僧院 オーボンヌ"
      },
      "achievementId": 2164,
      "spoilers": true,
      "spoilersUntil": 1794,
      "lodestoneId": "95dbcc947db",
      "minions": [
        270
      ]
    },
    {
      "uuid": 141,
      "name": {
        "en": "Omega: Deltascape",
        "fr": "Deltastice",
        "de": "Deltametrie",
        "ja": "次元の狭間オメガ：デルタ"
      },
      "achievementId": 1895,
      "spoilers": true,
      "spoilersUntil": 1794,
      "lodestoneId": "76f228004f2",
      "minions": [
        259
      ]
    },
    {
      "uuid": 142,
      "name": {
        "en": "Omega: Sigmascape",
        "fr": "Sigmastice",
        "de": "Sigmametrie",
        "ja": "次元の狭間オメガ：シグマ"
      },
      "achievementId": 2024,
      "spoilers": true,
      "spoilersUntil": 1794,
      "lodestoneId": "f6bdf734a4a",
      "minions": [
        281
      ]
    },
    {
      "uuid": 143,
      "name": {
        "en": "Omega: Alphascape",
        "fr": "Alphastice",
        "de": "Alphametrie",
        "ja": "次元の狭間オメガ：アルファ"
      },
      "achievementId": 2118,
      "spoilers": true,
      "spoilersUntil": 1794,
      "lodestoneId": "6164ec419fe",
      "minions": [
        305
      ]
    }
  ],
  "sbRaidsSavUlt": [
    {
      "uuid": 144,
      "name": {
        "en": "Omega: Deltascape (Savage)",
        "fr": "Deltastice (sadique)",
        "de": "Deltametrie (episch)",
        "ja": "次元の狭間オメガ零式：デルタ"
      },
      "achievementId": 1898,
      "spoilers": true,
      "spoilersUntil": 1794,
      "lodestoneId": "0b519d7fd00",
      "mounts": [
        126
      ],
      "minions": [
        259
      ]
    },
    {
      "uuid": 145,
      "name": {
        "en": "Omega: Sigmascape (Savage)",
        "fr": "Sigmastice (sadique)",
        "de": "Sigmametrie (episch)",
        "ja": "次元の狭間オメガ零式：シグマ"
      },
      "achievementId": 2027,
      "spoilers": true,
      "spoilersUntil": 1794,
      "lodestoneId": "28d9a03c886",
      "mounts": [
        156
      ],
      "minions": [
        281
      ]
    },
    {
      "uuid": 146,
      "name": {
        "en": "Omega: Alphascape (Savage)",
        "fr": "Alphastice (sadique)",
        "de": "Alphametrie (episch)",
        "ja": "次元の狭間オメガ零式：アルファ"
      },
      "achievementId": 2121,
      "spoilers": true,
      "spoilersUntil": 1794,
      "lodestoneId": "33360b27f26",
      "mounts": [
        173
      ],
      "minions": [
        305
      ]
    },
    {
      "uuid": 147,
      "name": {
        "en": "The Unending Coil of Bahamut (Ultimate)",
        "fr": "L'Abîme infini de Bahamut (fatal)",
        "de": "Endlose Schatten von Bahamut (fatal)",
        "ja": "絶バハムート討滅戦"
      },
      "achievementId": 1993,
      "spoilers": true,
      "spoilersUntil": 1794,
      "lodestoneId": "1a863f1ea3b"
    },
    {
      "uuid": 148,
      "name": {
        "en": "The Weapon's Refrain (Ultimate)",
        "fr": "La Fantasmagorie d'Ultima (fatal)",
        "de": "Heldenlied von Ultima (fatal)",
        "ja": "絶アルテマウェポン破壊作戦"
      },
      "achievementId": 2107,
      "spoilers": true,
      "spoilersUntil": 1794,
      "lodestoneId": "e6c2c586ba6"
    }
  ],
  "sbExploratory": [
    {
      "uuid": 149,
      "name": {
        "en": "Baldesion Arsenal",
        "fr": "L'Arsenal de Baldesion",
        "de": "Baldesions Arsenal",
        "ja": "バルデシオンアーセナル"
      },
      "achievementId": 2227,
      "spoilers": true,
      "spoilersUntil": 1794,
      "mounts": [
        186
      ],
      "minions": [
        318
      ]
    }
  ],
  "shbDungeons": [
    {
      "uuid": 150,
      "name": {
        "en": "Holminster Switch",
        "fr": "Holminster",
        "de": "Holminster",
        "ja": "殺戮郷村 ホルミンスター"
      },
      "maxAchievementOneOf": [
        2377,
        2378
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "a6165958a5c",
      "minions": [
        333
      ]
    },
    {
      "uuid": 151,
      "name": {
        "en": "Dohn Mheg",
        "fr": "Dohn Mheg",
        "de": "Dohn Mheg",
        "ja": "水妖幻園 ドォーヌ・メグ"
      },
      "maxAchievementOneOf": [
        2378,
        2379
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "5f9f024b774",
      "minions": [
        347
      ]
    },
    {
      "uuid": 152,
      "name": {
        "en": "The Qitana Ravel",
        "fr": "L'Enchevêtrement des Qitari",
        "de": "Irrungen der Qitari",
        "ja": "古跡探索 キタンナ神影洞"
      },
      "maxAchievementOneOf": [
        2379,
        2380
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "3aff2d6760c",
      "minions": [
        334
      ]
    },
    {
      "uuid": 153,
      "name": {
        "en": "Malikah's Well",
        "fr": "Le Puits de Malikah",
        "de": "Malikahs Brunnen",
        "ja": "爽涼離宮 マリカの大井戸"
      },
      "maxAchievementOneOf": [
        2380,
        2381
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "f8fff809d77",
      "minions": [
        336
      ]
    },
    {
      "uuid": 154,
      "name": {
        "en": "Mt. Gulg",
        "fr": "Mont Gulg",
        "de": "Der Gulg",
        "ja": "偽造天界 グルグ火山"
      },
      "maxAchievementOneOf": [
        2381,
        2382
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "72f2e86daba",
      "minions": [
        352
      ]
    },
    {
      "uuid": 155,
      "name": {
        "en": "Amaurot",
        "fr": "Amaurote",
        "de": "Amaurot",
        "ja": "終末幻想 アーモロート"
      },
      "maxAchievementOneOf": [
        2382,
        2298
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "c5de427bfef",
      "minions": [
        349
      ]
    },
    {
      "uuid": 156,
      "name": {
        "en": "The Twinning",
        "fr": "La Macle de Syrcus",
        "de": "Der Kristallzwilling",
        "ja": "異界遺構 シルクス・ツイニング"
      },
      "achievementId": 2383,
      "spoilers": true,
      "spoilersUntil": 2298,
      "lodestoneId": "be6a14f45a6"
    },
    {
      "uuid": 157,
      "name": {
        "en": "Akadaemia Anyder",
        "fr": "Akadaemia Anydre",
        "de": "Akadaemia Anyder",
        "ja": "創造機関 アナイダアカデミア"
      },
      "achievementId": 2384,
      "spoilers": true,
      "spoilersUntil": 2298,
      "lodestoneId": "d2b053e4e31",
      "minions": [
        339
      ]
    },
    {
      "uuid": 158,
      "name": {
        "en": "The Grand Cosmos",
        "fr": "Le Cosmos coruscant",
        "de": "Chateau Cosmea",
        "ja": "魔法宮殿 グラン・コスモス"
      },
      "maxAchievementOneOf": [
        2440,
        2424
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "1f246825352",
      "minions": [
        361
      ]
    },
    {
      "uuid": 159,
      "name": {
        "en": "Anamnesis Anyder",
        "fr": "Anamnesis Anydre",
        "de": "Anamnesis Anyder",
        "ja": "黒風海底 アニドラス・アナムネーシス"
      },
      "maxAchievementOneOf": [
        2589,
        2587
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "969e6501eb7",
      "minions": [
        374
      ]
    },
    {
      "uuid": 160,
      "name": {
        "en": "The Heroes' Gauntlet",
        "fr": "La Traversée de Norvrandt",
        "de": "Schlacht um Norvrandt",
        "ja": "漆黒決戦 ノルヴラント"
      },
      "maxAchievementOneOf": [
        2618,
        2642
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "44073b7449c",
      "minions": [
        385
      ]
    },
    {
      "uuid": 161,
      "name": {
        "en": "Matoya's Relict",
        "fr": "L'Atelier abandonné de Matoya",
        "de": "Matoyas Atelier",
        "ja": "魔術工房 マトーヤのアトリエ"
      },
      "maxAchievementOneOf": [
        2717,
        2714
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "5a30eb6b20d",
      "minions": [
        405
      ]
    },
    {
      "uuid": 162,
      "name": {
        "en": "Paglth'an",
        "fr": "La grande prairie de Paglth'an",
        "de": "Die Goldene Ebene von Paglth'an",
        "ja": "黄金平原 パガルザン"
      },
      "maxAchievementOneOf": [
        2849,
        2850
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "81f08141768",
      "minions": [
        411
      ]
    }
  ],
  "shbTrials": [
    {
      "uuid": 163,
      "name": {
        "en": "The Dancing Plague",
        "fr": "La Valse du Monarque",
        "de": "Offenbarung - Titania",
        "ja": "ティターニア討滅戦"
      },
      "minAchievementId": 2293,
      "maxAchievementOneOf": [
        2294
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "dbf2007968d"
    },
    {
      "uuid": 164,
      "name": {
        "en": "The Crown of the Immaculate",
        "fr": "La Couronne de l'Immaculé",
        "de": "Offenbarung - Innozenz",
        "ja": "イノセンス討滅戦"
      },
      "minAchievementId": 2296,
      "maxAchievementOneOf": [
        2297
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "0b1d4434e26"
    },
    {
      "uuid": 165,
      "name": {
        "en": "The Dying Gasp",
        "fr": "Le Râle de l'Agonie",
        "de": "Offenbarung - Hades",
        "ja": "ハーデス討滅戦"
      },
      "minAchievementId": 2297,
      "maxAchievementOneOf": [
        2298
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "6b31d339381"
    },
    {
      "uuid": 166,
      "name": {
        "en": "Cinder Drift",
        "fr": "Les Nuées de Brandons",
        "de": "Rubinfeuer - Entfesselung",
        "ja": "ルビーウェポン破壊作戦"
      },
      "minAchievementId": 2424,
      "maxAchievementOneOf": [
        2887,
        2590,
        2718,
        2846
      ],
      "spoilers": true,
      "spoilersUntil": 2424,
      "lodestoneId": "793ed012f43"
    },
    {
      "uuid": 167,
      "name": {
        "en": "The Seat of Sacrifice",
        "fr": "Le Trône du Sacrifice",
        "de": "Krieger des Lichts",
        "ja": "ウォーリア・オブ・ライト討滅戦"
      },
      "minAchievementId": 2587,
      "maxAchievementOneOf": [
        2642
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "16b75e706b3"
    },
    {
      "uuid": 168,
      "name": {
        "en": "Castrum Marinum",
        "fr": "Castrum Marinum",
        "de": "Smaragdsturm - Entfesselung",
        "ja": "エメラルドウェポン破壊作戦"
      },
      "minAchievementId": 2424,
      "maxAchievementOneOf": [
        2887,
        2718,
        2846
      ],
      "spoilers": true,
      "spoilersUntil": 2424,
      "lodestoneId": "cd08ecb15cc"
    },
    {
      "uuid": 169,
      "name": {
        "en": "The Cloud Deck",
        "fr": "Le Tillac des Cirrus",
        "de": "Diamantblitz - Entfesselung",
        "ja": "ダイヤウェポン捕獲作戦"
      },
      "minAchievementId": 2424,
      "maxAchievementOneOf": [
        2887,
        2846
      ],
      "spoilers": true,
      "spoilersUntil": 2424,
      "lodestoneId": "138006e2d76"
    }
  ],
  "shbTrialsEx": [
    {
      "uuid": 170,
      "name": {
        "en": "The Dancing Plague (Extreme)",
        "fr": "La Valse du Monarque (extrême)",
        "de": "Letzte Läuterung - Titania",
        "ja": "極ティターニア討滅戦"
      },
      "achievementId": 2385,
      "spoilers": true,
      "spoilersUntil": 2298,
      "lodestoneId": "bad53f19540",
      "mounts": [
        189
      ]
    },
    {
      "uuid": 171,
      "name": {
        "en": "The Crown of the Immaculate (Extreme)",
        "fr": "La Couronne de l'Immaculé (extrême)",
        "de": "Letzte Läuterung - Innozenz",
        "ja": "極イノセンス討滅戦"
      },
      "achievementId": 2386,
      "spoilers": true,
      "spoilersUntil": 2298,
      "lodestoneId": "55504d0495f",
      "mounts": [
        192
      ]
    },
    {
      "uuid": 172,
      "name": {
        "en": "Minstrel's Ballad: Hades's Elegy",
        "fr": "Le Râle de l'Agonie (extrême)",
        "de": "Letzte Läuterung - Hades",
        "ja": "極ハーデス討滅戦"
      },
      "achievementId": 2441,
      "spoilers": true,
      "spoilersUntil": 2298,
      "lodestoneId": "b2e08d16bce",
      "mounts": [
        205
      ]
    },
    {
      "uuid": 173,
      "name": {
        "en": "Cinder Drift (Extreme)",
        "fr": "Les Nuées de Brandons (extrême)",
        "de": "Rubinfeuer - Trauma",
        "ja": "極ルビーウェポン破壊作戦"
      },
      "achievementId": 2590,
      "spoilers": true,
      "spoilersUntil": 2587,
      "lodestoneId": "b388be5eb05",
      "mounts": [
        217
      ]
    },
    {
      "uuid": 174,
      "name": {
        "en": "Memoria Misera (Extreme)",
        "fr": "Memoria Misera (extrême)",
        "de": "Memoria Misera (extrem)",
        "ja": "極シタデル・ボズヤ追憶戦"
      },
      "achievementId": 2586,
      "spoilers": true,
      "spoilersUntil": 2587,
      "lodestoneId": "841d3f69efd"
    },
    {
      "uuid": 175,
      "name": {
        "en": "The Seat of Sacrifice (Extreme)",
        "fr": "Le Trône du Sacrifice (extrême)",
        "de": "Krieger des Lichts (extrem)",
        "ja": "極ウォーリア・オブ・ライト討滅戦"
      },
      "achievementId": 2621,
      "spoilers": true,
      "spoilersUntil": 2642,
      "lodestoneId": "1543e03ff37",
      "mounts": [
        226
      ]
    },
    {
      "uuid": 176,
      "name": {
        "en": "Castrum Marinum (Extreme)",
        "fr": "Castrum Marinum (extrême)",
        "de": "Smaragdsturm - Trauma",
        "ja": "極エメラルドウェポン破壊作戦"
      },
      "achievementId": 2718,
      "spoilers": true,
      "spoilersUntil": 2714,
      "lodestoneId": "16e9780d10e",
      "mounts": [
        238
      ]
    },
    {
      "uuid": 177,
      "name": {
        "en": "The Cloud Deck (Extreme)",
        "fr": "Le Tillac des Cirrus (extrême)",
        "de": "Diamantblitz - Trauma",
        "ja": "極ダイヤウェポン捕獲作戦"
      },
      "achievementId": 2846,
      "spoilers": true,
      "spoilersUntil": 2850,
      "lodestoneId": "c4a2acf0912",
      "mounts": [
        249
      ]
    }
  ],
  "shbRaids": [
    {
      "uuid": 178,
      "name": {
        "en": "The Copied Factory",
        "fr": "La réplique de l'usine désaffectée",
        "de": "Die kopierte Fabrik",
        "ja": "複製サレタ工場廃墟"
      },
      "achievementId": 2443,
      "spoilers": true,
      "spoilersUntil": 2298,
      "lodestoneId": "ed86e5291b2",
      "minions": [
        364,
        365
      ]
    },
    {
      "uuid": 179,
      "name": {
        "en": "The Puppets' Bunker",
        "fr": "La base militaire des Pantins",
        "de": "Die Puppenfestung",
        "ja": "人形タチノ軍事基地"
      },
      "achievementId": 2622,
      "spoilers": true,
      "spoilersUntil": 2298,
      "lodestoneId": "889b8d8cfa4",
      "minions": [
        394,
        395
      ]
    },
    {
      "uuid": 180,
      "name": {
        "en": "The Tower at Paradigm's Breach",
        "fr": "La tour de la Contingence",
        "de": "Der Turm, Paradigmenbrecher",
        "ja": "希望ノ砲台：「塔」"
      },
      "achievementId": 2847,
      "spoilers": true,
      "spoilersUntil": 2298,
      "lodestoneId": "f1a29897772",
      "minions": [
        415,
        419
      ]
    },
    {
      "uuid": 181,
      "name": {
        "en": "Eden's Gate",
        "fr": "L'Éveil d'Éden",
        "de": "Edens Erwachen",
        "ja": "希望の園エデン：覚醒"
      },
      "achievementId": 2409,
      "spoilers": true,
      "spoilersUntil": 2298,
      "lodestoneId": "b2a4cb98763",
      "minions": [
        341
      ]
    },
    {
      "uuid": 182,
      "name": {
        "en": "Eden's Verse",
        "fr": "Les Accords d'Éden",
        "de": "Edens Resonanz",
        "ja": "希望の園エデン：共鳴"
      },
      "achievementId": 2591,
      "spoilers": true,
      "spoilersUntil": 2298,
      "lodestoneId": "2024c23c039",
      "minions": [
        332
      ]
    },
    {
      "uuid": 183,
      "name": {
        "en": "Eden's Promise",
        "fr": "La Promesse d'Éden",
        "de": "Edens Verheißung",
        "ja": "希望の園エデン：再生"
      },
      "achievementId": 2719,
      "spoilers": true,
      "spoilersUntil": 2298,
      "lodestoneId": "d53631d5202",
      "minions": [
        398
      ]
    }
  ],
  "shbRaidsSavUlt": [
    {
      "uuid": 184,
      "name": {
        "en": "Eden's Gate (Savage)",
        "fr": "L'Éveil d'Éden (sadique)",
        "de": "Edens Erwachen (episch)",
        "ja": "希望の園エデン零式：覚醒"
      },
      "achievementId": 2412,
      "spoilers": true,
      "spoilersUntil": 2298,
      "lodestoneId": "3f2c9ddbe05",
      "mounts": [
        188
      ],
      "minions": [
        341
      ]
    },
    {
      "uuid": 185,
      "name": {
        "en": "Eden's Verse (Savage)",
        "fr": "Les Accords d'Éden (sadique)",
        "de": "Edens Resonanz (episch)",
        "ja": "希望の園エデン零式：共鳴"
      },
      "achievementId": 2594,
      "spoilers": true,
      "spoilersUntil": 2298,
      "lodestoneId": "46c4d21a738",
      "mounts": [
        219
      ],
      "minions": [
        332
      ]
    },
    {
      "uuid": 186,
      "name": {
        "en": "Eden's Promise (Savage)",
        "fr": "La Promesse d'Éden (sadique)",
        "de": "Edens Verheißung (episch)",
        "ja": "希望の園エデン零式：再生"
      },
      "achievementId": 2722,
      "spoilers": true,
      "spoilersUntil": 2298,
      "lodestoneId": "6a038f0d5ef",
      "mounts": [
        234
      ],
      "minions": [
        398
      ]
    },
    {
      "uuid": 187,
      "name": {
        "en": "The Epic of Alexander (Ultimate)",
        "fr": "L'Odyssée d'Alexander (fatal)",
        "de": "Alexander (fatal)",
        "ja": "絶アレキサンダー討滅戦"
      },
      "achievementId": 2444,
      "spoilers": true,
      "spoilersUntil": 2298,
      "lodestoneId": "b56710190e9"
    }
  ],
  "shbExploratory": [
    {
      "uuid": 188,
      "name": {
        "en": "Castrum Lacus Litore",
        "fr": "Castrum Lacus Litore",
        "de": "Castrum Lacus Litore",
        "ja": "カストルム・ラクスリトレ"
      },
      "achievementId": 2680,
      "spoilers": true,
      "spoilersUntil": 2607,
      "minions": [
        383
      ]
    },
    {
      "uuid": 189,
      "name": {
        "en": "Delubrum Reginae",
        "fr": "Delubrum Reginae",
        "de": "Delubrum Reginae",
        "ja": "グンヒルド・ディルーブラム"
      },
      "achievementId": 2762,
      "spoilers": true,
      "spoilersUntil": 2680,
      "mounts": [
        241
      ]
    },
    {
      "uuid": 190,
      "name": {
        "en": "Delubrum Reginae (Savage)",
        "fr": "Delubrum Reginae (sadique)",
        "de": "Delubrum Reginae (episch)",
        "ja": "グンヒルド・ディルーブラム零式"
      },
      "achievementId": 2765,
      "spoilers": true,
      "spoilersUntil": 2680,
      "mounts": [
        235
      ],
      "minions": [
        404
      ]
    },
    {
      "uuid": 191,
      "name": {
        "en": "Dalriada",
        "fr": "Dalriada",
        "de": "Sturm auf die Dalriada",
        "ja": "旗艦ダル・リアータ"
      },
      "achievementId": 2874,
      "spoilers": true,
      "spoilersUntil": 2762,
      "mounts": [
        212
      ]
    }
  ],
  "ewDungeons": [
    {
      "uuid": 192,
      "name": {
        "en": "The Tower of Zot",
        "fr": "La tour de Zott",
        "de": "Der Turm von Zot",
        "ja": "異形楼閣 ゾットの塔"
      },
      "maxAchievementOneOf": [
        2980,
        2952
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "9c317b74e3a",
      "minions": [
        424
      ]
    },
    {
      "uuid": 193,
      "name": {
        "en": "The Tower of Babil",
        "fr": "La tour de Babil",
        "de": "Der Turm von Babil",
        "ja": "魔導神門 バブイルの塔"
      },
      "maxAchievementOneOf": [
        2981,
        2953
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "3297718033f",
      "minions": [
        426
      ]
    },
    {
      "uuid": 194,
      "name": {
        "en": "Vanaspati",
        "fr": "Vanaspati",
        "de": "Vanaspati",
        "ja": "終末樹海 ヴァナスパティ"
      },
      "maxAchievementOneOf": [
        2982,
        2955
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "dadcd891cc1",
      "minions": [
        431
      ]
    },
    {
      "uuid": 195,
      "name": {
        "en": "Ktisis Hyperboreia",
        "fr": "L'Hyperborée",
        "de": "Ktisis Hyperboreia",
        "ja": "創造環境 ヒュペルボレア造物院"
      },
      "maxAchievementOneOf": [
        2983,
        2956
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "8514a64c969",
      "minions": [
        435
      ]
    },
    {
      "uuid": 196,
      "name": {
        "en": "The Aitiascope",
        "fr": "Le Prisme de l'Aitia",
        "de": "Das Aitiaskop",
        "ja": "星海潜航 アイティオン星晶鏡"
      },
      "maxAchievementOneOf": [
        2984,
        2957
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "fd65b266f55",
      "minions": [
        434
      ]
    },
    {
      "uuid": 197,
      "name": {
        "en": "The Dead Ends",
        "fr": "L'Issue aux Impasses",
        "de": "Das Sternengrab",
        "ja": "最終幻想 レムナント"
      },
      "maxAchievementOneOf": [
        2985,
        2958
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "ba59c193b71",
      "minions": [
        427
      ]
    },
    {
      "uuid": 198,
      "name": {
        "en": "Smileton",
        "fr": "Risette-sur-lune",
        "de": "Smileton",
        "ja": "楽園都市 スマイルトン"
      },
      "achievementId": 2987,
      "spoilers": true,
      "spoilersUntil": 2958,
      "lodestoneId": "175e6a7245d",
      "minions": [
        433
      ]
    },
    {
      "uuid": 199,
      "name": {
        "en": "The Stigma Dreamscape",
        "fr": "Rêve électrique de Stigma-4",
        "de": "Stigma-Holometrie",
        "ja": "電脳夢想 スティグマ・フォー"
      },
      "achievementId": 2986,
      "spoilers": true,
      "spoilersUntil": 2958,
      "lodestoneId": "25f8ec27427",
      "minions": [
        425
      ]
    },
    {
      "uuid": 200,
      "name": {
        "en": "Alzadaal's Legacy",
        "fr": "Le legs d'Alzadaal",
        "de": "Alzadaals Vermächtnis",
        "ja": "近東秘宝 アルザダール海底遺跡群"
      },
      "achievementId": 3070,
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "d56ff366a07",
      "minions": [
        447
      ]
    },
    {
      "uuid": 211,
      "name": {
        "en": "The Fell Court of Troia",
        "fr": "Le Château de Troïa",
        "de": "Der Schwarze Hof von Troia",
        "ja": "異界孤城 トロイアコート"
      },
      "achievementId": 3106,
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "d75f0e7733b",
      "minions": [
        460
      ]
    },
    {
      "uuid": 219,
      "name": {
        "en": "Lapis Manalis",
        "fr": "Lapis Manalis",
        "de": "Lapis Manalis",
        "ja": "雪山冥洞 ラピス・マナリス"
      },
      "achievementId": 3158,
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "ce91893321f",
      "minions": [
        471
      ]
    },
    {
      "uuid": 224,
      "name": {
        "en": "The Aetherfont",
        "fr": "L'île de Haam",
        "de": "Ätherborn",
        "ja": "星霊間欠 ハーム島"
      },
      "achievementId": 3245,
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "ee802d0c0ef",
      "minions": [
        478
      ]
    },
    {
      "uuid": 232,
      "name": {
        "en": "The Lunar Subterrane",
        "fr": "Le Souterrain lunaire",
        "de": "Monduntergrund",
        "ja": "深淵潜行 月の地下渓谷"
      },
      "achievementId": 3400,
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "f3d52caf5b5",
      "minions": [
        497
      ]
    }
  ],
  "ewVariantsCriterions": [
    {
      "uuid": 216,
      "name": {
        "en": "Sil'dihn Subterrane",
        "fr": "Les canalisations sildiennes - Donjon à embranchements",
        "de": "Unstetes Gewölbe: Die Unterstadt von Sil'dih",
        "ja": "シラディハ水道ヴァリアントダンジョン シラディハ水道"
      },
      "maxAchievementOneOf": [
        3147,
        3148,
        3149,
        3150,
        3151
      ],
      "spoilers": true,
      "spoilersUntil": 2958,
      "minions": [
        463,
        464
      ]
    },
    {
      "uuid": 217,
      "name": {
        "en": "Another Sil'dihn Subterrane",
        "fr": "Les canalisations sildiennes annexes - Donjon alternatif",
        "de": "Die kuriose Unterstadt von Sil'dih",
        "ja": "アナザーダンジョン 異聞シラディハ水道"
      },
      "achievementId": 3155,
      "spoilers": true,
      "spoilersUntil": 2958
    },
    {
      "uuid": 218,
      "name": {
        "en": "Another Sil'dihn Subterrane (Savage)",
        "fr": "Les canalisations sildiennes annexes - Donjon alternatif (sadique)",
        "de": "Die kuriose Unterstadt von Sil'dih (episch)",
        "ja": "アナザーダンジョン 異聞シラディハ水道 零式"
      },
      "achievementId": 3156,
      "spoilers": true,
      "spoilersUntil": 2958
    },
    {
      "uuid": 229,
      "name": {
        "en": "Mount Rokkon",
        "fr": "Le mont Rokkon - Donjon à embranchements",
        "de": "Unstetes Gewölbe: Der Rokkon",
        "ja": "ヴァリアントダンジョン 六根山"
      },
      "maxAchievementOneOf": [
        3331,
        3332,
        3333,
        3334,
        3335
      ],
      "spoilers": true,
      "spoilersUntil": 2958,
      "minions": [
        480,
        486,
        490
      ]
    },
    {
      "uuid": 230,
      "name": {
        "en": "Another Mount Rokkon",
        "fr": "Le mont Rokkon - Donjon alternatif",
        "de": "Der kuriose Rokkon",
        "ja": "アナザーダンジョン 異聞六根山"
      },
      "achievementId": 3339,
      "spoilers": true,
      "spoilersUntil": 2958
    },
    {
      "uuid": 231,
      "name": {
        "en": "Another Mount Rokkon (Savage)",
        "fr": "Le mont Rokkon annexe - Donjon alternatif (sadique)",
        "de": "Der kuriose Rokkon (episch)",
        "ja": "アナザーダンジョン 異聞六根山 零式"
      },
      "achievementId": 3340,
      "spoilers": true,
      "spoilersUntil": 2958
    },
    {
      "uuid": 236,
      "name": {
        "en": "Aloalo Island",
        "fr": "L'île d'Aloalo - Donjon à embranchements",
        "de": "Unstetes Gewölbe: Aloalo",
        "ja": "ヴァリアントダンジョン アロアロ島"
      },
      "maxAchievementOneOf": [
        3341,
        3342,
        3343,
        3344,
        3345
      ],
      "spoilers": true,
      "spoilersUntil": 2958,
      "minions": [
        491,
        506
      ]
    },
    {
      "uuid": 237,
      "name": {
        "en": "Another Aloalo Island",
        "fr": "L'île d'Aloalo - Donjon alternatif",
        "de": "Kurioses Aloalo",
        "ja": "アナザーダンジョン 異聞アロアロ島"
      },
      "achievementId": 3349,
      "spoilers": true,
      "spoilersUntil": 2958
    },
    {
      "uuid": 238,
      "name": {
        "en": "Another Aloalo Island (Savage)",
        "fr": "L'île d'Aloalo annexe - Donjon alternatif (sadique)",
        "de": "Kurioses Aloalo (episch)",
        "ja": "アナザーダンジョン 異聞アロアロ島 零式"
      },
      "achievementId": 3350,
      "spoilers": true,
      "spoilersUntil": 2958
    }
  ],
  "ewTrials": [
    {
      "uuid": 201,
      "name": {
        "en": "The Dark Inside",
        "fr": "Le Cratère des Martyrs",
        "de": "Prophetie - Zodiark",
        "ja": "ゾディアーク討滅戦"
      },
      "minAchievementId": 2952,
      "maxAchievementOneOf": [
        2953
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "6eed2137942"
    },
    {
      "uuid": 202,
      "name": {
        "en": "The Mothercrystal",
        "fr": "Le Cristal-mère",
        "de": "Prophetie - Hydaelyn",
        "ja": "ハイデリン討滅戦"
      },
      "minAchievementId": 2956,
      "maxAchievementOneOf": [
        2957
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "044b34a37ca"
    },
    {
      "uuid": 203,
      "name": {
        "en": "The Final Day",
        "fr": "Le Répons final",
        "de": "Prophetie - Endsängerin",
        "ja": "終焉の戦い"
      },
      "minAchievementId": 2957,
      "maxAchievementOneOf": [
        2958
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "7b4070f67f6"
    },
    {
      "uuid": 213,
      "name": {
        "en": "Storm's Crown",
        "fr": "La Toison des tempêtes",
        "de": "Prophetie - Barbarizia",
        "ja": "バルバリシア討滅戦"
      },
      "minAchievementId": 3075,
      "maxAchievementOneOf": [
        3105
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "7db24777c99"
    },
    {
      "uuid": 220,
      "name": {
        "en": "Mount Ordeals",
        "fr": "Le Mont du Supplice",
        "de": "Prophetie - Rubicante",
        "ja": "ルビカンテ討滅戦"
      },
      "minAchievementId": 3105,
      "maxAchievementOneOf": [
        3157
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "524d9878b6b"
    },
    {
      "uuid": 225,
      "name": {
        "en": "The Voidcast Dais",
        "fr": "La Chaire de l'Exilée",
        "de": "Prophetie - Golbez",
        "ja": "ゴルベーザ討滅戦"
      },
      "minAchievementId": 3157,
      "maxAchievementOneOf": [
        3244
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "f1f90009296"
    },
    {
      "uuid": 233,
      "name": {
        "en": "The Abyssal Fracture",
        "fr": "La Fracture abyssale",
        "de": "Prophetie - Zeromus",
        "ja": "ゼロムス討滅戦"
      },
      "minAchievementId": 3244,
      "maxAchievementOneOf": [
        3413
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "dd8721dfa4b"
    },
    {
      "uuid": 239,
      "name": {
        "en": "The Gilded Araya",
        "fr": "Le temple doré d'Araya",
        "de": "Arayas Palast",
        "ja": "アスラ討滅戦"
      },
      "achievementId": 3415,
      "spoilers": true,
      "spoilersUntil": 2958,
      "lodestoneId": "17ba391b62b"
    }
  ],
  "ewTrialsEx": [
    {
      "uuid": 204,
      "name": {
        "en": "The Minstrel's Ballad: Zodiark's Fall",
        "fr": "Le Cratère des Martyrs (extrême)",
        "de": "Eschatos - Zodiark",
        "ja": "極ゾディアーク討滅戦"
      },
      "achievementId": 2988,
      "spoilers": true,
      "spoilersUntil": 2958,
      "lodestoneId": "f40a8f14d6d",
      "mounts": [
        261
      ]
    },
    {
      "uuid": 205,
      "name": {
        "en": "The Minstrel's Ballad: Hydaelyn's Call",
        "fr": "Le Cristal-mère (extrême)",
        "de": "Eschatos - Hydaelyn",
        "ja": "極ハイデリン討滅戦"
      },
      "achievementId": 2989,
      "spoilers": true,
      "spoilersUntil": 2958,
      "lodestoneId": "0dbba05fd0f",
      "mounts": [
        262
      ]
    },
    {
      "uuid": 206,
      "name": {
        "en": "The Minstrel's Ballad: Endsinger's Aria",
        "fr": "Le Répons final (extrême)",
        "de": "Eschatos - Endsängerin",
        "ja": "終極の戦い"
      },
      "achievementId": 3072,
      "spoilers": true,
      "spoilersUntil": 2958,
      "lodestoneId": "0c90d0fd67b",
      "mounts": [
        293
      ]
    },
    {
      "uuid": 214,
      "name": {
        "en": "Storm's Crown (Extreme)",
        "fr": "La Toison des tempêtes (extrême)",
        "de": "Eschatos - Barbarizia",
        "ja": "極バルバリシア討滅戦"
      },
      "achievementId": 3107,
      "spoilers": true,
      "spoilersUntil": 3105,
      "lodestoneId": "7aa78623503",
      "mounts": [
        306
      ]
    },
    {
      "uuid": 221,
      "name": {
        "en": "Mount Ordeals (Extreme)",
        "fr": "Le Mont du Supplice (extrême)",
        "de": "Eschatos - Rubicante",
        "ja": "極ルビカンテ討滅戦"
      },
      "achievementId": 3160,
      "spoilers": true,
      "spoilersUntil": 3157,
      "lodestoneId": "0eb5dd38d5a",
      "mounts": [
        315
      ]
    },
    {
      "uuid": 226,
      "name": {
        "en": "The Voidcast Dais (Extreme)",
        "fr": "La Chaire de l'Exilée (extrême)",
        "de": "Eschatos - Golbez",
        "ja": "極ゴルベーザ討滅戦"
      },
      "achievementId": 3246,
      "spoilers": true,
      "spoilersUntil": 3244,
      "lodestoneId": "ea1daa24090",
      "mounts": [
        325
      ]
    },
    {
      "uuid": 234,
      "name": {
        "en": "The Abyssal Fracture (Extreme)",
        "fr": "La Fracture abyssale (extrême)",
        "de": "Eschatos - Zeromus",
        "ja": "極ゼロムス討滅戦"
      },
      "achievementId": 3402,
      "spoilers": true,
      "spoilersUntil": 3413,
      "lodestoneId": "04dba833267",
      "mounts": [
        332
      ]
    }
  ],
  "ewRaids": [
    {
      "uuid": 207,
      "name": {
        "en": "Aglaia",
        "fr": "Domaine divin - Aglaé",
        "de": "Aglaia",
        "ja": "輝ける神域 アグライア"
      },
      "achievementId": 3073,
      "spoilers": true,
      "spoilersUntil": 2958,
      "lodestoneId": "ced36158c27",
      "minions": [
        451
      ]
    },
    {
      "uuid": 222,
      "name": {
        "en": "Euphrosyne",
        "fr": "Domaine divin - Euphrosyne",
        "de": "Euphrosyne",
        "ja": "喜びの神域 エウプロシュネ"
      },
      "achievementId": 3161,
      "spoilers": true,
      "spoilersUntil": 2958,
      "lodestoneId": "990f420dd6e",
      "minions": [
        474
      ]
    },
    {
      "uuid": 235,
      "name": {
        "en": "Thaleia",
        "fr": "Domaine divin - Thalie",
        "de": "Thaleia",
        "ja": "華めく神域 タレイア"
      },
      "achievementId": 3403,
      "spoilers": true,
      "spoilersUntil": 2958,
      "lodestoneId": "d4b9d40f28b",
      "minions": [
        494
      ]
    },
    {
      "uuid": 208,
      "name": {
        "en": "Pandæmonium: Asphodelos",
        "fr": "Les Limbes du Pandæmonium",
        "de": "Asphodelos",
        "ja": "万魔殿パンデモニウム：辺獄"
      },
      "achievementId": 3035,
      "spoilers": true,
      "spoilersUntil": 2958,
      "lodestoneId": "8766feb6d35",
      "minions": [
        440
      ]
    },
    {
      "uuid": 212,
      "name": {
        "en": "Pandæmonium: Abyssos",
        "fr": "Le Purgatoire du Pandæmonium",
        "de": "Abyssos",
        "ja": "万魔殿パンデモニウム：煉獄"
      },
      "achievementId": 3108,
      "spoilers": true,
      "spoilersUntil": 2958,
      "lodestoneId": "4d2ad8ae660",
      "minions": [
        466
      ]
    },
    {
      "uuid": 227,
      "name": {
        "en": "Pandæmonium: Anabaseios",
        "fr": "Le Paradis du Pandæmonium",
        "de": "Pandæmonium - Anabaseios",
        "ja": "万魔殿パンデモニウム：天獄編"
      },
      "achievementId": 3248,
      "spoilers": true,
      "spoilersUntil": 2958,
      "lodestoneId": "33b1d5ca8c6",
      "minions": [
        487
      ]
    }
  ],
  "ewRaidsSavUlt": [
    {
      "uuid": 209,
      "name": {
        "en": "Pandæmonium: Asphodelos (Savage)",
        "fr": "Les Limbes du Pandæmonium (sadique)",
        "de": "Asphodelos (episch)",
        "ja": "万魔殿パンデモニウム零式：辺獄"
      },
      "achievementId": 3038,
      "spoilers": true,
      "spoilersUntil": 2958,
      "lodestoneId": "ae08cc4d4bf",
      "mounts": [
        265
      ],
      "minions": [
        440
      ]
    },
    {
      "uuid": 215,
      "name": {
        "en": "Pandæmonium: Abyssos (Savage)",
        "fr": "Le Purgatoire du Pandæmonium (sadique)",
        "de": "Abyssos (episch)",
        "ja": "万魔殿パンデモニウム零式：煉獄"
      },
      "achievementId": 3111,
      "spoilers": true,
      "spoilersUntil": 2958,
      "lodestoneId": "415152e3e5d",
      "mounts": [
        305
      ],
      "minions": [
        466
      ]
    },
    {
      "uuid": 228,
      "name": {
        "en": "Pandæmonium: Anabaseios (Savage)",
        "fr": "Le Paradis du Pandæmonium (sadique)",
        "de": "Pandæmonium - Anabaseios (episch)",
        "ja": "万魔殿パンデモニウム零式：天獄編"
      },
      "achievementId": 3251,
      "spoilers": true,
      "spoilersUntil": 2958,
      "lodestoneId": "870a31c60c4",
      "mounts": [
        319
      ],
      "minions": [
        487
      ]
    },
    {
      "uuid": 210,
      "name": {
        "en": "Dragonsong's Reprise (Ultimate)",
        "fr": "La Guerre du chant des dragons (fatal)",
        "de": "Drachenkrieg (fatal)",
        "ja": "絶竜詩戦争"
      },
      "achievementId": 3074,
      "spoilers": true,
      "spoilersUntil": 2958,
      "lodestoneId": "ba184b63c2d"
    },
    {
      "uuid": 223,
      "name": {
        "en": "The Omega Protocol (Ultimate)",
        "fr": "Le Protocole Oméga (fatal)",
        "de": "Omega (fatal)",
        "ja": "絶オメガ検証戦"
      },
      "achievementId": 3162,
      "spoilers": true,
      "spoilersUntil": 2958,
      "lodestoneId": "dccacd176f4"
    }
  ],
  "dtDungeons": [
    {
      "uuid": 240,
      "name": {
        "en": "Ihuykatumu",
        "fr": "La Remontée de l'Ihuykatumu",
        "de": "Ihuykatumu",
        "ja": "濁流遡上 イフイカ・トゥム"
      },
      "maxAchievementOneOf": [
        3517,
        3491
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "259c37be2ea",
      "minions": [
        507
      ]
    },
    {
      "uuid": 241,
      "name": {
        "en": "Worqor Zormor",
        "fr": "Worqor Zormor",
        "de": "Worqor Zormor",
        "ja": "山嶺登頂 ウォーコー・ゾーモー"
      },
      "maxAchievementOneOf": [
        3518,
        3492
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "3234aee78f4",
      "minions": [
        515
      ]
    },
    {
      "uuid": 242,
      "name": {
        "en": "The Skydeep Cenote",
        "fr": "Le cénote des Cieux infinis",
        "de": "Himmelstiefer Cenote",
        "ja": "遺産踏査 天深きセノーテ"
      },
      "maxAchievementOneOf": [
        3519,
        3493
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "e96880d0f74",
      "minions": [
        519
      ]
    },
    {
      "uuid": 243,
      "name": {
        "en": "Vanguard",
        "fr": "L'Avant-garde",
        "de": "Der Außenposten",
        "ja": "外征前哨 ヴァンガード"
      },
      "maxAchievementOneOf": [
        3520,
        3494
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "fde94d8793d",
      "minions": [
        508
      ]
    },
    {
      "uuid": 244,
      "name": {
        "en": "Origenics",
        "fr": "L'Origenèse",
        "de": "Origenik",
        "ja": "魂魄工廠 オリジェニクス"
      },
      "maxAchievementOneOf": [
        3521,
        3495
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "5fed58bd8cb",
      "minions": [
        523
      ]
    },
    {
      "uuid": 245,
      "name": {
        "en": "Alexandria",
        "fr": "Alexandrie",
        "de": "Alexandria",
        "ja": "記憶幻想 アレクサンドリア"
      },
      "maxAchievementOneOf": [
        3522,
        3496
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "1e2a6c0010b",
      "minions": [
        522
      ]
    },
    {
      "uuid": 251,
      "name": {
        "en": "Tender Valley",
        "fr": "La Vallée des Pampas",
        "de": "Kaktorsenke",
        "ja": "荒野秘境 サボテンダーバレー"
      },
      "achievementId": 3523,
      "spoilers": true,
      "spoilersUntil": 3496,
      "lodestoneId": "915e0e65c0c",
      "minions": [
        517
      ]
    },
    {
      "uuid": 252,
      "name": {
        "en": "The Strayborough Deadwalk",
        "fr": "Le Parc-aux-Errants",
        "de": "Mahrlingen-Promenade",
        "ja": "悪夢遊園 ストレイバロー"
      },
      "achievementId": 3524,
      "spoilers": true,
      "spoilersUntil": 3496,
      "lodestoneId": "cd523999c2e",
      "minions": [
        521
      ]
    },
    {
      "uuid": 255,
      "name": {
        "en": "Yuweyawata Field Station",
        "fr": "Le centre de recherche de Yuweyawata",
        "de": "Forschungsstation Yuweyawata",
        "ja": "廃地討究 ユウェヤーワータ"
      },
      "achievementId": 3603,
      "isMsq": true,
      "spoilers": true,
      "spoilersUntil": 3496,
      "lodestoneId": "d6db03218c4",
      "minions": [
        532
      ]
    },
    {
      "uuid": 274,
      "name": {
        "en": "The Underkeep",
        "fr": "La Gardienne de l'Immémorial",
        "de": "Unterfried-Ruinen",
        "ja": "王城旧跡 アンダーキープ"
      },
      "achievementId": 3625,
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "25a4d40f3f1",
      "minions": [
        549
      ]
    },
    {
      "uuid": 280,
      "name": {
        "en": "The Meso Terminal",
        "fr": "Le Mésoterminal",
        "de": "Das Meso-System",
        "ja": "永久幽界 メインターミナル"
      },
      "achievementId": 3803,
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "abbf8a4eef4",
      "minions": [
        561
      ]
    },
    {
      "uuid": 288,
      "name": {
        "en": "Mistwake",
        "fr": "Le Sillage brumeux",
        "de": "Die Nebeltrift",
        "ja": "遺忘行路 ミストウェイク"
      },
      "achievementId": 3888,
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "6a4b324a5c5",
      "minions": [
        577
      ]
    },
    {
      "uuid": 299,
      "name": {
        "en": "The Clyteum",
        "fr": "Le Clyteum",
        "de": "Das Klyteum",
        "ja": "？？？？ クルティウス魔導工廠"
      },
      "achievementId": 3977,
      "isMsq": true,
      "spoilers": true,
      "minions": [
        584
      ]
    }
  ],
  "dtVariantsCriterions": [
    {
      "uuid": 293,
      "name": {
        "en": "The Merchant's Tale"
      },
      "maxAchievementOneOf": [
        3892,
        3893,
        3894,
        3895
      ],
      "spoilers": true,
      "spoilersUntil": 3496
    },
    {
      "uuid": 294,
      "name": {
        "en": "The Merchant's Tale (Advanced)"
      },
      "achievementId": 3898,
      "spoilers": true,
      "spoilersUntil": 3496
    },
    {
      "uuid": 295,
      "name": {
        "en": "Another Merchant's Tale"
      },
      "achievementId": 3899,
      "spoilers": true,
      "spoilersUntil": 3496
    }
  ],
  "dtTrials": [
    {
      "uuid": 246,
      "name": {
        "en": "Worqor Lar Dor",
        "fr": "Worqor Lar Dor",
        "de": "Zel Tajaal - Valigarmanda",
        "ja": "ヴァリガルマンダ討滅戦"
      },
      "maxAchievementOneOf": [
        3492
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "2fc80be63e2"
    },
    {
      "uuid": 247,
      "name": {
        "en": "Everkeep",
        "fr": "Le Pinacle de l'Éternité",
        "de": "Zel Tajaal - Zoraal Ja",
        "ja": "ゾラージャ討滅戦"
      },
      "maxAchievementOneOf": [
        3495
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "72c4bd9bafa"
    },
    {
      "uuid": 248,
      "name": {
        "en": "The Interphos",
        "fr": "Interphos",
        "de": "Zel Tajaal - Ewige Königin",
        "ja": "エターナルクイーン討滅戦"
      },
      "maxAchievementOneOf": [
        3496
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "ba0e236d90e"
    },
    {
      "uuid": 275,
      "name": {
        "en": "Recollection",
        "fr": "Le Sanctuaire du Serment",
        "de": "Zel Tajaal - Zelenia",
        "ja": "ゼレニア討滅戦"
      },
      "maxAchievementOneOf": [
        3633
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "7b8ecdbd6af"
    },
    {
      "uuid": 281,
      "name": {
        "en": "The Ageless Necropolis",
        "fr": "La Nécropole intemporelle",
        "de": "Zel Tajaal - Das Ewige Dunkel",
        "ja": "永遠の闇討滅戦"
      },
      "maxAchievementOneOf": [
        3773
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "8fc44efcf27"
    },
    {
      "uuid": 284,
      "name": {
        "en": "The Windward Wilds",
        "fr": "Chasse à l'Arkveld Gardien",
        "de": "Jagd auf Wächter-Arkveld",
        "ja": "護竜アルシュベルド狩猟戦"
      },
      "maxAchievementOneOf": [
        3822
      ],
      "spoilers": true,
      "spoilersUntil": 3496,
      "lodestoneId": "5c0593fafa3",
      "mounts": [
        399
      ]
    },
    {
      "uuid": 289,
      "name": {
        "en": "Hell on Rails",
        "fr": "Le Convoi maléfique",
        "de": "Zel Tajaal - Doomtrain",
        "ja": "グラシャラボラス討滅戦"
      },
      "maxAchievementOneOf": [
        3863
      ],
      "isMsq": true,
      "spoilers": true,
      "lodestoneId": "2db4beb1880"
    },
    {
      "uuid": 296,
      "name": {
        "en": "The Unmaking",
        "fr": "L'Anticréation",
        "de": "Zel Tajaal - Enuo",
        "ja": "エヌオー討滅戦"
      },
      "maxAchievementOneOf": [
        3942
      ],
      "isMsq": true,
      "spoilers": true
    }
  ],
  "dtTrialsEx": [
    {
      "uuid": 249,
      "name": {
        "en": "Worqor Lar Dor (Extreme)",
        "fr": "Worqor Lar Dor (extrême)",
        "de": "Gok Tajaal - Valigarmanda",
        "ja": "極ヴァリガルマンダ討滅戦"
      },
      "achievementId": 3526,
      "spoilers": true,
      "spoilersUntil": 3496,
      "lodestoneId": "ccc7473c187",
      "mounts": [
        345
      ]
    },
    {
      "uuid": 250,
      "name": {
        "en": "Everkeep (Extreme)",
        "fr": "Le Pinacle de l'Éternité (extrême)",
        "de": "Gok Tajaal - Zoraal Ja",
        "ja": "極ゾラージャ討滅戦"
      },
      "achievementId": 3525,
      "spoilers": true,
      "spoilersUntil": 3496,
      "lodestoneId": "515c012009a",
      "mounts": [
        346
      ]
    },
    {
      "uuid": 256,
      "name": {
        "en": "The Minstrel's Ballad: Sphene's Burden",
        "fr": "Interphos (extrême)",
        "de": "Gok Tajaal - Ewige Königin",
        "ja": "極エターナルクイーン討滅戦"
      },
      "achievementId": 3605,
      "spoilers": true,
      "spoilersUntil": 3496,
      "lodestoneId": "aa6e7d00035",
      "mounts": [
        363
      ]
    },
    {
      "uuid": 276,
      "name": {
        "en": "Recollection (Extreme)",
        "fr": "Le Sanctuaire du Serment (extrême)",
        "de": "Gok Tajaal - Zelenia",
        "ja": "極ゼレニア討滅戦"
      },
      "achievementId": 3626,
      "spoilers": true,
      "spoilersUntil": 3633,
      "lodestoneId": "f68051c8d60",
      "mounts": [
        389
      ]
    },
    {
      "uuid": 282,
      "name": {
        "en": "Minstrel's Ballad: Necron's Embrace",
        "fr": "La Nécropole intemporelle (extrême)",
        "de": "Gok Tajaal - Das Ewige Dunkel",
        "ja": "極永遠の闇討滅戦"
      },
      "achievementId": 3805,
      "spoilers": true,
      "spoilersUntil": 3773,
      "lodestoneId": "403fcc21435",
      "mounts": [
        407
      ]
    },
    {
      "uuid": 285,
      "name": {
        "en": "The Windward Wilds (Extreme)",
        "fr": "Chasse à l'Arkveld Gardien (extrême)",
        "de": "Jagd auf Wächter-Arkveld (schwer)",
        "ja": "極護竜アルシュベルド狩猟戦"
      },
      "achievementId": 3823,
      "spoilers": true,
      "spoilersUntil": 3496,
      "lodestoneId": "6a12ba25136",
      "mounts": [
        399
      ]
    },
    {
      "uuid": 290,
      "name": {
        "en": "Hell on Rails (Extreme)",
        "fr": "Le Convoi maléfique (extrême)",
        "de": "Gok Tajaal - Doomtrain",
        "ja": "極グラシャラボラス討滅戦"
      },
      "achievementId": 3889,
      "spoilers": true,
      "spoilersUntil": 3863,
      "lodestoneId": "f6df7a9a911",
      "mounts": [
        422
      ]
    },
    {
      "uuid": 297,
      "name": {
        "en": "The Unmaking (Extreme)",
        "fr": "L'Anticréation (extrême)",
        "de": "Gok Tajaal - Enuo",
        "ja": "極エヌオー討滅戦"
      },
      "achievementId": 3979,
      "spoilers": true,
      "spoilersUntil": 3942,
      "mounts": [
        444
      ]
    }
  ],
  "dtRaids": [
    {
      "uuid": 257,
      "name": {
        "en": "Jeuno: The First Walk",
        "fr": "Jeuno - La première perambulation",
        "de": "Jeuno: Die erste Etappe",
        "ja": "ジュノ：ザ・ファーストウォーク"
      },
      "achievementId": 3606,
      "spoilers": true,
      "spoilersUntil": 3496,
      "lodestoneId": "1318e475557",
      "minions": [
        528
      ]
    },
    {
      "uuid": 283,
      "name": {
        "en": "San d'Oria: The Second Walk",
        "fr": "San d'Oria - La deuxième perambulation",
        "de": "San d'Oria: Die zweite Etappe",
        "ja": "サンドリア：ザ・セカンドウォーク"
      },
      "achievementId": 3806,
      "spoilers": true,
      "spoilersUntil": 3496,
      "lodestoneId": "2659bec79dd",
      "minions": [
        557
      ]
    },
    {
      "uuid": 298,
      "name": {
        "en": "Windurst: The Third Walk",
        "fr": "Windurst - La troisième perambulation",
        "de": "Windurst: Die dritte Etappe",
        "ja": "ウィンダス：ザ・サードウォーク"
      },
      "achievementId": 3980,
      "spoilers": true,
      "spoilersUntil": 3496,
      "minions": [
        589
      ]
    },
    {
      "uuid": 253,
      "name": {
        "en": "AAC Light-heavyweight Tier",
        "fr": "Poids mi-lourds CCA",
        "de": "Arkadion - Halbschwergewicht",
        "ja": "至天の座アルカディア：ライトヘビー級"
      },
      "achievementId": 3572,
      "spoilers": true,
      "spoilersUntil": 3496,
      "lodestoneId": "d247d8e66b5",
      "minions": [
        524
      ]
    },
    {
      "uuid": 277,
      "name": {
        "en": "AAC Cruiserweight Tier",
        "fr": "Poids lourds-légers CCA",
        "de": "Arkadion - Schwergewicht",
        "ja": "至天の座アルカディア：クルーザー級"
      },
      "achievementId": 3627,
      "spoilers": true,
      "spoilersUntil": 3496,
      "lodestoneId": "435f30bec71"
    },
    {
      "uuid": 291,
      "name": {
        "en": "AAC Heavyweight Tier",
        "fr": "Poids lourds CCA",
        "de": "Arkadion - Superschwergewicht",
        "ja": "至天の座アルカディア：ヘビー級"
      },
      "achievementId": 3865,
      "spoilers": true,
      "spoilersUntil": 3496,
      "lodestoneId": "6e8717f3032",
      "minions": [
        576
      ]
    }
  ],
  "dtRaidsSavUlt": [
    {
      "uuid": 254,
      "name": {
        "en": "AAC Light-heavyweight Tier (Savage)",
        "fr": "Division poids mi-lourds CCA (sadique)",
        "de": "Arkadion - Halbschwergewicht (episch)",
        "ja": "至天の座アルカディア零式：ライトヘビー級"
      },
      "achievementId": 3575,
      "spoilers": true,
      "spoilersUntil": 3496,
      "lodestoneId": "34b593269b4",
      "mounts": [
        349
      ],
      "minions": [
        524
      ]
    },
    {
      "uuid": 278,
      "name": {
        "en": "AAC Cruiserweight Tier (Savage)",
        "fr": "Poids lourds-légers CCA (sadique)",
        "de": "Arkadion - Schwergewicht (episch)",
        "ja": "至天の座アルカディア零式：クルーザー級"
      },
      "achievementId": 3630,
      "spoilers": true,
      "spoilersUntil": 3496,
      "lodestoneId": "e9a3fbb3112",
      "mounts": [
        382
      ]
    },
    {
      "uuid": 292,
      "name": {
        "en": "AAC Heavyweight Tier (Savage)",
        "fr": "Poids lourds CCA (sadique)",
        "de": "Arkadion - Superschwergewicht (episch)",
        "ja": "至天の座アルカディア零式：ヘビー級"
      },
      "achievementId": 3868,
      "spoilers": true,
      "spoilersUntil": 3496,
      "lodestoneId": "55f77a8592c",
      "mounts": [
        413
      ],
      "minions": [
        576
      ]
    },
    {
      "uuid": 273,
      "name": {
        "en": "The Cloud Of Darkness (Chaotic)",
        "fr": "La Tour de Ténèbres (chaotique)",
        "de": "Die Wolke der Dunkelheit (chaotisch)",
        "ja": "滅暗闇の雲激闘戦"
      },
      "achievementId": 3616,
      "spoilers": true,
      "spoilersUntil": 3496,
      "lodestoneId": "4a2a0efdb91",
      "minions": [
        537
      ]
    },
    {
      "uuid": 258,
      "name": {
        "en": "Futures Rewritten (Ultimate)",
        "fr": "Avenirs réécrits (fatal)",
        "de": "Eine zweite Zukunft (fatal) ",
        "ja": "絶もうひとつの未来"
      },
      "achievementId": 3617,
      "spoilers": true,
      "spoilersUntil": 3496,
      "lodestoneId": "d7ca52c7e6c"
    },
    {
      "uuid": 300,
      "name": {
        "en": "Dancing Mad (Ultimate)"
      },
      "achievementId": 4069,
      "spoilers": true,
      "spoilersUntil": 3496
    }
  ],
  "dtExploratory": [
    {
      "uuid": 279,
      "name": {
        "en": "The Forked Tower: Blood"
      },
      "achievementId": 3668,
      "spoilers": true,
      "spoilersUntil": 3496
    },
    {
      "uuid": 301,
      "name": {
        "en": "The Forked Tower: Magic"
      },
      "achievementId": 4006,
      "spoilers": true,
      "spoilersUntil": 3496
    },
    {
      "uuid": 302,
      "name": {
        "en": "The Forked Tower: Magic (Extreme)"
      },
      "achievementId": 4010,
      "spoilers": true,
      "spoilersUntil": 3496
    },
    {
      "uuid": 286,
      "name": {
        "en": "The Final Verse"
      },
      "maxAchievementOneOf": [
        3811
      ],
      "spoilers": true,
      "spoilersUntil": 3496
    },
    {
      "uuid": 287,
      "name": {
        "en": "The Final Verse (Quantum)"
      },
      "achievementId": 3818,
      "spoilers": true,
      "spoilersUntil": 3496
    }
  ]
};

export const ENCOUNTER_EXPANSIONS: readonly EncounterExpansionLayout[] = [
  {
    id: "arr",
    titleKey: "shared.expansion.arr",
    columns: [
      [{ key: "arrDungeons", titleKey: "encounters.dungeons", icon: "dngs", showTotal: true }],
      [
        { key: "arrTrials", titleKey: "encounters.trials", icon: "trials", showTotal: true },
        { key: "arrTrialsEx", titleKey: "encounters.heTrials", icon: "high", showTotal: true },
      ],
      [
        { key: "arrRaids", titleKey: "encounters.raids", icon: "raids", showTotal: true },
        { key: "arrRaidsSavUlt", titleKey: "encounters.heRaids", icon: "high", showTotal: true },
        { key: "arrGuildhests", titleKey: "encounters.guildhests", icon: "guild", showTotal: true },
      ],
    ],
    profileGroups: [
      { key: "arrDungeons", titleKey: "encounters.dungeons", icon: "dngs" },
      { key: "arrTrials", titleKey: "encounters.trials", icon: "trials" },
      { key: "arrRaids", titleKey: "encounters.raids", icon: "raids" },
      { key: "arrGuildhests", titleKey: "encounters.guildhests", icon: "guild" },
      { key: "arrTrialsEx", titleKey: "encounters.heTrials", icon: "high" },
      { key: "arrRaidsSavUlt", titleKey: "encounters.heRaids", icon: "high" },
    ],
  },
  {
    id: "hw",
    titleKey: "shared.expansion.hw",
    columns: [
      [{ key: "hwDungeons", titleKey: "encounters.dungeons", icon: "dngs", showTotal: true }],
      [
        { key: "hwTrials", titleKey: "encounters.trials", icon: "trials", showTotal: true },
        { key: "hwTrialsEx", titleKey: "encounters.heTrials", icon: "high", showTotal: true },
      ],
      [
        { key: "hwRaids", titleKey: "encounters.raids", icon: "raids", showTotal: true },
        { key: "hwRaidsSavUlt", titleKey: "encounters.heRaids", icon: "high", showTotal: true },
      ],
    ],
    profileGroups: [
      { key: "hwDungeons", titleKey: "encounters.dungeons", icon: "dngs" },
      { key: "hwTrials", titleKey: "encounters.trials", icon: "trials" },
      { key: "hwRaids", titleKey: "encounters.raids", icon: "raids" },
      { key: "hwTrialsEx", titleKey: "encounters.heTrials", icon: "high" },
      { key: "hwRaidsSavUlt", titleKey: "encounters.heRaids", icon: "high" },
    ],
  },
  {
    id: "sb",
    titleKey: "shared.expansion.sb",
    columns: [
      [{ key: "sbDungeons", titleKey: "encounters.dungeons", icon: "dngs", showTotal: true }],
      [
        { key: "sbTrials", titleKey: "encounters.trials", icon: "trials", showTotal: true },
        { key: "sbTrialsEx", titleKey: "encounters.heTrials", icon: "high", showTotal: true },
      ],
      [
        { key: "sbRaids", titleKey: "encounters.raids", icon: "raids", showTotal: true },
        { key: "sbRaidsSavUlt", titleKey: "encounters.heRaids", icon: "high", showTotal: true },
        { key: "sbExploratory", titleKey: "encounters.exploratory", icon: "expl", showTotal: true },
      ],
    ],
    profileGroups: [
      { key: "sbDungeons", titleKey: "encounters.dungeons", icon: "dngs" },
      { key: "sbTrials", titleKey: "encounters.trials", icon: "trials" },
      { key: "sbRaids", titleKey: "encounters.raids", icon: "raids" },
      { key: "sbExploratory", titleKey: "encounters.exploratory", icon: "expl" },
      { key: "sbTrialsEx", titleKey: "encounters.heTrials", icon: "high" },
      { key: "sbRaidsSavUlt", titleKey: "encounters.heRaids", icon: "high" },
    ],
  },
  {
    id: "shb",
    titleKey: "shared.expansion.shb",
    columns: [
      [{ key: "shbDungeons", titleKey: "encounters.dungeons", icon: "dngs", showTotal: true }],
      [
        { key: "shbTrials", titleKey: "encounters.trials", icon: "trials", showTotal: true },
        { key: "shbTrialsEx", titleKey: "encounters.heTrials", icon: "high", showTotal: true },
      ],
      [
        { key: "shbRaids", titleKey: "encounters.raids", icon: "raids", showTotal: true },
        { key: "shbRaidsSavUlt", titleKey: "encounters.heRaids", icon: "high", showTotal: true },
        { key: "shbExploratory", titleKey: "encounters.exploratory", icon: "expl", showTotal: true },
      ],
    ],
    profileGroups: [
      { key: "shbDungeons", titleKey: "encounters.dungeons", icon: "dngs" },
      { key: "shbTrials", titleKey: "encounters.trials", icon: "trials" },
      { key: "shbRaids", titleKey: "encounters.raids", icon: "raids" },
      { key: "shbExploratory", titleKey: "encounters.exploratory", icon: "expl" },
      { key: "shbTrialsEx", titleKey: "encounters.heTrials", icon: "high" },
      { key: "shbRaidsSavUlt", titleKey: "encounters.heRaids", icon: "high" },
    ],
  },
  {
    id: "ew",
    titleKey: "shared.expansion.ew",
    columns: [
      [
        { key: "ewDungeons", titleKey: "encounters.dungeons", icon: "dngs", showTotal: true },
        { key: "ewVariantsCriterions", titleKey: "encounters.vcDungeons", icon: "vc", showTotal: true },
      ],
      [
        { key: "ewTrials", titleKey: "encounters.trials", icon: "trials", showTotal: true },
        { key: "ewTrialsEx", titleKey: "encounters.heTrials", icon: "high", showTotal: true },
      ],
      [
        { key: "ewRaids", titleKey: "encounters.raids", icon: "raids", showTotal: true },
        { key: "ewRaidsSavUlt", titleKey: "encounters.heRaids", icon: "high", showTotal: true },
      ],
    ],
    profileGroups: [
      { key: "ewDungeons", titleKey: "encounters.dungeons", icon: "dngs" },
      { key: "ewTrials", titleKey: "encounters.trials", icon: "trials" },
      { key: "ewRaids", titleKey: "encounters.raids", icon: "raids" },
      { key: "ewVariantsCriterions", titleKey: "encounters.vcDungeons", icon: "vc" },
      { key: "ewTrialsEx", titleKey: "encounters.heTrials", icon: "high" },
      { key: "ewRaidsSavUlt", titleKey: "encounters.heRaids", icon: "high" },
    ],
  },
  {
    id: "dt",
    titleKey: "shared.expansion.dt",
    columns: [
      [
        { key: "dtDungeons", titleKey: "encounters.dungeons", icon: "dngs", showTotal: true },
        { key: "dtVariantsCriterions", titleKey: "encounters.vcDungeons", icon: "vc", showTotal: true },
      ],
      [
        { key: "dtTrials", titleKey: "encounters.trials", icon: "trials", showTotal: true },
        { key: "dtTrialsEx", titleKey: "encounters.heTrials", icon: "high", showTotal: true },
      ],
      [
        { key: "dtRaids", titleKey: "encounters.raids", icon: "raids", showTotal: true },
        { key: "dtRaidsSavUlt", titleKey: "encounters.heRaids", icon: "high", showTotal: true },
        { key: "dtExploratory", titleKey: "encounters.exploratory", icon: "expl", showTotal: true },
      ],
    ],
    profileGroups: [
      { key: "dtDungeons", titleKey: "encounters.dungeons", icon: "dngs" },
      { key: "dtTrials", titleKey: "encounters.trials", icon: "trials" },
      { key: "dtRaids", titleKey: "encounters.raids", icon: "raids" },
      { key: "dtVariantsCriterions", titleKey: "encounters.vcDungeons", icon: "vc" },
      { key: "dtExploratory", titleKey: "encounters.exploratory", icon: "expl" },
      { key: "dtTrialsEx", titleKey: "encounters.heTrials", icon: "high" },
      { key: "dtRaidsSavUlt", titleKey: "encounters.heRaids", icon: "high" },
    ],
  },
];
