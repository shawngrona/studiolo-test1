"use strict";
var LunaChannel = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // src/global.ts
  var global_exports = {};
  __export(global_exports, {
    DELAY_BUS: () => DELAY_BUS,
    EQ_BANDS: () => EQ_BANDS,
    Eq: () => Eq,
    EqBand: () => EqBand,
    FACTORY_PRESETS: () => FACTORY_PRESETS,
    MODULE_CHOICES: () => MODULE_CHOICES,
    Module: () => Module,
    PARAMS: () => PARAMS,
    PLUGIN_ID: () => PLUGIN_ID,
    REVERB_BUS: () => REVERB_BUS,
    SLOT_COUNT: () => SLOT_COUNT,
    Strip: () => Strip,
    VERSION: () => VERSION,
    canSend: () => canSend,
    connectSend: () => connectSend,
    ensureFxBus: () => ensureFxBus,
    find: () => find,
    findFxBus: () => findFxBus,
    findSend: () => findSend,
    insert: () => insert,
    isStrip: () => isStrip,
    moduleChoice: () => moduleChoice,
    parseEntry: () => parseEntry,
    resolveChain: () => resolveChain,
    setOption: () => setOption,
    setText: () => setText
  });

  // src/params.generated.ts
  var PLUGIN_ID = "uaudio_luna_channel";
  var FACTORY_PRESETS = ["Default", "MAIN", "Tracks and Instruments", "Buses"];
  var SLOT_COUNT = 6;
  var MODULE_CHOICES = [
    null,
    {
      "key": "eq",
      "copy": 1,
      "prefix": "eq",
      "label": "Equalizer"
    },
    {
      "key": "eq",
      "copy": 2,
      "prefix": "eq2",
      "label": "Equalizer 2"
    },
    {
      "key": "deesser",
      "copy": 1,
      "prefix": "deesser",
      "label": "De-Esser"
    },
    {
      "key": "deesser",
      "copy": 2,
      "prefix": "deesser2",
      "label": "De-Esser 2"
    },
    {
      "key": "gate",
      "copy": 1,
      "prefix": "gate",
      "label": "Gate"
    },
    {
      "key": "gate",
      "copy": 2,
      "prefix": "gate2",
      "label": "Gate 2"
    },
    {
      "key": "enhancer",
      "copy": 1,
      "prefix": "enh",
      "label": "Enhancer"
    },
    {
      "key": "enhancer",
      "copy": 2,
      "prefix": "enh2",
      "label": "Enhancer 2"
    },
    {
      "key": "compressor",
      "copy": 1,
      "prefix": "comp",
      "label": "Compressor"
    },
    {
      "key": "compressor",
      "copy": 2,
      "prefix": "comp2",
      "label": "Compressor 2"
    },
    {
      "key": "louder",
      "copy": 1,
      "prefix": "maxim",
      "label": "Louder"
    },
    {
      "key": "louder",
      "copy": 2,
      "prefix": "maxim2",
      "label": "Louder 2"
    },
    {
      "key": "delay",
      "copy": 1,
      "prefix": "delay",
      "label": "Delay"
    },
    {
      "key": "delay",
      "copy": 2,
      "prefix": "delay2",
      "label": "Delay 2"
    },
    {
      "key": "reverb",
      "copy": 1,
      "prefix": "reverb",
      "label": "Reverb"
    },
    {
      "key": "reverb",
      "copy": 2,
      "prefix": "reverb2",
      "label": "Reverb 2"
    }
  ];
  var PARAMS = {
    "input": {
      "name": "Input",
      "type": "float_w_unit",
      "automatable": true,
      "default": 0.5,
      "defaultText": "0.0 dB",
      "range": [
        "-14.0 dB",
        "14.0 dB"
      ]
    },
    "output": {
      "name": "Output",
      "type": "float_w_unit",
      "automatable": true,
      "default": 0.5,
      "defaultText": "0.0 dB",
      "range": [
        "-14.0 dB",
        "14.0 dB"
      ]
    },
    "slot_1": {
      "name": "Slot 1",
      "type": "custom_set",
      "automatable": false,
      "default": 0,
      "defaultText": "Empty",
      "options": [
        "Empty",
        "Equalizer",
        "Equalizer 2",
        "De-Esser",
        "De-Esser 2",
        "Gate",
        "Gate 2",
        "Enhancer",
        "Enhancer 2",
        "Compressor",
        "Compressor 2",
        "Louder",
        "Louder 2",
        "Delay",
        "Delay 2",
        "Reverb",
        "Reverb 2"
      ]
    },
    "slot_2": {
      "name": "Slot 2",
      "type": "custom_set",
      "automatable": false,
      "default": 0,
      "defaultText": "Empty",
      "options": [
        "Empty",
        "Equalizer",
        "Equalizer 2",
        "De-Esser",
        "De-Esser 2",
        "Gate",
        "Gate 2",
        "Enhancer",
        "Enhancer 2",
        "Compressor",
        "Compressor 2",
        "Louder",
        "Louder 2",
        "Delay",
        "Delay 2",
        "Reverb",
        "Reverb 2"
      ]
    },
    "slot_3": {
      "name": "Slot 3",
      "type": "custom_set",
      "automatable": false,
      "default": 0,
      "defaultText": "Empty",
      "options": [
        "Empty",
        "Equalizer",
        "Equalizer 2",
        "De-Esser",
        "De-Esser 2",
        "Gate",
        "Gate 2",
        "Enhancer",
        "Enhancer 2",
        "Compressor",
        "Compressor 2",
        "Louder",
        "Louder 2",
        "Delay",
        "Delay 2",
        "Reverb",
        "Reverb 2"
      ]
    },
    "slot_4": {
      "name": "Slot 4",
      "type": "custom_set",
      "automatable": false,
      "default": 0,
      "defaultText": "Empty",
      "options": [
        "Empty",
        "Equalizer",
        "Equalizer 2",
        "De-Esser",
        "De-Esser 2",
        "Gate",
        "Gate 2",
        "Enhancer",
        "Enhancer 2",
        "Compressor",
        "Compressor 2",
        "Louder",
        "Louder 2",
        "Delay",
        "Delay 2",
        "Reverb",
        "Reverb 2"
      ]
    },
    "slot_5": {
      "name": "Slot 5",
      "type": "custom_set",
      "automatable": false,
      "default": 0,
      "defaultText": "Empty",
      "options": [
        "Empty",
        "Equalizer",
        "Equalizer 2",
        "De-Esser",
        "De-Esser 2",
        "Gate",
        "Gate 2",
        "Enhancer",
        "Enhancer 2",
        "Compressor",
        "Compressor 2",
        "Louder",
        "Louder 2",
        "Delay",
        "Delay 2",
        "Reverb",
        "Reverb 2"
      ]
    },
    "slot_6": {
      "name": "Slot 6",
      "type": "custom_set",
      "automatable": false,
      "default": 0,
      "defaultText": "Empty",
      "options": [
        "Empty",
        "Equalizer",
        "Equalizer 2",
        "De-Esser",
        "De-Esser 2",
        "Gate",
        "Gate 2",
        "Enhancer",
        "Enhancer 2",
        "Compressor",
        "Compressor 2",
        "Louder",
        "Louder 2",
        "Delay",
        "Delay 2",
        "Reverb",
        "Reverb 2"
      ]
    },
    "slot_1_power": {
      "name": "Slot 1 Power",
      "type": "Off/On",
      "automatable": true,
      "default": 1,
      "defaultText": "On",
      "options": [
        "Off",
        "On"
      ]
    },
    "slot_2_power": {
      "name": "Slot 2 Power",
      "type": "Off/On",
      "automatable": true,
      "default": 1,
      "defaultText": "On",
      "options": [
        "Off",
        "On"
      ]
    },
    "slot_3_power": {
      "name": "Slot 3 Power",
      "type": "Off/On",
      "automatable": true,
      "default": 1,
      "defaultText": "On",
      "options": [
        "Off",
        "On"
      ]
    },
    "slot_4_power": {
      "name": "Slot 4 Power",
      "type": "Off/On",
      "automatable": true,
      "default": 1,
      "defaultText": "On",
      "options": [
        "Off",
        "On"
      ]
    },
    "slot_5_power": {
      "name": "Slot 5 Power",
      "type": "Off/On",
      "automatable": true,
      "default": 1,
      "defaultText": "On",
      "options": [
        "Off",
        "On"
      ]
    },
    "slot_6_power": {
      "name": "Slot 6 Power",
      "type": "Off/On",
      "automatable": true,
      "default": 1,
      "defaultText": "On",
      "options": [
        "Off",
        "On"
      ]
    },
    "power": {
      "name": "Power",
      "type": "Off/On",
      "automatable": true,
      "default": 1,
      "defaultText": "ON",
      "options": [
        "OFF",
        "ON"
      ]
    },
    "focus_slot": {
      "name": "Focused Slot",
      "type": "int",
      "automatable": false,
      "default": 0,
      "defaultText": "0",
      "options": [
        "0",
        "1",
        "2",
        "3",
        "4",
        "5"
      ],
      "internal": true
    },
    "ui_mode": {
      "name": "UI Mode",
      "type": "custom_set",
      "automatable": false,
      "default": 0,
      "defaultText": "Off",
      "options": [
        "Off",
        "Mentor"
      ],
      "internal": true
    },
    "mentor_faces": {
      "name": "Mentor Faces",
      "type": "int",
      "automatable": false,
      "default": 0,
      "defaultText": "0",
      "options": [
        "0",
        "1",
        "2",
        "3",
        "4",
        "5",
        "6",
        "7",
        "8",
        "9",
        "10",
        "11",
        "12",
        "13",
        "14",
        "15",
        "16",
        "17",
        "18",
        "19",
        "20",
        "21",
        "22",
        "23",
        "24",
        "25",
        "26",
        "27",
        "28",
        "29",
        "30",
        "31",
        "32",
        "33",
        "34",
        "35",
        "36",
        "37",
        "38",
        "39",
        "40",
        "41",
        "42",
        "43",
        "44",
        "45",
        "46",
        "47",
        "48",
        "49",
        "50",
        "51",
        "52",
        "53",
        "54",
        "55",
        "56",
        "57",
        "58",
        "59",
        "60",
        "61",
        "62",
        "63",
        "64",
        "65",
        "66",
        "67",
        "68",
        "69",
        "70",
        "71",
        "72",
        "73",
        "74",
        "75",
        "76",
        "77",
        "78",
        "79",
        "80",
        "81",
        "82",
        "83",
        "84",
        "85",
        "86",
        "87",
        "88",
        "89",
        "90",
        "91",
        "92",
        "93",
        "94",
        "95",
        "96",
        "97",
        "98",
        "99",
        "100",
        "101",
        "102",
        "103",
        "104",
        "105",
        "106",
        "107",
        "108",
        "109",
        "110",
        "111",
        "112",
        "113",
        "114",
        "115",
        "116",
        "117",
        "118",
        "119",
        "120",
        "121",
        "122",
        "123",
        "124",
        "125",
        "126",
        "127",
        "128",
        "129",
        "130",
        "131",
        "132",
        "133",
        "134",
        "135",
        "136",
        "137",
        "138",
        "139",
        "140",
        "141",
        "142",
        "143",
        "144",
        "145",
        "146",
        "147",
        "148",
        "149",
        "150",
        "151",
        "152",
        "153",
        "154",
        "155",
        "156",
        "157",
        "158",
        "159",
        "160",
        "161",
        "162",
        "163",
        "164",
        "165",
        "166",
        "167",
        "168",
        "169",
        "170",
        "171",
        "172",
        "173",
        "174",
        "175",
        "176",
        "177",
        "178",
        "179",
        "180",
        "181",
        "182",
        "183",
        "184",
        "185",
        "186",
        "187",
        "188",
        "189",
        "190",
        "191",
        "192",
        "193",
        "194",
        "195",
        "196",
        "197",
        "198",
        "199",
        "200",
        "201",
        "202",
        "203",
        "204",
        "205",
        "206",
        "207",
        "208",
        "209",
        "210",
        "211",
        "212",
        "213",
        "214",
        "215",
        "216",
        "217",
        "218",
        "219",
        "220",
        "221",
        "222",
        "223",
        "224",
        "225",
        "226",
        "227",
        "228",
        "229",
        "230",
        "231",
        "232",
        "233",
        "234",
        "235",
        "236",
        "237",
        "238",
        "239",
        "240",
        "241",
        "242",
        "243",
        "244",
        "245",
        "246",
        "247",
        "248",
        "249",
        "250",
        "251",
        "252",
        "253",
        "254",
        "255",
        "256",
        "257",
        "258",
        "259",
        "260",
        "261",
        "262",
        "263",
        "264",
        "265",
        "266",
        "267",
        "268",
        "269",
        "270",
        "271",
        "272",
        "273",
        "274",
        "275",
        "276",
        "277",
        "278",
        "279",
        "280",
        "281",
        "282",
        "283",
        "284",
        "285",
        "286",
        "287",
        "288",
        "289",
        "290",
        "291",
        "292",
        "293",
        "294",
        "295",
        "296",
        "297",
        "298",
        "299",
        "300",
        "301",
        "302",
        "303",
        "304",
        "305",
        "306",
        "307",
        "308",
        "309",
        "310",
        "311",
        "312",
        "313",
        "314",
        "315",
        "316",
        "317",
        "318",
        "319",
        "320",
        "321",
        "322",
        "323",
        "324",
        "325",
        "326",
        "327",
        "328",
        "329",
        "330",
        "331",
        "332",
        "333",
        "334",
        "335",
        "336",
        "337",
        "338",
        "339",
        "340",
        "341",
        "342",
        "343",
        "344",
        "345",
        "346",
        "347",
        "348",
        "349",
        "350",
        "351",
        "352",
        "353",
        "354",
        "355",
        "356",
        "357",
        "358",
        "359",
        "360",
        "361",
        "362",
        "363",
        "364",
        "365",
        "366",
        "367",
        "368",
        "369",
        "370",
        "371",
        "372",
        "373",
        "374",
        "375",
        "376",
        "377",
        "378",
        "379",
        "380",
        "381",
        "382",
        "383",
        "384",
        "385",
        "386",
        "387",
        "388",
        "389",
        "390",
        "391",
        "392",
        "393",
        "394",
        "395",
        "396",
        "397",
        "398",
        "399",
        "400",
        "401",
        "402",
        "403",
        "404",
        "405",
        "406",
        "407",
        "408",
        "409",
        "410",
        "411",
        "412",
        "413",
        "414",
        "415",
        "416",
        "417",
        "418",
        "419",
        "420",
        "421",
        "422",
        "423",
        "424",
        "425",
        "426",
        "427",
        "428",
        "429",
        "430",
        "431",
        "432",
        "433",
        "434",
        "435",
        "436",
        "437",
        "438",
        "439",
        "440",
        "441",
        "442",
        "443",
        "444",
        "445",
        "446",
        "447",
        "448",
        "449",
        "450",
        "451",
        "452",
        "453",
        "454",
        "455",
        "456",
        "457",
        "458",
        "459",
        "460",
        "461",
        "462",
        "463",
        "464",
        "465",
        "466",
        "467",
        "468",
        "469",
        "470",
        "471",
        "472",
        "473",
        "474",
        "475",
        "476",
        "477",
        "478",
        "479",
        "480",
        "481",
        "482",
        "483",
        "484",
        "485",
        "486",
        "487",
        "488",
        "489",
        "490",
        "491",
        "492",
        "493",
        "494",
        "495",
        "496",
        "497",
        "498",
        "499",
        "500",
        "501",
        "502",
        "503",
        "504",
        "505",
        "506",
        "507",
        "508",
        "509",
        "510",
        "511",
        "512",
        "513",
        "514",
        "515",
        "516",
        "517",
        "518",
        "519",
        "520",
        "521",
        "522",
        "523",
        "524",
        "525",
        "526",
        "527",
        "528",
        "529",
        "530",
        "531",
        "532",
        "533",
        "534",
        "535",
        "536",
        "537",
        "538",
        "539",
        "540",
        "541",
        "542",
        "543",
        "544",
        "545",
        "546",
        "547",
        "548",
        "549",
        "550",
        "551",
        "552",
        "553",
        "554",
        "555",
        "556",
        "557",
        "558",
        "559",
        "560",
        "561",
        "562",
        "563",
        "564",
        "565",
        "566",
        "567",
        "568",
        "569",
        "570",
        "571",
        "572",
        "573",
        "574",
        "575",
        "576",
        "577",
        "578",
        "579",
        "580",
        "581",
        "582",
        "583",
        "584",
        "585",
        "586",
        "587",
        "588",
        "589",
        "590",
        "591",
        "592",
        "593",
        "594",
        "595",
        "596",
        "597",
        "598",
        "599",
        "600",
        "601",
        "602",
        "603",
        "604",
        "605",
        "606",
        "607",
        "608",
        "609",
        "610",
        "611",
        "612",
        "613",
        "614",
        "615",
        "616",
        "617",
        "618",
        "619",
        "620",
        "621",
        "622",
        "623",
        "624",
        "625",
        "626",
        "627",
        "628",
        "629",
        "630",
        "631",
        "632",
        "633",
        "634",
        "635",
        "636",
        "637",
        "638",
        "639",
        "640",
        "641",
        "642",
        "643",
        "644",
        "645",
        "646",
        "647",
        "648",
        "649",
        "650",
        "651",
        "652",
        "653",
        "654",
        "655",
        "656",
        "657",
        "658",
        "659",
        "660",
        "661",
        "662",
        "663",
        "664",
        "665",
        "666",
        "667",
        "668",
        "669",
        "670",
        "671",
        "672",
        "673",
        "674",
        "675",
        "676",
        "677",
        "678",
        "679",
        "680",
        "681",
        "682",
        "683",
        "684",
        "685",
        "686",
        "687",
        "688",
        "689",
        "690",
        "691",
        "692",
        "693",
        "694",
        "695",
        "696",
        "697",
        "698",
        "699",
        "700",
        "701",
        "702",
        "703",
        "704",
        "705",
        "706",
        "707",
        "708",
        "709",
        "710",
        "711",
        "712",
        "713",
        "714",
        "715",
        "716",
        "717",
        "718",
        "719",
        "720",
        "721",
        "722",
        "723",
        "724",
        "725",
        "726",
        "727",
        "728",
        "729",
        "730",
        "731",
        "732",
        "733",
        "734",
        "735",
        "736",
        "737",
        "738",
        "739",
        "740",
        "741",
        "742",
        "743",
        "744",
        "745",
        "746",
        "747",
        "748",
        "749",
        "750",
        "751",
        "752",
        "753",
        "754",
        "755",
        "756",
        "757",
        "758",
        "759",
        "760",
        "761",
        "762",
        "763",
        "764",
        "765",
        "766",
        "767",
        "768",
        "769",
        "770",
        "771",
        "772",
        "773",
        "774",
        "775",
        "776",
        "777",
        "778",
        "779",
        "780",
        "781",
        "782",
        "783",
        "784",
        "785",
        "786",
        "787",
        "788",
        "789",
        "790",
        "791",
        "792",
        "793",
        "794",
        "795",
        "796",
        "797",
        "798",
        "799",
        "800",
        "801",
        "802",
        "803",
        "804",
        "805",
        "806",
        "807",
        "808",
        "809",
        "810",
        "811",
        "812",
        "813",
        "814",
        "815",
        "816",
        "817",
        "818",
        "819",
        "820",
        "821",
        "822",
        "823",
        "824",
        "825",
        "826",
        "827",
        "828",
        "829",
        "830",
        "831",
        "832",
        "833",
        "834",
        "835",
        "836",
        "837",
        "838",
        "839",
        "840",
        "841",
        "842",
        "843",
        "844",
        "845",
        "846",
        "847",
        "848",
        "849",
        "850",
        "851",
        "852",
        "853",
        "854",
        "855",
        "856",
        "857",
        "858",
        "859",
        "860",
        "861",
        "862",
        "863",
        "864",
        "865",
        "866",
        "867",
        "868",
        "869",
        "870",
        "871",
        "872",
        "873",
        "874",
        "875",
        "876",
        "877",
        "878",
        "879",
        "880",
        "881",
        "882",
        "883",
        "884",
        "885",
        "886",
        "887",
        "888",
        "889",
        "890",
        "891",
        "892",
        "893",
        "894",
        "895",
        "896",
        "897",
        "898",
        "899",
        "900",
        "901",
        "902",
        "903",
        "904",
        "905",
        "906",
        "907",
        "908",
        "909",
        "910",
        "911",
        "912",
        "913",
        "914",
        "915",
        "916",
        "917",
        "918",
        "919",
        "920",
        "921",
        "922",
        "923",
        "924",
        "925",
        "926",
        "927",
        "928",
        "929",
        "930",
        "931",
        "932",
        "933",
        "934",
        "935",
        "936",
        "937",
        "938",
        "939",
        "940",
        "941",
        "942",
        "943",
        "944",
        "945",
        "946",
        "947",
        "948",
        "949",
        "950",
        "951",
        "952",
        "953",
        "954",
        "955",
        "956",
        "957",
        "958",
        "959",
        "960",
        "961",
        "962",
        "963",
        "964",
        "965",
        "966",
        "967",
        "968",
        "969",
        "970",
        "971",
        "972",
        "973",
        "974",
        "975",
        "976",
        "977",
        "978",
        "979",
        "980",
        "981",
        "982",
        "983",
        "984",
        "985",
        "986",
        "987",
        "988",
        "989",
        "990",
        "991",
        "992",
        "993",
        "994",
        "995",
        "996",
        "997",
        "998",
        "999",
        "1000",
        "1001",
        "1002",
        "1003",
        "1004",
        "1005",
        "1006",
        "1007",
        "1008",
        "1009",
        "1010",
        "1011",
        "1012",
        "1013",
        "1014",
        "1015",
        "1016",
        "1017",
        "1018",
        "1019",
        "1020",
        "1021",
        "1022",
        "1023"
      ],
      "internal": true
    },
    "start_screen": {
      "name": "Start Screen",
      "type": "custom_set",
      "automatable": false,
      "default": 0,
      "defaultText": "Start",
      "options": [
        "Start",
        "Working"
      ],
      "internal": true
    },
    "focus_open": {
      "name": "Focus Open",
      "type": "custom_set",
      "automatable": false,
      "default": 0,
      "defaultText": "Closed",
      "options": [
        "Closed",
        "Open"
      ],
      "internal": true
    },
    "eq_mentor": {
      "name": "EQ Mentor",
      "type": "percent",
      "automatable": true,
      "default": 0,
      "defaultText": "0 %",
      "module": "eq",
      "copy": 1,
      "range": [
        "0 %",
        "100 %"
      ]
    },
    "eq2_mentor": {
      "name": "EQ 2 Mentor",
      "type": "percent",
      "automatable": true,
      "default": 0,
      "defaultText": "0 %",
      "module": "eq",
      "copy": 2,
      "range": [
        "0 %",
        "100 %"
      ]
    },
    "deesser_mentor": {
      "name": "De-Esser Mentor",
      "type": "percent",
      "automatable": true,
      "default": 0,
      "defaultText": "0 %",
      "module": "deesser",
      "copy": 1,
      "range": [
        "0 %",
        "100 %"
      ]
    },
    "deesser2_mentor": {
      "name": "De-Esser 2 Mentor",
      "type": "percent",
      "automatable": true,
      "default": 0,
      "defaultText": "0 %",
      "module": "deesser",
      "copy": 2,
      "range": [
        "0 %",
        "100 %"
      ]
    },
    "gate_mentor": {
      "name": "Gate Mentor",
      "type": "percent",
      "automatable": true,
      "default": 0,
      "defaultText": "0 %",
      "module": "gate",
      "copy": 1,
      "range": [
        "0 %",
        "100 %"
      ]
    },
    "gate2_mentor": {
      "name": "Gate 2 Mentor",
      "type": "percent",
      "automatable": true,
      "default": 0,
      "defaultText": "0 %",
      "module": "gate",
      "copy": 2,
      "range": [
        "0 %",
        "100 %"
      ]
    },
    "enh_mentor": {
      "name": "Enhancer Mentor",
      "type": "percent",
      "automatable": true,
      "default": 0,
      "defaultText": "0 %",
      "module": "enhancer",
      "copy": 1,
      "range": [
        "0 %",
        "100 %"
      ]
    },
    "enh2_mentor": {
      "name": "Enhancer 2 Mentor",
      "type": "percent",
      "automatable": true,
      "default": 0,
      "defaultText": "0 %",
      "module": "enhancer",
      "copy": 2,
      "range": [
        "0 %",
        "100 %"
      ]
    },
    "comp_mentor": {
      "name": "Comp Mentor",
      "type": "percent",
      "automatable": true,
      "default": 0,
      "defaultText": "0 %",
      "module": "compressor",
      "copy": 1,
      "range": [
        "0 %",
        "100 %"
      ]
    },
    "comp2_mentor": {
      "name": "Comp 2 Mentor",
      "type": "percent",
      "automatable": true,
      "default": 0,
      "defaultText": "0 %",
      "module": "compressor",
      "copy": 2,
      "range": [
        "0 %",
        "100 %"
      ]
    },
    "maxim_mentor": {
      "name": "Louder Mentor",
      "type": "percent",
      "automatable": true,
      "default": 0,
      "defaultText": "0 %",
      "module": "louder",
      "copy": 1,
      "range": [
        "0 %",
        "100 %"
      ]
    },
    "maxim2_mentor": {
      "name": "Louder 2 Mentor",
      "type": "percent",
      "automatable": true,
      "default": 0,
      "defaultText": "0 %",
      "module": "louder",
      "copy": 2,
      "range": [
        "0 %",
        "100 %"
      ]
    },
    "delay_mentor": {
      "name": "Delay Mentor",
      "type": "percent",
      "automatable": true,
      "default": 0,
      "defaultText": "0 %",
      "module": "delay",
      "copy": 1,
      "range": [
        "0 %",
        "100 %"
      ]
    },
    "delay2_mentor": {
      "name": "Delay 2 Mentor",
      "type": "percent",
      "automatable": true,
      "default": 0,
      "defaultText": "0 %",
      "module": "delay",
      "copy": 2,
      "range": [
        "0 %",
        "100 %"
      ]
    },
    "reverb_mentor": {
      "name": "Reverb Mentor",
      "type": "percent",
      "automatable": true,
      "default": 0,
      "defaultText": "0 %",
      "module": "reverb",
      "copy": 1,
      "range": [
        "0 %",
        "100 %"
      ]
    },
    "reverb2_mentor": {
      "name": "Reverb 2 Mentor",
      "type": "percent",
      "automatable": true,
      "default": 0,
      "defaultText": "0 %",
      "module": "reverb",
      "copy": 2,
      "range": [
        "0 %",
        "100 %"
      ]
    },
    "eq_b1_on": {
      "name": "EQ Band 1 On",
      "type": "Off/On",
      "automatable": true,
      "default": 1,
      "defaultText": "On",
      "module": "eq",
      "copy": 1,
      "options": [
        "Off",
        "On"
      ]
    },
    "eq_b1_type": {
      "name": "EQ Band 1 Type",
      "type": "custom_set",
      "automatable": true,
      "default": 0,
      "defaultText": "Bell",
      "module": "eq",
      "copy": 1,
      "options": [
        "Bell",
        "Low Shelf",
        "High Shelf",
        "Low Cut",
        "High Cut",
        "Notch",
        "Band Pass",
        "Tilt Shelf",
        "Flat Tilt",
        "All Pass"
      ]
    },
    "eq_b1_freq": {
      "name": "EQ Band 1 Frequency",
      "type": "freq",
      "automatable": true,
      "default": 0.22379180746930283,
      "defaultText": "60.0 Hz",
      "module": "eq",
      "copy": 1,
      "range": [
        "10.0 Hz",
        "30.0 kHz"
      ]
    },
    "eq_b1_gain": {
      "name": "EQ Band 1 Gain",
      "type": "float_w_unit",
      "automatable": true,
      "default": 0.5,
      "defaultText": "0.0 dB",
      "module": "eq",
      "copy": 1,
      "range": [
        "-20.0 dB",
        "20.0 dB"
      ]
    },
    "eq_b1_q": {
      "name": "EQ Band 1 Q",
      "type": "float",
      "automatable": true,
      "default": 0.45300407599799564,
      "defaultText": "0.707",
      "module": "eq",
      "copy": 1,
      "range": [
        "0.025",
        "40.000"
      ]
    },
    "eq_b1_slope": {
      "name": "EQ Band 1 Slope",
      "type": "dB_INF",
      "automatable": true,
      "default": 0,
      "defaultText": "12 dB/oct",
      "module": "eq",
      "copy": 1,
      "options": [
        "12 dB/oct",
        "24 dB/oct",
        "36 dB/oct",
        "48 dB/oct"
      ]
    },
    "eq_b1_place": {
      "name": "EQ Band 1 Placement",
      "type": "custom_set",
      "automatable": true,
      "default": 0,
      "defaultText": "Stereo",
      "module": "eq",
      "copy": 1,
      "options": [
        "Stereo",
        "Left",
        "Right",
        "Mid",
        "Side"
      ]
    },
    "eq_b2_on": {
      "name": "EQ Band 2 On",
      "type": "Off/On",
      "automatable": true,
      "default": 0,
      "defaultText": "Off",
      "module": "eq",
      "copy": 1,
      "options": [
        "Off",
        "On"
      ]
    },
    "eq_b2_type": {
      "name": "EQ Band 2 Type",
      "type": "custom_set",
      "automatable": true,
      "default": 0,
      "defaultText": "Bell",
      "module": "eq",
      "copy": 1,
      "options": [
        "Bell",
        "Low Shelf",
        "High Shelf",
        "Low Cut",
        "High Cut",
        "Notch",
        "Band Pass",
        "Tilt Shelf",
        "Flat Tilt",
        "All Pass"
      ]
    },
    "eq_b2_freq": {
      "name": "EQ Band 2 Frequency",
      "type": "freq",
      "automatable": true,
      "default": 0.33823705672021537,
      "defaultText": "150 Hz",
      "module": "eq",
      "copy": 1,
      "range": [
        "10.0 Hz",
        "30.0 kHz"
      ]
    },
    "eq_b2_gain": {
      "name": "EQ Band 2 Gain",
      "type": "float_w_unit",
      "automatable": true,
      "default": 0.5,
      "defaultText": "0.0 dB",
      "module": "eq",
      "copy": 1,
      "range": [
        "-20.0 dB",
        "20.0 dB"
      ]
    },
    "eq_b2_q": {
      "name": "EQ Band 2 Q",
      "type": "float",
      "automatable": true,
      "default": 0.45300407599799564,
      "defaultText": "0.707",
      "module": "eq",
      "copy": 1,
      "range": [
        "0.025",
        "40.000"
      ]
    },
    "eq_b2_slope": {
      "name": "EQ Band 2 Slope",
      "type": "dB_INF",
      "automatable": true,
      "default": 0,
      "defaultText": "12 dB/oct",
      "module": "eq",
      "copy": 1,
      "options": [
        "12 dB/oct",
        "24 dB/oct",
        "36 dB/oct",
        "48 dB/oct"
      ]
    },
    "eq_b2_place": {
      "name": "EQ Band 2 Placement",
      "type": "custom_set",
      "automatable": true,
      "default": 0,
      "defaultText": "Stereo",
      "module": "eq",
      "copy": 1,
      "options": [
        "Stereo",
        "Left",
        "Right",
        "Mid",
        "Side"
      ]
    },
    "eq_b3_on": {
      "name": "EQ Band 3 On",
      "type": "Off/On",
      "automatable": true,
      "default": 0,
      "defaultText": "Off",
      "module": "eq",
      "copy": 1,
      "options": [
        "Off",
        "On"
      ]
    },
    "eq_b3_type": {
      "name": "EQ Band 3 Type",
      "type": "custom_set",
      "automatable": true,
      "default": 0,
      "defaultText": "Bell",
      "module": "eq",
      "copy": 1,
      "options": [
        "Bell",
        "Low Shelf",
        "High Shelf",
        "Low Cut",
        "High Cut",
        "Notch",
        "Band Pass",
        "Tilt Shelf",
        "Flat Tilt",
        "All Pass"
      ]
    },
    "eq_b3_freq": {
      "name": "EQ Band 3 Frequency",
      "type": "freq",
      "automatable": true,
      "default": 0.46074320507328,
      "defaultText": "400 Hz",
      "module": "eq",
      "copy": 1,
      "range": [
        "10.0 Hz",
        "30.0 kHz"
      ]
    },
    "eq_b3_gain": {
      "name": "EQ Band 3 Gain",
      "type": "float_w_unit",
      "automatable": true,
      "default": 0.5,
      "defaultText": "0.0 dB",
      "module": "eq",
      "copy": 1,
      "range": [
        "-20.0 dB",
        "20.0 dB"
      ]
    },
    "eq_b3_q": {
      "name": "EQ Band 3 Q",
      "type": "float",
      "automatable": true,
      "default": 0.45300407599799564,
      "defaultText": "0.707",
      "module": "eq",
      "copy": 1,
      "range": [
        "0.025",
        "40.000"
      ]
    },
    "eq_b3_slope": {
      "name": "EQ Band 3 Slope",
      "type": "dB_INF",
      "automatable": true,
      "default": 0,
      "defaultText": "12 dB/oct",
      "module": "eq",
      "copy": 1,
      "options": [
        "12 dB/oct",
        "24 dB/oct",
        "36 dB/oct",
        "48 dB/oct"
      ]
    },
    "eq_b3_place": {
      "name": "EQ Band 3 Placement",
      "type": "custom_set",
      "automatable": true,
      "default": 0,
      "defaultText": "Stereo",
      "module": "eq",
      "copy": 1,
      "options": [
        "Stereo",
        "Left",
        "Right",
        "Mid",
        "Side"
      ]
    },
    "eq_b4_on": {
      "name": "EQ Band 4 On",
      "type": "Off/On",
      "automatable": true,
      "default": 0,
      "defaultText": "Off",
      "module": "eq",
      "copy": 1,
      "options": [
        "Off",
        "On"
      ]
    },
    "eq_b4_type": {
      "name": "EQ Band 4 Type",
      "type": "custom_set",
      "automatable": true,
      "default": 0,
      "defaultText": "Bell",
      "module": "eq",
      "copy": 1,
      "options": [
        "Bell",
        "Low Shelf",
        "High Shelf",
        "Low Cut",
        "High Cut",
        "Notch",
        "Band Pass",
        "Tilt Shelf",
        "Flat Tilt",
        "All Pass"
      ]
    },
    "eq_b4_freq": {
      "name": "EQ Band 4 Frequency",
      "type": "freq",
      "automatable": true,
      "default": 0.5751884543241925,
      "defaultText": "1.00 kHz",
      "module": "eq",
      "copy": 1,
      "range": [
        "10.0 Hz",
        "30.0 kHz"
      ]
    },
    "eq_b4_gain": {
      "name": "EQ Band 4 Gain",
      "type": "float_w_unit",
      "automatable": true,
      "default": 0.5,
      "defaultText": "0.0 dB",
      "module": "eq",
      "copy": 1,
      "range": [
        "-20.0 dB",
        "20.0 dB"
      ]
    },
    "eq_b4_q": {
      "name": "EQ Band 4 Q",
      "type": "float",
      "automatable": true,
      "default": 0.45300407599799564,
      "defaultText": "0.707",
      "module": "eq",
      "copy": 1,
      "range": [
        "0.025",
        "40.000"
      ]
    },
    "eq_b4_slope": {
      "name": "EQ Band 4 Slope",
      "type": "dB_INF",
      "automatable": true,
      "default": 0,
      "defaultText": "12 dB/oct",
      "module": "eq",
      "copy": 1,
      "options": [
        "12 dB/oct",
        "24 dB/oct",
        "36 dB/oct",
        "48 dB/oct"
      ]
    },
    "eq_b4_place": {
      "name": "EQ Band 4 Placement",
      "type": "custom_set",
      "automatable": true,
      "default": 0,
      "defaultText": "Stereo",
      "module": "eq",
      "copy": 1,
      "options": [
        "Stereo",
        "Left",
        "Right",
        "Mid",
        "Side"
      ]
    },
    "eq_b5_on": {
      "name": "EQ Band 5 On",
      "type": "Off/On",
      "automatable": true,
      "default": 0,
      "defaultText": "Off",
      "module": "eq",
      "copy": 1,
      "options": [
        "Off",
        "On"
      ]
    },
    "eq_b5_type": {
      "name": "EQ Band 5 Type",
      "type": "custom_set",
      "automatable": true,
      "default": 0,
      "defaultText": "Bell",
      "module": "eq",
      "copy": 1,
      "options": [
        "Bell",
        "Low Shelf",
        "High Shelf",
        "Low Cut",
        "High Cut",
        "Notch",
        "Band Pass",
        "Tilt Shelf",
        "Flat Tilt",
        "All Pass"
      ]
    },
    "eq_b5_freq": {
      "name": "EQ Band 5 Frequency",
      "type": "freq",
      "automatable": true,
      "default": 0.6896337035751051,
      "defaultText": "2.50 kHz",
      "module": "eq",
      "copy": 1,
      "range": [
        "10.0 Hz",
        "30.0 kHz"
      ]
    },
    "eq_b5_gain": {
      "name": "EQ Band 5 Gain",
      "type": "float_w_unit",
      "automatable": true,
      "default": 0.5,
      "defaultText": "0.0 dB",
      "module": "eq",
      "copy": 1,
      "range": [
        "-20.0 dB",
        "20.0 dB"
      ]
    },
    "eq_b5_q": {
      "name": "EQ Band 5 Q",
      "type": "float",
      "automatable": true,
      "default": 0.45300407599799564,
      "defaultText": "0.707",
      "module": "eq",
      "copy": 1,
      "range": [
        "0.025",
        "40.000"
      ]
    },
    "eq_b5_slope": {
      "name": "EQ Band 5 Slope",
      "type": "dB_INF",
      "automatable": true,
      "default": 0,
      "defaultText": "12 dB/oct",
      "module": "eq",
      "copy": 1,
      "options": [
        "12 dB/oct",
        "24 dB/oct",
        "36 dB/oct",
        "48 dB/oct"
      ]
    },
    "eq_b5_place": {
      "name": "EQ Band 5 Placement",
      "type": "custom_set",
      "automatable": true,
      "default": 0,
      "defaultText": "Stereo",
      "module": "eq",
      "copy": 1,
      "options": [
        "Stereo",
        "Left",
        "Right",
        "Mid",
        "Side"
      ]
    },
    "eq_b6_on": {
      "name": "EQ Band 6 On",
      "type": "Off/On",
      "automatable": true,
      "default": 0,
      "defaultText": "Off",
      "module": "eq",
      "copy": 1,
      "options": [
        "Off",
        "On"
      ]
    },
    "eq_b6_type": {
      "name": "EQ Band 6 Type",
      "type": "custom_set",
      "automatable": true,
      "default": 0,
      "defaultText": "Bell",
      "module": "eq",
      "copy": 1,
      "options": [
        "Bell",
        "Low Shelf",
        "High Shelf",
        "Low Cut",
        "High Cut",
        "Notch",
        "Band Pass",
        "Tilt Shelf",
        "Flat Tilt",
        "All Pass"
      ]
    },
    "eq_b6_freq": {
      "name": "EQ Band 6 Frequency",
      "type": "freq",
      "automatable": true,
      "default": 0.7762081925306971,
      "defaultText": "5.00 kHz",
      "module": "eq",
      "copy": 1,
      "range": [
        "10.0 Hz",
        "30.0 kHz"
      ]
    },
    "eq_b6_gain": {
      "name": "EQ Band 6 Gain",
      "type": "float_w_unit",
      "automatable": true,
      "default": 0.5,
      "defaultText": "0.0 dB",
      "module": "eq",
      "copy": 1,
      "range": [
        "-20.0 dB",
        "20.0 dB"
      ]
    },
    "eq_b6_q": {
      "name": "EQ Band 6 Q",
      "type": "float",
      "automatable": true,
      "default": 0.45300407599799564,
      "defaultText": "0.707",
      "module": "eq",
      "copy": 1,
      "range": [
        "0.025",
        "40.000"
      ]
    },
    "eq_b6_slope": {
      "name": "EQ Band 6 Slope",
      "type": "dB_INF",
      "automatable": true,
      "default": 0,
      "defaultText": "12 dB/oct",
      "module": "eq",
      "copy": 1,
      "options": [
        "12 dB/oct",
        "24 dB/oct",
        "36 dB/oct",
        "48 dB/oct"
      ]
    },
    "eq_b6_place": {
      "name": "EQ Band 6 Placement",
      "type": "custom_set",
      "automatable": true,
      "default": 0,
      "defaultText": "Stereo",
      "module": "eq",
      "copy": 1,
      "options": [
        "Stereo",
        "Left",
        "Right",
        "Mid",
        "Side"
      ]
    },
    "eq_b7_on": {
      "name": "EQ Band 7 On",
      "type": "Off/On",
      "automatable": true,
      "default": 0,
      "defaultText": "Off",
      "module": "eq",
      "copy": 1,
      "options": [
        "Off",
        "On"
      ]
    },
    "eq_b7_type": {
      "name": "EQ Band 7 Type",
      "type": "custom_set",
      "automatable": true,
      "default": 0,
      "defaultText": "Bell",
      "module": "eq",
      "copy": 1,
      "options": [
        "Bell",
        "Low Shelf",
        "High Shelf",
        "Low Cut",
        "High Cut",
        "Notch",
        "Band Pass",
        "Tilt Shelf",
        "Flat Tilt",
        "All Pass"
      ]
    },
    "eq_b7_freq": {
      "name": "EQ Band 7 Frequency",
      "type": "freq",
      "automatable": true,
      "default": 0.8496230913516146,
      "defaultText": "9.00 kHz",
      "module": "eq",
      "copy": 1,
      "range": [
        "10.0 Hz",
        "30.0 kHz"
      ]
    },
    "eq_b7_gain": {
      "name": "EQ Band 7 Gain",
      "type": "float_w_unit",
      "automatable": true,
      "default": 0.5,
      "defaultText": "0.0 dB",
      "module": "eq",
      "copy": 1,
      "range": [
        "-20.0 dB",
        "20.0 dB"
      ]
    },
    "eq_b7_q": {
      "name": "EQ Band 7 Q",
      "type": "float",
      "automatable": true,
      "default": 0.45300407599799564,
      "defaultText": "0.707",
      "module": "eq",
      "copy": 1,
      "range": [
        "0.025",
        "40.000"
      ]
    },
    "eq_b7_slope": {
      "name": "EQ Band 7 Slope",
      "type": "dB_INF",
      "automatable": true,
      "default": 0,
      "defaultText": "12 dB/oct",
      "module": "eq",
      "copy": 1,
      "options": [
        "12 dB/oct",
        "24 dB/oct",
        "36 dB/oct",
        "48 dB/oct"
      ]
    },
    "eq_b7_place": {
      "name": "EQ Band 7 Placement",
      "type": "custom_set",
      "automatable": true,
      "default": 0,
      "defaultText": "Stereo",
      "module": "eq",
      "copy": 1,
      "options": [
        "Stereo",
        "Left",
        "Right",
        "Mid",
        "Side"
      ]
    },
    "eq_b8_on": {
      "name": "EQ Band 8 On",
      "type": "Off/On",
      "automatable": true,
      "default": 0,
      "defaultText": "Off",
      "module": "eq",
      "copy": 1,
      "options": [
        "Off",
        "On"
      ]
    },
    "eq_b8_type": {
      "name": "EQ Band 8 Type",
      "type": "custom_set",
      "automatable": true,
      "default": 0.2222222222222222,
      "defaultText": "High Shelf",
      "module": "eq",
      "copy": 1,
      "options": [
        "Bell",
        "Low Shelf",
        "High Shelf",
        "Low Cut",
        "High Cut",
        "Notch",
        "Band Pass",
        "Tilt Shelf",
        "Flat Tilt",
        "All Pass"
      ]
    },
    "eq_b8_freq": {
      "name": "EQ Band 8 Frequency",
      "type": "freq",
      "automatable": true,
      "default": 0.9048082609738869,
      "defaultText": "14.0 kHz",
      "module": "eq",
      "copy": 1,
      "range": [
        "10.0 Hz",
        "30.0 kHz"
      ]
    },
    "eq_b8_gain": {
      "name": "EQ Band 8 Gain",
      "type": "float_w_unit",
      "automatable": true,
      "default": 0.5,
      "defaultText": "0.0 dB",
      "module": "eq",
      "copy": 1,
      "range": [
        "-20.0 dB",
        "20.0 dB"
      ]
    },
    "eq_b8_q": {
      "name": "EQ Band 8 Q",
      "type": "float",
      "automatable": true,
      "default": 0.45300407599799564,
      "defaultText": "0.707",
      "module": "eq",
      "copy": 1,
      "range": [
        "0.025",
        "40.000"
      ]
    },
    "eq_b8_slope": {
      "name": "EQ Band 8 Slope",
      "type": "dB_INF",
      "automatable": true,
      "default": 0,
      "defaultText": "12 dB/oct",
      "module": "eq",
      "copy": 1,
      "options": [
        "12 dB/oct",
        "24 dB/oct",
        "36 dB/oct",
        "48 dB/oct"
      ]
    },
    "eq_b8_place": {
      "name": "EQ Band 8 Placement",
      "type": "custom_set",
      "automatable": true,
      "default": 0,
      "defaultText": "Stereo",
      "module": "eq",
      "copy": 1,
      "options": [
        "Stereo",
        "Left",
        "Right",
        "Mid",
        "Side"
      ]
    },
    "eq_input": {
      "name": "EQ Input",
      "type": "float_w_unit",
      "automatable": true,
      "default": 0.5,
      "defaultText": "0.0 dB",
      "module": "eq",
      "copy": 1,
      "range": [
        "-20.0 dB",
        "20.0 dB"
      ]
    },
    "eq_output": {
      "name": "EQ Output",
      "type": "float_w_unit",
      "automatable": true,
      "default": 0.5,
      "defaultText": "0.0 dB",
      "module": "eq",
      "copy": 1,
      "range": [
        "-20.0 dB",
        "20.0 dB"
      ]
    },
    "eq_character": {
      "name": "EQ Character",
      "type": "custom_set",
      "automatable": true,
      "default": 0,
      "defaultText": "Clean",
      "module": "eq",
      "copy": 1,
      "options": [
        "Clean",
        "Subtle",
        "Warm",
        "Console 73",
        "Tube Program EQ",
        "G-Series Bus",
        "American Desk",
        "Mastering Passive"
      ]
    },
    "eq_analyzer": {
      "name": "EQ Analyzer",
      "type": "custom_set",
      "automatable": false,
      "default": 1,
      "defaultText": "Pre+Post",
      "module": "eq",
      "copy": 1,
      "options": [
        "Off",
        "Pre",
        "Post",
        "Pre+Post"
      ]
    },
    "eq_target": {
      "name": "EQ Target",
      "type": "custom_set",
      "automatable": false,
      "default": 0,
      "defaultText": "Off",
      "module": "eq",
      "copy": 1,
      "options": [
        "Off",
        "Kick",
        "Snare",
        "Hi-Hats",
        "Toms",
        "Overheads",
        "Room Mics",
        "Bass",
        "Electric Guitar",
        "Acoustic Guitar",
        "Vocals",
        "Horns & Brass",
        "Keys",
        "Strings"
      ]
    },
    "eq_solo_band": {
      "name": "EQ Solo Band",
      "type": "custom_set",
      "automatable": true,
      "default": 0,
      "defaultText": "Off",
      "module": "eq",
      "copy": 1,
      "options": [
        "Off",
        "Band 1",
        "Band 2",
        "Band 3",
        "Band 4",
        "Band 5",
        "Band 6",
        "Band 7",
        "Band 8"
      ]
    },
    "eq_solo_q": {
      "name": "EQ Solo Q",
      "type": "custom_set",
      "automatable": true,
      "default": 0,
      "defaultText": "Q 4",
      "module": "eq",
      "copy": 1,
      "options": [
        "Q 4",
        "Q 8",
        "Q 12",
        "Q 24"
      ]
    },
    "eq2_b1_on": {
      "name": "EQ 2 Band 1 On",
      "type": "Off/On",
      "automatable": true,
      "default": 1,
      "defaultText": "On",
      "module": "eq",
      "copy": 2,
      "options": [
        "Off",
        "On"
      ]
    },
    "eq2_b1_type": {
      "name": "EQ 2 Band 1 Type",
      "type": "custom_set",
      "automatable": true,
      "default": 0,
      "defaultText": "Bell",
      "module": "eq",
      "copy": 2,
      "options": [
        "Bell",
        "Low Shelf",
        "High Shelf",
        "Low Cut",
        "High Cut",
        "Notch",
        "Band Pass",
        "Tilt Shelf",
        "Flat Tilt",
        "All Pass"
      ]
    },
    "eq2_b1_freq": {
      "name": "EQ 2 Band 1 Frequency",
      "type": "freq",
      "automatable": true,
      "default": 0.22379180746930283,
      "defaultText": "60.0 Hz",
      "module": "eq",
      "copy": 2,
      "range": [
        "10.0 Hz",
        "30.0 kHz"
      ]
    },
    "eq2_b1_gain": {
      "name": "EQ 2 Band 1 Gain",
      "type": "float_w_unit",
      "automatable": true,
      "default": 0.5,
      "defaultText": "0.0 dB",
      "module": "eq",
      "copy": 2,
      "range": [
        "-20.0 dB",
        "20.0 dB"
      ]
    },
    "eq2_b1_q": {
      "name": "EQ 2 Band 1 Q",
      "type": "float",
      "automatable": true,
      "default": 0.45300407599799564,
      "defaultText": "0.707",
      "module": "eq",
      "copy": 2,
      "range": [
        "0.025",
        "40.000"
      ]
    },
    "eq2_b1_slope": {
      "name": "EQ 2 Band 1 Slope",
      "type": "dB_INF",
      "automatable": true,
      "default": 0,
      "defaultText": "12 dB/oct",
      "module": "eq",
      "copy": 2,
      "options": [
        "12 dB/oct",
        "24 dB/oct",
        "36 dB/oct",
        "48 dB/oct"
      ]
    },
    "eq2_b1_place": {
      "name": "EQ 2 Band 1 Placement",
      "type": "custom_set",
      "automatable": true,
      "default": 0,
      "defaultText": "Stereo",
      "module": "eq",
      "copy": 2,
      "options": [
        "Stereo",
        "Left",
        "Right",
        "Mid",
        "Side"
      ]
    },
    "eq2_b2_on": {
      "name": "EQ 2 Band 2 On",
      "type": "Off/On",
      "automatable": true,
      "default": 0,
      "defaultText": "Off",
      "module": "eq",
      "copy": 2,
      "options": [
        "Off",
        "On"
      ]
    },
    "eq2_b2_type": {
      "name": "EQ 2 Band 2 Type",
      "type": "custom_set",
      "automatable": true,
      "default": 0,
      "defaultText": "Bell",
      "module": "eq",
      "copy": 2,
      "options": [
        "Bell",
        "Low Shelf",
        "High Shelf",
        "Low Cut",
        "High Cut",
        "Notch",
        "Band Pass",
        "Tilt Shelf",
        "Flat Tilt",
        "All Pass"
      ]
    },
    "eq2_b2_freq": {
      "name": "EQ 2 Band 2 Frequency",
      "type": "freq",
      "automatable": true,
      "default": 0.33823705672021537,
      "defaultText": "150 Hz",
      "module": "eq",
      "copy": 2,
      "range": [
        "10.0 Hz",
        "30.0 kHz"
      ]
    },
    "eq2_b2_gain": {
      "name": "EQ 2 Band 2 Gain",
      "type": "float_w_unit",
      "automatable": true,
      "default": 0.5,
      "defaultText": "0.0 dB",
      "module": "eq",
      "copy": 2,
      "range": [
        "-20.0 dB",
        "20.0 dB"
      ]
    },
    "eq2_b2_q": {
      "name": "EQ 2 Band 2 Q",
      "type": "float",
      "automatable": true,
      "default": 0.45300407599799564,
      "defaultText": "0.707",
      "module": "eq",
      "copy": 2,
      "range": [
        "0.025",
        "40.000"
      ]
    },
    "eq2_b2_slope": {
      "name": "EQ 2 Band 2 Slope",
      "type": "dB_INF",
      "automatable": true,
      "default": 0,
      "defaultText": "12 dB/oct",
      "module": "eq",
      "copy": 2,
      "options": [
        "12 dB/oct",
        "24 dB/oct",
        "36 dB/oct",
        "48 dB/oct"
      ]
    },
    "eq2_b2_place": {
      "name": "EQ 2 Band 2 Placement",
      "type": "custom_set",
      "automatable": true,
      "default": 0,
      "defaultText": "Stereo",
      "module": "eq",
      "copy": 2,
      "options": [
        "Stereo",
        "Left",
        "Right",
        "Mid",
        "Side"
      ]
    },
    "eq2_b3_on": {
      "name": "EQ 2 Band 3 On",
      "type": "Off/On",
      "automatable": true,
      "default": 0,
      "defaultText": "Off",
      "module": "eq",
      "copy": 2,
      "options": [
        "Off",
        "On"
      ]
    },
    "eq2_b3_type": {
      "name": "EQ 2 Band 3 Type",
      "type": "custom_set",
      "automatable": true,
      "default": 0,
      "defaultText": "Bell",
      "module": "eq",
      "copy": 2,
      "options": [
        "Bell",
        "Low Shelf",
        "High Shelf",
        "Low Cut",
        "High Cut",
        "Notch",
        "Band Pass",
        "Tilt Shelf",
        "Flat Tilt",
        "All Pass"
      ]
    },
    "eq2_b3_freq": {
      "name": "EQ 2 Band 3 Frequency",
      "type": "freq",
      "automatable": true,
      "default": 0.46074320507328,
      "defaultText": "400 Hz",
      "module": "eq",
      "copy": 2,
      "range": [
        "10.0 Hz",
        "30.0 kHz"
      ]
    },
    "eq2_b3_gain": {
      "name": "EQ 2 Band 3 Gain",
      "type": "float_w_unit",
      "automatable": true,
      "default": 0.5,
      "defaultText": "0.0 dB",
      "module": "eq",
      "copy": 2,
      "range": [
        "-20.0 dB",
        "20.0 dB"
      ]
    },
    "eq2_b3_q": {
      "name": "EQ 2 Band 3 Q",
      "type": "float",
      "automatable": true,
      "default": 0.45300407599799564,
      "defaultText": "0.707",
      "module": "eq",
      "copy": 2,
      "range": [
        "0.025",
        "40.000"
      ]
    },
    "eq2_b3_slope": {
      "name": "EQ 2 Band 3 Slope",
      "type": "dB_INF",
      "automatable": true,
      "default": 0,
      "defaultText": "12 dB/oct",
      "module": "eq",
      "copy": 2,
      "options": [
        "12 dB/oct",
        "24 dB/oct",
        "36 dB/oct",
        "48 dB/oct"
      ]
    },
    "eq2_b3_place": {
      "name": "EQ 2 Band 3 Placement",
      "type": "custom_set",
      "automatable": true,
      "default": 0,
      "defaultText": "Stereo",
      "module": "eq",
      "copy": 2,
      "options": [
        "Stereo",
        "Left",
        "Right",
        "Mid",
        "Side"
      ]
    },
    "eq2_b4_on": {
      "name": "EQ 2 Band 4 On",
      "type": "Off/On",
      "automatable": true,
      "default": 0,
      "defaultText": "Off",
      "module": "eq",
      "copy": 2,
      "options": [
        "Off",
        "On"
      ]
    },
    "eq2_b4_type": {
      "name": "EQ 2 Band 4 Type",
      "type": "custom_set",
      "automatable": true,
      "default": 0,
      "defaultText": "Bell",
      "module": "eq",
      "copy": 2,
      "options": [
        "Bell",
        "Low Shelf",
        "High Shelf",
        "Low Cut",
        "High Cut",
        "Notch",
        "Band Pass",
        "Tilt Shelf",
        "Flat Tilt",
        "All Pass"
      ]
    },
    "eq2_b4_freq": {
      "name": "EQ 2 Band 4 Frequency",
      "type": "freq",
      "automatable": true,
      "default": 0.5751884543241925,
      "defaultText": "1.00 kHz",
      "module": "eq",
      "copy": 2,
      "range": [
        "10.0 Hz",
        "30.0 kHz"
      ]
    },
    "eq2_b4_gain": {
      "name": "EQ 2 Band 4 Gain",
      "type": "float_w_unit",
      "automatable": true,
      "default": 0.5,
      "defaultText": "0.0 dB",
      "module": "eq",
      "copy": 2,
      "range": [
        "-20.0 dB",
        "20.0 dB"
      ]
    },
    "eq2_b4_q": {
      "name": "EQ 2 Band 4 Q",
      "type": "float",
      "automatable": true,
      "default": 0.45300407599799564,
      "defaultText": "0.707",
      "module": "eq",
      "copy": 2,
      "range": [
        "0.025",
        "40.000"
      ]
    },
    "eq2_b4_slope": {
      "name": "EQ 2 Band 4 Slope",
      "type": "dB_INF",
      "automatable": true,
      "default": 0,
      "defaultText": "12 dB/oct",
      "module": "eq",
      "copy": 2,
      "options": [
        "12 dB/oct",
        "24 dB/oct",
        "36 dB/oct",
        "48 dB/oct"
      ]
    },
    "eq2_b4_place": {
      "name": "EQ 2 Band 4 Placement",
      "type": "custom_set",
      "automatable": true,
      "default": 0,
      "defaultText": "Stereo",
      "module": "eq",
      "copy": 2,
      "options": [
        "Stereo",
        "Left",
        "Right",
        "Mid",
        "Side"
      ]
    },
    "eq2_b5_on": {
      "name": "EQ 2 Band 5 On",
      "type": "Off/On",
      "automatable": true,
      "default": 0,
      "defaultText": "Off",
      "module": "eq",
      "copy": 2,
      "options": [
        "Off",
        "On"
      ]
    },
    "eq2_b5_type": {
      "name": "EQ 2 Band 5 Type",
      "type": "custom_set",
      "automatable": true,
      "default": 0,
      "defaultText": "Bell",
      "module": "eq",
      "copy": 2,
      "options": [
        "Bell",
        "Low Shelf",
        "High Shelf",
        "Low Cut",
        "High Cut",
        "Notch",
        "Band Pass",
        "Tilt Shelf",
        "Flat Tilt",
        "All Pass"
      ]
    },
    "eq2_b5_freq": {
      "name": "EQ 2 Band 5 Frequency",
      "type": "freq",
      "automatable": true,
      "default": 0.6896337035751051,
      "defaultText": "2.50 kHz",
      "module": "eq",
      "copy": 2,
      "range": [
        "10.0 Hz",
        "30.0 kHz"
      ]
    },
    "eq2_b5_gain": {
      "name": "EQ 2 Band 5 Gain",
      "type": "float_w_unit",
      "automatable": true,
      "default": 0.5,
      "defaultText": "0.0 dB",
      "module": "eq",
      "copy": 2,
      "range": [
        "-20.0 dB",
        "20.0 dB"
      ]
    },
    "eq2_b5_q": {
      "name": "EQ 2 Band 5 Q",
      "type": "float",
      "automatable": true,
      "default": 0.45300407599799564,
      "defaultText": "0.707",
      "module": "eq",
      "copy": 2,
      "range": [
        "0.025",
        "40.000"
      ]
    },
    "eq2_b5_slope": {
      "name": "EQ 2 Band 5 Slope",
      "type": "dB_INF",
      "automatable": true,
      "default": 0,
      "defaultText": "12 dB/oct",
      "module": "eq",
      "copy": 2,
      "options": [
        "12 dB/oct",
        "24 dB/oct",
        "36 dB/oct",
        "48 dB/oct"
      ]
    },
    "eq2_b5_place": {
      "name": "EQ 2 Band 5 Placement",
      "type": "custom_set",
      "automatable": true,
      "default": 0,
      "defaultText": "Stereo",
      "module": "eq",
      "copy": 2,
      "options": [
        "Stereo",
        "Left",
        "Right",
        "Mid",
        "Side"
      ]
    },
    "eq2_b6_on": {
      "name": "EQ 2 Band 6 On",
      "type": "Off/On",
      "automatable": true,
      "default": 0,
      "defaultText": "Off",
      "module": "eq",
      "copy": 2,
      "options": [
        "Off",
        "On"
      ]
    },
    "eq2_b6_type": {
      "name": "EQ 2 Band 6 Type",
      "type": "custom_set",
      "automatable": true,
      "default": 0,
      "defaultText": "Bell",
      "module": "eq",
      "copy": 2,
      "options": [
        "Bell",
        "Low Shelf",
        "High Shelf",
        "Low Cut",
        "High Cut",
        "Notch",
        "Band Pass",
        "Tilt Shelf",
        "Flat Tilt",
        "All Pass"
      ]
    },
    "eq2_b6_freq": {
      "name": "EQ 2 Band 6 Frequency",
      "type": "freq",
      "automatable": true,
      "default": 0.7762081925306971,
      "defaultText": "5.00 kHz",
      "module": "eq",
      "copy": 2,
      "range": [
        "10.0 Hz",
        "30.0 kHz"
      ]
    },
    "eq2_b6_gain": {
      "name": "EQ 2 Band 6 Gain",
      "type": "float_w_unit",
      "automatable": true,
      "default": 0.5,
      "defaultText": "0.0 dB",
      "module": "eq",
      "copy": 2,
      "range": [
        "-20.0 dB",
        "20.0 dB"
      ]
    },
    "eq2_b6_q": {
      "name": "EQ 2 Band 6 Q",
      "type": "float",
      "automatable": true,
      "default": 0.45300407599799564,
      "defaultText": "0.707",
      "module": "eq",
      "copy": 2,
      "range": [
        "0.025",
        "40.000"
      ]
    },
    "eq2_b6_slope": {
      "name": "EQ 2 Band 6 Slope",
      "type": "dB_INF",
      "automatable": true,
      "default": 0,
      "defaultText": "12 dB/oct",
      "module": "eq",
      "copy": 2,
      "options": [
        "12 dB/oct",
        "24 dB/oct",
        "36 dB/oct",
        "48 dB/oct"
      ]
    },
    "eq2_b6_place": {
      "name": "EQ 2 Band 6 Placement",
      "type": "custom_set",
      "automatable": true,
      "default": 0,
      "defaultText": "Stereo",
      "module": "eq",
      "copy": 2,
      "options": [
        "Stereo",
        "Left",
        "Right",
        "Mid",
        "Side"
      ]
    },
    "eq2_b7_on": {
      "name": "EQ 2 Band 7 On",
      "type": "Off/On",
      "automatable": true,
      "default": 0,
      "defaultText": "Off",
      "module": "eq",
      "copy": 2,
      "options": [
        "Off",
        "On"
      ]
    },
    "eq2_b7_type": {
      "name": "EQ 2 Band 7 Type",
      "type": "custom_set",
      "automatable": true,
      "default": 0,
      "defaultText": "Bell",
      "module": "eq",
      "copy": 2,
      "options": [
        "Bell",
        "Low Shelf",
        "High Shelf",
        "Low Cut",
        "High Cut",
        "Notch",
        "Band Pass",
        "Tilt Shelf",
        "Flat Tilt",
        "All Pass"
      ]
    },
    "eq2_b7_freq": {
      "name": "EQ 2 Band 7 Frequency",
      "type": "freq",
      "automatable": true,
      "default": 0.8496230913516146,
      "defaultText": "9.00 kHz",
      "module": "eq",
      "copy": 2,
      "range": [
        "10.0 Hz",
        "30.0 kHz"
      ]
    },
    "eq2_b7_gain": {
      "name": "EQ 2 Band 7 Gain",
      "type": "float_w_unit",
      "automatable": true,
      "default": 0.5,
      "defaultText": "0.0 dB",
      "module": "eq",
      "copy": 2,
      "range": [
        "-20.0 dB",
        "20.0 dB"
      ]
    },
    "eq2_b7_q": {
      "name": "EQ 2 Band 7 Q",
      "type": "float",
      "automatable": true,
      "default": 0.45300407599799564,
      "defaultText": "0.707",
      "module": "eq",
      "copy": 2,
      "range": [
        "0.025",
        "40.000"
      ]
    },
    "eq2_b7_slope": {
      "name": "EQ 2 Band 7 Slope",
      "type": "dB_INF",
      "automatable": true,
      "default": 0,
      "defaultText": "12 dB/oct",
      "module": "eq",
      "copy": 2,
      "options": [
        "12 dB/oct",
        "24 dB/oct",
        "36 dB/oct",
        "48 dB/oct"
      ]
    },
    "eq2_b7_place": {
      "name": "EQ 2 Band 7 Placement",
      "type": "custom_set",
      "automatable": true,
      "default": 0,
      "defaultText": "Stereo",
      "module": "eq",
      "copy": 2,
      "options": [
        "Stereo",
        "Left",
        "Right",
        "Mid",
        "Side"
      ]
    },
    "eq2_b8_on": {
      "name": "EQ 2 Band 8 On",
      "type": "Off/On",
      "automatable": true,
      "default": 0,
      "defaultText": "Off",
      "module": "eq",
      "copy": 2,
      "options": [
        "Off",
        "On"
      ]
    },
    "eq2_b8_type": {
      "name": "EQ 2 Band 8 Type",
      "type": "custom_set",
      "automatable": true,
      "default": 0.2222222222222222,
      "defaultText": "High Shelf",
      "module": "eq",
      "copy": 2,
      "options": [
        "Bell",
        "Low Shelf",
        "High Shelf",
        "Low Cut",
        "High Cut",
        "Notch",
        "Band Pass",
        "Tilt Shelf",
        "Flat Tilt",
        "All Pass"
      ]
    },
    "eq2_b8_freq": {
      "name": "EQ 2 Band 8 Frequency",
      "type": "freq",
      "automatable": true,
      "default": 0.9048082609738869,
      "defaultText": "14.0 kHz",
      "module": "eq",
      "copy": 2,
      "range": [
        "10.0 Hz",
        "30.0 kHz"
      ]
    },
    "eq2_b8_gain": {
      "name": "EQ 2 Band 8 Gain",
      "type": "float_w_unit",
      "automatable": true,
      "default": 0.5,
      "defaultText": "0.0 dB",
      "module": "eq",
      "copy": 2,
      "range": [
        "-20.0 dB",
        "20.0 dB"
      ]
    },
    "eq2_b8_q": {
      "name": "EQ 2 Band 8 Q",
      "type": "float",
      "automatable": true,
      "default": 0.45300407599799564,
      "defaultText": "0.707",
      "module": "eq",
      "copy": 2,
      "range": [
        "0.025",
        "40.000"
      ]
    },
    "eq2_b8_slope": {
      "name": "EQ 2 Band 8 Slope",
      "type": "dB_INF",
      "automatable": true,
      "default": 0,
      "defaultText": "12 dB/oct",
      "module": "eq",
      "copy": 2,
      "options": [
        "12 dB/oct",
        "24 dB/oct",
        "36 dB/oct",
        "48 dB/oct"
      ]
    },
    "eq2_b8_place": {
      "name": "EQ 2 Band 8 Placement",
      "type": "custom_set",
      "automatable": true,
      "default": 0,
      "defaultText": "Stereo",
      "module": "eq",
      "copy": 2,
      "options": [
        "Stereo",
        "Left",
        "Right",
        "Mid",
        "Side"
      ]
    },
    "eq2_input": {
      "name": "EQ 2 Input",
      "type": "float_w_unit",
      "automatable": true,
      "default": 0.5,
      "defaultText": "0.0 dB",
      "module": "eq",
      "copy": 2,
      "range": [
        "-20.0 dB",
        "20.0 dB"
      ]
    },
    "eq2_output": {
      "name": "EQ 2 Output",
      "type": "float_w_unit",
      "automatable": true,
      "default": 0.5,
      "defaultText": "0.0 dB",
      "module": "eq",
      "copy": 2,
      "range": [
        "-20.0 dB",
        "20.0 dB"
      ]
    },
    "eq2_character": {
      "name": "EQ 2 Character",
      "type": "custom_set",
      "automatable": true,
      "default": 0,
      "defaultText": "Clean",
      "module": "eq",
      "copy": 2,
      "options": [
        "Clean",
        "Subtle",
        "Warm",
        "Console 73",
        "Tube Program EQ",
        "G-Series Bus",
        "American Desk",
        "Mastering Passive"
      ]
    },
    "eq2_analyzer": {
      "name": "EQ 2 Analyzer",
      "type": "custom_set",
      "automatable": false,
      "default": 1,
      "defaultText": "Pre+Post",
      "module": "eq",
      "copy": 2,
      "options": [
        "Off",
        "Pre",
        "Post",
        "Pre+Post"
      ]
    },
    "eq2_target": {
      "name": "EQ 2 Target",
      "type": "custom_set",
      "automatable": false,
      "default": 0,
      "defaultText": "Off",
      "module": "eq",
      "copy": 2,
      "options": [
        "Off",
        "Kick",
        "Snare",
        "Hi-Hats",
        "Toms",
        "Overheads",
        "Room Mics",
        "Bass",
        "Electric Guitar",
        "Acoustic Guitar",
        "Vocals",
        "Horns & Brass",
        "Keys",
        "Strings"
      ]
    },
    "eq2_solo_band": {
      "name": "EQ 2 Solo Band",
      "type": "custom_set",
      "automatable": true,
      "default": 0,
      "defaultText": "Off",
      "module": "eq",
      "copy": 2,
      "options": [
        "Off",
        "Band 1",
        "Band 2",
        "Band 3",
        "Band 4",
        "Band 5",
        "Band 6",
        "Band 7",
        "Band 8"
      ]
    },
    "eq2_solo_q": {
      "name": "EQ 2 Solo Q",
      "type": "custom_set",
      "automatable": true,
      "default": 0,
      "defaultText": "Q 4",
      "module": "eq",
      "copy": 2,
      "options": [
        "Q 4",
        "Q 8",
        "Q 12",
        "Q 24"
      ]
    },
    "deesser_thresh": {
      "name": "De-Esser Thresh",
      "type": "float_w_unit",
      "automatable": true,
      "default": -0,
      "defaultText": "0.00 dB",
      "module": "deesser",
      "copy": 1,
      "range": [
        "0.00 dB",
        "-40.00 dB"
      ]
    },
    "deesser_speed": {
      "name": "De-Esser Speed",
      "type": "custom_set",
      "automatable": true,
      "default": 1,
      "defaultText": "Fast",
      "module": "deesser",
      "copy": 1,
      "options": [
        "Slow",
        "Fast"
      ]
    },
    "deesser_freq": {
      "name": "De-Esser Freq",
      "type": "freq",
      "automatable": true,
      "default": 0.321380615234375,
      "defaultText": "6.50 k",
      "module": "deesser",
      "copy": 1,
      "range": [
        "2.00 k",
        "16.0 k"
      ]
    },
    "deesser_solo": {
      "name": "De-Esser Solo",
      "type": "Off/On",
      "automatable": true,
      "default": 0,
      "defaultText": "Off",
      "module": "deesser",
      "copy": 1,
      "options": [
        "Off",
        "On"
      ]
    },
    "deesser_width": {
      "name": "De-Esser Width",
      "type": "unknown",
      "automatable": true,
      "default": 1,
      "defaultText": "HiPass",
      "module": "deesser",
      "copy": 1,
      "range": [
        "0.17 oct",
        "HiPass"
      ]
    },
    "deesser_split": {
      "name": "De-Esser Split",
      "type": "Off/On",
      "automatable": true,
      "default": 0,
      "defaultText": "Off",
      "module": "deesser",
      "copy": 1,
      "options": [
        "Off",
        "On"
      ]
    },
    "deesser2_thresh": {
      "name": "De-Esser 2 Thresh",
      "type": "float_w_unit",
      "automatable": true,
      "default": -0,
      "defaultText": "0.00 dB",
      "module": "deesser",
      "copy": 2,
      "range": [
        "0.00 dB",
        "-40.00 dB"
      ]
    },
    "deesser2_speed": {
      "name": "De-Esser 2 Speed",
      "type": "custom_set",
      "automatable": true,
      "default": 1,
      "defaultText": "Fast",
      "module": "deesser",
      "copy": 2,
      "options": [
        "Slow",
        "Fast"
      ]
    },
    "deesser2_freq": {
      "name": "De-Esser 2 Freq",
      "type": "freq",
      "automatable": true,
      "default": 0.321380615234375,
      "defaultText": "6.50 k",
      "module": "deesser",
      "copy": 2,
      "range": [
        "2.00 k",
        "16.0 k"
      ]
    },
    "deesser2_solo": {
      "name": "De-Esser 2 Solo",
      "type": "Off/On",
      "automatable": true,
      "default": 0,
      "defaultText": "Off",
      "module": "deesser",
      "copy": 2,
      "options": [
        "Off",
        "On"
      ]
    },
    "deesser2_width": {
      "name": "De-Esser 2 Width",
      "type": "unknown",
      "automatable": true,
      "default": 1,
      "defaultText": "HiPass",
      "module": "deesser",
      "copy": 2,
      "range": [
        "0.17 oct",
        "HiPass"
      ]
    },
    "deesser2_split": {
      "name": "De-Esser 2 Split",
      "type": "Off/On",
      "automatable": true,
      "default": 0,
      "defaultText": "Off",
      "module": "deesser",
      "copy": 2,
      "options": [
        "Off",
        "On"
      ]
    },
    "gate_threshold": {
      "name": "Gate Threshold",
      "type": "int",
      "automatable": true,
      "default": 0.44999998807907104,
      "defaultText": "45",
      "module": "gate",
      "copy": 1,
      "range": [
        "0",
        "100"
      ]
    },
    "gate_holdoff": {
      "name": "Gate Holdoff",
      "type": "int",
      "automatable": true,
      "default": 0.44999998807907104,
      "defaultText": "45",
      "module": "gate",
      "copy": 1,
      "range": [
        "0",
        "100"
      ]
    },
    "gate_release": {
      "name": "Gate Release",
      "type": "int",
      "automatable": true,
      "default": 0.44999998807907104,
      "defaultText": "45",
      "module": "gate",
      "copy": 1,
      "range": [
        "0",
        "100"
      ]
    },
    "gate_attack": {
      "name": "Gate Attack",
      "type": "int",
      "automatable": true,
      "default": 0.44999998807907104,
      "defaultText": "45",
      "module": "gate",
      "copy": 1,
      "range": [
        "0",
        "100"
      ]
    },
    "gate_reject": {
      "name": "Gate Reject",
      "type": "int",
      "automatable": true,
      "default": 0.44999998807907104,
      "defaultText": "45",
      "module": "gate",
      "copy": 1,
      "range": [
        "0",
        "100"
      ]
    },
    "gate_dual_mono": {
      "name": "Gate Dual Mono",
      "type": "custom_set",
      "automatable": true,
      "default": 1,
      "defaultText": "Dual",
      "module": "gate",
      "copy": 1,
      "options": [
        "Linked",
        "Dual"
      ]
    },
    "gate_mute": {
      "name": "Gate Mute",
      "type": "Off/On",
      "automatable": true,
      "default": 0,
      "defaultText": "Off",
      "module": "gate",
      "copy": 1,
      "options": [
        "Off",
        "On"
      ]
    },
    "gate_output_gain": {
      "name": "Gate Output Gain",
      "type": "float_w_unit",
      "automatable": true,
      "default": 0.5,
      "defaultText": "0.00 dB",
      "module": "gate",
      "copy": 1,
      "range": [
        "-18.00 dB",
        "18.00 dB"
      ]
    },
    "gate_sidechain": {
      "name": "Gate Sidechain",
      "type": "Off/On",
      "automatable": true,
      "default": 0,
      "defaultText": "Off",
      "module": "gate",
      "copy": 1,
      "options": [
        "Off",
        "On"
      ]
    },
    "gate2_threshold": {
      "name": "Gate 2 Threshold",
      "type": "int",
      "automatable": true,
      "default": 0.44999998807907104,
      "defaultText": "45",
      "module": "gate",
      "copy": 2,
      "range": [
        "0",
        "100"
      ]
    },
    "gate2_holdoff": {
      "name": "Gate 2 Holdoff",
      "type": "int",
      "automatable": true,
      "default": 0.44999998807907104,
      "defaultText": "45",
      "module": "gate",
      "copy": 2,
      "range": [
        "0",
        "100"
      ]
    },
    "gate2_release": {
      "name": "Gate 2 Release",
      "type": "int",
      "automatable": true,
      "default": 0.44999998807907104,
      "defaultText": "45",
      "module": "gate",
      "copy": 2,
      "range": [
        "0",
        "100"
      ]
    },
    "gate2_attack": {
      "name": "Gate 2 Attack",
      "type": "int",
      "automatable": true,
      "default": 0.44999998807907104,
      "defaultText": "45",
      "module": "gate",
      "copy": 2,
      "range": [
        "0",
        "100"
      ]
    },
    "gate2_reject": {
      "name": "Gate 2 Reject",
      "type": "int",
      "automatable": true,
      "default": 0.44999998807907104,
      "defaultText": "45",
      "module": "gate",
      "copy": 2,
      "range": [
        "0",
        "100"
      ]
    },
    "gate2_dual_mono": {
      "name": "Gate 2 Dual Mono",
      "type": "custom_set",
      "automatable": true,
      "default": 1,
      "defaultText": "Dual",
      "module": "gate",
      "copy": 2,
      "options": [
        "Linked",
        "Dual"
      ]
    },
    "gate2_mute": {
      "name": "Gate 2 Mute",
      "type": "Off/On",
      "automatable": true,
      "default": 0,
      "defaultText": "Off",
      "module": "gate",
      "copy": 2,
      "options": [
        "Off",
        "On"
      ]
    },
    "gate2_output_gain": {
      "name": "Gate 2 Output Gain",
      "type": "float_w_unit",
      "automatable": true,
      "default": 0.5,
      "defaultText": "0.00 dB",
      "module": "gate",
      "copy": 2,
      "range": [
        "-18.00 dB",
        "18.00 dB"
      ]
    },
    "gate2_sidechain": {
      "name": "Gate 2 Sidechain",
      "type": "Off/On",
      "automatable": true,
      "default": 0,
      "defaultText": "Off",
      "module": "gate",
      "copy": 2,
      "options": [
        "Off",
        "On"
      ]
    },
    "enh_low_enable": {
      "name": "Enhancer Low Enable",
      "type": "Off/On",
      "automatable": true,
      "default": 1,
      "defaultText": "On",
      "module": "enhancer",
      "copy": 1,
      "options": [
        "Off",
        "On"
      ]
    },
    "enh_low_solo_effect": {
      "name": "Enhancer Low Solo Effect",
      "type": "Off/On",
      "automatable": false,
      "default": 0,
      "defaultText": "Off",
      "module": "enhancer",
      "copy": 1,
      "options": [
        "Off",
        "On"
      ]
    },
    "enh_low_solo_frequencies": {
      "name": "Enhancer Low Solo Frequencies",
      "type": "Off/On",
      "automatable": false,
      "default": 0,
      "defaultText": "Off",
      "module": "enhancer",
      "copy": 1,
      "options": [
        "Off",
        "On"
      ]
    },
    "enh_low_effect": {
      "name": "Enhancer Low Effect",
      "type": "percent",
      "automatable": true,
      "default": 0,
      "defaultText": "0 %",
      "module": "enhancer",
      "copy": 1,
      "range": [
        "0 %",
        "100 %"
      ]
    },
    "enh_low_mode": {
      "name": "Enhancer Low Mode",
      "type": "custom_set",
      "automatable": true,
      "default": 0,
      "defaultText": "A Bass1",
      "module": "enhancer",
      "copy": 1,
      "options": [
        "A Bass1",
        "B Bass2",
        "C Synth",
        "D Kick",
        "All Efx"
      ]
    },
    "enh_low_slope": {
      "name": "Enhancer Low Slope",
      "type": "dB_INF",
      "automatable": true,
      "default": 1,
      "defaultText": "36 dB/oct",
      "module": "enhancer",
      "copy": 1,
      "options": [
        "6 dB/oct",
        "12 dB/oct",
        "24 dB/oct",
        "36 dB/oct"
      ]
    },
    "enh_low_frequency": {
      "name": "Enhancer Low Frequency",
      "type": "freq",
      "automatable": true,
      "default": 0.788208,
      "defaultText": "256 Hz",
      "module": "enhancer",
      "copy": 1,
      "range": [
        "16.0 Hz",
        "320 Hz"
      ]
    },
    "enh_high_enable": {
      "name": "Enhancer High Enable",
      "type": "Off/On",
      "automatable": true,
      "default": 1,
      "defaultText": "On",
      "module": "enhancer",
      "copy": 1,
      "options": [
        "Off",
        "On"
      ]
    },
    "enh_high_solo_effect": {
      "name": "Enhancer High Solo Effect",
      "type": "Off/On",
      "automatable": false,
      "default": 0,
      "defaultText": "Off",
      "module": "enhancer",
      "copy": 1,
      "options": [
        "Off",
        "On"
      ]
    },
    "enh_high_effect": {
      "name": "Enhancer High Effect",
      "type": "percent",
      "automatable": true,
      "default": 0.0999755859375,
      "defaultText": "10 %",
      "module": "enhancer",
      "copy": 1,
      "range": [
        "0 %",
        "100 %"
      ]
    },
    "enh_high_mode": {
      "name": "Enhancer High Mode",
      "type": "custom_set",
      "automatable": true,
      "default": 0.5,
      "defaultText": "C DynSwp",
      "module": "enhancer",
      "copy": 1,
      "options": [
        "A EQSwp",
        "B Vocal",
        "C DynSwp",
        "D Exp1",
        "All Exp2"
      ]
    },
    "enh_high_speed": {
      "name": "Enhancer High Speed",
      "type": "custom_set",
      "automatable": true,
      "default": 0,
      "defaultText": "Slow",
      "module": "enhancer",
      "copy": 1,
      "options": [
        "Slow",
        "Fast"
      ]
    },
    "enh_high_frequency": {
      "name": "Enhancer High Frequency",
      "type": "freq",
      "automatable": true,
      "default": 0.5118408203124997,
      "defaultText": "3.25 k",
      "module": "enhancer",
      "copy": 1,
      "range": [
        "1.00 k",
        "10.0 k"
      ]
    },
    "enh_output": {
      "name": "Enhancer Output",
      "type": "float_w_unit",
      "automatable": true,
      "default": 1,
      "defaultText": "0.0 dB",
      "module": "enhancer",
      "copy": 1,
      "range": [
        "-20.0 dB",
        "0.0 dB"
      ]
    },
    "enh2_low_enable": {
      "name": "Enhancer 2 Low Enable",
      "type": "Off/On",
      "automatable": true,
      "default": 1,
      "defaultText": "On",
      "module": "enhancer",
      "copy": 2,
      "options": [
        "Off",
        "On"
      ]
    },
    "enh2_low_solo_effect": {
      "name": "Enhancer 2 Low Solo Effect",
      "type": "Off/On",
      "automatable": false,
      "default": 0,
      "defaultText": "Off",
      "module": "enhancer",
      "copy": 2,
      "options": [
        "Off",
        "On"
      ]
    },
    "enh2_low_solo_frequencies": {
      "name": "Enhancer 2 Low Solo Frequencies",
      "type": "Off/On",
      "automatable": false,
      "default": 0,
      "defaultText": "Off",
      "module": "enhancer",
      "copy": 2,
      "options": [
        "Off",
        "On"
      ]
    },
    "enh2_low_effect": {
      "name": "Enhancer 2 Low Effect",
      "type": "percent",
      "automatable": true,
      "default": 0,
      "defaultText": "0 %",
      "module": "enhancer",
      "copy": 2,
      "range": [
        "0 %",
        "100 %"
      ]
    },
    "enh2_low_mode": {
      "name": "Enhancer 2 Low Mode",
      "type": "custom_set",
      "automatable": true,
      "default": 0,
      "defaultText": "A Bass1",
      "module": "enhancer",
      "copy": 2,
      "options": [
        "A Bass1",
        "B Bass2",
        "C Synth",
        "D Kick",
        "All Efx"
      ]
    },
    "enh2_low_slope": {
      "name": "Enhancer 2 Low Slope",
      "type": "dB_INF",
      "automatable": true,
      "default": 1,
      "defaultText": "36 dB/oct",
      "module": "enhancer",
      "copy": 2,
      "options": [
        "6 dB/oct",
        "12 dB/oct",
        "24 dB/oct",
        "36 dB/oct"
      ]
    },
    "enh2_low_frequency": {
      "name": "Enhancer 2 Low Frequency",
      "type": "freq",
      "automatable": true,
      "default": 0.788208,
      "defaultText": "256 Hz",
      "module": "enhancer",
      "copy": 2,
      "range": [
        "16.0 Hz",
        "320 Hz"
      ]
    },
    "enh2_high_enable": {
      "name": "Enhancer 2 High Enable",
      "type": "Off/On",
      "automatable": true,
      "default": 1,
      "defaultText": "On",
      "module": "enhancer",
      "copy": 2,
      "options": [
        "Off",
        "On"
      ]
    },
    "enh2_high_solo_effect": {
      "name": "Enhancer 2 High Solo Effect",
      "type": "Off/On",
      "automatable": false,
      "default": 0,
      "defaultText": "Off",
      "module": "enhancer",
      "copy": 2,
      "options": [
        "Off",
        "On"
      ]
    },
    "enh2_high_effect": {
      "name": "Enhancer 2 High Effect",
      "type": "percent",
      "automatable": true,
      "default": 0.0999755859375,
      "defaultText": "10 %",
      "module": "enhancer",
      "copy": 2,
      "range": [
        "0 %",
        "100 %"
      ]
    },
    "enh2_high_mode": {
      "name": "Enhancer 2 High Mode",
      "type": "custom_set",
      "automatable": true,
      "default": 0.5,
      "defaultText": "C DynSwp",
      "module": "enhancer",
      "copy": 2,
      "options": [
        "A EQSwp",
        "B Vocal",
        "C DynSwp",
        "D Exp1",
        "All Exp2"
      ]
    },
    "enh2_high_speed": {
      "name": "Enhancer 2 High Speed",
      "type": "custom_set",
      "automatable": true,
      "default": 0,
      "defaultText": "Slow",
      "module": "enhancer",
      "copy": 2,
      "options": [
        "Slow",
        "Fast"
      ]
    },
    "enh2_high_frequency": {
      "name": "Enhancer 2 High Frequency",
      "type": "freq",
      "automatable": true,
      "default": 0.5118408203124997,
      "defaultText": "3.25 k",
      "module": "enhancer",
      "copy": 2,
      "range": [
        "1.00 k",
        "10.0 k"
      ]
    },
    "enh2_output": {
      "name": "Enhancer 2 Output",
      "type": "float_w_unit",
      "automatable": true,
      "default": 1,
      "defaultText": "0.0 dB",
      "module": "enhancer",
      "copy": 2,
      "range": [
        "-20.0 dB",
        "0.0 dB"
      ]
    },
    "comp_autogain": {
      "name": "Comp AutoGain",
      "type": "Off/On",
      "automatable": true,
      "default": 1,
      "defaultText": "On",
      "module": "compressor",
      "copy": 1,
      "options": [
        "Off",
        "On"
      ]
    },
    "comp_attack": {
      "name": "Comp Attack",
      "type": "seconds",
      "automatable": true,
      "default": 0.5,
      "defaultText": "1.00 ms",
      "module": "compressor",
      "copy": 1,
      "range": [
        "0.01 ms",
        "100 ms"
      ]
    },
    "comp_release": {
      "name": "Comp Release",
      "type": "seconds",
      "automatable": true,
      "default": 0,
      "defaultText": "25.0 ms",
      "module": "compressor",
      "copy": 1,
      "range": [
        "25.0 ms",
        "2.50 s"
      ]
    },
    "comp_ratio": {
      "name": "Comp Ratio",
      "type": "unknown",
      "automatable": true,
      "default": 0.38907562519182176,
      "defaultText": "6.00",
      "module": "compressor",
      "copy": 1,
      "range": [
        "1.00",
        "INF"
      ]
    },
    "comp_thresh": {
      "name": "Comp Thresh",
      "type": "float_w_unit",
      "automatable": true,
      "default": -0,
      "defaultText": "0.0 dB",
      "module": "compressor",
      "copy": 1,
      "range": [
        "0.0 dB",
        "-60.0 dB"
      ]
    },
    "comp_dyn_ena": {
      "name": "Comp Dyn Ena",
      "type": "Off/On",
      "automatable": true,
      "default": 1,
      "defaultText": "On",
      "module": "compressor",
      "copy": 1,
      "options": [
        "Off",
        "On"
      ]
    },
    "comp_dyn_lvl": {
      "name": "Comp Dyn Lvl",
      "type": "float_w_unit",
      "automatable": true,
      "default": 0.5,
      "defaultText": "0.0 dB",
      "module": "compressor",
      "copy": 1,
      "range": [
        "-25.0 dB",
        "15.0 dB"
      ]
    },
    "comp2_autogain": {
      "name": "Comp 2 AutoGain",
      "type": "Off/On",
      "automatable": true,
      "default": 1,
      "defaultText": "On",
      "module": "compressor",
      "copy": 2,
      "options": [
        "Off",
        "On"
      ]
    },
    "comp2_attack": {
      "name": "Comp 2 Attack",
      "type": "seconds",
      "automatable": true,
      "default": 0.5,
      "defaultText": "1.00 ms",
      "module": "compressor",
      "copy": 2,
      "range": [
        "0.01 ms",
        "100 ms"
      ]
    },
    "comp2_release": {
      "name": "Comp 2 Release",
      "type": "seconds",
      "automatable": true,
      "default": 0,
      "defaultText": "25.0 ms",
      "module": "compressor",
      "copy": 2,
      "range": [
        "25.0 ms",
        "2.50 s"
      ]
    },
    "comp2_ratio": {
      "name": "Comp 2 Ratio",
      "type": "unknown",
      "automatable": true,
      "default": 0.38907562519182176,
      "defaultText": "6.00",
      "module": "compressor",
      "copy": 2,
      "range": [
        "1.00",
        "INF"
      ]
    },
    "comp2_thresh": {
      "name": "Comp 2 Thresh",
      "type": "float_w_unit",
      "automatable": true,
      "default": -0,
      "defaultText": "0.0 dB",
      "module": "compressor",
      "copy": 2,
      "range": [
        "0.0 dB",
        "-60.0 dB"
      ]
    },
    "comp2_dyn_ena": {
      "name": "Comp 2 Dyn Ena",
      "type": "Off/On",
      "automatable": true,
      "default": 1,
      "defaultText": "On",
      "module": "compressor",
      "copy": 2,
      "options": [
        "Off",
        "On"
      ]
    },
    "comp2_dyn_lvl": {
      "name": "Comp 2 Dyn Lvl",
      "type": "float_w_unit",
      "automatable": true,
      "default": 0.5,
      "defaultText": "0.0 dB",
      "module": "compressor",
      "copy": 2,
      "range": [
        "-25.0 dB",
        "15.0 dB"
      ]
    },
    "maxim_input": {
      "name": "Louder Input",
      "type": "float_w_unit",
      "automatable": true,
      "default": 0.5,
      "defaultText": "0.00 dB",
      "module": "louder",
      "copy": 1,
      "range": [
        "-12.00 dB",
        "12.00 dB"
      ]
    },
    "maxim_shape": {
      "name": "Louder Shape",
      "type": "percent",
      "automatable": true,
      "default": 0,
      "defaultText": "0.00 %",
      "module": "louder",
      "copy": 1,
      "range": [
        "0.00 %",
        "100.00 %"
      ]
    },
    "maxim_mix": {
      "name": "Louder Mix",
      "type": "percent",
      "automatable": true,
      "default": 0,
      "defaultText": "0.00 %",
      "module": "louder",
      "copy": 1,
      "range": [
        "0.00 %",
        "100.00 %"
      ]
    },
    "maxim_output": {
      "name": "Louder Output",
      "type": "float_w_unit",
      "automatable": true,
      "default": 0.991607666015625,
      "defaultText": "-0.10 dB",
      "module": "louder",
      "copy": 1,
      "range": [
        "-12.00 dB",
        "0.00 dB"
      ]
    },
    "maxim_bands": {
      "name": "Louder Bands",
      "type": "int",
      "automatable": true,
      "default": 0,
      "defaultText": "1",
      "module": "louder",
      "copy": 1,
      "options": [
        "1",
        "3"
      ]
    },
    "maxim_limit": {
      "name": "Louder Limit",
      "type": "Off/On",
      "automatable": true,
      "default": 1,
      "defaultText": "On",
      "module": "louder",
      "copy": 1,
      "options": [
        "Off",
        "On"
      ]
    },
    "maxim2_input": {
      "name": "Louder 2 Input",
      "type": "float_w_unit",
      "automatable": true,
      "default": 0.5,
      "defaultText": "0.00 dB",
      "module": "louder",
      "copy": 2,
      "range": [
        "-12.00 dB",
        "12.00 dB"
      ]
    },
    "maxim2_shape": {
      "name": "Louder 2 Shape",
      "type": "percent",
      "automatable": true,
      "default": 0,
      "defaultText": "0.00 %",
      "module": "louder",
      "copy": 2,
      "range": [
        "0.00 %",
        "100.00 %"
      ]
    },
    "maxim2_mix": {
      "name": "Louder 2 Mix",
      "type": "percent",
      "automatable": true,
      "default": 0,
      "defaultText": "0.00 %",
      "module": "louder",
      "copy": 2,
      "range": [
        "0.00 %",
        "100.00 %"
      ]
    },
    "maxim2_output": {
      "name": "Louder 2 Output",
      "type": "float_w_unit",
      "automatable": true,
      "default": 0.991607666015625,
      "defaultText": "-0.10 dB",
      "module": "louder",
      "copy": 2,
      "range": [
        "-12.00 dB",
        "0.00 dB"
      ]
    },
    "maxim2_bands": {
      "name": "Louder 2 Bands",
      "type": "int",
      "automatable": true,
      "default": 0,
      "defaultText": "1",
      "module": "louder",
      "copy": 2,
      "options": [
        "1",
        "3"
      ]
    },
    "maxim2_limit": {
      "name": "Louder 2 Limit",
      "type": "Off/On",
      "automatable": true,
      "default": 1,
      "defaultText": "On",
      "module": "louder",
      "copy": 2,
      "options": [
        "Off",
        "On"
      ]
    },
    "delay_type": {
      "name": "Delay Type",
      "type": "custom_set",
      "automatable": true,
      "default": 0,
      "defaultText": "Digital",
      "module": "delay",
      "copy": 1,
      "options": [
        "Digital",
        "Space Tape",
        "Ping Pong"
      ]
    },
    "delay_tempo_sync": {
      "name": "Delay Tempo Sync",
      "type": "Off/On",
      "automatable": false,
      "default": 1,
      "defaultText": "On",
      "module": "delay",
      "copy": 1,
      "options": [
        "Off",
        "On"
      ]
    },
    "delay_time": {
      "name": "Delay Time",
      "type": "unknown",
      "automatable": true,
      "default": 0.5882353186607361,
      "defaultText": "1/4",
      "module": "delay",
      "copy": 1,
      "range": [
        "1/32T",
        "1/1D"
      ]
    },
    "delay_feedback": {
      "name": "Delay Feedback",
      "type": "percent",
      "automatable": true,
      "default": 0.56,
      "defaultText": "56 %",
      "module": "delay",
      "copy": 1,
      "range": [
        "0 %",
        "100 %"
      ]
    },
    "delay_mix": {
      "name": "Delay Mix",
      "type": "percent",
      "automatable": true,
      "default": 0.17000000178813934,
      "defaultText": "17 %",
      "module": "delay",
      "copy": 1,
      "range": [
        "0 %",
        "100 %"
      ]
    },
    "delay2_type": {
      "name": "Delay 2 Type",
      "type": "custom_set",
      "automatable": true,
      "default": 0,
      "defaultText": "Digital",
      "module": "delay",
      "copy": 2,
      "options": [
        "Digital",
        "Space Tape",
        "Ping Pong"
      ]
    },
    "delay2_tempo_sync": {
      "name": "Delay 2 Tempo Sync",
      "type": "Off/On",
      "automatable": false,
      "default": 1,
      "defaultText": "On",
      "module": "delay",
      "copy": 2,
      "options": [
        "Off",
        "On"
      ]
    },
    "delay2_time": {
      "name": "Delay 2 Time",
      "type": "unknown",
      "automatable": true,
      "default": 0.5882353186607361,
      "defaultText": "1/4",
      "module": "delay",
      "copy": 2,
      "range": [
        "1/32T",
        "1/1D"
      ]
    },
    "delay2_feedback": {
      "name": "Delay 2 Feedback",
      "type": "percent",
      "automatable": true,
      "default": 0.56,
      "defaultText": "56 %",
      "module": "delay",
      "copy": 2,
      "range": [
        "0 %",
        "100 %"
      ]
    },
    "delay2_mix": {
      "name": "Delay 2 Mix",
      "type": "percent",
      "automatable": true,
      "default": 0.17000000178813934,
      "defaultText": "17 %",
      "module": "delay",
      "copy": 2,
      "range": [
        "0 %",
        "100 %"
      ]
    },
    "reverb_type": {
      "name": "Reverb Type",
      "type": "custom_set",
      "automatable": true,
      "default": 0.25,
      "defaultText": "Hall",
      "module": "reverb",
      "copy": 1,
      "options": [
        "Plate",
        "Hall",
        "Cathedral",
        "Digital",
        "Spring"
      ]
    },
    "reverb_mix": {
      "name": "Reverb Mix",
      "type": "percent",
      "automatable": true,
      "default": 0.25,
      "defaultText": "25 %",
      "module": "reverb",
      "copy": 1,
      "range": [
        "0 %",
        "100 %"
      ]
    },
    "reverb_size": {
      "name": "Reverb Size",
      "type": "percent",
      "automatable": true,
      "default": 0.6,
      "defaultText": "60 %",
      "module": "reverb",
      "copy": 1,
      "range": [
        "0 %",
        "100 %"
      ]
    },
    "reverb_decay": {
      "name": "Reverb Decay",
      "type": "seconds",
      "automatable": true,
      "default": 0.3333333333333333,
      "defaultText": "2.00 s",
      "module": "reverb",
      "copy": 1,
      "range": [
        "500 ms",
        "32.0 s"
      ]
    },
    "reverb_predelay": {
      "name": "Reverb Predelay",
      "type": "seconds",
      "automatable": true,
      "default": 0.08,
      "defaultText": "20.0 ms",
      "module": "reverb",
      "copy": 1,
      "range": [
        "0.00 ms",
        "250 ms"
      ]
    },
    "reverb_damping": {
      "name": "Reverb Damping",
      "type": "percent",
      "automatable": true,
      "default": 0.4,
      "defaultText": "40 %",
      "module": "reverb",
      "copy": 1,
      "range": [
        "0 %",
        "100 %"
      ]
    },
    "reverb_low_cut": {
      "name": "Reverb Low Cut",
      "type": "freq",
      "automatable": true,
      "default": 0,
      "defaultText": "20.0 Hz",
      "module": "reverb",
      "copy": 1,
      "range": [
        "20.0 Hz",
        "1.00 kHz"
      ]
    },
    "reverb_high_cut": {
      "name": "Reverb High Cut",
      "type": "freq",
      "automatable": true,
      "default": 1,
      "defaultText": "20.0 kHz",
      "module": "reverb",
      "copy": 1,
      "range": [
        "1.00 kHz",
        "20.0 kHz"
      ]
    },
    "reverb_width": {
      "name": "Reverb Width",
      "type": "percent",
      "automatable": true,
      "default": 1,
      "defaultText": "100 %",
      "module": "reverb",
      "copy": 1,
      "range": [
        "0 %",
        "100 %"
      ]
    },
    "reverb_effect_level": {
      "name": "Reverb Effect Level",
      "type": "float_w_unit",
      "automatable": true,
      "default": 0.5,
      "defaultText": "0.0 dB",
      "module": "reverb",
      "copy": 1,
      "range": [
        "-24.0 dB",
        "24.0 dB"
      ]
    },
    "reverb2_type": {
      "name": "Reverb 2 Type",
      "type": "custom_set",
      "automatable": true,
      "default": 0.25,
      "defaultText": "Hall",
      "module": "reverb",
      "copy": 2,
      "options": [
        "Plate",
        "Hall",
        "Cathedral",
        "Digital",
        "Spring"
      ]
    },
    "reverb2_mix": {
      "name": "Reverb 2 Mix",
      "type": "percent",
      "automatable": true,
      "default": 0.25,
      "defaultText": "25 %",
      "module": "reverb",
      "copy": 2,
      "range": [
        "0 %",
        "100 %"
      ]
    },
    "reverb2_size": {
      "name": "Reverb 2 Size",
      "type": "percent",
      "automatable": true,
      "default": 0.6,
      "defaultText": "60 %",
      "module": "reverb",
      "copy": 2,
      "range": [
        "0 %",
        "100 %"
      ]
    },
    "reverb2_decay": {
      "name": "Reverb 2 Decay",
      "type": "seconds",
      "automatable": true,
      "default": 0.3333333333333333,
      "defaultText": "2.00 s",
      "module": "reverb",
      "copy": 2,
      "range": [
        "500 ms",
        "32.0 s"
      ]
    },
    "reverb2_predelay": {
      "name": "Reverb 2 Predelay",
      "type": "seconds",
      "automatable": true,
      "default": 0.08,
      "defaultText": "20.0 ms",
      "module": "reverb",
      "copy": 2,
      "range": [
        "0.00 ms",
        "250 ms"
      ]
    },
    "reverb2_damping": {
      "name": "Reverb 2 Damping",
      "type": "percent",
      "automatable": true,
      "default": 0.4,
      "defaultText": "40 %",
      "module": "reverb",
      "copy": 2,
      "range": [
        "0 %",
        "100 %"
      ]
    },
    "reverb2_low_cut": {
      "name": "Reverb 2 Low Cut",
      "type": "freq",
      "automatable": true,
      "default": 0,
      "defaultText": "20.0 Hz",
      "module": "reverb",
      "copy": 2,
      "range": [
        "20.0 Hz",
        "1.00 kHz"
      ]
    },
    "reverb2_high_cut": {
      "name": "Reverb 2 High Cut",
      "type": "freq",
      "automatable": true,
      "default": 1,
      "defaultText": "20.0 kHz",
      "module": "reverb",
      "copy": 2,
      "range": [
        "1.00 kHz",
        "20.0 kHz"
      ]
    },
    "reverb2_width": {
      "name": "Reverb 2 Width",
      "type": "percent",
      "automatable": true,
      "default": 1,
      "defaultText": "100 %",
      "module": "reverb",
      "copy": 2,
      "range": [
        "0 %",
        "100 %"
      ]
    },
    "reverb2_effect_level": {
      "name": "Reverb 2 Effect Level",
      "type": "float_w_unit",
      "automatable": true,
      "default": 0.5,
      "defaultText": "0.0 dB",
      "module": "reverb",
      "copy": 2,
      "range": [
        "-24.0 dB",
        "24.0 dB"
      ]
    },
    "control_01": {
      "name": "Control 01",
      "type": "float",
      "automatable": true,
      "default": 0,
      "defaultText": "0.000000",
      "range": [
        "0.000000",
        "1.000000"
      ],
      "internal": true
    },
    "control_02": {
      "name": "Control 02",
      "type": "float",
      "automatable": true,
      "default": 0,
      "defaultText": "0.000000",
      "range": [
        "0.000000",
        "1.000000"
      ],
      "internal": true
    },
    "control_03": {
      "name": "Control 03",
      "type": "float",
      "automatable": true,
      "default": 0,
      "defaultText": "0.000000",
      "range": [
        "0.000000",
        "1.000000"
      ],
      "internal": true
    },
    "control_04": {
      "name": "Control 04",
      "type": "float",
      "automatable": true,
      "default": 0,
      "defaultText": "0.000000",
      "range": [
        "0.000000",
        "1.000000"
      ],
      "internal": true
    },
    "control_05": {
      "name": "Control 05",
      "type": "float",
      "automatable": true,
      "default": 0,
      "defaultText": "0.000000",
      "range": [
        "0.000000",
        "1.000000"
      ],
      "internal": true
    },
    "control_06": {
      "name": "Control 06",
      "type": "float",
      "automatable": true,
      "default": 0,
      "defaultText": "0.000000",
      "range": [
        "0.000000",
        "1.000000"
      ],
      "internal": true
    },
    "control_07": {
      "name": "Control 07",
      "type": "float",
      "automatable": true,
      "default": 0,
      "defaultText": "0.000000",
      "range": [
        "0.000000",
        "1.000000"
      ],
      "internal": true
    },
    "control_08": {
      "name": "Control 08",
      "type": "float",
      "automatable": true,
      "default": 0,
      "defaultText": "0.000000",
      "range": [
        "0.000000",
        "1.000000"
      ],
      "internal": true
    },
    "control_09": {
      "name": "Control 09",
      "type": "float",
      "automatable": true,
      "default": 0,
      "defaultText": "0.000000",
      "range": [
        "0.000000",
        "1.000000"
      ],
      "internal": true
    },
    "control_10": {
      "name": "Control 10",
      "type": "float",
      "automatable": true,
      "default": 0,
      "defaultText": "0.000000",
      "range": [
        "0.000000",
        "1.000000"
      ],
      "internal": true
    },
    "control_11": {
      "name": "Control 11",
      "type": "float",
      "automatable": true,
      "default": 0,
      "defaultText": "0.000000",
      "range": [
        "0.000000",
        "1.000000"
      ],
      "internal": true
    },
    "control_12": {
      "name": "Control 12",
      "type": "float",
      "automatable": true,
      "default": 0,
      "defaultText": "0.000000",
      "range": [
        "0.000000",
        "1.000000"
      ],
      "internal": true
    },
    "control_13": {
      "name": "Control 13",
      "type": "float",
      "automatable": true,
      "default": 0,
      "defaultText": "0.000000",
      "range": [
        "0.000000",
        "1.000000"
      ],
      "internal": true
    },
    "control_14": {
      "name": "Control 14",
      "type": "float",
      "automatable": true,
      "default": 0,
      "defaultText": "0.000000",
      "range": [
        "0.000000",
        "1.000000"
      ],
      "internal": true
    },
    "control_15": {
      "name": "Control 15",
      "type": "float",
      "automatable": true,
      "default": 0,
      "defaultText": "0.000000",
      "range": [
        "0.000000",
        "1.000000"
      ],
      "internal": true
    },
    "control_16": {
      "name": "Control 16",
      "type": "float",
      "automatable": true,
      "default": 0,
      "defaultText": "0.000000",
      "range": [
        "0.000000",
        "1.000000"
      ],
      "internal": true
    },
    "control_17": {
      "name": "Control 17",
      "type": "float",
      "automatable": true,
      "default": 0,
      "defaultText": "0.000000",
      "range": [
        "0.000000",
        "1.000000"
      ],
      "internal": true
    },
    "control_18": {
      "name": "Control 18",
      "type": "float",
      "automatable": true,
      "default": 0,
      "defaultText": "0.000000",
      "range": [
        "0.000000",
        "1.000000"
      ],
      "internal": true
    },
    "control_19": {
      "name": "Control 19",
      "type": "float",
      "automatable": true,
      "default": 0,
      "defaultText": "0.000000",
      "range": [
        "0.000000",
        "1.000000"
      ],
      "internal": true
    },
    "control_20": {
      "name": "Control 20",
      "type": "float",
      "automatable": true,
      "default": 0,
      "defaultText": "0.000000",
      "range": [
        "0.000000",
        "1.000000"
      ],
      "internal": true
    },
    "control_21": {
      "name": "Control 21",
      "type": "float",
      "automatable": true,
      "default": 0,
      "defaultText": "0.000000",
      "range": [
        "0.000000",
        "1.000000"
      ],
      "internal": true
    },
    "control_22": {
      "name": "Control 22",
      "type": "float",
      "automatable": true,
      "default": 0,
      "defaultText": "0.000000",
      "range": [
        "0.000000",
        "1.000000"
      ],
      "internal": true
    },
    "control_23": {
      "name": "Control 23",
      "type": "float",
      "automatable": true,
      "default": 0,
      "defaultText": "0.000000",
      "range": [
        "0.000000",
        "1.000000"
      ],
      "internal": true
    },
    "control_24": {
      "name": "Control 24",
      "type": "float",
      "automatable": true,
      "default": 0,
      "defaultText": "0.000000",
      "range": [
        "0.000000",
        "1.000000"
      ],
      "internal": true
    }
  };

  // src/util.ts
  var WAIT_MS = 4e3;
  function waitFor(prop, ready, what, timeoutMs = WAIT_MS) {
    if (ready()) return Promise.resolve();
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        off();
        reject(new Error(`Timed out waiting to ${what}.`));
      }, timeoutMs);
      const off = prop.onChange(() => {
        if (!ready()) return;
        clearTimeout(timer);
        off();
        resolve();
      });
    });
  }
  async function setOption(control, label, options) {
    const shown = control.displayValues.value ?? [];
    const reals = control.realValues.value ?? [];
    const at = shown.indexOf(label);
    if (at >= 0 && reals[at] !== void 0) {
      await control.real.set(reals[at]);
      return;
    }
    const index = options?.indexOf(label) ?? -1;
    if (index < 0) throw new Error(`${control.path} has no option ${label}${options ? `; it has ${options.join(", ")}` : ""}.`);
    await control.real.set(index);
  }

  // src/strip.ts
  var EQ_BANDS = Object.keys(PARAMS).filter((id) => /^eq_b\d+_gain$/.test(id)).length;
  function moduleChoice(key, copy = 1) {
    return MODULE_CHOICES.find((c) => c !== null && c.key === key && c.copy === copy);
  }
  function isStrip(effect) {
    return effect?.pluginId.value === PLUGIN_ID;
  }
  function find(channel, { slot } = {}) {
    const effect = slot ? channel.effects.byId(slot) : channel.effects.items.find((e) => isStrip(e));
    return effect && isStrip(effect) ? new Strip(effect) : void 0;
  }
  async function insert(luna, channel, options = {}) {
    await channel.effects.load();
    let effect;
    if (options.slot) {
      effect = channel.effects.byId(options.slot);
      if (!effect) throw new Error(`${channelName(channel)} has no effect slot ${options.slot}.`);
    } else {
      effect = channel.effects.items.find((e) => isStrip(e)) ?? channel.effects.items.find((e) => e.isEffectSlot && e.isEmpty);
      if (!effect) throw new Error(`Every effect slot on ${channelName(channel)} is in use.`);
    }
    if (!isStrip(effect) || options.preset !== void 0) {
      const setOptions = {};
      if (options.preset !== void 0) {
        const row = await luna.presets.find(PLUGIN_ID, options.preset);
        setOptions.presetName = row?.name ?? options.preset;
        if (row) setOptions.presetUid = row.uid;
      }
      await effect.setPlugin(PLUGIN_ID, setOptions);
    }
    const strip = new Strip(effect);
    await strip.load();
    if (options.chain) await strip.setChain(options.chain);
    return strip;
  }
  function channelName(channel) {
    return channel.name.value ?? "this channel";
  }
  var Strip = class {
    constructor(effect) {
      this.effect = effect;
    }
    effect;
    static PLUGIN_ID = PLUGIN_ID;
    static FACTORY_PRESETS = FACTORY_PRESETS;
    static SLOT_COUNT = SLOT_COUNT;
    /** Load the plugin's controls. `reload` re-reads them, for parameters that arrived after the slot first reported the plugin. */
    async load({ reload = false } = {}) {
      await (reload ? this.effect.controls.reload() : this.effect.controls.load());
      return this;
    }
    /** A plugin parameter by id, e.g. `eq_b1_gain`. Throws for an id LUNA Channel does not have. */
    control(id) {
      if (!PARAMS[id]) throw new Error(`LUNA Channel has no parameter ${id}.`);
      return this.effect.controls.get(id);
    }
    /** Plugin power (on = processing). */
    get power() {
      return this.control("power");
    }
    /** Strip input and output gain. */
    get input() {
      return this.control("input");
    }
    get output() {
      return this.control("output");
    }
    /** The modules in the chain, in signal order; empty slots are skipped. Needs {@link load}. */
    get chain() {
      const out = [];
      for (let slot = 1; slot <= SLOT_COUNT; slot++) {
        const choice = slotChoice(this.control(`slot_${slot}`));
        if (!choice) continue;
        const on = this.control(`slot_${slot}_power`).real.value;
        out.push({ ...choice, slot, on: on !== false && on !== 0 });
      }
      return out;
    }
    /**
     * Set the chain, in signal order: `['eq', 'compressor', 'reverb']`. A key used twice gets its
     * second copy (`eq2_…`) unless a copy is named. Slots after the chain are emptied. Slots that
     * already hold the right module are not written.
     *
     * Follows the plugin's slot protocol: one write per slot, each awaited. Writing a module that
     * is in another slot swaps the two (the plugin moves the other module and both slot powers
     * itself), so modules that stay in the chain are moved first, keeping their sound, tail and
     * solos; new modules are placed next and unwanted ones emptied last. A module that leaves the
     * chain keeps its settings but has its solos turned off; a new one comes in powered on.
     */
    async setChain(spec) {
      const want = resolveChain(spec);
      const slots = Array.from({ length: SLOT_COUNT }, (_, i) => this.control(`slot_${i + 1}`));
      const placed = new Set(slots.map((c) => slotChoice(c)?.label).filter((l) => l !== void 0));
      const write = async (i, choice) => {
        if ((slotChoice(slots[i])?.label ?? null) !== (choice?.label ?? null)) await writeChoice(slots[i], choice);
      };
      for (let i = 0; i < SLOT_COUNT; i++) {
        const choice = want[i];
        if (choice && placed.has(choice.label)) await write(i, choice);
      }
      for (let i = 0; i < SLOT_COUNT; i++) {
        const choice = want[i];
        if (choice && !placed.has(choice.label)) await write(i, choice);
      }
      for (let i = 0; i < SLOT_COUNT; i++) if (!want[i]) await write(i, null);
    }
    /** A module copy, whether or not it is in the chain (see {@link Module.slot}). */
    module(key, copy = 1) {
      const choice = moduleChoice(key, copy);
      if (!choice) throw new Error(`LUNA Channel has no ${key} ${copy}.`);
      return new Module(this, choice);
    }
    /** The EQ (copy 1 by default). */
    eq(copy = 1) {
      return new Eq(this, this.module("eq", copy));
    }
  };
  var Module = class {
    constructor(strip, choice) {
      this.strip = strip;
      this.choice = choice;
    }
    strip;
    choice;
    get key() {
      return this.choice.key;
    }
    get prefix() {
      return this.choice.prefix;
    }
    /** The module's parameter `<prefix>_<name>`, e.g. `control('thresh')` on the compressor. */
    control(name) {
      return this.strip.control(`${this.prefix}_${name}`);
    }
    /** The module's parameter ids, without the internal ones. */
    get params() {
      return Object.keys(PARAMS).filter((id) => id.startsWith(`${this.prefix}_`) && !PARAMS[id].internal);
    }
    /** The 1-based slot holding this module, or undefined when it is not in the chain. */
    get slot() {
      return this.strip.chain.find((e) => e.label === this.choice.label)?.slot;
    }
    /** The power switch of the slot holding this module; undefined when it is not in the chain. */
    get slotPower() {
      const slot = this.slot;
      return slot === void 0 ? void 0 : this.strip.control(`slot_${slot}_power`);
    }
    /** Set a stepped parameter by its option label, e.g. `setOption('type', 'Hall')` on the reverb. */
    setOption(name, label) {
      const id = `${this.prefix}_${name}`;
      return setOption(this.strip.control(id), label, PARAMS[id]?.options);
    }
  };
  var Eq = class {
    constructor(strip, module) {
      this.strip = strip;
      this.module = module;
    }
    strip;
    module;
    /** Band `n`, 1-based (1 to {@link EQ_BANDS}). */
    band(n) {
      if (!Number.isInteger(n) || n < 1 || n > EQ_BANDS) throw new Error(`The EQ has bands 1 to ${EQ_BANDS}, not ${n}.`);
      return new EqBand(this.module, n);
    }
  };
  var EqBand = class {
    constructor(module, n) {
      this.module = module;
      this.n = n;
    }
    module;
    n;
    c(name) {
      return this.module.control(`b${this.n}_${name}`);
    }
    get on() {
      return this.c("on");
    }
    get type() {
      return this.c("type");
    }
    get freq() {
      return this.c("freq");
    }
    get gain() {
      return this.c("gain");
    }
    get q() {
      return this.c("q");
    }
    get slope() {
      return this.c("slope");
    }
    /** Stereo, Left, Right, Mid or Side. */
    get place() {
      return this.c("place");
    }
    /** Bell, Low Shelf, High Shelf, Low Cut, High Cut, Notch, Band Pass, Tilt Shelf, Flat Tilt, All Pass. */
    setType(label) {
      return this.module.setOption(`b${this.n}_type`, label);
    }
  };
  function slotChoice(control) {
    const real = control.real.value;
    const reals = control.realValues.value ?? [];
    const labels = control.displayValues.value ?? [];
    const at = reals.indexOf(real);
    const label = at >= 0 && labels[at] !== void 0 ? labels[at] : control.display.value;
    return MODULE_CHOICES.find((c) => c !== null && c.label === label) ?? null;
  }
  async function writeChoice(control, choice) {
    const label = choice ? choice.label : "Empty";
    if (!control.displayValues.value?.length) throw new Error(`${control.path} has not loaded its options; call strip.load() first.`);
    await setOption(control, label);
    await waitFor(control.real, () => (slotChoice(control)?.label ?? "Empty") === label, `set ${control.path} to ${label}`);
  }
  function resolveChain(spec) {
    if (spec.length > SLOT_COUNT) throw new Error(`LUNA Channel has ${SLOT_COUNT} slots; the chain has ${spec.length} modules.`);
    const used = /* @__PURE__ */ new Set();
    return spec.map((entry) => {
      const { key, copy } = typeof entry === "string" ? { key: entry, copy: void 0 } : entry;
      const pick = copy ?? (used.has(`${key}:1`) ? 2 : 1);
      const choice = moduleChoice(key, pick);
      if (!choice) throw new Error(`LUNA Channel has no ${key} ${pick}.`);
      if (used.has(`${key}:${pick}`)) throw new Error(`The chain uses ${choice.label} twice.`);
      used.add(`${key}:${pick}`);
      return choice;
    });
  }

  // src/fx.ts
  var REVERB_BUS = { name: "Reverb", chain: ["reverb"], settings: { reverb_mix: 1 }, send: "send_0" };
  var DELAY_BUS = { name: "Delay", chain: ["delay"], settings: { delay_mix: 1 }, send: "send_1" };
  function findFxBus(session, spec) {
    const want = spec.name.trim().toLowerCase();
    return session.buses.items.find((b) => b.busType.value === "aux" && String(b.name.value ?? "").trim().toLowerCase() === want);
  }
  var creating = /* @__PURE__ */ new WeakMap();
  function ensureFxBus(luna, session, spec) {
    const key = spec.name.trim().toLowerCase();
    let pending = creating.get(session)?.get(key);
    if (pending) return pending;
    pending = (async () => {
      await session.buses.load();
      const found = findFxBus(session, spec);
      const bus = found ?? await session.newBus({ name: spec.name, stemFormat: "stereo" });
      await bus.loadStrip();
      await bus.effects.load();
      const slot = spec.slot !== void 0 ? { slot: spec.slot } : {};
      if (found) return { bus, strip: await find(bus, slot)?.load() };
      const strip = await insert(luna, bus, { chain: spec.chain, ...slot });
      for (const [id, value] of Object.entries(spec.settings ?? {})) await strip.control(id).normalized.set(value);
      return { bus, strip };
    })();
    const map = creating.get(session) ?? /* @__PURE__ */ new Map();
    creating.set(session, map);
    map.set(key, pending);
    void pending.finally(() => map.delete(key)).catch(() => void 0);
    return pending;
  }
  function canSend(channel) {
    return !("busType" in channel);
  }
  function findSend(channel, bus) {
    return channel.outputs.items.find((o) => o.isSend && (o.destinations.value ?? []).some((d) => d.busUid === bus.id));
  }
  async function connectSend(luna, session, channel, spec) {
    if (!canSend(channel)) throw new Error(`Only tracks send to the ${spec.name} bus.`);
    let bus;
    let stripError;
    try {
      ({ bus } = await ensureFxBus(luna, session, spec));
    } catch (err) {
      bus = findFxBus(session, spec);
      if (!bus) throw err;
      stripError = err;
    }
    await channel.outputs.load();
    let send = findSend(channel, bus);
    if (!send) {
      const sends = channel.outputs.items.filter((o) => o.isSend);
      const preferred = spec.send ? sends.find((o) => o.id === spec.send) : void 0;
      send = [preferred, ...sends].find((o) => o !== void 0 && !o.assigned);
      if (!send) throw new Error(`Every send on ${channel.name.value ?? "this channel"} is in use.`);
      await send.assign(bus.id);
    }
    await send.controls.load();
    const enabled = send.enabled;
    if (enabled.real.value !== true) {
      await enabled.real.set(true);
      await waitFor(enabled.real, () => enabled.real.value === true, "switch the send on");
    }
    if (stripError !== void 0) throw stripError;
    return send;
  }

  // src/entry.ts
  var FAMILIES = {
    seconds: { base: "ms", units: { ms: 1, s: 1e3, sec: 1e3 } },
    freq: { base: "Hz", units: { hz: 1, k: 1e3, khz: 1e3 } },
    percent: { base: "%", units: { "%": 1 } },
    float_w_unit: { base: "dB", units: { db: 1 } },
    float: { base: "", units: {} }
  };
  var NUMBER = /^([-+]?(?:\d+\.?\d*|\.\d+))\s*([a-z%]*)$/i;
  var NOTE = /^1\/(1|2|4|8|16|32)([TD]?)$/i;
  function inBase(text, family) {
    const m = NUMBER.exec(text.trim());
    if (!m) return void 0;
    const unit = m[2].toLowerCase();
    const factor = unit === "" ? 1 : family.units[unit];
    return factor === void 0 ? void 0 : Number(m[1]) * factor;
  }
  function familyOf(type, shown) {
    if (shown && /\d\s*(ms|s)$/i.test(shown.trim())) return FAMILIES["seconds"];
    return FAMILIES[type];
  }
  var fmt = (n) => String(Number(n.toPrecision(6)));
  function parseEntry(id, typed, shown) {
    const p = PARAMS[id];
    if (!p) return { error: `LUNA Channel has no parameter ${id}.` };
    const text = typed.trim();
    if (text === "") return { error: `Type a value for ${p.name}.` };
    if (p.options) {
      const label = p.options.find((o) => o.toLowerCase() === text.toLowerCase());
      return label ? { text: label } : { error: `${p.name} is one of ${p.options.join(", ")}.` };
    }
    const synced = shown !== void 0 && NOTE.test(shown.trim());
    if (synced) {
      const m2 = NOTE.exec(text);
      if (m2) return { text: `1/${m2[1]}${m2[2].toUpperCase()}` };
      return { error: `${p.name} is synced to tempo: type a note such as 1/4, 1/8T or 1/16D.` };
    }
    const family = familyOf(p.type, shown);
    if (!family) return { error: `${p.name} cannot be typed.` };
    const m = NUMBER.exec(text);
    if (!m) return { error: `${p.name} needs a number${family.base ? ` (in ${family.base}${family.base === "ms" ? " or s" : ""})` : ""}.` };
    const number = Number(m[1]);
    let unit = m[2].toLowerCase();
    if (unit === "") {
      const shownUnit = (/[a-z%]+$/i.exec(shown?.trim() ?? "")?.[0] ?? "").toLowerCase();
      unit = family === FAMILIES["freq"] && number >= 100 ? "hz" : family.units[shownUnit] !== void 0 ? shownUnit : family.base.toLowerCase();
    }
    const factor = unit === "" ? 1 : family.units[unit];
    if (factor === void 0) return { error: `${p.name} is in ${Object.keys(family.units).join(", ")}, not ${m[2]}.` };
    let value = number * factor;
    const [lo, hi] = (p.range ?? []).map((t) => inBase(t, family));
    if (lo !== void 0 && hi !== void 0) value = Math.min(Math.max(value, Math.min(lo, hi)), Math.max(lo, hi));
    return { text: family.base ? `${fmt(value)} ${family.base}` : fmt(value) };
  }
  async function setText(luna, control, text) {
    control.begin();
    try {
      await luna.raw.set(`${control.path}/string_value`, text);
    } finally {
      control.end();
    }
    await control.reload();
  }

  // src/namespace.ts
  var VERSION = "0.2.0";
  return __toCommonJS(global_exports);
})();
