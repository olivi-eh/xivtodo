import type { DutyEntry, DutyGroupRef } from "./catalog";

export type ChallengeCategoryKey =
  | "arrExploration"
  | "hwExploration"
  | "sbExploration"
  | "shbExploration"
  | "ewExploration"
  | "dtExploration"
  | "explExploration"
  | "sightseeingLogs"
  | "potd"
  | "potdSolo"
  | "hoh"
  | "hohSolo"
  | "eo"
  | "eoSolo"
  | "pt"
  | "ptSolo"
  | "shbSharedFATE"
  | "ewSharedFATE"
  | "dtSharedFATE"
  | "bozjanChallenges"
  | "zadnorChallenges"
  | "occultChallenges"
  | "variantChallenges"
  | "treasureHunts"
  | "trusts"
  | "islandSanctuary"
  | "arrFATEs"
  | "hwFATEs"
  | "sbFATEs"
  | "shbFATEs"
  | "ewFATEs"
  | "dtFATEs"
  | "mentorBattle"
  | "mentorTrade"
  | "arrBlu"
  | "hwBlu"
  | "sbBlu"
  | "shbBlu"
  | "maskedCarnivale";

export interface ChallengeSectionLayout {
  id: string;
  titleKey: string;
  columns: ReadonlyArray<ReadonlyArray<DutyGroupRef<ChallengeCategoryKey>>>;
  profileGroups: ReadonlyArray<DutyGroupRef<ChallengeCategoryKey>>;
}

export const CHALLENGE_CATEGORIES: Record<ChallengeCategoryKey, readonly DutyEntry[]> = {
  "arrExploration": [
    {
      "uuid": 1073,
      "name": {
        "en": "Middle La Noscea"
      },
      "achievementId": 647
    },
    {
      "uuid": 1074,
      "name": {
        "en": "Lower La Noscea"
      },
      "achievementId": 648
    },
    {
      "uuid": 1075,
      "name": {
        "en": "Eastern La Noscea"
      },
      "achievementId": 649
    },
    {
      "uuid": 1076,
      "name": {
        "en": "Western La Noscea"
      },
      "achievementId": 650
    },
    {
      "uuid": 1077,
      "name": {
        "en": "Upper La Noscea"
      },
      "achievementId": 651
    },
    {
      "uuid": 1078,
      "name": {
        "en": "Outer La Noscea"
      },
      "achievementId": 677
    },
    {
      "uuid": 1079,
      "name": {
        "en": "Central Shroud"
      },
      "achievementId": 657
    },
    {
      "uuid": 1080,
      "name": {
        "en": "East Shroud"
      },
      "achievementId": 658
    },
    {
      "uuid": 1081,
      "name": {
        "en": "South Shroud"
      },
      "achievementId": 659
    },
    {
      "uuid": 1082,
      "name": {
        "en": "North Shroud"
      },
      "achievementId": 660
    },
    {
      "uuid": 1083,
      "name": {
        "en": "Western Thanalan"
      },
      "achievementId": 652
    },
    {
      "uuid": 1084,
      "name": {
        "en": "Central Thanalan"
      },
      "achievementId": 653
    },
    {
      "uuid": 1085,
      "name": {
        "en": "Eastern Thanalan"
      },
      "achievementId": 654
    },
    {
      "uuid": 1086,
      "name": {
        "en": "Southern Thanalan"
      },
      "achievementId": 655
    },
    {
      "uuid": 1087,
      "name": {
        "en": "Northern Thanalan"
      },
      "achievementId": 656
    },
    {
      "uuid": 1088,
      "name": {
        "en": "Coerthas Central Highlands"
      },
      "achievementId": 661
    },
    {
      "uuid": 1089,
      "name": {
        "en": "Mor Dhona"
      },
      "achievementId": 662
    }
  ],
  "hwExploration": [
    {
      "uuid": 1091,
      "name": {
        "en": "Coerthas Western Highlands \t"
      },
      "achievementId": 1202
    },
    {
      "uuid": 1092,
      "name": {
        "en": "Sea of Clouds"
      },
      "achievementId": 1206
    },
    {
      "uuid": 1093,
      "name": {
        "en": "Dravanian Forelands"
      },
      "achievementId": 1203
    },
    {
      "uuid": 1094,
      "name": {
        "en": "Churning Mists"
      },
      "achievementId": 1205
    },
    {
      "uuid": 1095,
      "name": {
        "en": "Dravanian Hinterlands"
      },
      "achievementId": 1204
    },
    {
      "uuid": 1096,
      "name": {
        "en": "Azys Lla"
      },
      "achievementId": 1207,
      "spoilers": true,
      "spoilersUntil": 1138
    }
  ],
  "sbExploration": [
    {
      "uuid": 1098,
      "name": {
        "en": "The Fringes"
      },
      "achievementId": 1877
    },
    {
      "uuid": 1099,
      "name": {
        "en": "The Peaks"
      },
      "achievementId": 1878
    },
    {
      "uuid": 1100,
      "name": {
        "en": "The Ruby Sea"
      },
      "achievementId": 1880
    },
    {
      "uuid": 1101,
      "name": {
        "en": "Yanxia"
      },
      "achievementId": 1881
    },
    {
      "uuid": 1102,
      "name": {
        "en": "The Azim Steppe"
      },
      "achievementId": 1882
    },
    {
      "uuid": 1103,
      "name": {
        "en": "The Lochs"
      },
      "achievementId": 1879
    }
  ],
  "shbExploration": [
    {
      "uuid": 1105,
      "name": {
        "en": "Lakeland"
      },
      "achievementId": 2371
    },
    {
      "uuid": 1106,
      "name": {
        "en": "Kholusia"
      },
      "achievementId": 2372
    },
    {
      "uuid": 1107,
      "name": {
        "en": "Amh Araeng"
      },
      "achievementId": 2373
    },
    {
      "uuid": 1108,
      "name": {
        "en": "Il Mheg"
      },
      "achievementId": 2374
    },
    {
      "uuid": 1109,
      "name": {
        "en": "The Rak'tika Greatwood"
      },
      "achievementId": 2375
    },
    {
      "uuid": 1110,
      "name": {
        "en": "The Tempest"
      },
      "achievementId": 2376,
      "spoilers": true,
      "spoilersUntil": 2298
    }
  ],
  "ewExploration": [
    {
      "uuid": 1112,
      "name": {
        "en": "Labyrinthos"
      },
      "achievementId": 2974
    },
    {
      "uuid": 1113,
      "name": {
        "en": "Thavnair"
      },
      "achievementId": 2975
    },
    {
      "uuid": 1114,
      "name": {
        "en": "Garlemald"
      },
      "achievementId": 2976
    },
    {
      "uuid": 1115,
      "name": {
        "en": "Mare Lamentorum"
      },
      "achievementId": 2977,
      "spoilers": true,
      "spoilersUntil": 2953
    },
    {
      "uuid": 1116,
      "name": {
        "en": "Elpis"
      },
      "achievementId": 2978,
      "spoilers": true,
      "spoilersUntil": 2956
    },
    {
      "uuid": 1117,
      "name": {
        "en": "Ultima Thule"
      },
      "achievementId": 2979,
      "spoilers": true,
      "spoilersUntil": 2958
    }
  ],
  "dtExploration": [
    {
      "uuid": 1221,
      "name": {
        "en": "Urqopacha"
      },
      "achievementId": 3511
    },
    {
      "uuid": 1222,
      "name": {
        "en": "Kozama'uka"
      },
      "achievementId": 3512
    },
    {
      "uuid": 1223,
      "name": {
        "en": "Yak T'el"
      },
      "achievementId": 3513
    },
    {
      "uuid": 1224,
      "name": {
        "en": "Shaaloani"
      },
      "achievementId": 3514
    },
    {
      "uuid": 1225,
      "name": {
        "en": "Heritage Found"
      },
      "achievementId": 3515
    },
    {
      "uuid": 1226,
      "name": {
        "en": "Living Memory"
      },
      "achievementId": 3516,
      "spoilers": true,
      "spoilersUntil": 3495
    }
  ],
  "explExploration": [
    {
      "uuid": 1119,
      "name": {
        "en": "The Diadem"
      },
      "achievementId": 1404
    },
    {
      "uuid": 1120,
      "name": {
        "en": "Eureka Anemos"
      },
      "achievementId": 2046
    },
    {
      "uuid": 1121,
      "name": {
        "en": "Eureka Pagos"
      },
      "achievementId": 2059
    },
    {
      "uuid": 1122,
      "name": {
        "en": "Eureka Pyros"
      },
      "achievementId": 2158
    },
    {
      "uuid": 1123,
      "name": {
        "en": "Eureka Hydatos"
      },
      "achievementId": 2230
    },
    {
      "uuid": 1124,
      "name": {
        "en": "The Bozjan Southern Front"
      },
      "achievementId": 2620
    },
    {
      "uuid": 1125,
      "name": {
        "en": "Zadnor"
      },
      "achievementId": 2891
    },
    {
      "uuid": 1247,
      "name": {
        "en": "Occult Crescent: South Horn"
      },
      "achievementId": 3743
    },
    {
      "uuid": 1256,
      "name": {
        "en": "Occult Crescent: North Horn"
      },
      "achievementId": 4074
    }
  ],
  "sightseeingLogs": [
    {
      "uuid": 1127,
      "name": {
        "en": "A Realm Reborn (1-20)"
      },
      "achievementId": 928
    },
    {
      "uuid": 1128,
      "name": {
        "en": "A Realm Reborn (21-80)"
      },
      "achievementId": 929
    },
    {
      "uuid": 1129,
      "name": {
        "en": "Heavensward (1-42)"
      },
      "achievementId": 1312
    },
    {
      "uuid": 1130,
      "name": {
        "en": "Heavensward (43-62)"
      },
      "achievementId": 1386
    },
    {
      "uuid": 1131,
      "name": {
        "en": "Stormblood (1-45)"
      },
      "achievementId": 1903
    },
    {
      "uuid": 1132,
      "name": {
        "en": "Stormblood (46-62)"
      },
      "achievementId": 1965
    },
    {
      "uuid": 1133,
      "name": {
        "en": "Shadowbringers (1-45)"
      },
      "achievementId": 2370
    },
    {
      "uuid": 1134,
      "name": {
        "en": "Endwalker (1-46)"
      },
      "achievementId": 2973
    },
    {
      "uuid": 1227,
      "name": {
        "en": "Dawntrail (1-45)"
      },
      "achievementId": 3510
    }
  ],
  "potd": [
    {
      "uuid": 1000,
      "name": {
        "en": "Clear the 50th floor"
      },
      "achievementId": 1580
    },
    {
      "uuid": 1001,
      "name": {
        "en": "Clear the 100th floor"
      },
      "achievementId": 1655
    },
    {
      "uuid": 1002,
      "name": {
        "en": "Clear the 150th floor"
      },
      "achievementId": 1656
    },
    {
      "uuid": 1003,
      "name": {
        "en": "Clear the 200th floor"
      },
      "achievementId": 1657
    }
  ],
  "potdSolo": [
    {
      "uuid": 1006,
      "name": {
        "en": "Clear the 100th floor solo"
      },
      "achievementId": 1660
    },
    {
      "uuid": 1007,
      "name": {
        "en": "Clear the 200th floor solo"
      },
      "achievementId": 1952
    }
  ],
  "hoh": [
    {
      "uuid": 1009,
      "name": {
        "en": "Clear the 30th floor"
      },
      "achievementId": 2049
    },
    {
      "uuid": 1010,
      "name": {
        "en": "Clear the 50th floor"
      },
      "achievementId": 2050
    },
    {
      "uuid": 1011,
      "name": {
        "en": "Clear the 100th floor"
      },
      "achievementId": 2051
    }
  ],
  "hohSolo": [
    {
      "uuid": 1013,
      "name": {
        "en": "Clear the 50th floor solo"
      },
      "achievementId": 2054
    },
    {
      "uuid": 1014,
      "name": {
        "en": "Clear the 100th floor solo"
      },
      "achievementId": 2055
    }
  ],
  "eo": [
    {
      "uuid": 1016,
      "name": {
        "en": "Clear the 30th floor"
      },
      "achievementId": 3176
    },
    {
      "uuid": 1017,
      "name": {
        "en": "Clear the 50th floor"
      },
      "achievementId": 3177
    },
    {
      "uuid": 1018,
      "name": {
        "en": "Clear the 100th floor"
      },
      "achievementId": 3178
    }
  ],
  "eoSolo": [
    {
      "uuid": 1020,
      "name": {
        "en": "Clear the 50th floor solo"
      },
      "achievementId": 3182
    },
    {
      "uuid": 1021,
      "name": {
        "en": "Clear the 100th floor solo"
      },
      "achievementId": 3183
    }
  ],
  "pt": [
    {
      "uuid": 1250,
      "name": {
        "en": "Clear the 30th floor"
      },
      "achievementId": 3809
    },
    {
      "uuid": 1251,
      "name": {
        "en": "Clear the 50th floor"
      },
      "achievementId": 3810
    },
    {
      "uuid": 1252,
      "name": {
        "en": "Clear the 100th floor"
      },
      "achievementId": 3811
    }
  ],
  "ptSolo": [
    {
      "uuid": 1253,
      "name": {
        "en": "Clear the 50th floor solo"
      },
      "achievementId": 3814
    },
    {
      "uuid": 1254,
      "name": {
        "en": "Clear the 100th floor solo"
      },
      "achievementId": 3815
    }
  ],
  "shbSharedFATE": [
    {
      "uuid": 1136,
      "name": {
        "en": "Lakeland"
      },
      "achievementId": 2343
    },
    {
      "uuid": 1137,
      "name": {
        "en": "Kholusia"
      },
      "achievementId": 2344
    },
    {
      "uuid": 1138,
      "name": {
        "en": "Amh Araeng"
      },
      "achievementId": 2345
    },
    {
      "uuid": 1139,
      "name": {
        "en": "Il Mheg"
      },
      "achievementId": 2346
    },
    {
      "uuid": 1140,
      "name": {
        "en": "The Rak'tika Greatwood"
      },
      "achievementId": 2347
    },
    {
      "uuid": 1141,
      "name": {
        "en": "The Tempest"
      },
      "achievementId": 2348,
      "spoilers": true,
      "spoilersUntil": 2298
    }
  ],
  "ewSharedFATE": [
    {
      "uuid": 1143,
      "name": {
        "en": "Labyrinthos"
      },
      "achievementId": 3022
    },
    {
      "uuid": 1144,
      "name": {
        "en": "Thavnair"
      },
      "achievementId": 3023
    },
    {
      "uuid": 1145,
      "name": {
        "en": "Garlemald"
      },
      "achievementId": 3024
    },
    {
      "uuid": 1146,
      "name": {
        "en": "Mare Lamentorum"
      },
      "achievementId": 3025,
      "spoilers": true,
      "spoilersUntil": 2953
    },
    {
      "uuid": 1147,
      "name": {
        "en": "Elpis"
      },
      "achievementId": 3026,
      "spoilers": true,
      "spoilersUntil": 2956
    },
    {
      "uuid": 1148,
      "name": {
        "en": "Ultima Thule"
      },
      "achievementId": 3027,
      "spoilers": true,
      "spoilersUntil": 2958
    }
  ],
  "dtSharedFATE": [
    {
      "uuid": 1228,
      "name": {
        "en": "Urqopacha"
      },
      "achievementId": 3559
    },
    {
      "uuid": 1229,
      "name": {
        "en": "Kozama'uka"
      },
      "achievementId": 3560
    },
    {
      "uuid": 1230,
      "name": {
        "en": "Yak T'el"
      },
      "achievementId": 3561
    },
    {
      "uuid": 1231,
      "name": {
        "en": "Shaaloani"
      },
      "achievementId": 3562
    },
    {
      "uuid": 1232,
      "name": {
        "en": "Heritage Found"
      },
      "achievementId": 3563
    },
    {
      "uuid": 1233,
      "name": {
        "en": "Living Memory"
      },
      "achievementId": 3564,
      "spoilers": true,
      "spoilersUntil": 3495
    }
  ],
  "bozjanChallenges": [
    {
      "uuid": 1159,
      "name": {
        "en": "Defeat Gabriel in a duel"
      },
      "achievementId": 2683
    },
    {
      "uuid": 1160,
      "name": {
        "en": "Defeat Lyon the Beast King in a duel"
      },
      "achievementId": 2684
    },
    {
      "uuid": 1161,
      "name": {
        "en": "Defeat Sartauvoir quo Soranus in a duel"
      },
      "achievementId": 2685
    },
    {
      "uuid": 1162,
      "name": {
        "en": "Complete all Bozjan southern front entries"
      },
      "achievementId": 2671
    },
    {
      "uuid": 1163,
      "name": {
        "en": "Complete all Delubrum Reginae entries"
      },
      "achievementId": 2761
    }
  ],
  "zadnorChallenges": [
    {
      "uuid": 1165,
      "name": {
        "en": "Defeat Hypertuned Dabog in a duel"
      },
      "achievementId": 2877
    },
    {
      "uuid": 1166,
      "name": {
        "en": "Defeat Menenius sas Lanatus in a duel"
      },
      "achievementId": 2878
    },
    {
      "uuid": 1167,
      "name": {
        "en": "Defeat Lyon the Beast King in a duel"
      },
      "achievementId": 2879
    },
    {
      "uuid": 1168,
      "name": {
        "en": "Complete all Zadnor entries"
      },
      "achievementId": 2885
    }
  ],
  "occultChallenges": [
    {
      "uuid": 1248,
      "name": {
        "en": "Complete all Occult Crescent: South Horn entries"
      },
      "achievementId": 3659
    },
    {
      "uuid": 1257,
      "name": {
        "en": "Complete all Occult Crescent: North Horn entries"
      },
      "achievementId": 3997
    }
  ],
  "variantChallenges": [
    {
      "uuid": 1170,
      "name": {
        "en": "Complete all Sil'dihn Subterrane entries"
      },
      "achievementId": 3153
    },
    {
      "uuid": 1171,
      "name": {
        "en": "Unlock all exorcism records on Mount Rokkon"
      },
      "achievementId": 3337
    },
    {
      "uuid": 1172,
      "name": {
        "en": "Unlock all conservation records on Aloalo Island"
      },
      "achievementId": 3347
    },
    {
      "uuid": 1255,
      "name": {
        "en": "Unlock all folklore records in The Merchant's Tale"
      },
      "achievementId": 3897
    }
  ],
  "treasureHunts": [
    {
      "uuid": 1150,
      "name": {
        "en": "The Aquapolis"
      },
      "achievementId": 1552
    },
    {
      "uuid": 1151,
      "name": {
        "en": "The Lost Canals of Uznair"
      },
      "achievementId": 1948
    },
    {
      "uuid": 1152,
      "name": {
        "en": "The Hidden Canals of Uznair"
      },
      "achievementId": 1984
    },
    {
      "uuid": 1153,
      "name": {
        "en": "The Shifting Altars of Uznair"
      },
      "achievementId": 2136
    },
    {
      "uuid": 1154,
      "name": {
        "en": "The Dungeons of Lyhe Ghiah"
      },
      "achievementId": 2405
    },
    {
      "uuid": 1155,
      "name": {
        "en": "The Shifting Oubliettes of Lyhe Ghiah"
      },
      "achievementId": 2744
    },
    {
      "uuid": 1156,
      "name": {
        "en": "The Excitatron 6000"
      },
      "achievementId": 3016
    },
    {
      "uuid": 1157,
      "name": {
        "en": "Shifting Gymnasion Agonon"
      },
      "achievementId": 3214
    },
    {
      "uuid": 1237,
      "name": {
        "en": "Cenote Ja Ja Gural"
      },
      "achievementId": 3553
    },
    {
      "uuid": 1249,
      "name": {
        "en": "Vault Oneiron"
      },
      "achievementId": 3783
    }
  ],
  "trusts": [
    {
      "uuid": 1179,
      "name": {
        "en": "Level up all NPCs to 80"
      },
      "achievementId": 2336
    },
    {
      "uuid": 1180,
      "name": {
        "en": "Level up all NPCs to 90"
      },
      "achievementId": 2972
    },
    {
      "uuid": 1234,
      "name": {
        "en": "Level up all NPCs to 100"
      },
      "achievementId": 3509
    }
  ],
  "islandSanctuary": [
    {
      "uuid": 1174,
      "name": {
        "en": "Achieve sanctuary rank 10"
      },
      "achievementId": 3089
    },
    {
      "uuid": 1175,
      "name": {
        "en": "Achieve sanctuary rank 12"
      },
      "achievementId": 3186
    },
    {
      "uuid": 1176,
      "name": {
        "en": "Achieve sanctuary rank 16"
      },
      "achievementId": 3254
    },
    {
      "uuid": 1177,
      "name": {
        "en": "Achieve sanctuary rank 20"
      },
      "achievementId": 3399
    }
  ],
  "arrFATEs": [
    {
      "uuid": 1182,
      "name": {
        "en": "He Taketh It with His Eyes"
      },
      "achievementId": 792
    },
    {
      "uuid": 1183,
      "name": {
        "en": "Steel Reign"
      },
      "achievementId": 793
    },
    {
      "uuid": 1184,
      "name": {
        "en": "Go, Go, Gorgimera"
      },
      "achievementId": 794
    },
    {
      "uuid": 1185,
      "name": {
        "en": "The Eyes Have It"
      },
      "achievementId": 795
    },
    {
      "uuid": 1186,
      "name": {
        "en": "It's Not Lupus"
      },
      "achievementId": 796
    },
    {
      "uuid": 1187,
      "name": {
        "en": "Lazy for You"
      },
      "achievementId": 797
    },
    {
      "uuid": 1188,
      "name": {
        "en": "Dark Devices - The End"
      },
      "achievementId": 798
    },
    {
      "uuid": 1189,
      "name": {
        "en": "Svara's Fall / Fury"
      },
      "achievementId": 799
    },
    {
      "uuid": 1190,
      "name": {
        "en": "Clearing / Defending / Keeping the Hive"
      },
      "achievementId": 800
    },
    {
      "uuid": 1191,
      "name": {
        "en": "Attack on Highbridge: Act III"
      },
      "achievementId": 801
    },
    {
      "uuid": 1192,
      "name": {
        "en": "Poor Maid's Misfortune"
      },
      "achievementId": 802
    }
  ],
  "hwFATEs": [
    {
      "uuid": 1194,
      "name": {
        "en": "Coeurls Chase Boys Chase Coeurls"
      },
      "achievementId": 1359
    },
    {
      "uuid": 1195,
      "name": {
        "en": "Vedrfolnir Devoteth"
      },
      "achievementId": 1360
    },
    {
      "uuid": 1196,
      "name": {
        "en": "We Fought a Dzu"
      },
      "achievementId": 1361
    },
    {
      "uuid": 1197,
      "name": {
        "en": "Special Tarasque Force"
      },
      "achievementId": 1362
    },
    {
      "uuid": 1198,
      "name": {
        "en": "Metal Gears Revengeance 2"
      },
      "achievementId": 1363
    },
    {
      "uuid": 1199,
      "name": {
        "en": "Darkscale Devoureth"
      },
      "achievementId": 1364
    },
    {
      "uuid": 1200,
      "name": {
        "en": "On Dangerous Ground"
      },
      "achievementId": 1365
    }
  ],
  "sbFATEs": [
    {
      "uuid": 1202,
      "name": {
        "en": "The Evil Seed"
      },
      "achievementId": 1923
    },
    {
      "uuid": 1203,
      "name": {
        "en": "Rattle and Humbaba"
      },
      "achievementId": 1924
    },
    {
      "uuid": 1204,
      "name": {
        "en": "Tall Tale"
      },
      "achievementId": 1925
    },
    {
      "uuid": 1205,
      "name": {
        "en": "Never Say Daimyo"
      },
      "achievementId": 1926
    },
    {
      "uuid": 1206,
      "name": {
        "en": "Curiosity Killed the Catfish"
      },
      "achievementId": 1927
    },
    {
      "uuid": 1207,
      "name": {
        "en": "Wham, Bam, Thank You, Mammoth"
      },
      "achievementId": 1928
    },
    {
      "uuid": 1208,
      "name": {
        "en": "Foxy Lady"
      },
      "achievementId": 1929
    },
    {
      "uuid": 1209,
      "name": {
        "en": "A Horse Outside"
      },
      "achievementId": 1930
    },
    {
      "uuid": 1210,
      "name": {
        "en": "The Dataqi Chronicles: Dominion"
      },
      "achievementId": 1931
    }
  ],
  "shbFATEs": [
    {
      "uuid": 1212,
      "name": {
        "en": "Deadly Nightshade"
      },
      "achievementId": 2337
    },
    {
      "uuid": 1213,
      "name": {
        "en": "The Elderblade"
      },
      "achievementId": 2338
    },
    {
      "uuid": 1214,
      "name": {
        "en": "Fuath to Be Reckoned With"
      },
      "achievementId": 2339
    },
    {
      "uuid": 1215,
      "name": {
        "en": "Tojil Eclipse"
      },
      "achievementId": 2340
    },
    {
      "uuid": 1216,
      "name": {
        "en": "A Finale Most Formidable"
      },
      "achievementId": 2341
    },
    {
      "uuid": 1217,
      "name": {
        "en": "The Head, the Tail, the Whole Damned Thing"
      },
      "achievementId": 2342
    }
  ],
  "ewFATEs": [
    {
      "uuid": 1219,
      "name": {
        "en": "Devout Pilgrims vs. Daivadipa"
      },
      "achievementId": 3029
    },
    {
      "uuid": 1220,
      "name": {
        "en": "Omicron Recall: Killing Order"
      },
      "achievementId": 3030
    }
  ],
  "dtFATEs": [
    {
      "uuid": 1235,
      "name": {
        "en": "The Serpentlord Seethes"
      },
      "achievementId": 3566
    },
    {
      "uuid": 1236,
      "name": {
        "en": "Mascot Murder"
      },
      "achievementId": 3567
    }
  ],
  "mentorBattle": [
    {
      "uuid": 1238,
      "name": {
        "en": "Complete 1,000 instanced encounters"
      },
      "achievementId": 746
    },
    {
      "uuid": 1239,
      "name": {
        "en": "Receive 1,500 player commendations"
      },
      "achievementId": 1035
    },
    {
      "uuid": 1240,
      "name": {
        "en": "Complete the Dawntrail tank role quest"
      },
      "achievementId": 3499
    },
    {
      "uuid": 1241,
      "name": {
        "en": "Complete the Dawntrail healer role quest"
      },
      "achievementId": 3500
    },
    {
      "uuid": 1242,
      "name": {
        "en": "Complete one Dawntrail DPS role quests"
      },
      "maxAchievementOneOf": [
        3501,
        3502,
        3503
      ]
    }
  ],
  "mentorTrade": [
    {
      "uuid": 1243,
      "name": {
        "en": "Gather or catch 300 collectables"
      },
      "achievementId": 1292
    },
    {
      "uuid": 1244,
      "name": {
        "en": "Synthesize 100 collectables"
      },
      "achievementId": 1289
    },
    {
      "uuid": 1245,
      "name": {
        "en": "Achieve level 100 with one DoL class"
      },
      "maxAchievementOneOf": [
        3459,
        3460,
        3461
      ]
    },
    {
      "uuid": 1246,
      "name": {
        "en": "Achieve level 100 with one DoH class"
      },
      "maxAchievementOneOf": [
        3451,
        3452,
        3453,
        3454,
        3455,
        3456,
        3457,
        3458
      ]
    }
  ],
  "arrBlu": [
    {
      "uuid": 1030,
      "name": {
        "en": "The Bowl of Embers (Extreme)"
      },
      "achievementId": 2454
    },
    {
      "uuid": 1031,
      "name": {
        "en": "The Navel (Extreme)"
      },
      "achievementId": 2455
    },
    {
      "uuid": 1032,
      "name": {
        "en": "The Howling Eye (Extreme)"
      },
      "achievementId": 2456
    },
    {
      "uuid": 1033,
      "name": {
        "en": "Thornmarch (Extreme)"
      },
      "achievementId": 2457
    },
    {
      "uuid": 1034,
      "name": {
        "en": "The Whorleater (Extreme)"
      },
      "achievementId": 2458
    },
    {
      "uuid": 1035,
      "name": {
        "en": "The Striking Tree (Extreme)"
      },
      "achievementId": 2459
    },
    {
      "uuid": 1036,
      "name": {
        "en": "Akh Afah Amphitheatre (Extreme)"
      },
      "achievementId": 2460
    },
    {
      "uuid": 1037,
      "name": {
        "en": "The Binding Coil of Bahamut - Turn 5"
      },
      "achievementId": 2461
    },
    {
      "uuid": 1038,
      "name": {
        "en": "The Second Coil of Bahamut - Turn 4"
      },
      "achievementId": 2462
    },
    {
      "uuid": 1039,
      "name": {
        "en": "The Final Coil of Bahamut - Turn 4"
      },
      "achievementId": 2463
    }
  ],
  "hwBlu": [
    {
      "uuid": 1041,
      "name": {
        "en": "Thok ast Thok (Extreme)"
      },
      "achievementId": 2464
    },
    {
      "uuid": 1042,
      "name": {
        "en": "The Limitless Blue (Extreme)"
      },
      "achievementId": 2465
    },
    {
      "uuid": 1043,
      "name": {
        "en": "The Minstrel's Ballad: Thordan's Reign"
      },
      "achievementId": 2466
    },
    {
      "uuid": 1044,
      "name": {
        "en": "The Minstrel's Ballad: Nidhogg's Rage"
      },
      "achievementId": 2468
    },
    {
      "uuid": 1045,
      "name": {
        "en": "Containment Bay S1T7 (Extreme)"
      },
      "achievementId": 2467
    },
    {
      "uuid": 1046,
      "name": {
        "en": "Containment Bay P1T6 (Extreme)"
      },
      "achievementId": 2469
    },
    {
      "uuid": 1047,
      "name": {
        "en": "Containment Bay Z1T9 (Extreme)"
      },
      "achievementId": 2470
    },
    {
      "uuid": 1048,
      "name": {
        "en": "The Burden of the Father (Savage)"
      },
      "achievementId": 2471
    },
    {
      "uuid": 1049,
      "name": {
        "en": "The Burden of the Son (Savage)"
      },
      "achievementId": 2472
    },
    {
      "uuid": 1050,
      "name": {
        "en": "The Soul of the Creator (Savage)"
      },
      "achievementId": 2473
    }
  ],
  "sbBlu": [
    {
      "uuid": 1052,
      "name": {
        "en": "Pool of Tribute (Extreme)"
      },
      "achievementId": 2729
    },
    {
      "uuid": 1053,
      "name": {
        "en": "Emanation (Extreme)"
      },
      "achievementId": 2730
    },
    {
      "uuid": 1054,
      "name": {
        "en": "The Minstrel's Ballad: Shinryu's Domain"
      },
      "achievementId": 2731
    },
    {
      "uuid": 1055,
      "name": {
        "en": "The Minstrel's Ballad: Tsukuyomi's Pain"
      },
      "achievementId": 2732
    },
    {
      "uuid": 1056,
      "name": {
        "en": "The Jade Stoa (Extreme)"
      },
      "achievementId": 2733
    },
    {
      "uuid": 1057,
      "name": {
        "en": "Hells' Kier (Extreme)"
      },
      "achievementId": 2734
    },
    {
      "uuid": 1058,
      "name": {
        "en": "The Wreath of Snakes (Extreme)"
      },
      "achievementId": 2735
    },
    {
      "uuid": 1059,
      "name": {
        "en": "Deltascape V4.0 (Savage)"
      },
      "achievementId": 2736
    },
    {
      "uuid": 1060,
      "name": {
        "en": "Sigmascape V4.0 (Savage)"
      },
      "achievementId": 2737
    },
    {
      "uuid": 1061,
      "name": {
        "en": "Alphascape V4.0 (Savage)"
      },
      "achievementId": 2738
    }
  ],
  "shbBlu": [
    {
      "uuid": 1063,
      "name": {
        "en": "The Dancing Plague (Extreme)"
      },
      "achievementId": 3320
    },
    {
      "uuid": 1064,
      "name": {
        "en": "The Crown of the Immaculate (Extreme)"
      },
      "achievementId": 3321
    },
    {
      "uuid": 1065,
      "name": {
        "en": "The Minstrel's Ballad: Hades's Elegy"
      },
      "achievementId": 3322
    },
    {
      "uuid": 1066,
      "name": {
        "en": "The Cinder Drift (Extreme)"
      },
      "achievementId": 3323
    },
    {
      "uuid": 1067,
      "name": {
        "en": "Castrum Marinum (Extreme)"
      },
      "achievementId": 3325
    },
    {
      "uuid": 1068,
      "name": {
        "en": "The Cloud Deck (Extreme)"
      },
      "achievementId": 3326
    },
    {
      "uuid": 1069,
      "name": {
        "en": "Eden's Gate: Sepulture (Savage)"
      },
      "achievementId": 3327
    },
    {
      "uuid": 1070,
      "name": {
        "en": "Eden's Verse: Refulgence (Savage)"
      },
      "achievementId": 3328
    },
    {
      "uuid": 1071,
      "name": {
        "en": "Eden's Promise: Eternity (Savage)"
      },
      "achievementId": 3329
    }
  ],
  "maskedCarnivale": [
    {
      "uuid": 1023,
      "name": {
        "en": "Complete 5 stages"
      },
      "achievementId": 2204
    },
    {
      "uuid": 1024,
      "name": {
        "en": "Complete 10 stages"
      },
      "achievementId": 2205
    },
    {
      "uuid": 1025,
      "name": {
        "en": "Complete 15 stages"
      },
      "achievementId": 2206
    },
    {
      "uuid": 1026,
      "name": {
        "en": "Complete 20 stages"
      },
      "achievementId": 2207
    },
    {
      "uuid": 1027,
      "name": {
        "en": "Complete 25 stages"
      },
      "achievementId": 2208
    },
    {
      "uuid": 1028,
      "name": {
        "en": "Complete 30 stages"
      },
      "achievementId": 2449
    }
  ]
};

export const CHALLENGE_SECTIONS: readonly ChallengeSectionLayout[] = [
  {
    id: "exploration",
    titleKey: "challenges.exploration",
    columns: [
      [
        { key: "arrExploration", titleKey: "shared.expansion.arr", icon: "magnifier" },
        { key: "hwExploration", titleKey: "shared.expansion.hw", icon: "magnifier" },
      ],
      [
        { key: "sbExploration", titleKey: "shared.expansion.sb", icon: "magnifier" },
        { key: "shbExploration", titleKey: "shared.expansion.shb", icon: "magnifier" },
        { key: "ewExploration", titleKey: "shared.expansion.ew", icon: "magnifier" },
      ],
      [
        { key: "dtExploration", titleKey: "shared.expansion.dt", icon: "magnifier" },
        { key: "explExploration", titleKey: "challenges.exploratoryMissions", icon: "magnifier" },
        { key: "sightseeingLogs", titleKey: "challenges.sightseeingLogs", icon: "magnifier" },
      ],
    ],
    profileGroups: [
      { key: "arrExploration", titleKey: "shared.expansion.arr", icon: "magnifier" },
      { key: "hwExploration", titleKey: "shared.expansion.hw", icon: "magnifier" },
      { key: "sbExploration", titleKey: "shared.expansion.sb", icon: "magnifier" },
      { key: "shbExploration", titleKey: "shared.expansion.shb", icon: "magnifier" },
      { key: "ewExploration", titleKey: "shared.expansion.ew", icon: "magnifier" },
      { key: "dtExploration", titleKey: "shared.expansion.dt", icon: "magnifier" },
      { key: "explExploration", titleKey: "challenges.exploratoryMissions", icon: "magnifier" },
      { key: "sightseeingLogs", titleKey: "challenges.sightseeingLogs", icon: "magnifier" },
    ],
  },
  {
    id: "deep-dungeons",
    titleKey: "challenges.deepDungeons",
    columns: [
      [
        { key: "potd", titleKey: "challenges.potd", icon: "deepdungeons" },
        { key: "hoh", titleKey: "challenges.hoh", icon: "deepdungeons" },
      ],
      [
        { key: "eo", titleKey: "challenges.eo", icon: "deepdungeons" },
        { key: "pt", titleKey: "challenges.pt", icon: "deepdungeons" },
      ],
      [
        { key: "potdSolo", titleKey: "challenges.potdSolo", icon: "deepdungeons" },
        { key: "hohSolo", titleKey: "challenges.hohSolo", icon: "deepdungeons" },
        { key: "eoSolo", titleKey: "challenges.eoSolo", icon: "deepdungeons" },
        { key: "ptSolo", titleKey: "challenges.ptSolo", icon: "deepdungeons" },
      ],
    ],
    profileGroups: [
      { key: "potd", titleKey: "challenges.potd", icon: "deepdungeons" },
      { key: "potdSolo", titleKey: "challenges.potdSolo", icon: "deepdungeons" },
      { key: "hoh", titleKey: "challenges.hoh", icon: "deepdungeons" },
      { key: "hohSolo", titleKey: "challenges.hohSolo", icon: "deepdungeons" },
      { key: "eo", titleKey: "challenges.eo", icon: "deepdungeons" },
      { key: "eoSolo", titleKey: "challenges.eoSolo", icon: "deepdungeons" },
      { key: "pt", titleKey: "challenges.pt", icon: "deepdungeons" },
      { key: "ptSolo", titleKey: "challenges.ptSolo", icon: "deepdungeons" },
    ],
  },
  {
    id: "miscellaneous",
    titleKey: "challenges.miscellaneous",
    columns: [
      [
        { key: "shbSharedFATE", titleKey: "challenges.sharedFateShB", icon: "fate" },
        { key: "ewSharedFATE", titleKey: "challenges.sharedFateEW", icon: "fate" },
        { key: "dtSharedFATE", titleKey: "challenges.sharedFateDT", icon: "fate" },
      ],
      [
        { key: "bozjanChallenges", titleKey: "challenges.bozjanSouthernFront", icon: "field" },
        { key: "zadnorChallenges", titleKey: "challenges.zadnor", icon: "field" },
        { key: "occultChallenges", titleKey: "challenges.occultCrescent", icon: "field" },
        { key: "variantChallenges", titleKey: "challenges.variantDungeons", icon: "vc" },
      ],
      [
        { key: "treasureHunts", titleKey: "challenges.treasureHuntClears", icon: "treasure" },
        { key: "trusts", titleKey: "challenges.trusts", icon: "leveling" },
        { key: "islandSanctuary", titleKey: "challenges.islandSanctuary", icon: "island" },
      ],
    ],
    profileGroups: [
      { key: "shbSharedFATE", titleKey: "challenges.sharedFateShB", icon: "fate" },
      { key: "ewSharedFATE", titleKey: "challenges.sharedFateEW", icon: "fate" },
      { key: "dtSharedFATE", titleKey: "challenges.sharedFateDT", icon: "fate" },
      { key: "bozjanChallenges", titleKey: "challenges.bozjanSouthernFront", icon: "field" },
      { key: "zadnorChallenges", titleKey: "challenges.zadnor", icon: "field" },
      { key: "occultChallenges", titleKey: "challenges.occultCrescent", icon: "field" },
      { key: "variantChallenges", titleKey: "challenges.variantDungeons", icon: "vc" },
      { key: "treasureHunts", titleKey: "challenges.treasureHuntClears", icon: "treasure" },
      { key: "trusts", titleKey: "challenges.trusts", icon: "leveling" },
      { key: "islandSanctuary", titleKey: "challenges.islandSanctuary", icon: "island" },
    ],
  },
  {
    id: "achievement-fates",
    titleKey: "challenges.achievementFates",
    columns: [
      [{ key: "arrFATEs", titleKey: "shared.expansion.arr", icon: "fate" }],
      [
        { key: "hwFATEs", titleKey: "shared.expansion.hw", icon: "fate" },
        { key: "sbFATEs", titleKey: "shared.expansion.sb", icon: "fate" },
      ],
      [
        { key: "shbFATEs", titleKey: "shared.expansion.shb", icon: "fate" },
        { key: "ewFATEs", titleKey: "shared.expansion.ew", icon: "fate" },
        { key: "dtFATEs", titleKey: "shared.expansion.dt", icon: "fate" },
      ],
    ],
    profileGroups: [
      { key: "arrFATEs", titleKey: "shared.expansion.arr", icon: "fate" },
      { key: "hwFATEs", titleKey: "shared.expansion.hw", icon: "fate" },
      { key: "sbFATEs", titleKey: "shared.expansion.sb", icon: "fate" },
      { key: "shbFATEs", titleKey: "shared.expansion.shb", icon: "fate" },
      { key: "ewFATEs", titleKey: "shared.expansion.ew", icon: "fate" },
      { key: "dtFATEs", titleKey: "shared.expansion.dt", icon: "fate" },
    ],
  },
  {
    id: "mentor-status",
    titleKey: "challenges.mentorStatus",
    columns: [
      [{ key: "mentorBattle", titleKey: "challenges.mentorBattle", icon: "mentor" }],
      [{ key: "mentorTrade", titleKey: "challenges.mentorTrade", icon: "mentor" }],
    ],
    profileGroups: [
      { key: "mentorBattle", titleKey: "challenges.mentorBattle", icon: "mentor" },
      { key: "mentorTrade", titleKey: "challenges.mentorTrade", icon: "mentor" },
    ],
  },
  {
    id: "blue-mage",
    titleKey: "challenges.blueMage",
    columns: [
      [
        { key: "arrBlu", titleKey: "challenges.blueARR", icon: "blu" },
        { key: "hwBlu", titleKey: "challenges.blueHW", icon: "blu" },
      ],
      [
        { key: "sbBlu", titleKey: "challenges.blueSB", icon: "blu" },
        { key: "shbBlu", titleKey: "challenges.blueShB", icon: "blu" },
      ],
      [{ key: "maskedCarnivale", titleKey: "challenges.maskedCarnivale", icon: "blu" }],
    ],
    profileGroups: [
      { key: "arrBlu", titleKey: "challenges.blueARR", icon: "blu" },
      { key: "hwBlu", titleKey: "challenges.blueHW", icon: "blu" },
      { key: "sbBlu", titleKey: "challenges.blueSB", icon: "blu" },
      { key: "shbBlu", titleKey: "challenges.blueShB", icon: "blu" },
      { key: "maskedCarnivale", titleKey: "challenges.maskedCarnivale", icon: "blu" },
    ],
  },
];
