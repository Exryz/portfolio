import type { RecordSlug } from "./records";

export interface MusicTrack {
  readonly index: number;
  readonly number: number;
  readonly title: string;
  readonly durationSec: number;
  readonly youtubeVideoId?: string;
}

export interface ListeningAlbum {
  readonly id: string;
  readonly recordSlug: RecordSlug;
  readonly title: string;
  readonly shortTitle: string;
  readonly artist: string;
  readonly year: number;
  readonly coverSrc: string;
  readonly deezerAlbumId: number;
  readonly youtubePlaylistIds: readonly string[];
  readonly tracks: readonly MusicTrack[];
}

export const LISTENING: readonly ListeningAlbum[] = [
  {
    "id": "being-funny-in-a-foreign-language",
    "recordSlug": "helpdesk-agent",
    "title": "Being Funny in a Foreign Language",
    "shortTitle": "Being Funny...",
    "artist": "The 1975",
    "year": 2022,
    "coverSrc": "/music/helpdesk-agent.jpg",
    "deezerAlbumId": 848104422,
    "youtubePlaylistIds": [
      "PL7kKt8vvjl0FFwNTRNUz8sSEnF7QT9-NK"
    ],
    "tracks": [
      {
        "index": 0,
        "number": 1,
        "title": "The 1975",
        "durationSec": 250
      },
      {
        "index": 1,
        "number": 2,
        "title": "Happiness",
        "durationSec": 303
      },
      {
        "index": 2,
        "number": 3,
        "title": "Looking For Somebody (To Love)",
        "durationSec": 178
      },
      {
        "index": 3,
        "number": 4,
        "title": "Part Of The Band",
        "durationSec": 260
      },
      {
        "index": 4,
        "number": 5,
        "title": "Oh Caroline",
        "durationSec": 212
      },
      {
        "index": 5,
        "number": 6,
        "title": "I'm In Love With You",
        "durationSec": 262
      },
      {
        "index": 6,
        "number": 7,
        "title": "All I Need To Hear",
        "durationSec": 210
      },
      {
        "index": 7,
        "number": 8,
        "title": "Wintering",
        "durationSec": 165
      },
      {
        "index": 8,
        "number": 9,
        "title": "About You",
        "durationSec": 326
      },
      {
        "index": 9,
        "number": 10,
        "title": "When We Are Together",
        "durationSec": 216
      }
    ]
  },
  {
    "id": "at-their-very-best-msg",
    "recordSlug": "docextract",
    "title": "At Their Very Best (Live from Madison Square Garden)",
    "shortTitle": "At Their Very Best",
    "artist": "The 1975",
    "year": 2022,
    "coverSrc": "/music/docextract.jpg",
    "deezerAlbumId": 499297521,
    "youtubePlaylistIds": [],
    "tracks": [
      {
        "index": 0,
        "number": 1,
        "title": "The 1975 (Live)",
        "durationSec": 143
      },
      {
        "index": 1,
        "number": 2,
        "title": "Looking For Somebody (To Love) (Live)",
        "durationSec": 216
      },
      {
        "index": 2,
        "number": 3,
        "title": "Happiness (Live)",
        "durationSec": 282
      },
      {
        "index": 3,
        "number": 4,
        "title": "Part of the Band (Live)",
        "durationSec": 257
      },
      {
        "index": 4,
        "number": 5,
        "title": "Oh Caroline (Live)",
        "durationSec": 225
      },
      {
        "index": 5,
        "number": 6,
        "title": "I’m In Love With You (Live)",
        "durationSec": 265
      },
      {
        "index": 6,
        "number": 7,
        "title": "All I Need To Hear (Live)",
        "durationSec": 207
      },
      {
        "index": 7,
        "number": 8,
        "title": "Roadkill (Live)",
        "durationSec": 183
      },
      {
        "index": 8,
        "number": 9,
        "title": "fallingforyou (Live)",
        "durationSec": 241
      },
      {
        "index": 9,
        "number": 10,
        "title": "I Like America & America Likes Me (Live)",
        "durationSec": 300
      },
      {
        "index": 10,
        "number": 11,
        "title": "About You (Live)",
        "durationSec": 327
      },
      {
        "index": 11,
        "number": 12,
        "title": "When We Are Together (Live)",
        "durationSec": 361
      },
      {
        "index": 12,
        "number": 13,
        "title": "Consumption (Live)",
        "durationSec": 568
      },
      {
        "index": 13,
        "number": 14,
        "title": "If You're Too Shy (Let Me Know) (Live)",
        "durationSec": 273
      },
      {
        "index": 14,
        "number": 15,
        "title": "TOOTIMETOOTIMETOOTIME (Live)",
        "durationSec": 227
      },
      {
        "index": 15,
        "number": 16,
        "title": "Me & You Together Song (Live)",
        "durationSec": 215
      },
      {
        "index": 16,
        "number": 17,
        "title": "It's Not Living (If It's Not With You) (Live)",
        "durationSec": 253
      },
      {
        "index": 17,
        "number": 18,
        "title": "Paris (Live)",
        "durationSec": 301
      },
      {
        "index": 18,
        "number": 19,
        "title": "Robbers (Live)",
        "durationSec": 371
      },
      {
        "index": 19,
        "number": 20,
        "title": "Somebody Else (Live)",
        "durationSec": 334
      },
      {
        "index": 20,
        "number": 21,
        "title": "I Always Wanna Die (Sometimes) (Live)",
        "durationSec": 324
      },
      {
        "index": 21,
        "number": 22,
        "title": "Love It If We Made It (Live)",
        "durationSec": 256
      },
      {
        "index": 22,
        "number": 23,
        "title": "The Sound (Live)",
        "durationSec": 270
      },
      {
        "index": 23,
        "number": 24,
        "title": "Sex (Live)",
        "durationSec": 219
      },
      {
        "index": 24,
        "number": 25,
        "title": "Give Yourself a Try (Live)",
        "durationSec": 367
      }
    ]
  },
  {
    "id": "red-taylors-version",
    "recordSlug": "cgi-philippines",
    "title": "Red (Taylor's Version)",
    "shortTitle": "Red (TV)",
    "artist": "Taylor Swift",
    "year": 2021,
    "coverSrc": "/music/cgi-philippines.jpg",
    "deezerAlbumId": 272247412,
    "youtubePlaylistIds": [],
    "tracks": [
      {
        "index": 0,
        "number": 1,
        "title": "State Of Grace (Taylor's Version)",
        "durationSec": 295
      },
      {
        "index": 1,
        "number": 2,
        "title": "Red (Taylor's Version)",
        "durationSec": 223
      },
      {
        "index": 2,
        "number": 3,
        "title": "Treacherous (Taylor's Version)",
        "durationSec": 242
      },
      {
        "index": 3,
        "number": 4,
        "title": "I Knew You Were Trouble (Taylor's Version)",
        "durationSec": 219
      },
      {
        "index": 4,
        "number": 5,
        "title": "All Too Well (Taylor's Version)",
        "durationSec": 329
      },
      {
        "index": 5,
        "number": 6,
        "title": "22 (Taylor's Version)",
        "durationSec": 230
      },
      {
        "index": 6,
        "number": 7,
        "title": "I Almost Do (Taylor's Version)",
        "durationSec": 244
      },
      {
        "index": 7,
        "number": 8,
        "title": "We Are Never Ever Getting Back Together (Taylor's Version)",
        "durationSec": 193
      },
      {
        "index": 8,
        "number": 9,
        "title": "Stay Stay Stay (Taylor's Version)",
        "durationSec": 205
      },
      {
        "index": 9,
        "number": 10,
        "title": "The Last Time (Taylor's Version)",
        "durationSec": 299
      },
      {
        "index": 10,
        "number": 11,
        "title": "Holy Ground (Taylor's Version)",
        "durationSec": 202
      },
      {
        "index": 11,
        "number": 12,
        "title": "Sad Beautiful Tragic (Taylor's Version)",
        "durationSec": 284
      },
      {
        "index": 12,
        "number": 13,
        "title": "The Lucky One (Taylor's Version)",
        "durationSec": 240
      },
      {
        "index": 13,
        "number": 14,
        "title": "Everything Has Changed (Taylor's Version)",
        "durationSec": 245
      },
      {
        "index": 14,
        "number": 15,
        "title": "Starlight (Taylor's Version)",
        "durationSec": 220
      },
      {
        "index": 15,
        "number": 16,
        "title": "Begin Again (Taylor's Version)",
        "durationSec": 238
      },
      {
        "index": 16,
        "number": 17,
        "title": "The Moment I Knew (Taylor's Version)",
        "durationSec": 285
      },
      {
        "index": 17,
        "number": 18,
        "title": "Come Back...Be Here (Taylor's Version)",
        "durationSec": 223
      },
      {
        "index": 18,
        "number": 19,
        "title": "Girl At Home (Taylor's Version)",
        "durationSec": 220
      },
      {
        "index": 19,
        "number": 20,
        "title": "State Of Grace (Acoustic Version) (Taylor's Version)",
        "durationSec": 321
      },
      {
        "index": 20,
        "number": 21,
        "title": "Ronan (Taylor's Version)",
        "durationSec": 264
      },
      {
        "index": 21,
        "number": 22,
        "title": "Better Man (Taylor's Version) (From The Vault)",
        "durationSec": 297
      },
      {
        "index": 22,
        "number": 23,
        "title": "Nothing New (Taylor's Version) (From The Vault)",
        "durationSec": 258
      },
      {
        "index": 23,
        "number": 24,
        "title": "Babe (Taylor's Version) (From The Vault)",
        "durationSec": 224
      },
      {
        "index": 24,
        "number": 25,
        "title": "Message In A Bottle (Taylor's Version) (From The Vault)",
        "durationSec": 225
      },
      {
        "index": 25,
        "number": 26,
        "title": "I Bet You Think About Me (Taylor's Version) (From The Vault)",
        "durationSec": 285
      },
      {
        "index": 26,
        "number": 27,
        "title": "Forever Winter (Taylor's Version) (From The Vault)",
        "durationSec": 263
      },
      {
        "index": 27,
        "number": 28,
        "title": "Run (Taylor's Version) (From The Vault)",
        "durationSec": 240
      },
      {
        "index": 28,
        "number": 29,
        "title": "The Very First Night (Taylor's Version) (From The Vault)",
        "durationSec": 200
      },
      {
        "index": 29,
        "number": 30,
        "title": "All Too Well (10 Minute Version) (Taylor's Version) (From The Vault)",
        "durationSec": 613
      }
    ]
  },
  {
    "id": "firestarter-ep",
    "recordSlug": "msc-nu-laguna",
    "title": "FIRESTARTER",
    "shortTitle": "FIRESTARTER",
    "artist": "K/DA",
    "year": 2026,
    "coverSrc": "/music/msc-nu-laguna.jpg",
    "deezerAlbumId": 1125601802,
    "youtubePlaylistIds": [
      "PLNPkqZzZYjPA"
    ],
    "tracks": [
      {
        "index": 0,
        "number": 1,
        "title": "FIRESTARTER",
        "durationSec": 187
      },
      {
        "index": 1,
        "number": 2,
        "title": "WATCH ME",
        "durationSec": 182
      },
      {
        "index": 2,
        "number": 3,
        "title": "NEVER GOING BACK",
        "durationSec": 189
      },
      {
        "index": 3,
        "number": 4,
        "title": "GIRLS",
        "durationSec": 124
      }
    ]
  },
  {
    "id": "frieren-ost-vinyl",
    "recordSlug": "nu-laguna",
    "title": "Frieren: Beyond Journey's End (Original Soundtrack)",
    "shortTitle": "Frieren OST",
    "artist": "Evan Call",
    "year": 2024,
    "coverSrc": "/music/nu-laguna.jpg",
    "deezerAlbumId": 870733732,
    "youtubePlaylistIds": [],
    "tracks": [
      {
        "index": 0,
        "number": 1,
        "title": "Journey of a Lifetime ~ Frieren Main Theme",
        "durationSec": 204,
        "youtubeVideoId": "wJ8onQryXRY"
      },
      {
        "index": 1,
        "number": 2,
        "title": "The End of One Journey",
        "durationSec": 103,
        "youtubeVideoId": "nrUmXxqf4hE"
      },
      {
        "index": 2,
        "number": 3,
        "title": "The Party of Heroes Returns",
        "durationSec": 45
      },
      {
        "index": 3,
        "number": 4,
        "title": "A Well-Earned Celebration",
        "durationSec": 134,
        "youtubeVideoId": "FrZNk-eG0mM"
      },
      {
        "index": 4,
        "number": 5,
        "title": "For 1000 Years",
        "durationSec": 149,
        "youtubeVideoId": "-Dg0gJptVf4"
      },
      {
        "index": 5,
        "number": 6,
        "title": "One Last Adventure",
        "durationSec": 149,
        "youtubeVideoId": "9cE_GM_Xxjo"
      },
      {
        "index": 6,
        "number": 7,
        "title": "Farewell, My Friend",
        "durationSec": 126,
        "youtubeVideoId": "brwdyeC6uTk"
      },
      {
        "index": 7,
        "number": 8,
        "title": "Departures",
        "durationSec": 124,
        "youtubeVideoId": "Oym0smIhphE"
      },
      {
        "index": 8,
        "number": 9,
        "title": "Time Flows Ever Onward",
        "durationSec": 138,
        "youtubeVideoId": "dotPonEUNvo"
      },
      {
        "index": 9,
        "number": 10,
        "title": "Heiter's Request",
        "durationSec": 47
      },
      {
        "index": 10,
        "number": 11,
        "title": "The Precious Moments We Share",
        "durationSec": 69
      },
      {
        "index": 11,
        "number": 12,
        "title": "Life Is Worth Living",
        "durationSec": 132
      },
      {
        "index": 12,
        "number": 13,
        "title": "Before the Light Fades",
        "durationSec": 126
      },
      {
        "index": 13,
        "number": 14,
        "title": "Grassy Turtles and Seed Rats",
        "durationSec": 109,
        "youtubeVideoId": "m21COjRZZMY"
      },
      {
        "index": 14,
        "number": 15,
        "title": "Where the Blue-Moon Weed Grows",
        "durationSec": 182,
        "youtubeVideoId": "OdAf7YClCdw"
      },
      {
        "index": 15,
        "number": 16,
        "title": "Growing Up",
        "durationSec": 73
      },
      {
        "index": 16,
        "number": 17,
        "title": "Phantoms of the Dead",
        "durationSec": 139
      },
      {
        "index": 17,
        "number": 18,
        "title": "Magical Defense Training",
        "durationSec": 59
      },
      {
        "index": 18,
        "number": 19,
        "title": "Qual",
        "durationSec": 106
      },
      {
        "index": 19,
        "number": 20,
        "title": "Evolution of Magic",
        "durationSec": 139
      },
      {
        "index": 20,
        "number": 21,
        "title": "In Times of Peace",
        "durationSec": 83
      },
      {
        "index": 21,
        "number": 22,
        "title": "The Land Where Souls Rest",
        "durationSec": 93
      },
      {
        "index": 22,
        "number": 23,
        "title": "Where Hidden Magic Sleeps",
        "durationSec": 44
      },
      {
        "index": 23,
        "number": 24,
        "title": "Great Mage Flamme",
        "durationSec": 158
      },
      {
        "index": 24,
        "number": 25,
        "title": "Goodbye for Now, Eisen",
        "durationSec": 177
      },
      {
        "index": 25,
        "number": 26,
        "title": "More Than Mere Tales",
        "durationSec": 147
      },
      {
        "index": 26,
        "number": 27,
        "title": "The Warrior's Path",
        "durationSec": 122
      },
      {
        "index": 27,
        "number": 28,
        "title": "Fear Brought Me This Far",
        "durationSec": 139,
        "youtubeVideoId": "1ujIzK_J6tE"
      },
      {
        "index": 28,
        "number": 29,
        "title": "Dragon Smasher",
        "durationSec": 118
      },
      {
        "index": 29,
        "number": 30,
        "title": "Lift My Head From Shadow",
        "durationSec": 155
      },
      {
        "index": 30,
        "number": 31,
        "title": "Life and Legacy",
        "durationSec": 167
      },
      {
        "index": 31,
        "number": 32,
        "title": "Memories for My Master",
        "durationSec": 144
      },
      {
        "index": 32,
        "number": 33,
        "title": "To Travel for Aureole",
        "durationSec": 161
      },
      {
        "index": 33,
        "number": 34,
        "title": "Beyond the Journey's End",
        "durationSec": 340
      },
      {
        "index": 34,
        "number": 35,
        "title": "Zoltraak",
        "durationSec": 141,
        "youtubeVideoId": "zq2t3lC3ipg"
      },
      {
        "index": 35,
        "number": 36,
        "title": "Frieren the Slayer",
        "durationSec": 154
      },
      {
        "index": 36,
        "number": 37,
        "title": "Across the Northern Lands",
        "durationSec": 145
      },
      {
        "index": 37,
        "number": 38,
        "title": "Gone, but Not Forgotten",
        "durationSec": 153
      },
      {
        "index": 38,
        "number": 39,
        "title": "Things That Scheme in the Dark",
        "durationSec": 118
      },
      {
        "index": 39,
        "number": 40,
        "title": "Deep in the Dungeon",
        "durationSec": 113
      },
      {
        "index": 40,
        "number": 41,
        "title": "Time Flows Ever Onward (Short Ver.)",
        "durationSec": 36
      },
      {
        "index": 41,
        "number": 42,
        "title": "Sleepy Frieren",
        "durationSec": 117
      },
      {
        "index": 42,
        "number": 43,
        "title": "Shipwrecks and Treasure",
        "durationSec": 33
      },
      {
        "index": 43,
        "number": 44,
        "title": "A Sunrise Worth Seeing",
        "durationSec": 154
      },
      {
        "index": 44,
        "number": 45,
        "title": "New Friends and Old Faces",
        "durationSec": 138
      },
      {
        "index": 45,
        "number": 46,
        "title": "Sneaking and Shopping",
        "durationSec": 163
      },
      {
        "index": 46,
        "number": 47,
        "title": "Drunkards and Mimics",
        "durationSec": 43
      },
      {
        "index": 47,
        "number": 48,
        "title": "Stark the Pure",
        "durationSec": 109
      },
      {
        "index": 48,
        "number": 49,
        "title": "Odd Clouds",
        "durationSec": 116
      },
      {
        "index": 49,
        "number": 50,
        "title": "To Catch a Stille",
        "durationSec": 56
      },
      {
        "index": 50,
        "number": 51,
        "title": "A Beautiful Word",
        "durationSec": 217
      },
      {
        "index": 51,
        "number": 52,
        "title": "Ancient Magic",
        "durationSec": 138
      },
      {
        "index": 52,
        "number": 53,
        "title": "Knife to the Throat",
        "durationSec": 127
      },
      {
        "index": 53,
        "number": 54,
        "title": "Demon's Bane",
        "durationSec": 232
      },
      {
        "index": 54,
        "number": 55,
        "title": "Seeds of the Past Bear Today's Fruit",
        "durationSec": 163
      },
      {
        "index": 55,
        "number": 56,
        "title": "Headpats and Praise",
        "durationSec": 141
      },
      {
        "index": 56,
        "number": 57,
        "title": "From the Heart",
        "durationSec": 29
      },
      {
        "index": 57,
        "number": 58,
        "title": "Pudding With Friends",
        "durationSec": 48
      },
      {
        "index": 58,
        "number": 59,
        "title": "Fern's Birthday",
        "durationSec": 56
      },
      {
        "index": 59,
        "number": 60,
        "title": "Privilege of the Young",
        "durationSec": 170
      },
      {
        "index": 60,
        "number": 61,
        "title": "Super Secret Magic Potions",
        "durationSec": 107
      },
      {
        "index": 61,
        "number": 62,
        "title": "Handsome Pose Collection",
        "durationSec": 119
      },
      {
        "index": 62,
        "number": 63,
        "title": "Too Many Grimoires",
        "durationSec": 47
      },
      {
        "index": 63,
        "number": 64,
        "title": "Stories Yet Untold",
        "durationSec": 119
      },
      {
        "index": 64,
        "number": 65,
        "title": "Old Man Voll",
        "durationSec": 125
      },
      {
        "index": 65,
        "number": 66,
        "title": "The Magic Within",
        "durationSec": 143
      },
      {
        "index": 66,
        "number": 67,
        "title": "New and Dangerous Magic",
        "durationSec": 124
      },
      {
        "index": 67,
        "number": 68,
        "title": "Waltz for Stark and Fern",
        "durationSec": 116
      },
      {
        "index": 68,
        "number": 69,
        "title": "Mirrored Lotus",
        "durationSec": 106
      },
      {
        "index": 69,
        "number": 70,
        "title": "Song for the Beyond",
        "durationSec": 178
      }
    ]
  }
];

const ALBUM_BY_SLUG: Readonly<Record<RecordSlug, ListeningAlbum>> = {
  "helpdesk-agent": LISTENING[0]!,
  docextract: LISTENING[1]!,
  "cgi-philippines": LISTENING[2]!,
  "msc-nu-laguna": LISTENING[3]!,
  "nu-laguna": LISTENING[4]!,
};

export function getListeningAlbum(slug: RecordSlug): ListeningAlbum {
  return ALBUM_BY_SLUG[slug];
}
