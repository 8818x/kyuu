// Add a shop: copy the block below and push.
// Required: date, shop, type, display, thumb, maps.
// type: "PadThaiHoiTod" (Pad Thai / Hoi Tod), "Roti", "ALaCarte" (A la carte) or "KhaoKhaMu" (Khao Kha Mu)
//       the stored key is an English identifier; the label is romanised Thai
// maps: paste the FULL Google Maps link from your browser bar - the one with @lat,lng in it.
//       A short share.google link will not create a map pin.
// display: the 3:2 master name; thumb: the 3:2 thumbnail name. Both are written by
// scripts/add_entry.py, which publishes three AVIF widths from each (display 600/1200/1800,
// thumb 240/480/928) and lets the page pick per screen. The .webp suffix below is only a
// base name — app.js swaps it for the real .avif at the width the browser asks for.
// note: optional — leave blank or omit and no note line is shown.
//
// Optional extras (leave out any you do not have):

//   rating: 4.5             // shown as "4.5 / 5"
//   price: 180              // shown as "฿180"

window.DIARY_ENTRIES = [
  {
    date: "2026-04-02",
    shop: "โรตีเจ้าฟ้า",
    type: "Roti",
    display: "images/IMG_20260402_124650-display.webp",
    thumb: "images/IMG_20260402_124650-thumb.webp",
    maps: "https://www.google.com/maps/@7.878388933281209,98.38048871016771,17z?hl=en",
    note: ""
  },
  {
    date: "2026-03-30",
    shop: "ครัวฤกษ์ดี",
    type: "ALaCarte",
    display: "images/IMG_20260330_105602-display.webp",
    thumb: "images/IMG_20260330_105602-thumb.webp",
    maps: "https://www.google.com/maps/@13.824947753681437,100.51541869932095,17z?hl=en",
    note: ""
  },
  {
    date: "2026-03-27",
    shop: "เจ๊ฮายกระเพราถาดพระนครเหนือ",
    type: "KhaoKhaMu",
    display: "images/IMG_20260327_184343-display.webp",
    thumb: "images/IMG_20260327_184343-thumb.webp",
    maps: "https://www.google.com/maps/@13.823726,100.516154,17z?hl=en"
  },
  {
    date: "2025-11-26",
    shop: "ผัดไท หอยทอด กร& เก้า",
    type: "PadThaiHoiTod",
    display: "images/IMG_20251126_164459-display.webp",
    thumb: "images/IMG_20251126_164459-thumb.webp",
    maps: "https://www.google.com/maps/@13.82395295204095,100.51609040893229,17z?hl=en"
  },
  {
    date: "2025-11-10",
    shop: "ครัวฤกษ์ดี",
    type: "ALaCarte",
    display: "images/IMG_20251110_113946-display.webp",
    thumb: "images/IMG_20251110_113946-thumb.webp",
    maps: "https://www.google.com/maps/@13.824947753681437,100.51541869932095,17z?hl=en"
  },
  {
    date: "2025-11-10",
    shop: "ผัดไท หอยทอด กร& เก้า",
    type: "PadThaiHoiTod",
    display: "images/IMG_20251110_172646-display.webp",
    thumb: "images/IMG_20251110_172646-thumb.webp",
    maps: "https://www.google.com/maps/@13.824002421411782,100.51619379335499,17z?hl=en"
  },
  {
    date: "2025-07-21",
    shop: "iCook",
    type: "ALaCarte",
    display: "images/IMG_20250721_124149-display.webp",
    thumb: "images/IMG_20250721_124149-thumb.webp",
    maps: "https://www.google.com/maps/@13.825401112945734,100.51506246288191,17z?hl=en"
  },
  {
    date: "2025-07-01",
    shop: "ร้านข้าวขาหมู ศูนย์อาหารสวนปาล์ม อาคาร 46 ชั้น 2 มจพ.",
    type: "KhaoKhaMu",
    display: "images/IMG_20250701_111239-display.webp",
    thumb: "images/IMG_20250701_111239-thumb.webp",
    maps: "https://www.google.com/maps/@13.819957375909414,100.51464577709099,17z?hl=en"
  },
  {
    date: "2025-01-31",
    shop: "ร้านข้าวขาหมู ศูนย์อาหารสวนปาล์ม อาคาร 46 ชั้น 2 มจพ.",
    type: "KhaoKhaMu",
    display: "images/IMG_20250131_103407-display.webp",
    thumb: "images/IMG_20250131_103407-thumb.webp",
    maps: "https://www.google.com/maps/@13.819957375909414,100.51464577709099,17z?hl=en"
  },
  {
    date: "2025-01-21",
    shop: "ร้านข้าวขาหมู ศูนย์อาหารสวนปาล์ม อาคาร 46 ชั้น 2 มจพ.",
    type: "KhaoKhaMu",
    display: "images/IMG_20250121_120059-display.webp",
    thumb: "images/IMG_20250121_120059-thumb.webp",
    maps: "https://www.google.com/maps/@13.819957375909414,100.51464577709099,17z?hl=en"
  },
  {
    date: "2024-12-19",
    shop: "ร้านข้าวขาหมู ศูนย์อาหารสวนปาล์ม อาคาร 46 ชั้น 2 มจพ.",
    type: "KhaoKhaMu",
    display: "images/IMG_20241219_115343-display.webp",
    thumb: "images/IMG_20241219_115343-thumb.webp",
    maps: "https://www.google.com/maps/@13.819957375909414,100.51464577709099,17z?hl=en"
  },
  {
    date: "2024-12-16",
    shop: "เจ๊ฮายกระเพราถาดพระนครเหนือ",
    type: "KhaoKhaMu",
    display: "images/IMG_20241216_163136-display.webp",
    thumb: "images/IMG_20241216_163136-thumb.webp",
    maps: "https://www.google.com/maps/@13.823726,100.516154,17z?hl=en"
  },
  {
    date: "2024-12-06",
    shop: "ร้านข้าวขาหมู ศูนย์อาหารสวนปาล์ม อาคาร 46 ชั้น 2 มจพ.",
    type: "KhaoKhaMu",
    display: "images/IMG_20241206_102420-display.webp",
    thumb: "images/IMG_20241206_102420-thumb.webp",
    maps: "https://www.google.com/maps/@13.819957375909414,100.51464577709099,17z?hl=en"
  },
  {
    date: "2024-10-15",
    shop: "Peeple ข้าวมันไก่",
    type: "Noodles",
    display: "images/IMG_20241015_135929-display.webp",
    thumb: "images/IMG_20241015_135929-thumb.webp",
    maps: "https://www.google.com/maps/@13.678869956456934,100.6143611174458,17z?hl=en"
  },
  {
    date: "2024-10-08",
    shop: "Peeple ข้าวมันไก่",
    type: "Noodles",
    display: "images/IMG_20241008_125408-display.webp",
    thumb: "images/IMG_20241008_125408-thumb.webp",
    maps: "https://www.google.com/maps/@13.678869956456934,100.6143611174458,17z?hl=en"
  },
  {
    date: "2024-09-26",
    shop: "ร้านข้าวขาหมู ศูนย์อาหารสวนปาล์ม อาคาร 46 ชั้น 2 มจพ.",
    type: "KhaoKhaMu",
    display: "images/IMG_20240926_120615-display.webp",
    thumb: "images/IMG_20240926_120615-thumb.webp",
    maps: "https://www.google.com/maps/@13.819957375909414,100.51464577709099,17z?hl=en"
  },
  {
    date: "2024-09-17",
    shop: "Peeple ข้าวมันไก่",
    type: "Noodles",
    display: "images/IMG_20240917_140848-display.webp",
    thumb: "images/IMG_20240917_140848-thumb.webp",
    maps: "https://www.google.com/maps/@13.678869956456934,100.6143611174458,17z?hl=en"
  },
  {
    date: "2024-09-02",
    shop: "Peeple ข้าวมันไก่",
    type: "Noodles",
    display: "images/IMG_20240902_143054-display.webp",
    thumb: "images/IMG_20240902_143054-thumb.webp",
    maps: "https://www.google.com/maps/@13.678869956456934,100.6143611174458,17z?hl=en"
  },
  {
    date: "2024-08-27",
    shop: "Peeple ข้าวมันไก่",
    type: "Noodles",
    display: "images/IMG_20240827_135411-display.webp",
    thumb: "images/IMG_20240827_135411-thumb.webp",
    maps: "https://www.google.com/maps/@13.678869956456934,100.6143611174458,17z?hl=en"
  },
  {
    date: "2023-12-18",
    shop: "ร้านข้าวขาหมู ศูนย์อาหารสวนปาล์ม อาคาร 46 ชั้น 2 มจพ.",
    type: "KhaoKhaMu",
    display: "images/IMG20231218110126-display.webp",
    thumb: "images/IMG20231218110126-thumb.webp",
    maps: "https://www.google.com/maps/@13.819957375909414,100.51464577709099,17z?hl=en"
  },
  {
    date: "2023-12-15",
    shop: "ร้านข้าวขาหมู ศูนย์อาหารสวนปาล์ม อาคาร 46 ชั้น 2 มจพ.",
    type: "KhaoKhaMu",
    display: "images/IMG20231130110520-display.webp",
    thumb: "images/IMG20231130110520-thumb.webp",
    maps: "https://www.google.com/maps/@13.819957375909414,100.51464577709099,17z?hl=en"
  },
  {
    date: "2023-11-27",
    shop: "ร้านข้าวขาหมู ศูนย์อาหารสวนปาล์ม อาคาร 46 ชั้น 2 มจพ.",
    type: "KhaoKhaMu",
    display: "images/IMG20231127080535-display.webp",
    thumb: "images/IMG20231127080535-thumb.webp",
    maps: "https://www.google.com/maps/@13.819957375909414,100.51464577709099,17z?hl=en"
  },
  {
    date: "2023-12-15",
    shop: "ร้านข้าวขาหมู ศูนย์อาหารสวนปาล์ม อาคาร 46 ชั้น 2 มจพ.",
    type: "KhaoKhaMu",
    display: "images/IMG20231027102425-display.webp",
    thumb: "images/IMG20231027102425-thumb.webp",
    maps: "https://www.google.com/maps/@13.819957375909414,100.51464577709099,17z?hl=en"
  },
  {
    date: "2023-09-27",
    shop: "ร้านข้าวขาหมู ศูนย์อาหารสวนปาล์ม อาคาร 46 ชั้น 2 มจพ.",
    type: "KhaoKhaMu",
    display: "images/IMG20230927102950-display.webp",
    thumb: "images/IMG20230927102950-thumb.webp",
    maps: "https://www.google.com/maps/@13.819957375909414,100.51464577709099,17z?hl=en"
  },
  {
    date: "2023-09-26",
    shop: "ร้านข้าวขาหมู ศูนย์อาหารสวนปาล์ม อาคาร 46 ชั้น 2 มจพ.",
    type: "KhaoKhaMu",
    display: "images/IMG20230926115353-display.webp",
    thumb: "images/IMG20230926115353-thumb.webp",
    maps: "https://www.google.com/maps/@13.819957375909414,100.51464577709099,17z?hl=en"
  },
  {
    date: "2023-09-21",
    shop: "ร้านข้าวขาหมู ศูนย์อาหารสวนปาล์ม อาคาร 46 ชั้น 2 มจพ.",
    type: "KhaoKhaMu",
    display: "images/IMG20230921113553-display.webp",
    thumb: "images/IMG20230921113553-thumb.webp",
    maps: "https://www.google.com/maps/@13.819957375909414,100.51464577709099,17z?hl=en"
  },
  {
    date: "2023-09-22",
    shop: "ร้านข้าวขาหมู ศูนย์อาหารสวนปาล์ม อาคาร 46 ชั้น 2 มจพ.",
    type: "KhaoKhaMu",
    display: "images/IMG20230922104721-display.webp",
    thumb: "images/IMG20230922104721-thumb.webp",
    maps: "https://www.google.com/maps/@13.819957375909414,100.51464577709099,17z?hl=en"
  },
  {
    date: "2023-09-19",
    shop: "ร้านข้าวขาหมู ศูนย์อาหารสวนปาล์ม อาคาร 46 ชั้น 2 มจพ.",
    type: "KhaoKhaMu",
    display: "images/IMG20230919085505-display.webp",
    thumb: "images/IMG20230919085505-thumb.webp",
    maps: "https://www.google.com/maps/@13.819957375909414,100.51464577709099,17z?hl=en"
  },
  {
    date: "2023-09-15",
    shop: "ร้านข้าวขาหมู ศูนย์อาหารสวนปาล์ม อาคาร 46 ชั้น 2 มจพ.",
    type: "KhaoKhaMu",
    display: "images/IMG20230915090853-display.webp",
    thumb: "images/IMG20230915090853-thumb.webp",
    maps: "https://www.google.com/maps/@13.819957375909414,100.51464577709099,17z?hl=en"
  },
  {
    date: "2023-09-11",
    shop: "ร้านข้าวขาหมู ศูนย์อาหารสวนปาล์ม อาคาร 46 ชั้น 2 มจพ.",
    type: "KhaoKhaMu",
    display: "images/IMG20230911084944-display.webp",
    thumb: "images/IMG20230911084944-thumb.webp",
    maps: "https://www.google.com/maps/@13.819957375909414,100.51464577709099,17z?hl=en"
  },
  {
    date: "2023-09-07",
    shop: "ร้านข้าวขาหมู ศูนย์อาหารสวนปาล์ม อาคาร 46 ชั้น 2 มจพ.",
    type: "KhaoKhaMu",
    display: "images/IMG20230907083515-display.webp",
    thumb: "images/IMG20230907083515-thumb.webp",
    maps: "https://www.google.com/maps/@13.819957375909414,100.51464577709099,17z?hl=en"
  },
  {
    date: "2023-09-05",
    shop: "ร้านข้าวขาหมู ศูนย์อาหารสวนปาล์ม อาคาร 46 ชั้น 2 มจพ.",
    type: "KhaoKhaMu",
    display: "images/IMG20230905084342-display.webp",
    thumb: "images/IMG20230905084342-thumb.webp",
    maps: "https://www.google.com/maps/@13.819957375909414,100.51464577709099,17z?hl=en"
  },
  {
    date: "2023-08-31",
    shop: "ร้านข้าวขาหมู ศูนย์อาหารสวนปาล์ม อาคาร 46 ชั้น 2 มจพ.",
    type: "KhaoKhaMu",
    display: "images/IMG20230831081444-display.webp",
    thumb: "images/IMG20230831081444-thumb.webp",
    maps: "https://www.google.com/maps/@13.819957375909414,100.51464577709099,17z?hl=en"
  },
  {
    date: "2023-08-21",
    shop: "ร้านข้าวขาหมู ศูนย์อาหารสวนปาล์ม อาคาร 46 ชั้น 2 มจพ.",
    type: "KhaoKhaMu",
    display: "images/IMG20230821123058-display.webp",
    thumb: "images/IMG20230821123058-thumb.webp",
    maps: "https://www.google.com/maps/@13.819957375909414,100.51464577709099,17z?hl=en"
  },
  {
    date: "2023-08-17",
    shop: "ร้านข้าวขาหมู ศูนย์อาหารสวนปาล์ม อาคาร 46 ชั้น 2 มจพ.",
    type: "KhaoKhaMu",
    display: "images/IMG20231215085407-display.webp",
    thumb: "images/IMG20231215085407-thumb.webp",
    maps: "https://www.google.com/maps/@13.819957375909414,100.51464577709099,17z?hl=en"
  },
  {
    date: "2023-08-17",
    shop: "ร้านข้าวขาหมู ศูนย์อาหารสวนปาล์ม อาคาร 46 ชั้น 2 มจพ.",
    type: "KhaoKhaMu",
    display: "images/IMG20230817084655-display.webp",
    thumb: "images/IMG20230817084655-thumb.webp",
    maps: "https://www.google.com/maps/@13.819957375909414,100.51464577709099,17z?hl=en"
  }
];
