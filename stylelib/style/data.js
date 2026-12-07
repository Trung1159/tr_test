window.STYLE_LIBRARY = {
 "generated": "2026-11-05T05:13:06.763Z",
 "sections": [
  {
   "id": "edit",
   "name": "Kiểu edit",
   "desc": "Công thức dựng hoàn chỉnh: nhịp cắt, chuyển cảnh, màu, chữ, nhạc, SFX"
  },
  {
   "id": "font",
   "name": "Font chữ",
   "desc": "Font Google có đủ dấu tiếng Việt"
  },
  {
   "id": "text",
   "name": "Hiệu ứng chữ",
   "desc": "Cách chữ xuất hiện (vào/ra) và phong cách chữ"
  },
  {
   "id": "transition",
   "name": "Chuyển cảnh",
   "desc": "Nối giữa hai cảnh"
  },
  {
   "id": "camera",
   "name": "Chuyển động máy",
   "desc": "Zoom, lia, rung, slow-mo trên một cảnh"
  },
  {
   "id": "grade",
   "name": "Màu (color grade)",
   "desc": "So sánh gốc | sau khi chỉnh màu"
  },
  {
   "id": "sfx",
   "name": "Sound effects",
   "desc": "Cắt cảnh đúng điểm nhấn của âm thanh"
  },
  {
   "id": "music",
   "name": "Nhạc nền",
   "desc": "15 giây quanh đoạn hay nhất (drop), cắt theo nhịp"
  }
 ],
 "items": [
  {
   "section": "edit",
   "id": "minimal_apple",
   "name": "Minimal Apple",
   "desc": "Cảnh 3–4s, hoà tan nhẹ, chữ giãn kiểu Apple – sản phẩm đẹp, cần cảm giác sang",
   "tags": [
    "sang",
    "nhẹ",
    "preset"
   ],
   "dur": 13,
   "params": {
    "shots": [
     [
      1,
      3.2,
      "push_in_slow"
     ],
     [
      5,
      3.2,
      "push_in_slow"
     ],
     [
      9,
      3.2,
      "push_in_slow"
     ],
     [
      3,
      3.4,
      "pull_out_slow"
     ]
    ],
    "trans": "dissolve",
    "td": 0.6,
    "grade": "apple_crisp",
    "music": "7452621871180417050",
    "titles": [
     [
      0.5,
      2.8,
      "tracking_in",
      "Túi len đan tay"
     ],
     [
      9.8,
      3,
      "fade_up",
      "Xinh từng mũi len"
     ]
    ]
   },
   "clip": "style/clips/edit/minimal_apple.mp4"
  },
  {
   "section": "edit",
   "id": "cinematic_reveal",
   "name": "Cinematic Reveal",
   "desc": "Mở bằng thành phẩm slow-mo, letterbox, teal & orange, boom ở drop",
   "tags": [
    "cinematic",
    "reveal",
    "preset"
   ],
   "dur": 13,
   "params": {
    "shots": [
     [
      3,
      4,
      "slow_mo_push"
     ],
     [
      1,
      2.5,
      "push_in_slow"
     ],
     [
      5,
      2.5
     ],
     [
      10,
      4,
      "slow_mo_push"
     ]
    ],
    "trans": "blur_dissolve",
    "td": 0.7,
    "grade": "teal_orange",
    "layout": [
     "bars"
    ],
    "music": "7377864061227485195",
    "sfx": [
     [
      4.85,
      "syn_boom.mp3"
     ]
    ],
    "titles": [
     [
      0.6,
      3,
      "gold_luxury",
      "TuNnD Handmade"
     ],
     [
      9.6,
      3.2,
      "fade_up",
      "Xinh từng mũi len"
     ]
    ]
   },
   "clip": "style/clips/edit/cinematic_reveal.mp4"
  },
  {
   "section": "edit",
   "id": "satisfying_process",
   "name": "Satisfying Process",
   "desc": "Cận thao tác 1.5–2.5s, punch-in, pop nhẹ – quá trình đan/móc đẹp",
   "tags": [
    "asmr",
    "nhanh",
    "preset"
   ],
   "dur": 14.5,
   "params": {
    "shots": [
     [
      2,
      2,
      "punch_in"
     ],
     [
      6,
      1.8
     ],
     [
      9,
      2.2,
      "push_in_slow"
     ],
     [
      4,
      1.6
     ],
     [
      7,
      2.4,
      "punch_in"
     ],
     [
      8,
      2
     ],
     [
      10,
      2.5,
      "push_in_slow"
     ]
    ],
    "trans": "cut",
    "grade": "contrast_pop",
    "music": "6817431195425441793",
    "sfx": [
     [
      2,
      "syn_pop.mp3"
     ],
     [
      8,
      "syn_pop.mp3"
     ]
    ],
    "titles": [
     [
      0.3,
      2.6,
      "word_pop",
      "Đã mắt chưa? 😌"
     ]
    ]
   },
   "clip": "style/clips/edit/satisfying_process.mp4"
  },
  {
   "section": "edit",
   "id": "tech_precision",
   "name": "Tech Precision",
   "desc": "Đánh số bước kiểu giải mã, thanh tiến độ, màu tech",
   "tags": [
    "tech",
    "bước",
    "preset"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      1,
      3.3,
      "push_in_slow"
     ],
     [
      2,
      3.3,
      "push_in_slow"
     ],
     [
      7,
      3.3,
      "push_in_slow"
     ],
     [
      10,
      3.3,
      "push_in_slow"
     ]
    ],
    "trans": "wipe_soft",
    "td": 0.5,
    "grade": "tech_clean",
    "layout": [
     "progress"
    ],
    "music": "7691818113675282438",
    "sfxCuts": "x_6817172603304675330.mp3",
    "titles": [
     [
      0.3,
      3,
      "scramble",
      "01 · MẶT LƯNG"
     ],
     [
      3.6,
      3,
      "scramble",
      "02 · MẶT TRÊN"
     ],
     [
      6.9,
      3,
      "scramble",
      "03 · QUAI ĐEO"
     ],
     [
      10.2,
      3,
      "scramble",
      "04 · HOÀN THIỆN"
     ]
    ]
   },
   "clip": "style/clips/edit/tech_precision.mp4"
  },
  {
   "section": "edit",
   "id": "asmr_hands",
   "name": "ASMR tay & âm thật",
   "desc": "Giữ tiếng thao tác gốc (bản xem trước không có tiếng gốc), nhạc rất nhỏ, gần như không chuyển cảnh",
   "tags": [
    "asmr",
    "nhẹ",
    "preset"
   ],
   "dur": 12.9,
   "params": {
    "shots": [
     [
      2,
      4.3,
      "static"
     ],
     [
      9,
      4.3,
      "handheld"
     ],
     [
      7,
      4.3,
      "static"
     ]
    ],
    "trans": "cut",
    "grade": "soft_light",
    "music": "7576384523874977809",
    "vol": 0.25,
    "titles": [
     [
      0.4,
      3,
      "blur_in",
      "Âm thanh thật 🎧",
      0.12
     ]
    ]
   },
   "clip": "style/clips/edit/asmr_hands.mp4"
  },
  {
   "section": "edit",
   "id": "before_after_slider",
   "name": "Trước → Sau (thanh kéo)",
   "desc": "Thanh kéo so sánh cuộn len và thành phẩm",
   "tags": [
    "before-after",
    "preset"
   ],
   "dur": 13,
   "params": {
    "shots": [
     [
      3,
      6.5,
      "slow_mo_static"
     ],
     [
      1,
      6.5,
      "slow_mo_push"
     ]
    ],
    "trans": "dissolve",
    "td": 0.6,
    "grade": "vivid",
    "layout": [
     "slider"
    ],
    "before": 6,
    "music": "7418142216009304065",
    "titles": [
     [
      0.4,
      3.2,
      "two_tone",
      "Trước & sau khi đan ✨",
      0.1
     ]
    ]
   },
   "clip": "style/clips/edit/before_after_slider.mp4"
  },
  {
   "section": "edit",
   "id": "fast_transformation",
   "name": "Biến hình tốc độ",
   "desc": "~1s/cảnh, tua nhẹ 1.3x, lia nhanh + whoosh – video dài, năng lượng cao",
   "tags": [
    "nhanh",
    "năng lượng",
    "preset"
   ],
   "dur": 13.16,
   "params": {
    "shots": [
     [
      1,
      0.94,
      "push_in_slow",
      1.3
     ],
     [
      2,
      0.94,
      "push_in_slow",
      1.3
     ],
     [
      3,
      0.94,
      "push_in_slow",
      1.3
     ],
     [
      4,
      0.94,
      "push_in_slow",
      1.3
     ],
     [
      5,
      0.94,
      "push_in_slow",
      1.3
     ],
     [
      6,
      0.94,
      "push_in_slow",
      1.3
     ],
     [
      7,
      0.94,
      "push_in_slow",
      1.3
     ],
     [
      8,
      0.94,
      "push_in_slow",
      1.3
     ],
     [
      9,
      0.94,
      "push_in_slow",
      1.3
     ],
     [
      10,
      0.94,
      "push_in_slow",
      1.3
     ],
     [
      1,
      0.94,
      "push_in_slow",
      1.3
     ],
     [
      2,
      0.94,
      "push_in_slow",
      1.3
     ],
     [
      3,
      0.94,
      "push_in_slow",
      1.3
     ],
     [
      4,
      0.94,
      "push_in_slow",
      1.3
     ]
    ],
    "trans": "whip_pan",
    "td": 0.25,
    "grade": "vivid",
    "music": "7682090283571578889",
    "sfx": [
     [
      0,
      "syn_subdrop.mp3"
     ]
    ],
    "titles": [
     [
      0.2,
      2.6,
      "zoom_settle",
      "Biến hình 18 phút ⚡"
     ]
    ]
   },
   "clip": "style/clips/edit/fast_transformation.mp4"
  },
  {
   "section": "edit",
   "id": "pov_story",
   "name": "POV kể chuyện",
   "desc": "Chữ gõ kiểu POV, cầm tay, màu ấm",
   "tags": [
    "kể chuyện",
    "vlog",
    "preset"
   ],
   "dur": 12.9,
   "params": {
    "shots": [
     [
      6,
      4.3,
      "handheld"
     ],
     [
      2,
      4.3,
      "handheld"
     ],
     [
      3,
      4.3,
      "handheld"
     ]
    ],
    "trans": "cut",
    "grade": "warm_golden",
    "music": "7529524301487523875",
    "sfx": [
     [
      0.4,
      "syn_typing.mp3"
     ]
    ],
    "titles": [
     [
      0.3,
      4.2,
      "typewriter",
      "POV: ghé TuNnD chọn túi len ✨"
     ]
    ]
   },
   "clip": "style/clips/edit/pov_story.mp4"
  },
  {
   "section": "edit",
   "id": "step_tutorial",
   "name": "Hướng dẫn từng bước",
   "desc": "Mỗi bước giữ lâu để đọc, nhãn hộp + pop",
   "tags": [
    "bước",
    "hướng dẫn",
    "preset"
   ],
   "dur": 12.9,
   "params": {
    "shots": [
     [
      1,
      4.3,
      "push_in_slow"
     ],
     [
      7,
      4.3,
      "push_in_slow"
     ],
     [
      10,
      4.3,
      "push_in_slow"
     ]
    ],
    "trans": "dissolve",
    "td": 0.5,
    "grade": "bright_airy",
    "layout": [
     "progress"
    ],
    "music": "7112411739844528129",
    "sfx": [
     [
      0.3,
      "syn_pop.mp3"
     ],
     [
      4.6,
      "syn_pop.mp3"
     ],
     [
      8.9,
      "syn_pop.mp3"
     ]
    ],
    "titles": [
     [
      0.3,
      3.8,
      "box_pop",
      "1 · Chọn len"
     ],
     [
      4.6,
      3.8,
      "box_pop",
      "2 · Đan & móc viền"
     ],
     [
      8.9,
      3.8,
      "box_pop",
      "3 · Kiểm tra từng góc"
     ]
    ]
   },
   "clip": "style/clips/edit/step_tutorial.mp4"
  },
  {
   "section": "edit",
   "id": "peel_reveal",
   "name": "Bóc & Reveal",
   "desc": "Mở bằng khoảnh khắc đan–móc, kết reveal slow-mo + magic",
   "tags": [
    "reveal",
    "preset"
   ],
   "dur": 12.4,
   "params": {
    "shots": [
     [
      7,
      2.6,
      "punch_in"
     ],
     [
      2,
      2.4
     ],
     [
      6,
      2.4
     ],
     [
      10,
      5,
      "slow_mo_push"
     ]
    ],
    "trans": [
     "cut",
     "cut",
     "zoom_in"
    ],
    "td": 0.5,
    "grade": "contrast_pop",
    "music": "7653898630949324841",
    "sfx": [
     [
      7.2,
      "x_6995835233664763905.mp3"
     ]
    ],
    "titles": [
     [
      0.3,
      2.4,
      "mask_reveal",
      "Đan – móc – hoàn thiện ✨"
     ],
     [
      8.2,
      3.6,
      "shine_sweep",
      "Xinh như mới"
     ]
    ]
   },
   "clip": "style/clips/edit/peel_reveal.mp4"
  },
  {
   "section": "edit",
   "id": "problem_fix",
   "name": "Vấn đề → Giải pháp",
   "desc": "Mở bằng sản phẩm + câu hỏi gây sốc, lia nhanh qua các bước, chốt thành phẩm",
   "tags": [
    "bán hàng",
    "hook",
    "preset"
   ],
   "dur": 12.4,
   "params": {
    "shots": [
     [
      6,
      3,
      "impact_shake"
     ],
     [
      2,
      2.6
     ],
     [
      9,
      2.6
     ],
     [
      3,
      4.2,
      "slow_mo_push"
     ]
    ],
    "trans": [
     "cut",
     "whip_pan",
     "whip_pan"
    ],
    "td": 0.35,
    "grade": "classic_chrome",
    "music": "7449277039726446629",
    "sfx": [
     [
      0.2,
      "x_7055113164392531970.mp3"
     ]
    ],
    "sfxCuts": "x_6817422597882382338.mp3",
    "titles": [
     [
      0.3,
      2.6,
      "stamp",
      "Túi trơn quá? 😱"
     ],
     [
      8.6,
      3.6,
      "two_tone",
      "Đặt ngay – yên tâm dùng"
     ]
    ]
   },
   "clip": "style/clips/edit/problem_fix.mp4"
  },
  {
   "section": "edit",
   "id": "loop_replay",
   "name": "Vòng lặp xem lại",
   "desc": "Khung cuối nối khung đầu → video tự lặp, tăng lượt xem lại",
   "tags": [
    "loop",
    "preset"
   ],
   "dur": 12.4,
   "params": {
    "shots": [
     [
      3,
      3.2
     ],
     [
      5,
      3
     ],
     [
      9,
      3
     ],
     [
      3,
      3.2,
      "static",
      1,
      0.2
     ]
    ],
    "trans": "cut",
    "grade": "vivid",
    "music": "7324950185607677954",
    "titles": [
     [
      0.3,
      2.6,
      "fade_up",
      "Xem lại lần nữa? 🔁"
     ]
    ]
   },
   "clip": "style/clips/edit/loop_replay.mp4"
  },
  {
   "section": "edit",
   "id": "signature_benefit",
   "name": "Nhãn lợi ích (Signature)",
   "desc": "Tiêu đề 2 màu + nhãn lợi ích sáng/tối xen kẽ + Follow",
   "tags": [
    "nhà TuNnD",
    "bán hàng",
    "preset"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      1,
      3.3,
      "push_in_slow"
     ],
     [
      2,
      3.3,
      "punch_in"
     ],
     [
      7,
      3.3,
      "push_in_slow"
     ],
     [
      10,
      3.3,
      "slow_mo_push"
     ]
    ],
    "trans": "dissolve",
    "td": 0.5,
    "grade": "contrast_pop",
    "music": "7089350919879395330",
    "titles": [
     [
      0.3,
      3,
      "two_tone",
      "Len mềm, màu tươi"
     ],
     [
      3.6,
      2.8,
      "glass_plate",
      "Đáy túi đứng form"
     ],
     [
      6.9,
      2.8,
      "box_pop",
      "Đều tay từng mũi"
     ],
     [
      10.2,
      3,
      "two_tone",
      "Follow TuNnD ngay 🔔"
     ]
    ]
   },
   "clip": "style/clips/edit/signature_benefit.mp4"
  },
  {
   "section": "edit",
   "id": "match_cut_flow",
   "name": "Cắt khớp chuyển động",
   "desc": "Không hiệu ứng giữa bước, zoom khớp khi tay lướt qua",
   "tags": [
    "match cut",
    "preset"
   ],
   "dur": 13.5,
   "params": {
    "shots": [
     [
      1,
      2.7,
      "push_in_slow"
     ],
     [
      4,
      2.7,
      "push_in_slow"
     ],
     [
      7,
      2.7,
      "push_in_slow"
     ],
     [
      9,
      2.7,
      "push_in_slow"
     ],
     [
      3,
      2.7,
      "push_in_slow"
     ]
    ],
    "trans": "match_zoom",
    "td": 0.5,
    "grade": "apple_crisp",
    "music": "7697204420652271636"
   },
   "clip": "style/clips/edit/match_cut_flow.mp4"
  },
  {
   "section": "edit",
   "id": "beat_sync_flash",
   "name": "Khớp beat + chớp",
   "desc": "Cắt mỗi 2 beat, chớp trắng nhẹ + zoom phập",
   "tags": [
    "beat",
    "năng lượng"
   ],
   "dur": 13,
   "params": {
    "shots": [
     [
      1,
      1,
      "beat_pulse"
     ],
     [
      2,
      1,
      "beat_pulse"
     ],
     [
      3,
      1,
      "beat_pulse"
     ],
     [
      4,
      1,
      "beat_pulse"
     ],
     [
      5,
      1,
      "beat_pulse"
     ],
     [
      6,
      1,
      "beat_pulse"
     ],
     [
      7,
      1,
      "beat_pulse"
     ],
     [
      8,
      1,
      "beat_pulse"
     ],
     [
      9,
      1,
      "beat_pulse"
     ],
     [
      10,
      1,
      "beat_pulse"
     ],
     [
      1,
      1,
      "beat_pulse"
     ],
     [
      2,
      1,
      "beat_pulse"
     ],
     [
      3,
      1,
      "beat_pulse"
     ]
    ],
    "trans": "cut",
    "layout": [
     "flash"
    ],
    "grade": "contrast_pop",
    "music": "7324950185607677954",
    "titles": [
     [
      0.2,
      2.4,
      "karaoke",
      "Nhanh – gọn – đẹp"
     ]
    ]
   },
   "clip": "style/clips/edit/beat_sync_flash.mp4"
  },
  {
   "section": "edit",
   "id": "speed_ramp",
   "name": "Speed ramp",
   "desc": "Tua nhanh 2x rồi chậm 0.45x trong cùng cảnh, whoosh ở điểm hãm",
   "tags": [
    "speed ramp",
    "năng lượng"
   ],
   "dur": 13,
   "params": {
    "shots": [
     [
      4,
      1.5,
      "static",
      2,
      0.2
     ],
     [
      4,
      2.9,
      "push_in_slow",
      0.45,
      3.2
     ],
     [
      9,
      1.4,
      "static",
      2,
      0.2
     ],
     [
      9,
      2.9,
      "push_in_slow",
      0.45,
      3
     ],
     [
      1,
      1.4,
      "static",
      2,
      0.2
     ],
     [
      1,
      2.9,
      "push_in_slow",
      0.45,
      3
     ]
    ],
    "trans": "cut",
    "td": 0.1,
    "grade": "dramatic_hdr",
    "music": "7377864061227485195",
    "sfx": [
     [
      1.3,
      "x_6817422597882382338.mp3"
     ],
     [
      5.6,
      "x_6817422597882382338.mp3"
     ],
     [
      9.7,
      "x_6817422597882382338.mp3"
     ]
    ]
   },
   "clip": "style/clips/edit/speed_ramp.mp4"
  },
  {
   "section": "edit",
   "id": "cinematic_film",
   "name": "Điện ảnh (film grain)",
   "desc": "Letterbox + grain + màu phim matte, dissolve dài",
   "tags": [
    "cinematic",
    "film"
   ],
   "dur": 14.4,
   "params": {
    "shots": [
     [
      3,
      3.6,
      "push_in_slow"
     ],
     [
      1,
      3.6,
      "drift_diag"
     ],
     [
      9,
      3.6,
      "push_in_slow"
     ],
     [
      5,
      3.6,
      "pull_out_slow"
     ]
    ],
    "trans": "dissolve",
    "td": 0.9,
    "grade": "matte_film",
    "layout": [
     "bars",
     "grain"
    ],
    "music": "7303789494348056577",
    "titles": [
     [
      1,
      3.2,
      "gold_luxury",
      "TuNnD Studio"
     ]
    ]
   },
   "clip": "style/clips/edit/cinematic_film.mp4"
  },
  {
   "section": "edit",
   "id": "split_compare",
   "name": "Chia đôi trước/sau",
   "desc": "Nửa trên cuộn len, nửa dưới quá trình đan",
   "tags": [
    "before-after",
    "so sánh"
   ],
   "dur": 12.9,
   "params": {
    "shots": [
     [
      2,
      4.3,
      "push_in_slow"
     ],
     [
      7,
      4.3,
      "push_in_slow"
     ],
     [
      3,
      4.3,
      "push_in_slow"
     ]
    ],
    "trans": "dissolve",
    "td": 0.5,
    "layout": [
     "split"
    ],
    "before": 6,
    "grade": "vivid",
    "music": "7112411739844528129",
    "accent": "#ffb02e",
    "titles": [
     [
      0.4,
      3,
      "box_pop",
      "TRƯỚC",
      0.04
     ],
     [
      0.4,
      3,
      "box_pop",
      "SAU",
      0.54
     ]
    ]
   },
   "clip": "style/clips/edit/split_compare.mp4"
  },
  {
   "section": "edit",
   "id": "framed_story",
   "name": "Khung bo góc",
   "desc": "Video trong khung bo góc trên nền mờ, thanh tên",
   "tags": [
    "sang",
    "khung"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      1,
      3.3,
      "push_in_slow"
     ],
     [
      5,
      3.3,
      "push_in_slow"
     ],
     [
      9,
      3.3,
      "push_in_slow"
     ],
     [
      3,
      3.3,
      "pull_out_slow"
     ]
    ],
    "trans": "dissolve",
    "td": 0.6,
    "layout": [
     "frame"
    ],
    "grade": "soft_light",
    "music": "7649709185462634523",
    "titles": [
     [
      1,
      4.5,
      "lower_third",
      "Túi len nắp lon"
     ]
    ]
   },
   "clip": "style/clips/edit/framed_story.mp4"
  },
  {
   "section": "edit",
   "id": "kinetic_typography",
   "name": "Chữ chuyển động",
   "desc": "Chữ dẫn dắt, mỗi 2.5s một cụm, pop ở mỗi cắt",
   "tags": [
    "chữ",
    "năng lượng"
   ],
   "dur": 13,
   "params": {
    "shots": [
     [
      1,
      2.6,
      "push_in_slow"
     ],
     [
      4,
      2.6,
      "punch_in"
     ],
     [
      7,
      2.6,
      "push_in_slow"
     ],
     [
      2,
      2.6,
      "punch_in"
     ],
     [
      10,
      2.6,
      "push_in_slow"
     ]
    ],
    "trans": "cut",
    "grade": "moody_dark",
    "music": "7697204420652271636",
    "sfxCuts": "x_6817442514526537730.mp3",
    "titles": [
     [
      0.2,
      2.4,
      "word_pop",
      "Bảo vệ"
     ],
     [
      2.7,
      2.4,
      "zoom_settle",
      "Giữ màu"
     ],
     [
      5.3,
      2.4,
      "stamp",
      "Không xù"
     ],
     [
      7.9,
      2.4,
      "flip3d",
      "Tháo lắp dễ"
     ],
     [
      10.5,
      2.4,
      "two_tone",
      "TuNnD Handmade"
     ]
    ]
   },
   "clip": "style/clips/edit/kinetic_typography.mp4"
  },
  {
   "section": "edit",
   "id": "glitch_tech",
   "name": "Glitch công nghệ",
   "desc": "Chuyển cảnh glitch + chữ RGB + màu cyberpunk",
   "tags": [
    "tech",
    "mạnh"
   ],
   "dur": 13,
   "params": {
    "shots": [
     [
      1,
      2.6
     ],
     [
      4,
      2.6,
      "punch_in"
     ],
     [
      7,
      2.6
     ],
     [
      9,
      2.6,
      "punch_in"
     ],
     [
      3,
      2.6
     ]
    ],
    "trans": "glitch",
    "td": 0.35,
    "grade": "cyberpunk",
    "music": "7546204308918716467",
    "sfxCuts": "syn_glitch.mp3",
    "titles": [
     [
      0.3,
      3,
      "glitch_rgb",
      "TECH KNIT 2026"
     ]
    ]
   },
   "clip": "style/clips/edit/glitch_tech.mp4"
  },
  {
   "section": "edit",
   "id": "luxury_slow",
   "name": "Luxury chậm",
   "desc": "Slow-mo 0.5x, chữ vàng, hoà tan mơ màng",
   "tags": [
    "luxury",
    "sang",
    "chậm"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      3,
      4.4,
      "slow_mo_push"
     ],
     [
      1,
      4.4,
      "slow_mo_push"
     ],
     [
      10,
      4.4,
      "slow_mo_push"
     ]
    ],
    "trans": "dreamy",
    "td": 1,
    "grade": "luxury_gold",
    "music": "7580040892204943377",
    "titles": [
     [
      0.6,
      3.4,
      "gold_luxury",
      "Sang từng chi tiết"
     ],
     [
      9.4,
      3.4,
      "blur_in",
      "TuNnD"
     ]
    ]
   },
   "clip": "style/clips/edit/luxury_slow.mp4"
  },
  {
   "section": "edit",
   "id": "handheld_vlog",
   "name": "Vlog cầm tay",
   "desc": "Phụ đề từng từ, máy cầm tay, màu Kodak ấm",
   "tags": [
    "vlog",
    "phụ đề"
   ],
   "dur": 12.9,
   "params": {
    "shots": [
     [
      6,
      4.3,
      "handheld"
     ],
     [
      2,
      4.3,
      "handheld"
     ],
     [
      3,
      4.3,
      "handheld"
     ]
    ],
    "trans": "cut",
    "grade": "kodak_warm",
    "music": "7190433881336580097",
    "vol": 0.5,
    "titles": [
     [
      0.3,
      4,
      "caption_pop",
      "Hôm nay đan xong túi cam nè"
     ],
     [
      4.6,
      4,
      "caption_pop",
      "Màu này xinh quá trời"
     ],
     [
      8.9,
      4,
      "caption_pop",
      "Ai muốn túi giống không?"
     ]
    ]
   },
   "clip": "style/clips/edit/handheld_vlog.mp4"
  },
  {
   "section": "edit",
   "id": "retro_vhs",
   "name": "Retro VHS",
   "desc": "Màu VHS, chữ REC gõ, rung khi cắt",
   "tags": [
    "retro"
   ],
   "dur": 12.8,
   "params": {
    "shots": [
     [
      1,
      3.2,
      "handheld"
     ],
     [
      5,
      3.2,
      "handheld"
     ],
     [
      9,
      3.2,
      "handheld"
     ],
     [
      3,
      3.2,
      "handheld"
     ]
    ],
    "trans": "shake_cut",
    "td": 0.3,
    "grade": "vhs_retro",
    "music": "6817431195425441793",
    "titles": [
     [
      0.2,
      12.4,
      "typewriter",
      "REC ● 04.11.2026",
      0.05
     ]
    ]
   },
   "clip": "style/clips/edit/retro_vhs.mp4"
  },
  {
   "section": "edit",
   "id": "top3_list",
   "name": "Top 3 lý do",
   "desc": "Danh sách đếm lý do, đẩy dọc, tick ở mỗi mục",
   "tags": [
    "danh sách",
    "bán hàng"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      6,
      3.3,
      "push_in_slow"
     ],
     [
      2,
      3.3,
      "punch_in"
     ],
     [
      7,
      3.3,
      "push_in_slow"
     ],
     [
      10,
      3.3,
      "slow_mo_push"
     ]
    ],
    "trans": "push_up",
    "td": 0.4,
    "grade": "contrast_pop",
    "music": "7691818113675282438",
    "sfx": [
     [
      3.3,
      "syn_tick.mp3"
     ],
     [
      6.6,
      "syn_tick.mp3"
     ],
     [
      9.9,
      "syn_tick.mp3"
     ]
    ],
    "titles": [
     [
      0.2,
      3,
      "two_tone",
      "3 lý do nên chọn túi len"
     ],
     [
      3.5,
      3,
      "box_pop",
      "1 · Len mềm, bền màu"
     ],
     [
      6.8,
      3,
      "box_pop",
      "2 · Giữ giá khi bán lại"
     ],
     [
      10.1,
      3,
      "box_pop",
      "3 · Đổi màu cực chất"
     ]
    ]
   },
   "clip": "style/clips/edit/top3_list.mp4"
  },
  {
   "section": "edit",
   "id": "product_spotlight",
   "name": "Rọi sản phẩm",
   "desc": "Quay quanh 3D, rọi đèn, lấp lánh – khoe sản phẩm",
   "tags": [
    "sản phẩm",
    "sang"
   ],
   "dur": 12.9,
   "params": {
    "shots": [
     [
      3,
      4.3,
      "orbit"
     ],
     [
      1,
      4.3,
      "parallax_tilt"
     ],
     [
      9,
      4.3,
      "orbit"
     ]
    ],
    "trans": "glow_flash",
    "td": 0.6,
    "grade": "dramatic_hdr",
    "music": "7452618711750281226",
    "sfx": [
     [
      0.5,
      "syn_sparkle.mp3"
     ]
    ],
    "titles": [
     [
      0.5,
      3.8,
      "spotlight",
      "Túi len · Cam đất"
     ]
    ]
   },
   "clip": "style/clips/edit/product_spotlight.mp4"
  },
  {
   "section": "edit",
   "id": "crash_zoom_meme",
   "name": "Crash zoom + impact",
   "desc": "Zoom giật + boom + chữ đóng dấu – hook mạnh",
   "tags": [
    "hook",
    "mạnh"
   ],
   "dur": 11.5,
   "params": {
    "shots": [
     [
      6,
      3,
      "crash_zoom"
     ],
     [
      2,
      2.5,
      "impact_shake"
     ],
     [
      9,
      3,
      "crash_zoom"
     ],
     [
      3,
      3,
      "spring_zoom"
     ]
    ],
    "trans": "cut",
    "grade": "vivid",
    "music": "7452277727128553522",
    "sfx": [
     [
      2.1,
      "syn_boom.mp3"
     ],
     [
      7.8,
      "syn_boom.mp3"
     ]
    ],
    "titles": [
     [
      2.4,
      3,
      "stamp",
      "Đỉnh thật sự"
     ]
    ]
   },
   "clip": "style/clips/edit/crash_zoom_meme.mp4"
  },
  {
   "section": "edit",
   "id": "documentary_clean",
   "name": "Phóng sự gọn",
   "desc": "Lia chậm Ken Burns, thanh tên, màu trung tính",
   "tags": [
    "thông tin"
   ],
   "dur": 12.9,
   "params": {
    "shots": [
     [
      1,
      4.3,
      "ken_burns_lr"
     ],
     [
      5,
      4.3,
      "ken_burns_rl"
     ],
     [
      9,
      4.3,
      "pan_up"
     ]
    ],
    "trans": "dissolve",
    "td": 0.7,
    "grade": "classic_chrome",
    "music": "7449260791260792858",
    "titles": [
     [
      0.8,
      4.5,
      "lower_third",
      "Thợ đan TuNnD"
     ]
    ]
   },
   "clip": "style/clips/edit/documentary_clean.mp4"
  },
  {
   "section": "edit",
   "id": "light_leak_dreamy",
   "name": "Dịu dàng rò sáng",
   "desc": "Rò sáng ấm, màu pastel, chữ lấy nét",
   "tags": [
    "aesthetic",
    "nhẹ"
   ],
   "dur": 11.7,
   "params": {
    "shots": [
     [
      3,
      3.9,
      "float"
     ],
     [
      1,
      3.9,
      "breathing"
     ],
     [
      10,
      3.9,
      "slow_mo_push"
     ]
    ],
    "trans": "light_leak",
    "td": 1,
    "grade": "pastel",
    "music": "7472778192572942353",
    "titles": [
     [
      0.6,
      3.6,
      "blur_in",
      "Một chút dịu dàng 🌸"
     ]
    ]
   },
   "clip": "style/clips/edit/light_leak_dreamy.mp4"
  },
  {
   "section": "edit",
   "id": "hook_triple_flash",
   "name": "Hook + 3 cảnh chớp (intro nhà TuNnD)",
   "desc": "Cảnh hook + 3 cảnh chớp ~1.2s rải khắp quá trình, whoosh vào thân bài",
   "tags": [
    "nhà TuNnD",
    "intro",
    "hook"
   ],
   "dur": 12.6,
   "params": {
    "shots": [
     [
      3,
      2.4,
      "push_in_slow"
     ],
     [
      2,
      1.2
     ],
     [
      7,
      1.2
     ],
     [
      10,
      1.2
     ],
     [
      5,
      3.4,
      "push_in_slow"
     ],
     [
      9,
      3.2,
      "push_in_slow"
     ]
    ],
    "trans": [
     "cut",
     "cut",
     "cut",
     "blur_dissolve",
     "dissolve"
    ],
    "td": 0.6,
    "grade": "contrast_pop",
    "music": "7449277039726446629",
    "sfx": [
     [
      5.75,
      "x_6817422597882382338.mp3"
     ]
    ],
    "titles": [
     [
      0.3,
      2.2,
      "shine_sweep",
      "Túi len đan tay"
     ],
     [
      6.3,
      3,
      "two_tone",
      "Bước 1 · Chọn len"
     ]
    ]
   },
   "clip": "style/clips/edit/hook_triple_flash.mp4"
  },
  {
   "section": "edit",
   "id": "neon_night",
   "name": "Đêm neon",
   "desc": "Chữ neon, màu đêm tím, loé sáng mềm",
   "tags": [
    "tech",
    "tối"
   ],
   "dur": 12.8,
   "params": {
    "shots": [
     [
      1,
      3.2,
      "breathing"
     ],
     [
      4,
      3.2,
      "push_in_slow"
     ],
     [
      7,
      3.2,
      "breathing"
     ],
     [
      9,
      3.2,
      "push_in_slow"
     ]
    ],
    "trans": "glow_flash",
    "td": 0.5,
    "grade": "neon_night",
    "music": "7618218675740837904",
    "titles": [
     [
      0.4,
      3.2,
      "neon_glow",
      "TUNND HANDMADE"
     ]
    ]
   },
   "clip": "style/clips/edit/neon_night.mp4"
  },
  {
   "section": "edit",
   "id": "apple_keynote",
   "name": "Keynote Apple",
   "desc": "Trượt thu nhỏ kiểu keynote, chữ chrome, màu tech sạch",
   "tags": [
    "sang",
    "apple"
   ],
   "dur": 12.8,
   "params": {
    "shots": [
     [
      1,
      3.2,
      "push_in_slow"
     ],
     [
      5,
      3.2,
      "push_in_slow"
     ],
     [
      9,
      3.2,
      "push_in_slow"
     ],
     [
      3,
      3.2,
      "pull_out_slow"
     ]
    ],
    "trans": "apple_slide",
    "td": 0.7,
    "grade": "tech_clean",
    "music": "7698975080801765412",
    "titles": [
     [
      0.4,
      3,
      "chrome_metal",
      "Pro. Bảo vệ."
     ],
     [
      9.9,
      2.8,
      "mask_reveal",
      "TuNnD Handmade"
     ]
    ]
   },
   "clip": "style/clips/edit/apple_keynote.mp4"
  },
  {
   "section": "edit",
   "id": "lux_gold_story",
   "name": "Câu chuyện vàng",
   "desc": "Slow-mo, dip vàng, serif vàng – thương hiệu cao cấp",
   "tags": [
    "luxury",
    "chậm"
   ],
   "dur": 12.6,
   "params": {
    "shots": [
     [
      9,
      4.2,
      "slow_mo_push"
     ],
     [
      2,
      4.2,
      "slow_mo_push"
     ],
     [
      4,
      4.2,
      "slow_mo_push"
     ]
    ],
    "trans": "dip_gold",
    "td": 0.5,
    "grade": "luxury_gold",
    "music": "mk_475",
    "titles": [
     [
      0.25,
      3.75,
      "gold_luxury",
      "TuNnD Atelier"
     ],
     [
      4.45,
      3.75,
      "blur_in",
      "Từng đường cắt chuẩn xác"
     ],
     [
      8.65,
      3.75,
      "tracking_in",
      "TUNND"
     ]
    ]
   },
   "clip": "style/clips/edit/lux_gold_story.mp4"
  },
  {
   "section": "edit",
   "id": "lux_monochrome",
   "name": "Luxury đơn sắc",
   "desc": "Đen trắng mềm, lấy nét, chậm rãi",
   "tags": [
    "luxury",
    "bw"
   ],
   "dur": 12.6,
   "params": {
    "shots": [
     [
      10,
      4.2,
      "slow_mo_pan"
     ],
     [
      1,
      4.2,
      "slow_mo_pan"
     ],
     [
      3,
      4.2,
      "slow_mo_pan"
     ]
    ],
    "trans": "dissolve_long",
    "td": 0.9,
    "grade": "bw_soft",
    "music": "7568408142108395558",
    "titles": [
     [
      0.3,
      3.4,
      "blur_words",
      "Tối giản là sang trọng"
     ]
    ]
   },
   "clip": "style/clips/edit/lux_monochrome.mp4"
  },
  {
   "section": "edit",
   "id": "lux_bodoni_editorial",
   "name": "Tạp chí thời trang",
   "desc": "Trượt parallax, chữ tạp chí, màu Portra",
   "tags": [
    "luxury",
    "tạp chí"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      6,
      3.3,
      "push_in_slow"
     ],
     [
      8,
      3.3,
      "push_in_slow"
     ],
     [
      10,
      3.3,
      "push_in_slow"
     ],
     [
      1,
      3.3,
      "push_in_slow"
     ]
    ],
    "trans": "parallax_slide",
    "td": 0.5,
    "grade": "portra",
    "music": "7418142216009304065",
    "titles": [
     [
      0.25,
      2.85,
      "tracking_in",
      "TUNND"
     ],
     [
      3.55,
      2.85,
      "mask_reveal",
      "Túi len handmade"
     ],
     [
      6.85,
      2.85,
      "fade_up",
      "Bộ sưu tập 2026"
     ],
     [
      10.15,
      2.85,
      "underline_slide",
      "Đặt lịch ngay"
     ]
    ]
   },
   "clip": "style/clips/edit/lux_bodoni_editorial.mp4"
  },
  {
   "section": "edit",
   "id": "lux_champagne",
   "name": "Champagne",
   "desc": "Bloom dissolve, vàng mềm, lấp lánh",
   "tags": [
    "luxury",
    "aesthetic"
   ],
   "dur": 11.7,
   "params": {
    "shots": [
     [
      5,
      3.9,
      "float"
     ],
     [
      7,
      3.9,
      "float"
     ],
     [
      9,
      3.9,
      "float"
     ]
    ],
    "trans": "bloom_dissolve",
    "td": 0.8,
    "grade": "gold_200",
    "music": "7580040892204943377",
    "titles": [
     [
      0.3,
      3.4,
      "shine_sweep",
      "Lấp lánh như mới"
     ]
    ],
    "sfx": [
     [
      0.4,
      "syn_sparkle.mp3"
     ]
    ]
   },
   "clip": "style/clips/edit/lux_champagne.mp4"
  },
  {
   "section": "edit",
   "id": "lux_night_drive",
   "name": "Đêm sang trọng",
   "desc": "Midnight + neon nhẹ, trôi chậm",
   "tags": [
    "luxury",
    "tối"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      3,
      3.3,
      "drift_breathe"
     ],
     [
      5,
      3.3,
      "drift_breathe"
     ],
     [
      7,
      3.3,
      "drift_breathe"
     ],
     [
      9,
      3.3,
      "drift_breathe"
     ]
    ],
    "trans": "glow_flash",
    "td": 0.5,
    "grade": "midnight",
    "music": "7649709185462634523",
    "titles": [
     [
      0.25,
      6.15,
      "glow_breathe",
      "Midnight Edition"
     ],
     [
      6.85,
      6.15,
      "fade_up",
      "Túi len handmade"
     ]
    ]
   },
   "clip": "style/clips/edit/lux_night_drive.mp4"
  },
  {
   "section": "edit",
   "id": "tech_hud",
   "name": "Giao diện HUD",
   "desc": "Lục giác, HUD cyan, chữ quét có vạch",
   "tags": [
    "tech"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      4,
      3.3,
      "push_in_medium"
     ],
     [
      6,
      3.3,
      "push_in_medium"
     ],
     [
      8,
      3.3,
      "push_in_medium"
     ],
     [
      10,
      3.3,
      "push_in_medium"
     ]
    ],
    "trans": "iris_hexagon",
    "td": 0.5,
    "grade": "hud_cyan",
    "music": "7618218675740837904",
    "titles": [
     [
      0.25,
      2.85,
      "wipe_bar",
      "SCAN 01 · MẶT LƯNG"
     ],
     [
      3.55,
      2.85,
      "wipe_bar",
      "SCAN 02 · MẶT TRÊN"
     ],
     [
      6.85,
      2.85,
      "wipe_bar",
      "SCAN 03 · QUAI ĐEO"
     ],
     [
      10.15,
      2.85,
      "wipe_bar",
      "HOÀN TẤT ✓"
     ]
    ],
    "sfxCuts": "syn_laser.mp3"
   },
   "clip": "style/clips/edit/tech_hud.mp4"
  },
  {
   "section": "edit",
   "id": "tech_terminal",
   "name": "Terminal",
   "desc": "Glitch nhẹ, màu terminal, gõ lệnh",
   "tags": [
    "tech",
    "code"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      2,
      2.2,
      "shake_light"
     ],
     [
      4,
      2.2,
      "shake_light"
     ],
     [
      6,
      2.2,
      "shake_light"
     ],
     [
      8,
      2.2,
      "shake_light"
     ],
     [
      10,
      2.2,
      "shake_light"
     ],
     [
      1,
      2.2,
      "shake_light"
     ]
    ],
    "trans": "glitch_soft",
    "td": 0.35,
    "grade": "terminal_green",
    "music": "mk_464",
    "titles": [
     [
      0.25,
      3.95,
      "typewriter_box",
      "knit bag --handmade"
     ],
     [
      4.65,
      3.95,
      "typewriter_box",
      "stitch --even --no-gaps"
     ],
     [
      9.05,
      3.95,
      "typewriter_box",
      "done ✓"
     ]
    ],
    "sfxCuts": "syn_glitch.mp3"
   },
   "clip": "style/clips/edit/tech_terminal.mp4"
  },
  {
   "section": "edit",
   "id": "tech_titanium",
   "name": "Titanium Pro",
   "desc": "Trượt thẻ app, màu titanium, chữ chrome",
   "tags": [
    "tech",
    "sang"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      1,
      3.3,
      "perspective_push"
     ],
     [
      3,
      3.3,
      "perspective_push"
     ],
     [
      5,
      3.3,
      "perspective_push"
     ],
     [
      7,
      3.3,
      "perspective_push"
     ]
    ],
    "trans": "slide_scale_up",
    "td": 0.5,
    "grade": "titanium",
    "music": "7698975080801765412",
    "titles": [
     [
      0.25,
      6.15,
      "chrome_metal",
      "Titanium"
     ],
     [
      6.85,
      6.15,
      "mask_reveal",
      "Bền. Mỏng. Nhẹ."
     ]
    ]
   },
   "clip": "style/clips/edit/tech_titanium.mp4"
  },
  {
   "section": "edit",
   "id": "tech_ice",
   "name": "Tech băng giá",
   "desc": "Tech băng, chữ chrome, zoom chéo",
   "tags": [
    "tech",
    "lạnh"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      1,
      3.3,
      "push_in_fast"
     ],
     [
      3,
      3.3,
      "push_in_fast"
     ],
     [
      5,
      3.3,
      "push_in_fast"
     ],
     [
      7,
      3.3,
      "push_in_fast"
     ]
    ],
    "trans": "cross_zoom",
    "td": 0.5,
    "grade": "ice_tech",
    "music": "7691818113675282438",
    "titles": [
     [
      0.25,
      6.15,
      "chrome_metal",
      "Ice Silver"
     ],
     [
      6.85,
      6.15,
      "slide_up_words",
      "Mát lạnh từng đường nét"
     ]
    ]
   },
   "clip": "style/clips/edit/tech_ice.mp4"
  },
  {
   "section": "edit",
   "id": "tech_holo",
   "name": "Holographic",
   "desc": "Ánh cầu vồng, ký tự xoay 3D",
   "tags": [
    "tech",
    "mạnh"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      10,
      2.2,
      "orbit"
     ],
     [
      1,
      2.2,
      "orbit"
     ],
     [
      3,
      2.2,
      "orbit"
     ],
     [
      5,
      2.2,
      "orbit"
     ],
     [
      7,
      2.2,
      "orbit"
     ],
     [
      9,
      2.2,
      "orbit"
     ]
    ],
    "trans": "hue_dissolve",
    "td": 0.5,
    "grade": "holo",
    "music": "7697204420652271636",
    "titles": [
     [
      0.25,
      6.15,
      "letter_spin",
      "HOLO KNIT"
     ],
     [
      6.85,
      6.15,
      "gradient_flow",
      "Đổi màu theo góc nhìn"
     ]
    ]
   },
   "clip": "style/clips/edit/tech_holo.mp4"
  },
  {
   "section": "edit",
   "id": "tech_carbon_dark",
   "name": "Carbon tối",
   "desc": "Carbon, crash zoom giữa cảnh, impact",
   "tags": [
    "tech",
    "tối",
    "mạnh"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      6,
      2.2,
      "crash_zoom_mid"
     ],
     [
      8,
      2.2,
      "crash_zoom_mid"
     ],
     [
      10,
      2.2,
      "crash_zoom_mid"
     ],
     [
      1,
      2.2,
      "crash_zoom_mid"
     ],
     [
      3,
      2.2,
      "crash_zoom_mid"
     ],
     [
      5,
      2.2,
      "crash_zoom_mid"
     ]
    ],
    "trans": "shake_zoom",
    "td": 0.35,
    "grade": "carbon",
    "music": "7546204308918716467",
    "titles": [
     [
      0.25,
      6.15,
      "depth_3d",
      "CARBON"
     ],
     [
      6.85,
      6.15,
      "stamp",
      "Siêu bền"
     ]
    ],
    "sfxCuts": "x_7055113164392531970.mp3"
   },
   "clip": "style/clips/edit/tech_carbon_dark.mp4"
  },
  {
   "section": "edit",
   "id": "tech_spec_sheet",
   "name": "Bảng thông số",
   "desc": "Thông số hiện từng dòng, khung tĩnh",
   "tags": [
    "tech",
    "thông tin"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      9,
      3.3,
      "static"
     ],
     [
      2,
      3.3,
      "static"
     ],
     [
      4,
      3.3,
      "static"
     ],
     [
      6,
      3.3,
      "static"
     ]
    ],
    "trans": "wipe_soft",
    "td": 0.5,
    "grade": "clarity",
    "music": "7449260791260792858",
    "titles": [
     [
      0.25,
      2.85,
      "brackets",
      "Dày 0.2mm"
     ],
     [
      3.55,
      2.85,
      "brackets",
      "Chống xước"
     ],
     [
      6.85,
      2.85,
      "brackets",
      "Từ tính"
     ],
     [
      10.15,
      2.85,
      "brackets",
      "Bảo hành 1 năm"
     ]
    ],
    "sfxCuts": "x_6817172603304675330.mp3"
   },
   "clip": "style/clips/edit/tech_spec_sheet.mp4"
  },
  {
   "section": "edit",
   "id": "tech_launch",
   "name": "Ra mắt sản phẩm",
   "desc": "Đẩy phối cảnh, rọi đèn, vệt sáng",
   "tags": [
    "tech",
    "sản phẩm"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      1,
      3.3,
      "perspective_push"
     ],
     [
      3,
      3.3,
      "perspective_push"
     ],
     [
      5,
      3.3,
      "perspective_push"
     ],
     [
      7,
      3.3,
      "perspective_push"
     ]
    ],
    "trans": "light_sweep",
    "td": 0.5,
    "grade": "dramatic_hdr",
    "music": "7377864061227485195",
    "titles": [
     [
      0.25,
      3.95,
      "spotlight",
      "Giới thiệu"
     ],
     [
      4.65,
      3.95,
      "tracking_in",
      "TUNND HANDMADE 2026"
     ],
     [
      9.05,
      3.95,
      "fade_up",
      "Có mặt tại cửa hàng"
     ]
    ],
    "sfx": [
     [
      3.2,
      "syn_boom.mp3"
     ]
    ]
   },
   "clip": "style/clips/edit/tech_launch.mp4"
  },
  {
   "section": "edit",
   "id": "cine_blockbuster",
   "name": "Bom tấn",
   "desc": "Teal & orange mạnh, letterbox, boom",
   "tags": [
    "cinematic",
    "mạnh"
   ],
   "dur": 13.7,
   "params": {
    "shots": [
     [
      9,
      3,
      "push_in_fast"
     ],
     [
      2,
      2.4,
      "push_in_fast"
     ],
     [
      4,
      1.9,
      "push_in_fast"
     ],
     [
      6,
      1.5,
      "push_in_fast"
     ],
     [
      8,
      1.2,
      "push_in_fast"
     ],
     [
      10,
      1,
      "push_in_fast"
     ],
     [
      1,
      0.8,
      "push_in_fast"
     ],
     [
      3,
      0.7,
      "push_in_fast"
     ],
     [
      5,
      0.6,
      "push_in_fast"
     ],
     [
      7,
      0.6,
      "push_in_fast"
     ]
    ],
    "trans": "zoom_through",
    "td": 0.4,
    "grade": "blockbuster",
    "music": "7377864061227485195",
    "titles": [
     [
      0.25,
      6.4,
      "shutter",
      "Sắp ra mắt"
     ],
     [
      7.1,
      6.4,
      "zoom_settle",
      "TUNND HANDMADE"
     ]
    ],
    "layout": [
     "bars"
    ],
    "sfx": [
     [
      4.8,
      "syn_boom.mp3"
     ]
    ]
   },
   "clip": "style/clips/edit/cine_blockbuster.mp4"
  },
  {
   "section": "edit",
   "id": "cine_noir",
   "name": "Phim noir",
   "desc": "Noir xanh, nhúng đen, chậm",
   "tags": [
    "cinematic",
    "bw"
   ],
   "dur": 12.6,
   "params": {
    "shots": [
     [
      1,
      4.2,
      "focus_in"
     ],
     [
      3,
      4.2,
      "focus_in"
     ],
     [
      5,
      4.2,
      "focus_in"
     ]
    ],
    "trans": "dip_black",
    "td": 0.5,
    "grade": "noir_blue",
    "music": "7303789494348056577",
    "titles": [
     [
      0.25,
      5.85,
      "fade_up",
      "Một đêm bên cuộn len…"
     ],
     [
      6.55,
      5.85,
      "blur_in",
      "…chiếc túi thành hình"
     ]
    ]
   },
   "clip": "style/clips/edit/cine_noir.mp4"
  },
  {
   "section": "edit",
   "id": "cine_bladerunner",
   "name": "Blade Runner",
   "desc": "Cam–xanh mù sương, lens flare",
   "tags": [
    "cinematic"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      1,
      3.3,
      "drift_diag"
     ],
     [
      3,
      3.3,
      "drift_diag"
     ],
     [
      5,
      3.3,
      "drift_diag"
     ],
     [
      7,
      3.3,
      "drift_diag"
     ]
    ],
    "trans": "lens_flare",
    "td": 0.5,
    "grade": "blade_runner",
    "music": "mk_184",
    "titles": [
     [
      0.25,
      6.15,
      "tracking_in",
      "2049"
     ],
     [
      6.85,
      6.15,
      "fade_up",
      "Len cho tương lai"
     ]
    ],
    "layout": [
     "bars"
    ]
   },
   "clip": "style/clips/edit/cine_bladerunner.mp4"
  },
  {
   "section": "edit",
   "id": "cine_wes",
   "name": "Wes Anderson",
   "desc": "Pastel đối xứng, khung tĩnh, cắt thẳng",
   "tags": [
    "cinematic",
    "aesthetic"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      2,
      3.3,
      "static"
     ],
     [
      4,
      3.3,
      "static"
     ],
     [
      6,
      3.3,
      "static"
     ],
     [
      8,
      3.3,
      "static"
     ]
    ],
    "trans": "cut",
    "td": 0.5,
    "grade": "wes_pastel",
    "music": "mk_282",
    "titles": [
     [
      0.25,
      2.85,
      "split_line",
      "Chương I Bóc lớp đế"
     ],
     [
      3.55,
      2.85,
      "split_line",
      "Chương II Đan và móc"
     ],
     [
      6.85,
      2.85,
      "split_line",
      "Chương III Hoàn thiện"
     ],
     [
      10.15,
      2.85,
      "split_line",
      "Hết Cảm ơn bạn"
     ]
    ]
   },
   "clip": "style/clips/edit/cine_wes.mp4"
  },
  {
   "section": "edit",
   "id": "cine_trailer_drums",
   "name": "Trailer trống trận",
   "desc": "Trống điện ảnh, crash zoom, chữ đóng dấu",
   "tags": [
    "cinematic",
    "mạnh"
   ],
   "dur": 13.7,
   "params": {
    "shots": [
     [
      2,
      3,
      "crash_zoom"
     ],
     [
      4,
      2.4,
      "crash_zoom"
     ],
     [
      6,
      1.9,
      "crash_zoom"
     ],
     [
      8,
      1.5,
      "crash_zoom"
     ],
     [
      10,
      1.2,
      "crash_zoom"
     ],
     [
      1,
      1,
      "crash_zoom"
     ],
     [
      3,
      0.8,
      "crash_zoom"
     ],
     [
      5,
      0.7,
      "crash_zoom"
     ],
     [
      7,
      0.6,
      "crash_zoom"
     ],
     [
      9,
      0.6,
      "crash_zoom"
     ]
    ],
    "trans": "shake_zoom",
    "td": 0.3,
    "grade": "dramatic_hdr",
    "music": "mk_676",
    "titles": [
     [
      0.25,
      4.12,
      "stamp",
      "Không xù"
     ],
     [
      4.82,
      4.12,
      "stamp",
      "Không bọt"
     ],
     [
      9.38,
      4.12,
      "stamp",
      "Không trầy"
     ]
    ],
    "sfx": [
     [
      0.2,
      "syn_boom.mp3"
     ]
    ]
   },
   "clip": "style/clips/edit/cine_trailer_drums.mp4"
  },
  {
   "section": "edit",
   "id": "cine_desat_memory",
   "name": "Ký ức",
   "desc": "Hoà tan mất màu: trước (xám) → sau (màu)",
   "tags": [
    "cinematic",
    "before-after"
   ],
   "dur": 12.8,
   "params": {
    "shots": [
     [
      10,
      6.4,
      "slow_mo_push"
     ],
     [
      1,
      6.4,
      "slow_mo_push"
     ]
    ],
    "trans": "desat_dissolve",
    "td": 0.9,
    "grade": "bw_warm",
    "music": "7576384523874977809",
    "titles": [
     [
      0.25,
      5.95,
      "blur_in",
      "Ngày đầu tiên…"
     ],
     [
      6.65,
      5.95,
      "fade_up",
      "…và hôm nay"
     ]
    ]
   },
   "clip": "style/clips/edit/cine_desat_memory.mp4"
  },
  {
   "section": "edit",
   "id": "cine_split_tone",
   "name": "Split tone",
   "desc": "Cam sáng xanh tối, kéo nét",
   "tags": [
    "cinematic"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      10,
      3.3,
      "focus_out_end"
     ],
     [
      1,
      3.3,
      "focus_out_end"
     ],
     [
      3,
      3.3,
      "focus_out_end"
     ],
     [
      5,
      3.3,
      "focus_out_end"
     ]
    ],
    "trans": "blur_dissolve",
    "td": 0.5,
    "grade": "split_tone",
    "music": "7452618711750281226",
    "titles": [
     [
      0.3,
      3.4,
      "char_rise",
      "Đẹp như phim"
     ]
    ]
   },
   "clip": "style/clips/edit/cine_split_tone.mp4"
  },
  {
   "section": "edit",
   "id": "cine_epic_reveal",
   "name": "Reveal hoành tráng",
   "desc": "Zoom lùi reveal, loé ống kính, Majestic",
   "tags": [
    "cinematic",
    "reveal"
   ],
   "dur": 11.7,
   "params": {
    "shots": [
     [
      3,
      3.9,
      "zoom_out_reveal"
     ],
     [
      5,
      3.9,
      "zoom_out_reveal"
     ],
     [
      7,
      3.9,
      "zoom_out_reveal"
     ]
    ],
    "trans": "lens_flare",
    "td": 0.8,
    "grade": "teal_orange",
    "music": "mk_680",
    "titles": [
     [
      0.3,
      3.4,
      "spotlight",
      "Thành phẩm"
     ]
    ],
    "sfx": [
     [
      0.5,
      "syn_riser.mp3"
     ]
    ]
   },
   "clip": "style/clips/edit/cine_epic_reveal.mp4"
  },
  {
   "section": "edit",
   "id": "tiktok_hook_yellow",
   "name": "Hook vàng TikTok",
   "desc": "Hook vàng viền đen + crash zoom + phụ đề",
   "tags": [
    "tiktok",
    "hook"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      7,
      1.2,
      "crash_zoom"
     ],
     [
      9,
      1.2,
      "crash_zoom"
     ],
     [
      2,
      3.6,
      "crash_zoom"
     ],
     [
      4,
      1.2,
      "crash_zoom"
     ],
     [
      6,
      1.2,
      "crash_zoom"
     ],
     [
      8,
      3.6,
      "crash_zoom"
     ],
     [
      10,
      1.2,
      "crash_zoom"
     ]
    ],
    "trans": "cut",
    "td": 0.5,
    "grade": "vivid",
    "music": "7324950185607677954",
    "titles": [
     [
      0.25,
      3.95,
      "word_pop",
      "ĐỪNG BỎ LỠ MẪU MỚI!"
     ],
     [
      4.65,
      3.95,
      "caption_pop",
      "Xem mình đan nè"
     ],
     [
      9.05,
      3.95,
      "caption_pop",
      "Kết quả bất ngờ"
     ]
    ],
    "sfx": [
     [
      0.2,
      "x_7055113164392531970.mp3"
     ]
    ]
   },
   "clip": "style/clips/edit/tiktok_hook_yellow.mp4"
  },
  {
   "section": "edit",
   "id": "tiktok_feed_swipe",
   "name": "Vuốt feed",
   "desc": "Chuyển cảnh vuốt lên như feed, nhịp nhanh",
   "tags": [
    "tiktok",
    "nhanh"
   ],
   "dur": 13,
   "params": {
    "shots": [
     [
      8,
      1.3,
      "beat_pulse"
     ],
     [
      10,
      1.3,
      "beat_pulse"
     ],
     [
      1,
      1.3,
      "beat_pulse"
     ],
     [
      3,
      1.3,
      "beat_pulse"
     ],
     [
      5,
      1.3,
      "beat_pulse"
     ],
     [
      7,
      1.3,
      "beat_pulse"
     ],
     [
      9,
      1.3,
      "beat_pulse"
     ],
     [
      2,
      1.3,
      "beat_pulse"
     ],
     [
      4,
      1.3,
      "beat_pulse"
     ],
     [
      6,
      1.3,
      "beat_pulse"
     ]
    ],
    "trans": "swipe_up_scale",
    "td": 0.35,
    "grade": "vibrant_pop",
    "music": "mk_729",
    "titles": [
     [
      0.3,
      3.4,
      "slide_up_words",
      "Lướt tới cuối nha 👇"
     ]
    ],
    "sfxCuts": "x_6974545635760408578.mp3"
   },
   "clip": "style/clips/edit/tiktok_feed_swipe.mp4"
  },
  {
   "section": "edit",
   "id": "tiktok_pov_sticker",
   "name": "POV sticker",
   "desc": "Sticker viền trắng, cầm tay, màu Instax",
   "tags": [
    "tiktok",
    "vlog"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      1,
      3.3,
      "handheld"
     ],
     [
      3,
      3.3,
      "handheld"
     ],
     [
      5,
      3.3,
      "handheld"
     ],
     [
      7,
      3.3,
      "handheld"
     ]
    ],
    "trans": "cut",
    "td": 0.5,
    "grade": "instax",
    "music": "mk_282",
    "titles": [
     [
      0.25,
      2.85,
      "sticker",
      "POV:"
     ],
     [
      3.55,
      2.85,
      "bubble",
      "Len có phai màu không?"
     ],
     [
      6.85,
      2.85,
      "bubble",
      "Không hề nha!"
     ],
     [
      10.15,
      2.85,
      "sticker",
      "Xinh xỉu"
     ]
    ]
   },
   "clip": "style/clips/edit/tiktok_pov_sticker.mp4"
  },
  {
   "section": "edit",
   "id": "tiktok_hashtag",
   "name": "Hashtag",
   "desc": "Hashtag bật, nhịp vừa, kết bằng CTA",
   "tags": [
    "tiktok",
    "mxh"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      7,
      2.2,
      "push_in_fast"
     ],
     [
      9,
      2.2,
      "push_in_fast"
     ],
     [
      2,
      2.2,
      "push_in_fast"
     ],
     [
      4,
      2.2,
      "push_in_fast"
     ],
     [
      6,
      2.2,
      "push_in_fast"
     ],
     [
      8,
      2.2,
      "push_in_fast"
     ]
    ],
    "trans": "slide_bounce",
    "td": 0.5,
    "grade": "vivid",
    "music": "mk_695",
    "titles": [
     [
      0.25,
      3.95,
      "hashtag",
      "túi len handmade"
     ],
     [
      4.65,
      3.95,
      "hashtag",
      "tunnd đan đẹp"
     ],
     [
      9.05,
      3.95,
      "word_pop",
      "Follow để xem tiếp"
     ]
    ],
    "sfxCuts": "x_6817442514526537730.mp3"
   },
   "clip": "style/clips/edit/tiktok_hashtag.mp4"
  },
  {
   "section": "edit",
   "id": "tiktok_countdown",
   "name": "Đếm ngược 3-2-1",
   "desc": "Đếm ngược rồi reveal",
   "tags": [
    "tiktok",
    "hook"
   ],
   "dur": 12.9,
   "params": {
    "shots": [
     [
      1,
      2.4,
      "zoom_steps"
     ],
     [
      3,
      1.1,
      "zoom_steps"
     ],
     [
      5,
      1.1,
      "zoom_steps"
     ],
     [
      7,
      1.1,
      "zoom_steps"
     ],
     [
      9,
      3.6,
      "zoom_steps"
     ],
     [
      2,
      3.6,
      "zoom_steps"
     ]
    ],
    "trans": "cut",
    "td": 0.5,
    "grade": "contrast_pop",
    "music": "7452277727128553522",
    "titles": [
     [
      0.25,
      2.77,
      "stamp",
      "3"
     ],
     [
      3.48,
      2.77,
      "stamp",
      "2"
     ],
     [
      6.7,
      2.77,
      "stamp",
      "1"
     ],
     [
      9.93,
      2.77,
      "emoji_burst",
      "Ta-da!"
     ]
    ],
    "sfx": [
     [
      0.2,
      "syn_tick.mp3"
     ],
     [
      3.5,
      "syn_tick.mp3"
     ],
     [
      6.7,
      "syn_tick.mp3"
     ],
     [
      9.9,
      "x_6995835233664763905.mp3"
     ]
    ]
   },
   "clip": "style/clips/edit/tiktok_countdown.mp4"
  },
  {
   "section": "edit",
   "id": "tiktok_question",
   "name": "Hỏi – đáp",
   "desc": "Bong bóng thoại hỏi đáp, cầm tay nhẹ",
   "tags": [
    "tiktok",
    "bán hàng"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      2,
      3.3,
      "handheld_subtle"
     ],
     [
      4,
      3.3,
      "handheld_subtle"
     ],
     [
      6,
      3.3,
      "handheld_subtle"
     ],
     [
      8,
      3.3,
      "handheld_subtle"
     ]
    ],
    "trans": "slide_fade_left",
    "td": 0.5,
    "grade": "bright_airy",
    "music": "mk_33",
    "titles": [
     [
      0.25,
      2.85,
      "bubble",
      "Len có bị xù không shop?"
     ],
     [
      3.55,
      2.85,
      "bubble",
      "Không nha, mỏng 0.2mm"
     ],
     [
      6.85,
      2.85,
      "bubble",
      "Giặt có phai màu không?"
     ],
     [
      10.15,
      2.85,
      "bubble",
      "Sạch bong luôn!"
     ]
    ]
   },
   "clip": "style/clips/edit/tiktok_question.mp4"
  },
  {
   "section": "edit",
   "id": "tiktok_meme_zoom",
   "name": "Meme zoom",
   "desc": "Zoom giật, rung, chữ đóng dấu – hài",
   "tags": [
    "tiktok",
    "mạnh"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      2,
      2.2,
      "crash_zoom"
     ],
     [
      4,
      2.2,
      "crash_zoom"
     ],
     [
      6,
      2.2,
      "crash_zoom"
     ],
     [
      8,
      2.2,
      "crash_zoom"
     ],
     [
      10,
      2.2,
      "crash_zoom"
     ],
     [
      1,
      2.2,
      "crash_zoom"
     ]
    ],
    "trans": "earthquake",
    "td": 0.35,
    "grade": "vibrant_pop",
    "music": "mk_126",
    "titles": [
     [
      0.25,
      6.15,
      "stamp",
      "Ủa đẹp vậy?"
     ],
     [
      6.85,
      6.15,
      "emoji_burst",
      "Đỉnh!"
     ]
    ],
    "sfx": [
     [
      1.9,
      "syn_boom.mp3"
     ],
     [
      6.3,
      "syn_boom.mp3"
     ]
    ]
   },
   "clip": "style/clips/edit/tiktok_meme_zoom.mp4"
  },
  {
   "section": "edit",
   "id": "reels_clean_white",
   "name": "Reels trắng sạch",
   "desc": "Nhãn hộp trắng, quét mềm, sáng thoáng",
   "tags": [
    "reels",
    "sạch"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      10,
      3.3,
      "push_in_medium"
     ],
     [
      1,
      3.3,
      "push_in_medium"
     ],
     [
      3,
      3.3,
      "push_in_medium"
     ],
     [
      5,
      3.3,
      "push_in_medium"
     ]
    ],
    "trans": "wipe_soft_up",
    "td": 0.5,
    "grade": "bright_airy",
    "music": "7112411739844528129",
    "titles": [
     [
      0.25,
      2.85,
      "slide_up_words",
      "Bước 1 · Vệ sinh"
     ],
     [
      3.55,
      2.85,
      "slide_up_words",
      "Bước 2 · Đan"
     ],
     [
      6.85,
      2.85,
      "slide_up_words",
      "Bước 3 · Móc viền"
     ],
     [
      10.15,
      2.85,
      "slide_up_words",
      "Xong!"
     ]
    ]
   },
   "clip": "style/clips/edit/reels_clean_white.mp4"
  },
  {
   "section": "edit",
   "id": "reels_aesthetic_film",
   "name": "Aesthetic film",
   "desc": "Polaroid + hạt phim, ký tự hiện ngẫu nhiên",
   "tags": [
    "aesthetic",
    "film"
   ],
   "dur": 11.7,
   "params": {
    "shots": [
     [
      6,
      3.9,
      "float"
     ],
     [
      8,
      3.9,
      "float"
     ],
     [
      10,
      3.9,
      "float"
     ]
    ],
    "trans": "ink_bleed",
    "td": 0.8,
    "grade": "polaroid",
    "music": "mk_443",
    "titles": [
     [
      0.25,
      5.4,
      "letter_random",
      "một ngày chậm rãi"
     ],
     [
      6.1,
      5.4,
      "letter_random",
      "bên chiếc túi mới"
     ]
    ],
    "layout": [
     "grain"
    ]
   },
   "clip": "style/clips/edit/reels_aesthetic_film.mp4"
  },
  {
   "section": "edit",
   "id": "reels_sakura",
   "name": "Hoa anh đào",
   "desc": "Hồng phấn, bloom, chữ mềm",
   "tags": [
    "aesthetic",
    "dễ thương"
   ],
   "dur": 11.7,
   "params": {
    "shots": [
     [
      3,
      3.9,
      "dreamy_blur"
     ],
     [
      5,
      3.9,
      "dreamy_blur"
     ],
     [
      7,
      3.9,
      "dreamy_blur"
     ]
    ],
    "trans": "bloom_dissolve",
    "td": 0.8,
    "grade": "sakura",
    "music": "mk_834",
    "titles": [
     [
      0.3,
      3.4,
      "wave",
      "Len hồng Blush 🌸"
     ]
    ]
   },
   "clip": "style/clips/edit/reels_sakura.mp4"
  },
  {
   "section": "edit",
   "id": "reels_mint",
   "name": "Bạc hà tươi",
   "desc": "Bạc hà, chấm tròn lan, chữ rơi nảy",
   "tags": [
    "aesthetic",
    "tươi"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      9,
      3.3,
      "breathing"
     ],
     [
      2,
      3.3,
      "breathing"
     ],
     [
      4,
      3.3,
      "breathing"
     ],
     [
      6,
      3.3,
      "breathing"
     ]
    ],
    "trans": "dots_reveal",
    "td": 0.5,
    "grade": "mint_fresh",
    "music": "mk_695",
    "titles": [
     [
      0.25,
      6.15,
      "letter_drop",
      "Tươi mới"
     ],
     [
      6.85,
      6.15,
      "letter_drop",
      "Mát mắt"
     ]
    ]
   },
   "clip": "style/clips/edit/reels_mint.mp4"
  },
  {
   "section": "edit",
   "id": "asmr_macro",
   "name": "ASMR cận cảnh",
   "desc": "Đẩy vào chi tiết, slow-mo 0.75x, gần như không chữ",
   "tags": [
    "asmr",
    "nhẹ"
   ],
   "dur": 12.6,
   "params": {
    "shots": [
     [
      1,
      4.2,
      "zoom_to_bc"
     ],
     [
      3,
      4.2,
      "zoom_to_tr"
     ],
     [
      5,
      4.2,
      "zoom_to_ml"
     ]
    ],
    "trans": "dissolve",
    "td": 0.5,
    "grade": "soft_light",
    "music": "7576384523874977809",
    "titles": [
     [
      0.3,
      3.4,
      "fade_up",
      "🎧",
      0.08
     ]
    ],
    "vol": 0.25
   },
   "clip": "style/clips/edit/asmr_macro.mp4"
  },
  {
   "section": "edit",
   "id": "asmr_quarter_speed",
   "name": "ASMR siêu chậm",
   "desc": "Slow-mo 0.25x, thao tác mượt",
   "tags": [
    "asmr",
    "slow-mo"
   ],
   "dur": 12.8,
   "params": {
    "shots": [
     [
      4,
      6.4,
      "slow_mo_quarter"
     ],
     [
      6,
      6.4,
      "slow_mo_quarter"
     ]
    ],
    "trans": "dissolve_long",
    "td": 1,
    "grade": "soft_light",
    "music": "mk_441",
    "titles": [
     [
      0.3,
      3.4,
      "blur_in",
      "Chậm lại một chút"
     ]
    ],
    "vol": 0.3
   },
   "clip": "style/clips/edit/asmr_quarter_speed.mp4"
  },
  {
   "section": "edit",
   "id": "asmr_peel_close",
   "name": "Bóc lớp đế cận",
   "desc": "Cận tay bóc, punch-in, pop nhẹ",
   "tags": [
    "asmr",
    "satisfying"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      3,
      1.2,
      "punch_in"
     ],
     [
      5,
      1.2,
      "static"
     ],
     [
      7,
      3.6,
      "zoom_to_bc"
     ],
     [
      9,
      1.2,
      "punch_in"
     ],
     [
      2,
      1.2,
      "static"
     ],
     [
      4,
      3.6,
      "zoom_to_bc"
     ],
     [
      6,
      1.2,
      "punch_in"
     ]
    ],
    "trans": "cut",
    "td": 0.5,
    "grade": "clarity",
    "music": "6817431195425441793",
    "titles": [
     [
      0.3,
      3.4,
      "word_pop",
      "Oddly satisfying"
     ]
    ],
    "sfx": [
     [
      2.4,
      "syn_pop.mp3"
     ],
     [
      8.4,
      "syn_pop.mp3"
     ]
    ]
   },
   "clip": "style/clips/edit/asmr_peel_close.mp4"
  },
  {
   "section": "edit",
   "id": "sale_flash",
   "name": "Flash sale",
   "desc": "Băng tin, huy hiệu giảm giá, nhịp nhanh",
   "tags": [
    "bán hàng",
    "sale"
   ],
   "dur": 13,
   "params": {
    "shots": [
     [
      5,
      1.3,
      "beat_pulse"
     ],
     [
      7,
      1.3,
      "beat_pulse"
     ],
     [
      9,
      1.3,
      "beat_pulse"
     ],
     [
      2,
      1.3,
      "beat_pulse"
     ],
     [
      4,
      1.3,
      "beat_pulse"
     ],
     [
      6,
      1.3,
      "beat_pulse"
     ],
     [
      8,
      1.3,
      "beat_pulse"
     ],
     [
      10,
      1.3,
      "beat_pulse"
     ],
     [
      1,
      1.3,
      "beat_pulse"
     ],
     [
      3,
      1.3,
      "beat_pulse"
     ]
    ],
    "trans": "whip_right",
    "td": 0.3,
    "grade": "vibrant_pop",
    "music": "mk_474",
    "titles": [
     [
      0.25,
      6.05,
      "badge_circle",
      "−20%"
     ],
     [
      6.75,
      6.05,
      "news_ticker",
      "Giảm 20% túi len – số lượng có hạn"
     ]
    ],
    "sfxCuts": "x_6817422597882382338.mp3"
   },
   "clip": "style/clips/edit/sale_flash.mp4"
  },
  {
   "section": "edit",
   "id": "sale_breaking",
   "name": "Tin nóng",
   "desc": "Hộp đỏ, rung khi cắt, đếm số",
   "tags": [
    "bán hàng",
    "khuyến mãi"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      3,
      2.2,
      "impact_shake"
     ],
     [
      5,
      2.2,
      "impact_shake"
     ],
     [
      7,
      2.2,
      "impact_shake"
     ],
     [
      9,
      2.2,
      "impact_shake"
     ],
     [
      2,
      2.2,
      "impact_shake"
     ],
     [
      4,
      2.2,
      "impact_shake"
     ]
    ],
    "trans": "shake_cut",
    "td": 0.3,
    "grade": "punchy",
    "music": "7324950185607677954",
    "titles": [
     [
      0.25,
      3.95,
      "stamp",
      "TIN NÓNG"
     ],
     [
      4.65,
      3.95,
      "counter",
      "Còn 50 suất"
     ],
     [
      9.05,
      3.95,
      "box_pop",
      "Inbox ngay"
     ]
    ],
    "sfxCuts": "x_7055113164392531970.mp3"
   },
   "clip": "style/clips/edit/sale_breaking.mp4"
  },
  {
   "section": "edit",
   "id": "sale_price_reveal",
   "name": "Lộ giá",
   "desc": "Giấu giá rồi reveal bằng hộp quét",
   "tags": [
    "bán hàng"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      3,
      3.3,
      "snap_detail"
     ],
     [
      5,
      3.3,
      "snap_detail"
     ],
     [
      7,
      3.3,
      "snap_detail"
     ],
     [
      9,
      3.3,
      "snap_detail"
     ]
    ],
    "trans": "glow_flash",
    "td": 0.5,
    "grade": "contrast_pop",
    "music": "7449277039726446629",
    "titles": [
     [
      0.25,
      2.85,
      "fade_up",
      "Đoán giá xem?"
     ],
     [
      3.55,
      2.85,
      "box_wipe",
      "Chỉ 390K"
     ],
     [
      6.85,
      2.85,
      "badge_circle",
      "Tặng lau màn"
     ],
     [
      10.15,
      2.85,
      "two_tone",
      "Đặt lịch ngay"
     ]
    ],
    "sfx": [
     [
      3.3,
      "x_6995835233664763905.mp3"
     ]
    ]
   },
   "clip": "style/clips/edit/sale_price_reveal.mp4"
  },
  {
   "section": "edit",
   "id": "sale_testimonial",
   "name": "Khách nói gì",
   "desc": "Bong bóng thoại + nhãn kính, ấm",
   "tags": [
    "bán hàng",
    "review"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      10,
      3.3,
      "handheld_subtle"
     ],
     [
      1,
      3.3,
      "handheld_subtle"
     ],
     [
      3,
      3.3,
      "handheld_subtle"
     ],
     [
      5,
      3.3,
      "handheld_subtle"
     ]
    ],
    "trans": "slide_fade_left",
    "td": 0.5,
    "grade": "peach",
    "music": "mk_33",
    "titles": [
     [
      0.25,
      2.85,
      "bubble",
      "Đẹp hơn mình nghĩ!"
     ],
     [
      3.55,
      2.85,
      "bubble",
      "Viền móc gọn gàng"
     ],
     [
      6.85,
      2.85,
      "glass_plate",
      "⭐⭐⭐⭐⭐ 5/5"
     ],
     [
      10.15,
      2.85,
      "two_tone",
      "Cảm ơn bạn 🙏"
     ]
    ]
   },
   "clip": "style/clips/edit/sale_testimonial.mp4"
  },
  {
   "section": "edit",
   "id": "sale_bundle",
   "name": "Combo",
   "desc": "Danh sách combo, đẩy dọc, tick",
   "tags": [
    "bán hàng",
    "danh sách"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      1,
      3.3,
      "push_in_slow"
     ],
     [
      3,
      3.3,
      "push_in_slow"
     ],
     [
      5,
      3.3,
      "push_in_slow"
     ],
     [
      7,
      3.3,
      "push_in_slow"
     ]
    ],
    "trans": "push_up",
    "td": 0.5,
    "grade": "clarity",
    "music": "mk_440",
    "titles": [
     [
      0.25,
      2.85,
      "two_tone",
      "Combo trọn bộ"
     ],
     [
      3.55,
      2.85,
      "box_pop",
      "✓ Túi chính"
     ],
     [
      6.85,
      2.85,
      "box_pop",
      "✓ Túi phụ kiện nhỏ"
     ],
     [
      10.15,
      2.85,
      "box_pop",
      "✓ Màn từ tính"
     ]
    ],
    "sfxCuts": "syn_tick.mp3"
   },
   "clip": "style/clips/edit/sale_bundle.mp4"
  },
  {
   "section": "edit",
   "id": "tutorial_numbered",
   "name": "Hướng dẫn có số",
   "desc": "Số bước lớn, quét mềm, thanh tiến độ",
   "tags": [
    "hướng dẫn",
    "bước"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      10,
      3.3,
      "push_in_slow"
     ],
     [
      1,
      3.3,
      "push_in_slow"
     ],
     [
      3,
      3.3,
      "push_in_slow"
     ],
     [
      5,
      3.3,
      "push_in_slow"
     ]
    ],
    "trans": "wipe_soft",
    "td": 0.5,
    "grade": "apple_crisp",
    "music": "7112411739844528129",
    "titles": [
     [
      0.25,
      2.85,
      "slide_up_words",
      "01 Lau sạch"
     ],
     [
      3.55,
      2.85,
      "slide_up_words",
      "02 Móc viền"
     ],
     [
      6.85,
      2.85,
      "slide_up_words",
      "03 Miết từ giữa"
     ],
     [
      10.15,
      2.85,
      "slide_up_words",
      "04 Kiểm tra góc"
     ]
    ],
    "layout": [
     "progress"
    ],
    "sfxCuts": "x_6817172603304675330.mp3"
   },
   "clip": "style/clips/edit/tutorial_numbered.mp4"
  },
  {
   "section": "edit",
   "id": "tutorial_tips",
   "name": "Mẹo nhỏ",
   "desc": "Bút dạ quang nhấn mẹo, khung tĩnh",
   "tags": [
    "hướng dẫn",
    "mẹo"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      6,
      3.3,
      "static"
     ],
     [
      8,
      3.3,
      "static"
     ],
     [
      10,
      3.3,
      "static"
     ],
     [
      1,
      3.3,
      "static"
     ]
    ],
    "trans": "dissolve",
    "td": 0.5,
    "grade": "bright_airy",
    "music": "mk_480",
    "titles": [
     [
      0.25,
      2.85,
      "marker_highlight",
      "Mẹo 1: lau cồn"
     ],
     [
      3.55,
      2.85,
      "marker_highlight",
      "Mẹo 2: miết từ giữa"
     ],
     [
      6.85,
      2.85,
      "marker_highlight",
      "Mẹo 3: sấy nhẹ góc"
     ],
     [
      10.15,
      2.85,
      "emoji_burst",
      "Thử ngay!"
     ]
    ]
   },
   "clip": "style/clips/edit/tutorial_tips.mp4"
  },
  {
   "section": "edit",
   "id": "tutorial_mistakes",
   "name": "3 lỗi hay gặp",
   "desc": "Đóng dấu lỗi rồi cách sửa",
   "tags": [
    "hướng dẫn",
    "bán hàng"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      9,
      3.3,
      "punch_in"
     ],
     [
      2,
      3.3,
      "punch_in"
     ],
     [
      4,
      3.3,
      "punch_in"
     ],
     [
      6,
      3.3,
      "punch_in"
     ]
    ],
    "trans": "shake_cut",
    "td": 0.3,
    "grade": "classic_chrome",
    "music": "7691818113675282438",
    "titles": [
     [
      0.25,
      2.85,
      "stamp",
      "Lỗi 1: len xù"
     ],
     [
      3.55,
      2.85,
      "stamp",
      "Lỗi 2: lệch mũi"
     ],
     [
      6.85,
      2.85,
      "stamp",
      "Lỗi 3: sai màu"
     ],
     [
      10.15,
      2.85,
      "two_tone",
      "Đến TuNnD cho chắc"
     ]
    ],
    "sfxCuts": "x_7055113164392531970.mp3"
   },
   "clip": "style/clips/edit/tutorial_mistakes.mp4"
  },
  {
   "section": "edit",
   "id": "tutorial_timelapse",
   "name": "Timelapse quá trình",
   "desc": "Tua 2.5x cả quá trình, chữ đếm",
   "tags": [
    "hướng dẫn",
    "tua"
   ],
   "dur": 13.16,
   "params": {
    "shots": [
     [
      7,
      0.94,
      "fast_25"
     ],
     [
      9,
      0.94,
      "fast_25"
     ],
     [
      2,
      0.94,
      "fast_25"
     ],
     [
      4,
      0.94,
      "fast_25"
     ],
     [
      6,
      0.94,
      "fast_25"
     ],
     [
      8,
      0.94,
      "fast_25"
     ],
     [
      10,
      0.94,
      "fast_25"
     ],
     [
      1,
      0.94,
      "fast_25"
     ],
     [
      3,
      0.94,
      "fast_25"
     ],
     [
      5,
      0.94,
      "fast_25"
     ],
     [
      7,
      0.94,
      "fast_25"
     ],
     [
      9,
      0.94,
      "fast_25"
     ],
     [
      2,
      0.94,
      "fast_25"
     ],
     [
      4,
      0.94,
      "fast_25"
     ]
    ],
    "trans": "cut",
    "td": 0.5,
    "grade": "contrast_pop",
    "music": "7682090283571578889",
    "titles": [
     [
      0.3,
      3.4,
      "counter",
      "18 phút trong 13 giây"
     ]
    ]
   },
   "clip": "style/clips/edit/tutorial_timelapse.mp4"
  },
  {
   "section": "edit",
   "id": "beat_bounce",
   "name": "Nảy theo beat",
   "desc": "Zoom nảy, cắt theo nhịp, chữ đập",
   "tags": [
    "beat",
    "năng lượng"
   ],
   "dur": 13,
   "params": {
    "shots": [
     [
      7,
      1.3,
      "bounce_zoom"
     ],
     [
      9,
      1.3,
      "bounce_zoom"
     ],
     [
      2,
      1.3,
      "bounce_zoom"
     ],
     [
      4,
      1.3,
      "bounce_zoom"
     ],
     [
      6,
      1.3,
      "bounce_zoom"
     ],
     [
      8,
      1.3,
      "bounce_zoom"
     ],
     [
      10,
      1.3,
      "bounce_zoom"
     ],
     [
      1,
      1.3,
      "bounce_zoom"
     ],
     [
      3,
      1.3,
      "bounce_zoom"
     ],
     [
      5,
      1.3,
      "bounce_zoom"
     ]
    ],
    "trans": "cut",
    "td": 0.5,
    "grade": "vivid",
    "music": "mk_744",
    "titles": [
     [
      0.25,
      6.05,
      "pulse_beat",
      "FEEL THE BEAT"
     ],
     [
      6.75,
      6.05,
      "pulse_beat",
      "TUNND"
     ]
    ]
   },
   "clip": "style/clips/edit/beat_bounce.mp4"
  },
  {
   "section": "edit",
   "id": "beat_heartbeat",
   "name": "Nhịp tim",
   "desc": "Phập nhịp tim, tối, đỏ thẫm",
   "tags": [
    "beat",
    "kịch tính"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      3,
      2.2,
      "heartbeat_zoom"
     ],
     [
      5,
      2.2,
      "heartbeat_zoom"
     ],
     [
      7,
      2.2,
      "heartbeat_zoom"
     ],
     [
      9,
      2.2,
      "heartbeat_zoom"
     ],
     [
      2,
      2.2,
      "heartbeat_zoom"
     ],
     [
      4,
      2.2,
      "heartbeat_zoom"
     ]
    ],
    "trans": "cut",
    "td": 0.5,
    "grade": "crimson",
    "music": "mk_136",
    "titles": [
     [
      0.25,
      6.15,
      "glow_breathe",
      "Hồi hộp…"
     ],
     [
      6.85,
      6.15,
      "zoom_settle",
      "Reveal!"
     ]
    ],
    "sfx": [
     [
      0.2,
      "syn_heartbeat.mp3"
     ],
     [
      4.6,
      "syn_heartbeat.mp3"
     ]
    ]
   },
   "clip": "style/clips/edit/beat_heartbeat.mp4"
  },
  {
   "section": "edit",
   "id": "beat_strobe",
   "name": "Chớp theo beat",
   "desc": "Cắt 0.94s, chớp phim, rung beat",
   "tags": [
    "beat",
    "mạnh"
   ],
   "dur": 13.16,
   "params": {
    "shots": [
     [
      5,
      0.94,
      "beat_shake"
     ],
     [
      7,
      0.94,
      "beat_shake"
     ],
     [
      9,
      0.94,
      "beat_shake"
     ],
     [
      2,
      0.94,
      "beat_shake"
     ],
     [
      4,
      0.94,
      "beat_shake"
     ],
     [
      6,
      0.94,
      "beat_shake"
     ],
     [
      8,
      0.94,
      "beat_shake"
     ],
     [
      10,
      0.94,
      "beat_shake"
     ],
     [
      1,
      0.94,
      "beat_shake"
     ],
     [
      3,
      0.94,
      "beat_shake"
     ],
     [
      5,
      0.94,
      "beat_shake"
     ],
     [
      7,
      0.94,
      "beat_shake"
     ],
     [
      9,
      0.94,
      "beat_shake"
     ],
     [
      2,
      0.94,
      "beat_shake"
     ]
    ],
    "trans": "film_flash",
    "td": 0.3,
    "grade": "punchy",
    "music": "mk_623",
    "titles": [
     [
      0.3,
      3.4,
      "karaoke",
      "Nhanh gọn đẹp"
     ]
    ]
   },
   "clip": "style/clips/edit/beat_strobe.mp4"
  },
  {
   "section": "edit",
   "id": "beat_yoyo",
   "name": "Zoom yo-yo",
   "desc": "Zoom ra vào liên tục theo nhạc house",
   "tags": [
    "beat",
    "vui"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      3,
      2.2,
      "yo_yo_zoom"
     ],
     [
      5,
      2.2,
      "yo_yo_zoom"
     ],
     [
      7,
      2.2,
      "yo_yo_zoom"
     ],
     [
      9,
      2.2,
      "yo_yo_zoom"
     ],
     [
      2,
      2.2,
      "yo_yo_zoom"
     ],
     [
      4,
      2.2,
      "yo_yo_zoom"
     ]
    ],
    "trans": "cut",
    "td": 0.5,
    "grade": "vivid",
    "music": "mk_744",
    "titles": [
     [
      0.3,
      3.4,
      "slot_roll",
      "Đan – Móc – Xong"
     ]
    ]
   },
   "clip": "style/clips/edit/beat_yoyo.mp4"
  },
  {
   "section": "edit",
   "id": "story_three_act",
   "name": "3 hồi",
   "desc": "Mở – thân – kết, mỗi hồi một màu",
   "tags": [
    "kể chuyện"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      2,
      3.3,
      "drift_breathe"
     ],
     [
      4,
      3.3,
      "drift_breathe"
     ],
     [
      6,
      3.3,
      "drift_breathe"
     ],
     [
      8,
      3.3,
      "drift_breathe"
     ]
    ],
    "trans": "dip_black",
    "td": 0.5,
    "grade": "cinestill_800t",
    "music": "7303789494348056577",
    "titles": [
     [
      0.25,
      2.85,
      "split_line",
      "Hồi 1 Cuộn len"
     ],
     [
      3.55,
      2.85,
      "split_line",
      "Hồi 2 Biến hình"
     ],
     [
      6.85,
      2.85,
      "split_line",
      "Hồi 3 Hoàn hảo"
     ],
     [
      10.15,
      2.85,
      "fade_up",
      "Hết."
     ]
    ]
   },
   "clip": "style/clips/edit/story_three_act.mp4"
  },
  {
   "section": "edit",
   "id": "story_diary",
   "name": "Nhật ký",
   "desc": "Viết tay, phim ấm, lật trang",
   "tags": [
    "kể chuyện",
    "aesthetic"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      10,
      3.3,
      "handheld_subtle"
     ],
     [
      1,
      3.3,
      "handheld_subtle"
     ],
     [
      3,
      3.3,
      "handheld_subtle"
     ],
     [
      5,
      3.3,
      "handheld_subtle"
     ]
    ],
    "trans": "page_turn",
    "td": 0.7,
    "grade": "kodak_warm",
    "music": "mk_443",
    "titles": [
     [
      0.25,
      2.85,
      "handwrite",
      "Ngày 4/11"
     ],
     [
      3.55,
      2.85,
      "handwrite",
      "Đan túi cho em nè"
     ],
     [
      6.85,
      2.85,
      "handwrite",
      "Màu cam đất"
     ],
     [
      10.15,
      2.85,
      "handwrite",
      "Thích ghê"
     ]
    ]
   },
   "clip": "style/clips/edit/story_diary.mp4"
  },
  {
   "section": "edit",
   "id": "story_before_after_flip",
   "name": "Lật trước – sau",
   "desc": "Lật 3D giữa cuộn len và thành phẩm",
   "tags": [
    "before-after"
   ],
   "dur": 12.8,
   "params": {
    "shots": [
     [
      4,
      6.4,
      "slow_mo_push"
     ],
     [
      6,
      6.4,
      "slow_mo_push"
     ]
    ],
    "trans": "flip3d",
    "td": 0.6,
    "grade": "vivid",
    "music": "7418142216009304065",
    "titles": [
     [
      0.25,
      5.95,
      "box_pop",
      "TRƯỚC"
     ],
     [
      6.65,
      5.95,
      "box_pop",
      "SAU"
     ]
    ],
    "sfx": [
     [
      6.2,
      "x_6817422597882382338.mp3"
     ]
    ]
   },
   "clip": "style/clips/edit/story_before_after_flip.mp4"
  },
  {
   "section": "edit",
   "id": "story_door_reveal",
   "name": "Mở cửa reveal",
   "desc": "Cửa mở ra thành phẩm",
   "tags": [
    "reveal"
   ],
   "dur": 12.8,
   "params": {
    "shots": [
     [
      5,
      6.4,
      "slow_mo_pan"
     ],
     [
      7,
      6.4,
      "slow_mo_pan"
     ]
    ],
    "trans": "door_open",
    "td": 0.8,
    "grade": "golden_hour",
    "music": "mk_127",
    "titles": [
     [
      0.25,
      5.95,
      "fade_up",
      "Mở ra…"
     ],
     [
      6.65,
      5.95,
      "shine_sweep",
      "…túi như mới"
     ]
    ]
   },
   "clip": "style/clips/edit/story_door_reveal.mp4"
  },
  {
   "section": "edit",
   "id": "story_vlog_walk",
   "name": "Vlog đi dạo",
   "desc": "Bước chân, phụ đề TikTok, màu Gold 200",
   "tags": [
    "vlog",
    "phụ đề"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      8,
      3.3,
      "walking"
     ],
     [
      10,
      3.3,
      "walking"
     ],
     [
      1,
      3.3,
      "walking"
     ],
     [
      3,
      3.3,
      "walking"
     ]
    ],
    "trans": "cut",
    "td": 0.5,
    "grade": "gold_200",
    "music": "mk_105",
    "titles": [
     [
      0.25,
      2.85,
      "caption_pop",
      "Ghé TuNnD chọn len nè"
     ],
     [
      3.55,
      2.85,
      "caption_pop",
      "Chọn màu cam"
     ],
     [
      6.85,
      2.85,
      "caption_pop",
      "Chờ có 18 phút"
     ],
     [
      10.15,
      2.85,
      "caption_pop",
      "Ưng quá trời"
     ]
    ]
   },
   "clip": "style/clips/edit/story_vlog_walk.mp4"
  },
  {
   "section": "edit",
   "id": "retro_70s",
   "name": "Thập niên 70",
   "desc": "Màu 70s, cháy phim, chữ bóng đổ dài",
   "tags": [
    "retro"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      10,
      3.3,
      "handheld"
     ],
     [
      1,
      3.3,
      "handheld"
     ],
     [
      3,
      3.3,
      "handheld"
     ],
     [
      5,
      3.3,
      "handheld"
     ]
    ],
    "trans": "film_burn",
    "td": 0.7,
    "grade": "vintage_70s",
    "music": "mk_105",
    "titles": [
     [
      0.25,
      6.15,
      "long_shadow",
      "Groovy Knit"
     ],
     [
      6.85,
      6.15,
      "rainbow",
      "Since 1970"
     ]
    ],
    "layout": [
     "grain"
    ]
   },
   "clip": "style/clips/edit/retro_70s.mp4"
  },
  {
   "section": "edit",
   "id": "retro_y2k",
   "name": "Y2K",
   "desc": "Máy ảnh số Y2K, ngôi sao, chữ rỗng neon",
   "tags": [
    "retro",
    "y2k"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      10,
      2.2,
      "tilt_left"
     ],
     [
      1,
      2.2,
      "tilt_left"
     ],
     [
      3,
      2.2,
      "tilt_left"
     ],
     [
      5,
      2.2,
      "tilt_left"
     ],
     [
      7,
      2.2,
      "tilt_left"
     ],
     [
      9,
      2.2,
      "tilt_left"
     ]
    ],
    "trans": "iris_star",
    "td": 0.6,
    "grade": "y2k_digicam",
    "music": "mk_729",
    "titles": [
     [
      0.25,
      6.15,
      "letter_random",
      "Y2K KNIT"
     ],
     [
      6.85,
      6.15,
      "sticker",
      "so cute"
     ]
    ],
    "sfxCuts": "syn_sparkle.mp3"
   },
   "clip": "style/clips/edit/retro_y2k.mp4"
  },
  {
   "section": "edit",
   "id": "retro_polaroid",
   "name": "Polaroid",
   "desc": "Khung bo góc, Polaroid, ảnh tĩnh",
   "tags": [
    "retro",
    "khung"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      10,
      3.3,
      "freeze_end"
     ],
     [
      1,
      3.3,
      "freeze_end"
     ],
     [
      3,
      3.3,
      "freeze_end"
     ],
     [
      5,
      3.3,
      "freeze_end"
     ]
    ],
    "trans": "dip_white",
    "td": 0.5,
    "grade": "polaroid",
    "music": "mk_443",
    "titles": [
     [
      0.25,
      6.15,
      "handwrite",
      "kỷ niệm #1"
     ],
     [
      6.85,
      6.15,
      "handwrite",
      "kỷ niệm #2"
     ]
    ],
    "layout": [
     "frame"
    ],
    "sfx": [
     [
      3.2,
      "syn_shutter.mp3"
     ],
     [
      9.8,
      "syn_shutter.mp3"
     ]
    ]
   },
   "clip": "style/clips/edit/retro_polaroid.mp4"
  },
  {
   "section": "edit",
   "id": "retro_vhs_rewind",
   "name": "Tua băng VHS",
   "desc": "VHS, glitch, chữ REC",
   "tags": [
    "retro"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      5,
      2.2,
      "handheld_heavy"
     ],
     [
      7,
      2.2,
      "handheld_heavy"
     ],
     [
      9,
      2.2,
      "handheld_heavy"
     ],
     [
      2,
      2.2,
      "handheld_heavy"
     ],
     [
      4,
      2.2,
      "handheld_heavy"
     ],
     [
      6,
      2.2,
      "handheld_heavy"
     ]
    ],
    "trans": "glitch",
    "td": 0.35,
    "grade": "vhs_retro",
    "music": "6817431195425441793",
    "titles": [
     [
      0.25,
      6.15,
      "flicker_in",
      "PLAY ▶"
     ],
     [
      6.85,
      6.15,
      "typewriter",
      "REC ● 2026"
     ]
    ]
   },
   "clip": "style/clips/edit/retro_vhs_rewind.mp4"
  },
  {
   "section": "edit",
   "id": "minimal_mono",
   "name": "Tối giản đơn sắc",
   "desc": "Đen trắng, gạch trên, khung tĩnh",
   "tags": [
    "tối giản",
    "bw"
   ],
   "dur": 12.6,
   "params": {
    "shots": [
     [
      10,
      4.2,
      "static"
     ],
     [
      1,
      4.2,
      "static"
     ],
     [
      3,
      4.2,
      "static"
     ]
    ],
    "trans": "dissolve",
    "td": 0.5,
    "grade": "bw_classic",
    "music": "7452621871180417050",
    "titles": [
     [
      0.3,
      3.4,
      "underline_slide",
      "Less is more"
     ]
    ]
   },
   "clip": "style/clips/edit/minimal_mono.mp4"
  },
  {
   "section": "edit",
   "id": "minimal_white_space",
   "name": "Khoảng trắng",
   "desc": "Sáng high-key, chữ mảnh",
   "tags": [
    "tối giản",
    "sáng"
   ],
   "dur": 12.6,
   "params": {
    "shots": [
     [
      5,
      4.2,
      "push_in_slow"
     ],
     [
      7,
      4.2,
      "push_in_slow"
     ],
     [
      9,
      4.2,
      "push_in_slow"
     ]
    ],
    "trans": "dissolve",
    "td": 0.5,
    "grade": "high_key",
    "music": "mk_441",
    "titles": [
     [
      0.3,
      3.4,
      "char_rise",
      "Thuần khiết"
     ]
    ]
   },
   "clip": "style/clips/edit/minimal_white_space.mp4"
  },
  {
   "section": "edit",
   "id": "minimal_apple_card",
   "name": "Apple card",
   "desc": "Chồng thẻ, Inter Tight, tech sạch",
   "tags": [
    "tối giản",
    "apple"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      7,
      3.3,
      "push_in_slow"
     ],
     [
      9,
      3.3,
      "push_in_slow"
     ],
     [
      2,
      3.3,
      "push_in_slow"
     ],
     [
      4,
      3.3,
      "push_in_slow"
     ]
    ],
    "trans": "card_stack",
    "td": 0.7,
    "grade": "tech_clean",
    "music": "7698975080801765412",
    "titles": [
     [
      0.25,
      2.85,
      "mask_reveal",
      "Mỏng."
     ],
     [
      3.55,
      2.85,
      "mask_reveal",
      "Nhẹ."
     ],
     [
      6.85,
      2.85,
      "mask_reveal",
      "Bền."
     ],
     [
      10.15,
      2.85,
      "tracking_in",
      "TUNND"
     ]
    ]
   },
   "clip": "style/clips/edit/minimal_apple_card.mp4"
  },
  {
   "section": "edit",
   "id": "energy_sport",
   "name": "Thể thao",
   "desc": "Nghiêng, lia nhanh, chữ nghiêng lao",
   "tags": [
    "năng lượng",
    "thể thao"
   ],
   "dur": 13,
   "params": {
    "shots": [
     [
      7,
      1.3,
      "tilt_right"
     ],
     [
      9,
      1.3,
      "tilt_right"
     ],
     [
      2,
      1.3,
      "tilt_right"
     ],
     [
      4,
      1.3,
      "tilt_right"
     ],
     [
      6,
      1.3,
      "tilt_right"
     ],
     [
      8,
      1.3,
      "tilt_right"
     ],
     [
      10,
      1.3,
      "tilt_right"
     ],
     [
      1,
      1.3,
      "tilt_right"
     ],
     [
      3,
      1.3,
      "tilt_right"
     ],
     [
      5,
      1.3,
      "tilt_right"
     ]
    ],
    "trans": "whip_up",
    "td": 0.3,
    "grade": "punchy",
    "music": "mk_474",
    "titles": [
     [
      0.25,
      3.88,
      "skew_in",
      "NHANH"
     ],
     [
      4.58,
      3.88,
      "skew_in",
      "MẠNH"
     ],
     [
      8.92,
      3.88,
      "skew_in",
      "CHUẨN"
     ]
    ],
    "sfxCuts": "x_6817422597882382338.mp3"
   },
   "clip": "style/clips/edit/energy_sport.mp4"
  },
  {
   "section": "edit",
   "id": "energy_spin",
   "name": "Xoay vòng",
   "desc": "Xoay 360, zoom xoáy, vui",
   "tags": [
    "năng lượng",
    "vui"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      6,
      2.2,
      "spin_360"
     ],
     [
      8,
      2.2,
      "spin_360"
     ],
     [
      10,
      2.2,
      "spin_360"
     ],
     [
      1,
      2.2,
      "spin_360"
     ],
     [
      3,
      2.2,
      "spin_360"
     ],
     [
      5,
      2.2,
      "spin_360"
     ]
    ],
    "trans": "zoom_spin",
    "td": 0.5,
    "grade": "vibrant_pop",
    "music": "mk_126",
    "titles": [
     [
      0.3,
      3.4,
      "elastic",
      "Quay đều quay đều!"
     ]
    ],
    "sfxCuts": "x_6974545635760408578.mp3"
   },
   "clip": "style/clips/edit/energy_spin.mp4"
  },
  {
   "section": "edit",
   "id": "energy_edm",
   "name": "EDM drop",
   "desc": "Dồn nhịp rồi drop, sub drop + chớp",
   "tags": [
    "năng lượng",
    "beat"
   ],
   "dur": 13.7,
   "params": {
    "shots": [
     [
      2,
      3,
      "push_in_extreme"
     ],
     [
      4,
      2.4,
      "push_in_extreme"
     ],
     [
      6,
      1.9,
      "push_in_extreme"
     ],
     [
      8,
      1.5,
      "push_in_extreme"
     ],
     [
      10,
      1.2,
      "push_in_extreme"
     ],
     [
      1,
      1,
      "push_in_extreme"
     ],
     [
      3,
      0.8,
      "push_in_extreme"
     ],
     [
      5,
      0.7,
      "push_in_extreme"
     ],
     [
      7,
      0.6,
      "push_in_extreme"
     ],
     [
      9,
      0.6,
      "push_in_extreme"
     ]
    ],
    "trans": "flash_dissolve",
    "td": 0.3,
    "grade": "neon_night",
    "music": "mk_471",
    "titles": [
     [
      0.25,
      6.4,
      "zoom_words",
      "Ready?"
     ],
     [
      7.1,
      6.4,
      "zoom_settle",
      "DROP!"
     ]
    ],
    "layout": [
     "flash"
    ],
    "sfx": [
     [
      4.9,
      "syn_subdrop.mp3"
     ]
    ]
   },
   "clip": "style/clips/edit/energy_edm.mp4"
  },
  {
   "section": "edit",
   "id": "calm_morning",
   "name": "Buổi sáng",
   "desc": "Nắng sớm, trôi chậm, chữ mềm",
   "tags": [
    "nhẹ",
    "ấm"
   ],
   "dur": 12.6,
   "params": {
    "shots": [
     [
      1,
      4.2,
      "drift_diag_tr"
     ],
     [
      3,
      4.2,
      "drift_diag_tr"
     ],
     [
      5,
      4.2,
      "drift_diag_tr"
     ]
    ],
    "trans": "dissolve",
    "td": 0.5,
    "grade": "warm_golden",
    "music": "mk_33",
    "titles": [
     [
      0.25,
      5.85,
      "blur_in",
      "Chào buổi sáng ☀️"
     ],
     [
      6.55,
      5.85,
      "fade_up",
      "Túi mới, ngày mới"
     ]
    ]
   },
   "clip": "style/clips/edit/calm_morning.mp4"
  },
  {
   "section": "edit",
   "id": "calm_rain",
   "name": "Ngày mưa",
   "desc": "Xanh lạnh, mơ màng, piano",
   "tags": [
    "nhẹ",
    "lạnh"
   ],
   "dur": 11.7,
   "params": {
    "shots": [
     [
      9,
      3.9,
      "dreamy_blur"
     ],
     [
      2,
      3.9,
      "dreamy_blur"
     ],
     [
      4,
      3.9,
      "dreamy_blur"
     ]
    ],
    "trans": "dip_blur",
    "td": 0.8,
    "grade": "blue_hour",
    "music": "7576384523874977809",
    "titles": [
     [
      0.3,
      3.4,
      "blur_words",
      "Mưa ngoài kia… len vẫn ấm"
     ]
    ]
   },
   "clip": "style/clips/edit/calm_rain.mp4"
  },
  {
   "section": "edit",
   "id": "calm_forest",
   "name": "Rừng sương",
   "desc": "Rêu rừng, ambient, lơ lửng",
   "tags": [
    "nhẹ",
    "tự nhiên"
   ],
   "dur": 11.4,
   "params": {
    "shots": [
     [
      6,
      3.8,
      "float"
     ],
     [
      8,
      3.8,
      "float"
     ],
     [
      10,
      3.8,
      "float"
     ]
    ],
    "trans": "ink_bleed",
    "td": 0.9,
    "grade": "forest_moss",
    "music": "mk_148",
    "titles": [
     [
      0.3,
      3.4,
      "letter_random",
      "yên bình"
     ]
    ]
   },
   "clip": "style/clips/edit/calm_forest.mp4"
  },
  {
   "section": "edit",
   "id": "product_360",
   "name": "Xoay quanh sản phẩm",
   "desc": "Quay quanh 2 chiều, lục giác, Clarity",
   "tags": [
    "sản phẩm",
    "3d"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      6,
      3.3,
      "orbit"
     ],
     [
      8,
      3.3,
      "orbit_reverse"
     ],
     [
      10,
      3.3,
      "orbit"
     ],
     [
      1,
      3.3,
      "orbit_reverse"
     ]
    ],
    "trans": "cube",
    "td": 0.7,
    "grade": "clarity",
    "music": "7452618711750281226",
    "titles": [
     [
      0.25,
      6.15,
      "chrome_metal",
      "360°"
     ],
     [
      6.85,
      6.15,
      "fade_up",
      "Ôm khít mọi góc"
     ]
    ]
   },
   "clip": "style/clips/edit/product_360.mp4"
  },
  {
   "section": "edit",
   "id": "product_detail_tour",
   "name": "Tour chi tiết",
   "desc": "Đẩy vào 4 góc sản phẩm, nhãn chỉ chi tiết",
   "tags": [
    "sản phẩm",
    "chi tiết"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      9,
      3.3,
      "zoom_to_tl"
     ],
     [
      2,
      3.3,
      "zoom_to_tr"
     ],
     [
      4,
      3.3,
      "zoom_to_bl"
     ],
     [
      6,
      3.3,
      "zoom_to_br"
     ]
    ],
    "trans": "dissolve",
    "td": 0.5,
    "grade": "apple_crisp",
    "music": "7452621871180417050",
    "titles": [
     [
      0.25,
      2.85,
      "brackets",
      "Góc trên trái"
     ],
     [
      3.55,
      2.85,
      "brackets",
      "Góc trên phải"
     ],
     [
      6.85,
      2.85,
      "brackets",
      "Quai đeo"
     ],
     [
      10.15,
      2.85,
      "brackets",
      "Nắp túi"
     ]
    ]
   },
   "clip": "style/clips/edit/product_detail_tour.mp4"
  },
  {
   "section": "edit",
   "id": "product_freeze_callout",
   "name": "Dừng hình chú thích",
   "desc": "Dừng hình đen trắng + chú thích",
   "tags": [
    "sản phẩm",
    "freeze"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      4,
      3.3,
      "freeze_bw"
     ],
     [
      6,
      3.3,
      "freeze_bw"
     ],
     [
      8,
      3.3,
      "freeze_bw"
     ],
     [
      10,
      3.3,
      "freeze_bw"
     ]
    ],
    "trans": "cut",
    "td": 0.5,
    "grade": "contrast_pop",
    "music": "7691818113675282438",
    "titles": [
     [
      0.25,
      2.85,
      "bubble",
      "Viền gọn gàng"
     ],
     [
      3.55,
      2.85,
      "bubble",
      "Mũi đan đều"
     ],
     [
      6.85,
      2.85,
      "bubble",
      "Đúng màu len"
     ],
     [
      10.15,
      2.85,
      "two_tone",
      "TuNnD Handmade"
     ]
    ],
    "sfx": [
     [
      1.6,
      "syn_shutter.mp3"
     ],
     [
      4.9,
      "syn_shutter.mp3"
     ],
     [
      8.2,
      "syn_shutter.mp3"
     ]
    ]
   },
   "clip": "style/clips/edit/product_freeze_callout.mp4"
  },
  {
   "section": "edit",
   "id": "brand_signature_v2",
   "name": "Signature v2",
   "desc": "Phiên bản mới của nhãn lợi ích nhà TuNnD: thẻ trồi, glass, Follow",
   "tags": [
    "nhà TuNnD",
    "bán hàng"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      2,
      3.3,
      "push_in_slow"
     ],
     [
      4,
      3.3,
      "push_in_slow"
     ],
     [
      6,
      3.3,
      "push_in_slow"
     ],
     [
      8,
      3.3,
      "push_in_slow"
     ]
    ],
    "trans": "slide_scale_up",
    "td": 0.5,
    "grade": "contrast_pop",
    "music": "7089350919879395330",
    "titles": [
     [
      0.25,
      2.85,
      "two_tone",
      "Len mềm, màu tươi"
     ],
     [
      3.55,
      2.85,
      "glass_plate",
      "Đáy túi đứng form"
     ],
     [
      6.85,
      2.85,
      "box_pop",
      "Đều tay từng mũi"
     ],
     [
      10.15,
      2.85,
      "two_tone",
      "Follow TuNnD 🔔"
     ]
    ]
   },
   "clip": "style/clips/edit/brand_signature_v2.mp4"
  },
  {
   "section": "edit",
   "id": "brand_outro_cta",
   "name": "Outro CTA",
   "desc": "Kết bằng slogan + nút Follow, vàng",
   "tags": [
    "nhà TuNnD",
    "outro"
   ],
   "dur": 12.8,
   "params": {
    "shots": [
     [
      1,
      6.4,
      "slow_mo_pull"
     ],
     [
      3,
      6.4,
      "slow_mo_pull"
     ]
    ],
    "trans": "dissolve",
    "td": 0.8,
    "grade": "luxury_gold",
    "music": "7568408142108395558",
    "titles": [
     [
      0.25,
      5.95,
      "gold_luxury",
      "Xinh từng mũi len"
     ],
     [
      6.65,
      5.95,
      "box_pop",
      "Follow TuNnD 🔔"
     ]
    ],
    "sfx": [
     [
      6.6,
      "syn_notify.mp3"
     ]
    ]
   },
   "clip": "style/clips/edit/brand_outro_cta.mp4"
  },
  {
   "section": "edit",
   "id": "hiphop_cypher",
   "name": "Cypher hip-hop",
   "desc": "Lia rung, chữ trap glitch, rung theo beat",
   "tags": [
    "hip-hop",
    "street"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      9,
      2.2,
      "bump_beats"
     ],
     [
      2,
      2.2,
      "bump_beats"
     ],
     [
      4,
      2.2,
      "bump_beats"
     ],
     [
      6,
      2.2,
      "bump_beats"
     ],
     [
      8,
      2.2,
      "bump_beats"
     ],
     [
      10,
      2.2,
      "bump_beats"
     ]
    ],
    "trans": "shake_whip",
    "td": 0.4,
    "grade": "black_lime_duo",
    "music": "mk_738",
    "titles": [
     [
      0.25,
      6.15,
      "glitch_slice",
      "DÁN KNIT"
     ],
     [
      6.85,
      6.15,
      "word_zoom_through",
      "CHUẨN CHỈ"
     ]
    ]
   },
   "clip": "style/clips/edit/hiphop_cypher.mp4"
  },
  {
   "section": "edit",
   "id": "hiphop_mixtape",
   "name": "Mixtape",
   "desc": "Bảng lật kiểu bìa đĩa, VHS cuộn",
   "tags": [
    "hip-hop",
    "retro"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      7,
      3.3,
      "drift_wander"
     ],
     [
      9,
      3.3,
      "drift_wander"
     ],
     [
      2,
      3.3,
      "drift_wander"
     ],
     [
      4,
      3.3,
      "drift_wander"
     ]
    ],
    "trans": "vhs_roll",
    "td": 0.5,
    "grade": "nostalgic_neg",
    "music": "mk_400",
    "titles": [
     [
      0.25,
      2.85,
      "split_flap",
      "TRACK 01 · LEN"
     ],
     [
      3.55,
      2.85,
      "split_flap",
      "TRACK 02 · ĐAN"
     ],
     [
      6.85,
      2.85,
      "split_flap",
      "TRACK 03 · XONG"
     ],
     [
      10.15,
      2.85,
      "sticker_slap",
      "Side B"
     ]
    ]
   },
   "clip": "style/clips/edit/hiphop_mixtape.mp4"
  },
  {
   "section": "edit",
   "id": "trap_dark_drop",
   "name": "Trap tối",
   "desc": "Tối obsidian, rung tăng dần rồi crash zoom",
   "tags": [
    "trap",
    "tối",
    "mạnh"
   ],
   "dur": 13.7,
   "params": {
    "shots": [
     [
      9,
      3,
      "tremor_build"
     ],
     [
      2,
      2.4,
      "double_crash"
     ],
     [
      4,
      1.9,
      "tremor_build"
     ],
     [
      6,
      1.5,
      "double_crash"
     ],
     [
      8,
      1.2,
      "tremor_build"
     ],
     [
      10,
      1,
      "double_crash"
     ],
     [
      1,
      0.8,
      "tremor_build"
     ],
     [
      3,
      0.7,
      "double_crash"
     ],
     [
      5,
      0.6,
      "tremor_build"
     ],
     [
      7,
      0.6,
      "double_crash"
     ]
    ],
    "trans": "strobe",
    "td": 0.35,
    "grade": "obsidian",
    "music": "mk_404",
    "titles": [
     [
      0.25,
      6.4,
      "smoke_in",
      "Chờ đã…"
     ],
     [
      7.1,
      6.4,
      "word_zoom_through",
      "DROP!"
     ]
    ],
    "sfx": [
     [
      4.8,
      "mk_2299.mp3"
     ]
    ]
   },
   "clip": "style/clips/edit/trap_dark_drop.mp4"
  },
  {
   "section": "edit",
   "id": "trap_money",
   "name": "Trap tiền về",
   "desc": "Tiếng xu, tô từng từ, zoom rung",
   "tags": [
    "trap",
    "bán hàng"
   ],
   "dur": 13,
   "params": {
    "shots": [
     [
      4,
      1.3,
      "zoom_jitter_beat"
     ],
     [
      6,
      1.3,
      "zoom_jitter_beat"
     ],
     [
      8,
      1.3,
      "zoom_jitter_beat"
     ],
     [
      10,
      1.3,
      "zoom_jitter_beat"
     ],
     [
      1,
      1.3,
      "zoom_jitter_beat"
     ],
     [
      3,
      1.3,
      "zoom_jitter_beat"
     ],
     [
      5,
      1.3,
      "zoom_jitter_beat"
     ],
     [
      7,
      1.3,
      "zoom_jitter_beat"
     ],
     [
      9,
      1.3,
      "zoom_jitter_beat"
     ],
     [
      2,
      1.3,
      "zoom_jitter_beat"
     ]
    ],
    "trans": "glitch_blocks",
    "td": 0.35,
    "grade": "punchy",
    "music": "mk_416",
    "titles": [
     [
      0.25,
      6.05,
      "word_highlight_seq",
      "Giá hời quá trời"
     ],
     [
      6.75,
      6.05,
      "heartbeat_text",
      "390K"
     ]
    ],
    "sfx": [
     [
      0.3,
      "mk_2069.mp3"
     ],
     [
      6.5,
      "mk_2069.mp3"
     ]
    ]
   },
   "clip": "style/clips/edit/trap_money.mp4"
  },
  {
   "section": "edit",
   "id": "street_graffiti",
   "name": "Graffiti",
   "desc": "Xé giấy, nhiều màu, xoay vào",
   "tags": [
    "street",
    "vui"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      5,
      2.2,
      "roll_right_push"
     ],
     [
      7,
      2.2,
      "roll_right_push"
     ],
     [
      9,
      2.2,
      "roll_right_push"
     ],
     [
      2,
      2.2,
      "roll_right_push"
     ],
     [
      4,
      2.2,
      "roll_right_push"
     ],
     [
      6,
      2.2,
      "roll_right_push"
     ]
    ],
    "trans": "tear_wipe_right",
    "td": 0.5,
    "grade": "hk_neon",
    "music": "mk_318",
    "titles": [
     [
      0.25,
      6.15,
      "spin_in_2d",
      "Street Knit"
     ],
     [
      6.85,
      6.15,
      "letter_colors",
      "Đủ màu đủ kiểu"
     ]
    ]
   },
   "clip": "style/clips/edit/street_graffiti.mp4"
  },
  {
   "section": "edit",
   "id": "hiphop_basketball",
   "name": "Bóng rổ",
   "desc": "Phập 120 BPM, chữ lướt nghiêng",
   "tags": [
    "hip-hop",
    "thể thao"
   ],
   "dur": 13,
   "params": {
    "shots": [
     [
      8,
      1.3,
      "pulse_120bpm"
     ],
     [
      10,
      1.3,
      "pulse_120bpm"
     ],
     [
      1,
      1.3,
      "pulse_120bpm"
     ],
     [
      3,
      1.3,
      "pulse_120bpm"
     ],
     [
      5,
      1.3,
      "pulse_120bpm"
     ],
     [
      7,
      1.3,
      "pulse_120bpm"
     ],
     [
      9,
      1.3,
      "pulse_120bpm"
     ],
     [
      2,
      1.3,
      "pulse_120bpm"
     ],
     [
      4,
      1.3,
      "pulse_120bpm"
     ],
     [
      6,
      1.3,
      "pulse_120bpm"
     ]
    ],
    "trans": "whip_diag",
    "td": 0.35,
    "grade": "sky_pop",
    "music": "mk_349",
    "titles": [
     [
      0.25,
      6.05,
      "char_skate",
      "ĐẬP RỔ!"
     ],
     [
      6.75,
      6.05,
      "bounce_line",
      "Ghi điểm với túi mới"
     ]
    ]
   },
   "clip": "style/clips/edit/hiphop_basketball.mp4"
  },
  {
   "section": "edit",
   "id": "trap_glitch_red",
   "name": "Trap đỏ",
   "desc": "Duotone cyan–đỏ, tách màu RGB",
   "tags": [
    "trap",
    "tech"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      10,
      2.2,
      "zoom_punch_rotate"
     ],
     [
      1,
      2.2,
      "zoom_punch_rotate"
     ],
     [
      3,
      2.2,
      "zoom_punch_rotate"
     ],
     [
      5,
      2.2,
      "zoom_punch_rotate"
     ],
     [
      7,
      2.2,
      "zoom_punch_rotate"
     ],
     [
      9,
      2.2,
      "zoom_punch_rotate"
     ]
    ],
    "trans": "chroma_split",
    "td": 0.4,
    "grade": "cyan_red_duo",
    "music": "mk_281",
    "titles": [
     [
      0.25,
      6.15,
      "chromatic_settle",
      "RED ALERT"
     ],
     [
      6.85,
      6.15,
      "glitch_slice",
      "Len dày dặn"
     ]
    ],
    "sfxCuts": "syn_glitch.mp3"
   },
   "clip": "style/clips/edit/trap_glitch_red.mp4"
  },
  {
   "section": "edit",
   "id": "hiphop_night_ride",
   "name": "Đêm lượn phố",
   "desc": "Rung xe, đèn đường, neon vẽ nét",
   "tags": [
    "hip-hop",
    "tối"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      4,
      3.3,
      "car_ride"
     ],
     [
      6,
      3.3,
      "car_ride"
     ],
     [
      8,
      3.3,
      "car_ride"
     ],
     [
      10,
      3.3,
      "car_ride"
     ]
    ],
    "trans": "light_leak_red",
    "td": 0.8,
    "grade": "night_sodium",
    "music": "mk_970",
    "titles": [
     [
      0.25,
      6.15,
      "neon_draw",
      "Night Ride"
     ],
     [
      6.85,
      6.15,
      "word_blur_up",
      "Len Midnight lên đèn"
     ]
    ]
   },
   "clip": "style/clips/edit/hiphop_night_ride.mp4"
  },
  {
   "section": "edit",
   "id": "trap_speed",
   "name": "Need for speed",
   "desc": "Lia nhanh, vạch thanh quét, rung xe",
   "tags": [
    "trap",
    "năng lượng"
   ],
   "dur": 13.16,
   "params": {
    "shots": [
     [
      7,
      0.94,
      "car_ride"
     ],
     [
      9,
      0.94,
      "car_ride"
     ],
     [
      2,
      0.94,
      "car_ride"
     ],
     [
      4,
      0.94,
      "car_ride"
     ],
     [
      6,
      0.94,
      "car_ride"
     ],
     [
      8,
      0.94,
      "car_ride"
     ],
     [
      10,
      0.94,
      "car_ride"
     ],
     [
      1,
      0.94,
      "car_ride"
     ],
     [
      3,
      0.94,
      "car_ride"
     ],
     [
      5,
      0.94,
      "car_ride"
     ],
     [
      7,
      0.94,
      "car_ride"
     ],
     [
      9,
      0.94,
      "car_ride"
     ],
     [
      2,
      0.94,
      "car_ride"
     ],
     [
      4,
      0.94,
      "car_ride"
     ]
    ],
    "trans": "bars_right_7",
    "td": 0.35,
    "grade": "heist_cool",
    "music": "mk_369",
    "titles": [
     [
      0.3,
      3.4,
      "char_skate",
      "TĂNG TỐC"
     ]
    ],
    "sfxCuts": "mk_2627.mp3"
   },
   "clip": "style/clips/edit/trap_speed.mp4"
  },
  {
   "section": "edit",
   "id": "trap_head_bang",
   "name": "Head bang",
   "desc": "Nén theo beat, chớp trắng",
   "tags": [
    "trap",
    "beat"
   ],
   "dur": 13,
   "params": {
    "shots": [
     [
      10,
      1.3,
      "squash_beat"
     ],
     [
      1,
      1.3,
      "squash_beat"
     ],
     [
      3,
      1.3,
      "squash_beat"
     ],
     [
      5,
      1.3,
      "squash_beat"
     ],
     [
      7,
      1.3,
      "squash_beat"
     ],
     [
      9,
      1.3,
      "squash_beat"
     ],
     [
      2,
      1.3,
      "squash_beat"
     ],
     [
      4,
      1.3,
      "squash_beat"
     ],
     [
      6,
      1.3,
      "squash_beat"
     ],
     [
      8,
      1.3,
      "squash_beat"
     ]
    ],
    "trans": "flash_quick",
    "td": 0.3,
    "grade": "punchy",
    "music": "mk_357",
    "titles": [
     [
      0.3,
      3.4,
      "word_cycle",
      "Đan – Móc – Xong – Chất"
     ]
    ]
   },
   "clip": "style/clips/edit/trap_head_bang.mp4"
  },
  {
   "section": "edit",
   "id": "funk_disco_ball",
   "name": "Disco",
   "desc": "Bokeh loé, hồng tím, ký tự nhiều màu",
   "tags": [
    "funk",
    "vui"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      6,
      2.2,
      "pulse_120bpm"
     ],
     [
      8,
      2.2,
      "pulse_120bpm"
     ],
     [
      10,
      2.2,
      "pulse_120bpm"
     ],
     [
      1,
      2.2,
      "pulse_120bpm"
     ],
     [
      3,
      2.2,
      "pulse_120bpm"
     ],
     [
      5,
      2.2,
      "pulse_120bpm"
     ]
    ],
    "trans": "bokeh_flash",
    "td": 0.6,
    "grade": "berry",
    "music": "mk_935",
    "titles": [
     [
      0.25,
      6.15,
      "letter_colors",
      "Disco Knit"
     ],
     [
      6.85,
      6.15,
      "hue_chars",
      "Lấp lánh cả đêm"
     ]
    ]
   },
   "clip": "style/clips/edit/funk_disco_ball.mp4"
  },
  {
   "section": "edit",
   "id": "funk_groove_walk",
   "name": "Groove đi dạo",
   "desc": "Nhấp nhô bước chân, trượt nghiêng",
   "tags": [
    "funk",
    "vlog"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      2,
      3.3,
      "drift_bob"
     ],
     [
      4,
      3.3,
      "drift_bob"
     ],
     [
      6,
      3.3,
      "drift_bob"
     ],
     [
      8,
      3.3,
      "drift_bob"
     ]
    ],
    "trans": "tilt_slide",
    "td": 0.5,
    "grade": "kodak_gold",
    "music": "mk_872",
    "titles": [
     [
      0.25,
      6.15,
      "words_alternate",
      "Groovy từng bước"
     ],
     [
      6.85,
      6.15,
      "sticker_slap",
      "Funky!"
     ]
    ]
   },
   "clip": "style/clips/edit/funk_groove_walk.mp4"
  },
  {
   "section": "edit",
   "id": "funk_70s_split",
   "name": "Funk 70s",
   "desc": "Rèm sóng, bóng retro, màu Ultramax",
   "tags": [
    "funk",
    "retro"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      1,
      3.3,
      "boat_rock"
     ],
     [
      3,
      3.3,
      "boat_rock"
     ],
     [
      5,
      3.3,
      "boat_rock"
     ],
     [
      7,
      3.3,
      "boat_rock"
     ]
    ],
    "trans": "curtain_wave",
    "td": 0.8,
    "grade": "ultramax",
    "music": "mk_1140",
    "titles": [
     [
      0.25,
      6.15,
      "extrude_grow",
      "FUNKY"
     ],
     [
      6.85,
      6.15,
      "squash_bounce",
      "Since 1970"
     ]
    ],
    "layout": [
     "grain"
    ]
   },
   "clip": "style/clips/edit/funk_70s_split.mp4"
  },
  {
   "section": "edit",
   "id": "funk_triplets",
   "name": "Ba nhịp funk",
   "desc": "3 nấc zoom, tô nền từng từ",
   "tags": [
    "funk",
    "beat"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      8,
      1.2,
      "triple_step_in"
     ],
     [
      10,
      1.2,
      "triple_step_in"
     ],
     [
      1,
      3.6,
      "triple_step_in"
     ],
     [
      3,
      1.2,
      "triple_step_in"
     ],
     [
      5,
      1.2,
      "triple_step_in"
     ],
     [
      7,
      3.6,
      "triple_step_in"
     ],
     [
      9,
      1.2,
      "triple_step_in"
     ]
    ],
    "trans": "cut",
    "td": 0.5,
    "grade": "warm_contrast",
    "music": "mk_1141",
    "titles": [
     [
      0.3,
      3.4,
      "word_highlight_seq",
      "Một hai ba đan"
     ]
    ]
   },
   "clip": "style/clips/edit/funk_triplets.mp4"
  },
  {
   "section": "edit",
   "id": "funk_gin_bar",
   "name": "Quầy bar",
   "desc": "Màu mocha, lấy nét từng ký tự, chậm",
   "tags": [
    "funk",
    "sang"
   ],
   "dur": 11.7,
   "params": {
    "shots": [
     [
      7,
      3.9,
      "drift_circle"
     ],
     [
      9,
      3.9,
      "drift_circle"
     ],
     [
      2,
      3.9,
      "drift_circle"
     ]
    ],
    "trans": "glow_dissolve",
    "td": 0.8,
    "grade": "mocha",
    "music": "mk_868",
    "titles": [
     [
      0.3,
      3.4,
      "char_blur",
      "Dry Gin Edition"
     ]
    ]
   },
   "clip": "style/clips/edit/funk_gin_bar.mp4"
  },
  {
   "section": "edit",
   "id": "funk_2001",
   "name": "Năm 2001",
   "desc": "Y2K digicam, ô vuông ngẫu nhiên",
   "tags": [
    "funk",
    "y2k"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      4,
      2.2,
      "stutter_steps"
     ],
     [
      6,
      2.2,
      "stutter_steps"
     ],
     [
      8,
      2.2,
      "stutter_steps"
     ],
     [
      10,
      2.2,
      "stutter_steps"
     ],
     [
      1,
      2.2,
      "stutter_steps"
     ],
     [
      3,
      2.2,
      "stutter_steps"
     ]
    ],
    "trans": "pixel_blocks",
    "td": 0.6,
    "grade": "y2k_digicam",
    "music": "mk_860",
    "titles": [
     [
      0.25,
      6.15,
      "split_flap",
      "Y2K · 2001"
     ],
     [
      6.85,
      6.15,
      "pop_stroke",
      "Retro chất"
     ]
    ]
   },
   "clip": "style/clips/edit/funk_2001.mp4"
  },
  {
   "section": "edit",
   "id": "funk_midnight",
   "name": "Funk nửa đêm",
   "desc": "Đêm xanh, rò sáng lạnh, trôi",
   "tags": [
    "funk",
    "tối"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      7,
      3.3,
      "dream_drift_blur"
     ],
     [
      9,
      3.3,
      "dream_drift_blur"
     ],
     [
      2,
      3.3,
      "dream_drift_blur"
     ],
     [
      4,
      3.3,
      "dream_drift_blur"
     ]
    ],
    "trans": "light_leak_cool",
    "td": 0.8,
    "grade": "midnight_blue",
    "music": "mk_1147",
    "titles": [
     [
      0.3,
      3.4,
      "gradient_shine_chars",
      "Midnight Funk"
     ]
    ]
   },
   "clip": "style/clips/edit/funk_midnight.mp4"
  },
  {
   "section": "edit",
   "id": "disco_life_dream",
   "name": "Life is a dream",
   "desc": "Kẹo bông pastel, bong bóng sáng, trôi",
   "tags": [
    "pop",
    "aesthetic"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      6,
      3.3,
      "drift_figure8"
     ],
     [
      8,
      3.3,
      "drift_figure8"
     ],
     [
      10,
      3.3,
      "drift_figure8"
     ],
     [
      1,
      3.3,
      "drift_figure8"
     ]
    ],
    "trans": "bokeh_flash",
    "td": 0.8,
    "grade": "cotton_candy",
    "music": "mk_837",
    "titles": [
     [
      0.25,
      6.15,
      "char_wave_in",
      "Mộng mơ một chút"
     ],
     [
      6.85,
      6.15,
      "pill_expand",
      "Len Pastel"
     ]
    ]
   },
   "clip": "style/clips/edit/disco_life_dream.mp4"
  },
  {
   "section": "edit",
   "id": "house_fest",
   "name": "Lễ hội house",
   "desc": "Phập kick–snare, quét tia sáng, chớp",
   "tags": [
    "house",
    "beat"
   ],
   "dur": 13,
   "params": {
    "shots": [
     [
      6,
      1.3,
      "kick_snare"
     ],
     [
      8,
      1.3,
      "kick_snare"
     ],
     [
      10,
      1.3,
      "kick_snare"
     ],
     [
      1,
      1.3,
      "kick_snare"
     ],
     [
      3,
      1.3,
      "kick_snare"
     ],
     [
      5,
      1.3,
      "kick_snare"
     ],
     [
      7,
      1.3,
      "kick_snare"
     ],
     [
      9,
      1.3,
      "kick_snare"
     ],
     [
      2,
      1.3,
      "kick_snare"
     ],
     [
      4,
      1.3,
      "kick_snare"
     ]
    ],
    "trans": "scanline_wipe",
    "td": 0.4,
    "grade": "drive_neon",
    "music": "mk_113",
    "titles": [
     [
      0.25,
      6.05,
      "word_stretch",
      "HOUSE FEST"
     ],
     [
      6.75,
      6.05,
      "vertical_ticker",
      "Đan Móc Xong"
     ]
    ]
   },
   "clip": "style/clips/edit/house_fest.mp4"
  },
  {
   "section": "edit",
   "id": "house_gear",
   "name": "Bánh răng",
   "desc": "12 thanh quét, phập đôi, chrome",
   "tags": [
    "house",
    "tech"
   ],
   "dur": 13,
   "params": {
    "shots": [
     [
      8,
      1.3,
      "double_pulse"
     ],
     [
      10,
      1.3,
      "double_pulse"
     ],
     [
      1,
      1.3,
      "double_pulse"
     ],
     [
      3,
      1.3,
      "double_pulse"
     ],
     [
      5,
      1.3,
      "double_pulse"
     ],
     [
      7,
      1.3,
      "double_pulse"
     ],
     [
      9,
      1.3,
      "double_pulse"
     ],
     [
      2,
      1.3,
      "double_pulse"
     ],
     [
      4,
      1.3,
      "double_pulse"
     ],
     [
      6,
      1.3,
      "double_pulse"
     ]
    ],
    "trans": "bars_down_12",
    "td": 0.5,
    "grade": "chrome_cool",
    "music": "mk_180",
    "titles": [
     [
      0.3,
      3.4,
      "tunnel_in",
      "GEAR UP"
     ]
    ],
    "sfxCuts": "mk_2857.mp3"
   },
   "clip": "style/clips/edit/house_gear.mp4"
  },
  {
   "section": "edit",
   "id": "house_lets_move",
   "name": "Let's move",
   "desc": "Chồng thẻ app, zoom dây thun",
   "tags": [
    "house",
    "năng lượng"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      6,
      2.2,
      "zoom_bounce_elastic"
     ],
     [
      8,
      2.2,
      "zoom_bounce_elastic"
     ],
     [
      10,
      2.2,
      "zoom_bounce_elastic"
     ],
     [
      1,
      2.2,
      "zoom_bounce_elastic"
     ],
     [
      3,
      2.2,
      "zoom_bounce_elastic"
     ],
     [
      5,
      2.2,
      "zoom_bounce_elastic"
     ]
    ],
    "trans": "slide_stack_up",
    "td": 0.6,
    "grade": "vibrant_pop",
    "music": "mk_836",
    "titles": [
     [
      0.25,
      6.15,
      "word_fall",
      "Chuyển động thôi!"
     ],
     [
      6.85,
      6.15,
      "box_outline_draw",
      "Túi mới"
     ]
    ]
   },
   "clip": "style/clips/edit/house_lets_move.mp4"
  },
  {
   "section": "edit",
   "id": "techno_minimal",
   "name": "Techno tối giản",
   "desc": "Đơn sắc xanh, 4 nấc zoom, chữ mono",
   "tags": [
    "techno",
    "tối giản"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      10,
      3.3,
      "step_in_4"
     ],
     [
      1,
      3.3,
      "step_in_4"
     ],
     [
      3,
      3.3,
      "step_in_4"
     ],
     [
      5,
      3.3,
      "step_in_4"
     ]
    ],
    "trans": "tiles_vertical_12",
    "td": 0.6,
    "grade": "mono_blue",
    "music": "mk_162",
    "titles": [
     [
      0.25,
      6.15,
      "char_flip_x",
      "MINIMAL"
     ],
     [
      6.85,
      6.15,
      "box_outline_draw",
      "0.2 MM"
     ]
    ]
   },
   "clip": "style/clips/edit/techno_minimal.mp4"
  },
  {
   "section": "edit",
   "id": "techno_fest",
   "name": "Techno fest",
   "desc": "Strobe, zoom chớp sáng, tách màu",
   "tags": [
    "techno",
    "mạnh"
   ],
   "dur": 13.16,
   "params": {
    "shots": [
     [
      1,
      0.94,
      "strobe_zoom"
     ],
     [
      3,
      0.94,
      "strobe_zoom"
     ],
     [
      5,
      0.94,
      "strobe_zoom"
     ],
     [
      7,
      0.94,
      "strobe_zoom"
     ],
     [
      9,
      0.94,
      "strobe_zoom"
     ],
     [
      2,
      0.94,
      "strobe_zoom"
     ],
     [
      4,
      0.94,
      "strobe_zoom"
     ],
     [
      6,
      0.94,
      "strobe_zoom"
     ],
     [
      8,
      0.94,
      "strobe_zoom"
     ],
     [
      10,
      0.94,
      "strobe_zoom"
     ],
     [
      1,
      0.94,
      "strobe_zoom"
     ],
     [
      3,
      0.94,
      "strobe_zoom"
     ],
     [
      5,
      0.94,
      "strobe_zoom"
     ],
     [
      7,
      0.94,
      "strobe_zoom"
     ]
    ],
    "trans": "strobe",
    "td": 0.3,
    "grade": "cyberpunk",
    "music": "mk_124",
    "titles": [
     [
      0.3,
      3.4,
      "chromatic_settle",
      "TECHNO"
     ]
    ]
   },
   "clip": "style/clips/edit/techno_fest.mp4"
  },
  {
   "section": "edit",
   "id": "edm_golden_storm",
   "name": "Bão vàng",
   "desc": "Champagne, bung lấp lánh, crash zoom",
   "tags": [
    "edm",
    "sang"
   ],
   "dur": 13.7,
   "params": {
    "shots": [
     [
      8,
      3,
      "crash_zoom_mid"
     ],
     [
      10,
      2.4,
      "crash_zoom_mid"
     ],
     [
      1,
      1.9,
      "crash_zoom_mid"
     ],
     [
      3,
      1.5,
      "crash_zoom_mid"
     ],
     [
      5,
      1.2,
      "crash_zoom_mid"
     ],
     [
      7,
      1,
      "crash_zoom_mid"
     ],
     [
      9,
      0.8,
      "crash_zoom_mid"
     ],
     [
      2,
      0.7,
      "crash_zoom_mid"
     ],
     [
      4,
      0.6,
      "crash_zoom_mid"
     ],
     [
      6,
      0.6,
      "crash_zoom_mid"
     ]
    ],
    "trans": "sparkle_burst",
    "td": 0.5,
    "grade": "champagne",
    "music": "mk_470",
    "titles": [
     [
      0.25,
      6.4,
      "char_from_center",
      "GOLDEN"
     ],
     [
      7.1,
      6.4,
      "gradient_shine_chars",
      "TuNnD Handmade"
     ]
    ]
   },
   "clip": "style/clips/edit/edm_golden_storm.mp4"
  },
  {
   "section": "edit",
   "id": "edm_infected",
   "name": "Trance tốc độ",
   "desc": "Xoay nhoè, holographic, phập",
   "tags": [
    "edm",
    "trance"
   ],
   "dur": 13.16,
   "params": {
    "shots": [
     [
      10,
      0.94,
      "beat_pulse_fast"
     ],
     [
      1,
      0.94,
      "beat_pulse_fast"
     ],
     [
      3,
      0.94,
      "beat_pulse_fast"
     ],
     [
      5,
      0.94,
      "beat_pulse_fast"
     ],
     [
      7,
      0.94,
      "beat_pulse_fast"
     ],
     [
      9,
      0.94,
      "beat_pulse_fast"
     ],
     [
      2,
      0.94,
      "beat_pulse_fast"
     ],
     [
      4,
      0.94,
      "beat_pulse_fast"
     ],
     [
      6,
      0.94,
      "beat_pulse_fast"
     ],
     [
      8,
      0.94,
      "beat_pulse_fast"
     ],
     [
      10,
      0.94,
      "beat_pulse_fast"
     ],
     [
      1,
      0.94,
      "beat_pulse_fast"
     ],
     [
      3,
      0.94,
      "beat_pulse_fast"
     ],
     [
      5,
      0.94,
      "beat_pulse_fast"
     ]
    ],
    "trans": "spin_blur_cw",
    "td": 0.4,
    "grade": "holo",
    "music": "mk_157",
    "titles": [
     [
      0.3,
      3.4,
      "hue_chars",
      "TRANCE MODE"
     ]
    ]
   },
   "clip": "style/clips/edit/edm_infected.mp4"
  },
  {
   "section": "edit",
   "id": "edm_higher",
   "name": "Lên cao hơn",
   "desc": "Cẩu lên, rò sáng cầu vồng",
   "tags": [
    "edm",
    "truyền cảm hứng"
   ],
   "dur": 13.7,
   "params": {
    "shots": [
     [
      4,
      3,
      "crane_up"
     ],
     [
      6,
      2.4,
      "crane_up"
     ],
     [
      8,
      1.9,
      "crane_up"
     ],
     [
      10,
      1.5,
      "crane_up"
     ],
     [
      1,
      1.2,
      "crane_up"
     ],
     [
      3,
      1,
      "crane_up"
     ],
     [
      5,
      0.8,
      "crane_up"
     ],
     [
      7,
      0.7,
      "crane_up"
     ],
     [
      9,
      0.6,
      "crane_up"
     ],
     [
      2,
      0.6,
      "crane_up"
     ]
    ],
    "trans": "light_leak_rainbow",
    "td": 0.6,
    "grade": "anime_bright",
    "music": "mk_1012",
    "titles": [
     [
      0.25,
      6.4,
      "plane_rise",
      "Take it higher"
     ],
     [
      7.1,
      6.4,
      "word_zoom_through",
      "TUNND"
     ]
    ]
   },
   "clip": "style/clips/edit/edm_higher.mp4"
  },
  {
   "section": "edit",
   "id": "edm_a_game",
   "name": "Game on",
   "desc": "Âm game, ô vuông, chữ LED",
   "tags": [
    "edm",
    "game"
   ],
   "dur": 13,
   "params": {
    "shots": [
     [
      6,
      1.3,
      "zoom_jitter_beat"
     ],
     [
      8,
      1.3,
      "zoom_jitter_beat"
     ],
     [
      10,
      1.3,
      "zoom_jitter_beat"
     ],
     [
      1,
      1.3,
      "zoom_jitter_beat"
     ],
     [
      3,
      1.3,
      "zoom_jitter_beat"
     ],
     [
      5,
      1.3,
      "zoom_jitter_beat"
     ],
     [
      7,
      1.3,
      "zoom_jitter_beat"
     ],
     [
      9,
      1.3,
      "zoom_jitter_beat"
     ],
     [
      2,
      1.3,
      "zoom_jitter_beat"
     ],
     [
      4,
      1.3,
      "zoom_jitter_beat"
     ]
    ],
    "trans": "pixel_blocks",
    "td": 0.5,
    "grade": "ice_tech",
    "music": "mk_777",
    "titles": [
     [
      0.25,
      6.05,
      "char_flip_x",
      "LEVEL UP"
     ],
     [
      6.75,
      6.05,
      "sticker_slap",
      "+1 Túi len"
     ]
    ],
    "sfx": [
     [
      0.4,
      "mk_2059.mp3"
     ]
    ]
   },
   "clip": "style/clips/edit/edm_a_game.mp4"
  },
  {
   "section": "edit",
   "id": "house_tech_vibes",
   "name": "Tech house",
   "desc": "Xanh thép, đẩy + lia, nhãn xanh",
   "tags": [
    "house",
    "tech"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      2,
      3.3,
      "push_pan_left"
     ],
     [
      4,
      3.3,
      "push_pan_right"
     ],
     [
      6,
      3.3,
      "push_pan_left"
     ],
     [
      8,
      3.3,
      "push_pan_right"
     ]
    ],
    "trans": "push_scale",
    "td": 0.5,
    "grade": "tech_clean",
    "music": "mk_130",
    "titles": [
     [
      0.25,
      6.15,
      "char_slide_left",
      "Tech House Knit"
     ],
     [
      6.85,
      6.15,
      "word_box_cascade",
      "Mỏng · nhẹ · bền"
     ]
    ]
   },
   "clip": "style/clips/edit/house_tech_vibes.mp4"
  },
  {
   "section": "edit",
   "id": "trance_morning",
   "name": "Trance buổi sáng",
   "desc": "Sương sớm, quét mềm góc, trôi",
   "tags": [
    "trance",
    "nhẹ"
   ],
   "dur": 11.7,
   "params": {
    "shots": [
     [
      9,
      3.9,
      "drift_wander"
     ],
     [
      2,
      3.9,
      "drift_wander"
     ],
     [
      4,
      3.9,
      "drift_wander"
     ]
    ],
    "trans": "wipe_soft_60",
    "td": 0.8,
    "grade": "morning_mist",
    "music": "mk_123",
    "titles": [
     [
      0.3,
      3.4,
      "char_fade",
      "sáng nay đan len"
     ]
    ]
   },
   "clip": "style/clips/edit/trance_morning.mp4"
  },
  {
   "section": "edit",
   "id": "edm_courage",
   "name": "Can đảm",
   "desc": "Rò sáng đỏ, đẩy tăng tốc, khối 3D",
   "tags": [
    "edm",
    "kịch tính"
   ],
   "dur": 13.7,
   "params": {
    "shots": [
     [
      6,
      3,
      "push_in_ease_in"
     ],
     [
      8,
      2.4,
      "push_in_ease_in"
     ],
     [
      10,
      1.9,
      "push_in_ease_in"
     ],
     [
      1,
      1.5,
      "push_in_ease_in"
     ],
     [
      3,
      1.2,
      "push_in_ease_in"
     ],
     [
      5,
      1,
      "push_in_ease_in"
     ],
     [
      7,
      0.8,
      "push_in_ease_in"
     ],
     [
      9,
      0.7,
      "push_in_ease_in"
     ],
     [
      2,
      0.6,
      "push_in_ease_in"
     ],
     [
      4,
      0.6,
      "push_in_ease_in"
     ]
    ],
    "trans": "zoom_blur_swap",
    "td": 0.5,
    "grade": "kodak_vision",
    "music": "mk_468",
    "titles": [
     [
      0.25,
      6.4,
      "shadow_lift",
      "Dám khác biệt"
     ],
     [
      7.1,
      6.4,
      "extrude_grow",
      "TUNND"
     ]
    ]
   },
   "clip": "style/clips/edit/edm_courage.mp4"
  },
  {
   "section": "edit",
   "id": "jazz_late_night",
   "name": "Jazz khuya",
   "desc": "Ánh nến, script vàng, dissolve dài",
   "tags": [
    "jazz",
    "luxury"
   ],
   "dur": 11.1,
   "params": {
    "shots": [
     [
      6,
      3.7,
      "orbit_slow"
     ],
     [
      8,
      3.7,
      "orbit_slow"
     ],
     [
      10,
      3.7,
      "orbit_slow"
     ]
    ],
    "trans": "glow_dissolve",
    "td": 1,
    "grade": "candlelight",
    "music": "mk_752",
    "titles": [
     [
      0.25,
      5.1,
      "char_blur",
      "Late night jazz"
     ],
     [
      5.8,
      5.1,
      "mirror_reflect",
      "TuNnD Atelier"
     ]
    ]
   },
   "clip": "style/clips/edit/jazz_late_night.mp4"
  },
  {
   "section": "edit",
   "id": "jazz_latin",
   "name": "Latin lovers",
   "desc": "Hoàng hôn tím, rèm sóng, đung đưa",
   "tags": [
    "jazz",
    "ấm"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      8,
      3.3,
      "drift_sway"
     ],
     [
      10,
      3.3,
      "drift_sway"
     ],
     [
      1,
      3.3,
      "drift_sway"
     ],
     [
      3,
      3.3,
      "drift_sway"
     ]
    ],
    "trans": "curtain_wave",
    "td": 0.8,
    "grade": "dusk_purple",
    "music": "mk_39",
    "titles": [
     [
      0.25,
      6.15,
      "word_blur_up",
      "Một chút lãng mạn"
     ],
     [
      6.85,
      6.15,
      "gradient_shine_chars",
      "Len Rose Gold"
     ]
    ]
   },
   "clip": "style/clips/edit/jazz_latin.mp4"
  },
  {
   "section": "edit",
   "id": "jazz_upbeat",
   "name": "Jazz vui",
   "desc": "Kem sữa, ký tự lò xo, quét sóng",
   "tags": [
    "jazz",
    "vui"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      7,
      2.2,
      "zoom_bounce_elastic"
     ],
     [
      9,
      2.2,
      "zoom_bounce_elastic"
     ],
     [
      2,
      2.2,
      "zoom_bounce_elastic"
     ],
     [
      4,
      2.2,
      "zoom_bounce_elastic"
     ],
     [
      6,
      2.2,
      "zoom_bounce_elastic"
     ],
     [
      8,
      2.2,
      "zoom_bounce_elastic"
     ]
    ],
    "trans": "wave_wipe_right",
    "td": 0.6,
    "grade": "creamy",
    "music": "mk_644",
    "titles": [
     [
      0.25,
      6.15,
      "char_spring_pop",
      "Vui như jazz"
     ],
     [
      6.85,
      6.15,
      "squash_bounce",
      "Đeo là mê"
     ]
    ]
   },
   "clip": "style/clips/edit/jazz_upbeat.mp4"
  },
  {
   "section": "edit",
   "id": "lounge_new_york",
   "name": "New York",
   "desc": "Đêm thành phố, dolly ngang, chữ phản chiếu",
   "tags": [
    "lounge",
    "sang"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      7,
      3.3,
      "dolly_side"
     ],
     [
      9,
      3.3,
      "dolly_side"
     ],
     [
      2,
      3.3,
      "dolly_side"
     ],
     [
      4,
      3.3,
      "dolly_side"
     ]
    ],
    "trans": "band_diagonal",
    "td": 0.6,
    "grade": "twilight",
    "music": "mk_427",
    "titles": [
     [
      0.25,
      6.15,
      "mirror_reflect",
      "New York Edition"
     ],
     [
      6.85,
      6.15,
      "char_from_center",
      "MIDNIGHT"
     ]
    ]
   },
   "clip": "style/clips/edit/lounge_new_york.mp4"
  },
  {
   "section": "edit",
   "id": "lounge_winter",
   "name": "Gió đông",
   "desc": "Đông băng, mất nét giữa cảnh",
   "tags": [
    "lounge",
    "lạnh"
   ],
   "dur": 11.7,
   "params": {
    "shots": [
     [
      1,
      3.9,
      "rack_focus_mid"
     ],
     [
      3,
      3.9,
      "rack_focus_mid"
     ],
     [
      5,
      3.9,
      "rack_focus_mid"
     ]
    ],
    "trans": "blur_heavy",
    "td": 0.8,
    "grade": "winter_frost",
    "music": "mk_502",
    "titles": [
     [
      0.3,
      3.4,
      "smoke_in",
      "Mùa đông ấm áp"
     ]
    ]
   },
   "clip": "style/clips/edit/lounge_winter.mp4"
  },
  {
   "section": "edit",
   "id": "lounge_bar",
   "name": "Quầy bar vắng",
   "desc": "Noir xanh, thu vào chấm, chữ khói",
   "tags": [
    "lounge",
    "bw"
   ],
   "dur": 11.4,
   "params": {
    "shots": [
     [
      9,
      3.8,
      "push_in_s_curve"
     ],
     [
      2,
      3.8,
      "push_in_s_curve"
     ],
     [
      4,
      3.8,
      "push_in_s_curve"
     ]
    ],
    "trans": "zoom_into_dot",
    "td": 0.9,
    "grade": "nordic_noir",
    "music": "mk_518",
    "titles": [
     [
      0.3,
      3.4,
      "smoke_in",
      "Một mình với cuộn len"
     ]
    ]
   },
   "clip": "style/clips/edit/lounge_bar.mp4"
  },
  {
   "section": "edit",
   "id": "lux_pearl",
   "name": "Ngọc trai",
   "desc": "Ngọc trai, mở bầu dục, chữ phát sáng",
   "tags": [
    "luxury",
    "sáng"
   ],
   "dur": 11.4,
   "params": {
    "shots": [
     [
      5,
      3.8,
      "soft_glow_push"
     ],
     [
      7,
      3.8,
      "soft_glow_push"
     ],
     [
      9,
      3.8,
      "soft_glow_push"
     ]
    ],
    "trans": "iris_oval_v",
    "td": 0.9,
    "grade": "pearl",
    "music": "mk_234",
    "titles": [
     [
      0.25,
      5.25,
      "char_blur",
      "Pearl White"
     ],
     [
      5.95,
      5.25,
      "char_fade",
      "Tinh khôi"
     ]
    ]
   },
   "clip": "style/clips/edit/lux_pearl.mp4"
  },
  {
   "section": "edit",
   "id": "lux_obsidian",
   "name": "Obsidian",
   "desc": "Đen sâu, cửa chớp, serif kem",
   "tags": [
    "luxury",
    "tối"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      3,
      3.3,
      "pan_3d_left"
     ],
     [
      5,
      3.3,
      "pan_3d_left"
     ],
     [
      7,
      3.3,
      "pan_3d_left"
     ],
     [
      9,
      3.3,
      "pan_3d_left"
     ]
    ],
    "trans": "shutter_close",
    "td": 0.6,
    "grade": "obsidian",
    "music": "mk_752",
    "titles": [
     [
      0.25,
      6.15,
      "char_from_center",
      "OBSIDIAN"
     ],
     [
      6.85,
      6.15,
      "split_halves",
      "Black Edition"
     ]
    ]
   },
   "clip": "style/clips/edit/lux_obsidian.mp4"
  },
  {
   "section": "edit",
   "id": "lux_champagne_toast",
   "name": "Nâng ly",
   "desc": "Champagne, bokeh, quay quanh",
   "tags": [
    "luxury",
    "ấm"
   ],
   "dur": 11.4,
   "params": {
    "shots": [
     [
      5,
      3.8,
      "orbit_tilt"
     ],
     [
      7,
      3.8,
      "orbit_tilt"
     ],
     [
      9,
      3.8,
      "orbit_tilt"
     ]
    ],
    "trans": "bokeh_flash",
    "td": 0.9,
    "grade": "champagne",
    "music": "mk_526",
    "titles": [
     [
      0.3,
      3.4,
      "gradient_shine_chars",
      "Cheers to new bag"
     ]
    ]
   },
   "clip": "style/clips/edit/lux_champagne_toast.mp4"
  },
  {
   "section": "edit",
   "id": "lux_sapphire",
   "name": "Sapphire",
   "desc": "Xanh sapphire, lật cửa 3D, lia 3D",
   "tags": [
    "luxury",
    "tech"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      1,
      3.3,
      "pan_3d_right"
     ],
     [
      3,
      3.3,
      "pan_3d_right"
     ],
     [
      5,
      3.3,
      "pan_3d_right"
     ],
     [
      7,
      3.3,
      "pan_3d_right"
     ]
    ],
    "trans": "swap_3d",
    "td": 0.7,
    "grade": "sapphire",
    "music": "mk_493",
    "titles": [
     [
      0.25,
      6.15,
      "char_flip_x",
      "SAPPHIRE"
     ],
     [
      6.85,
      6.15,
      "word_blur_up",
      "Bộ sưu tập đá quý"
     ]
    ]
   },
   "clip": "style/clips/edit/lux_sapphire.mp4"
  },
  {
   "section": "edit",
   "id": "rock_power",
   "name": "Rock mạnh",
   "desc": "Đấm, rung dư chấn, chữ khối",
   "tags": [
    "rock",
    "mạnh"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      7,
      2.2,
      "aftershock"
     ],
     [
      9,
      2.2,
      "aftershock"
     ],
     [
      2,
      2.2,
      "aftershock"
     ],
     [
      4,
      2.2,
      "aftershock"
     ],
     [
      6,
      2.2,
      "aftershock"
     ],
     [
      8,
      2.2,
      "aftershock"
     ]
    ],
    "trans": "shake_whip",
    "td": 0.4,
    "grade": "war_desat",
    "music": "mk_47",
    "titles": [
     [
      0.25,
      6.15,
      "extrude_grow",
      "ROCK SOLID"
     ],
     [
      6.85,
      6.15,
      "glitch_slice",
      "Bền như đá"
     ]
    ],
    "sfx": [
     [
      0.2,
      "mk_2155.mp3"
     ]
    ]
   },
   "clip": "style/clips/edit/rock_power.mp4"
  },
  {
   "section": "edit",
   "id": "rock_road",
   "name": "Đường dài",
   "desc": "Cẩu xuống, Kodak Vision, chữ mặt phẳng",
   "tags": [
    "rock",
    "kể chuyện"
   ],
   "dur": 11.7,
   "params": {
    "shots": [
     [
      8,
      3.9,
      "crane_down"
     ],
     [
      10,
      3.9,
      "crane_down"
     ],
     [
      1,
      3.9,
      "crane_down"
     ]
    ],
    "trans": "dip_navy",
    "td": 0.8,
    "grade": "kodak_vision",
    "music": "mk_52",
    "titles": [
     [
      0.25,
      5.4,
      "plane_rise",
      "The long road"
     ],
     [
      6.1,
      5.4,
      "word_blur_up",
      "Túi len đi cùng bạn"
     ]
    ]
   },
   "clip": "style/clips/edit/rock_road.mp4"
  },
  {
   "section": "edit",
   "id": "rock_proud",
   "name": "Tự hào",
   "desc": "Rò sáng ấm, đẩy + lia lên",
   "tags": [
    "rock",
    "truyền cảm hứng"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      1,
      3.3,
      "push_pan_up"
     ],
     [
      3,
      3.3,
      "push_pan_up"
     ],
     [
      5,
      3.3,
      "push_pan_up"
     ],
     [
      7,
      3.3,
      "push_pan_up"
     ]
    ],
    "trans": "light_leak_red",
    "td": 0.8,
    "grade": "summer_film",
    "music": "mk_1117",
    "titles": [
     [
      0.25,
      6.15,
      "shadow_lift",
      "Proud of you"
     ],
     [
      6.85,
      6.15,
      "word_box_cascade",
      "Tự tay đan len"
     ]
    ]
   },
   "clip": "style/clips/edit/rock_proud.mp4"
  },
  {
   "section": "edit",
   "id": "sports_highlight",
   "name": "Highlight thể thao",
   "desc": "Lia chéo, rung giật đầu cảnh, chữ lướt",
   "tags": [
    "thể thao",
    "năng lượng"
   ],
   "dur": 13,
   "params": {
    "shots": [
     [
      1,
      1.3,
      "jolt_start"
     ],
     [
      3,
      1.3,
      "jolt_start"
     ],
     [
      5,
      1.3,
      "jolt_start"
     ],
     [
      7,
      1.3,
      "jolt_start"
     ],
     [
      9,
      1.3,
      "jolt_start"
     ],
     [
      2,
      1.3,
      "jolt_start"
     ],
     [
      4,
      1.3,
      "jolt_start"
     ],
     [
      6,
      1.3,
      "jolt_start"
     ],
     [
      8,
      1.3,
      "jolt_start"
     ],
     [
      10,
      1.3,
      "jolt_start"
     ]
    ],
    "trans": "whip_diag",
    "td": 0.35,
    "grade": "punchy",
    "music": "mk_51",
    "titles": [
     [
      0.25,
      6.05,
      "char_skate",
      "HIGHLIGHT"
     ],
     [
      6.75,
      6.05,
      "word_stretch",
      "Tốc độ – Bền bỉ"
     ]
    ],
    "sfxCuts": "mk_2627.mp3"
   },
   "clip": "style/clips/edit/sports_highlight.mp4"
  },
  {
   "section": "edit",
   "id": "sports_ko",
   "name": "Knock out",
   "desc": "Đấm, crash zoom 2 lần, chớp",
   "tags": [
    "thể thao",
    "mạnh"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      4,
      2.2,
      "double_crash"
     ],
     [
      6,
      2.2,
      "double_crash"
     ],
     [
      8,
      2.2,
      "double_crash"
     ],
     [
      10,
      2.2,
      "double_crash"
     ],
     [
      1,
      2.2,
      "double_crash"
     ],
     [
      3,
      2.2,
      "double_crash"
     ]
    ],
    "trans": "flash_quick",
    "td": 0.3,
    "grade": "bleach_bypass",
    "music": "mk_1068",
    "titles": [
     [
      0.25,
      6.15,
      "word_zoom_through",
      "K.O.!"
     ],
     [
      6.85,
      6.15,
      "heartbeat_text",
      "Trầy xước bị hạ gục"
     ]
    ],
    "sfx": [
     [
      2.1,
      "mk_2155.mp3"
     ],
     [
      4.3,
      "mk_2155.mp3"
     ]
    ]
   },
   "clip": "style/clips/edit/sports_ko.mp4"
  },
  {
   "section": "edit",
   "id": "sports_carry_on",
   "name": "Bền bỉ",
   "desc": "Ray dolly, thép, nhãn xanh",
   "tags": [
    "thể thao",
    "kể chuyện"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      10,
      3.3,
      "dolly_side"
     ],
     [
      1,
      3.3,
      "dolly_side"
     ],
     [
      3,
      3.3,
      "dolly_side"
     ],
     [
      5,
      3.3,
      "dolly_side"
     ]
    ],
    "trans": "push_scale",
    "td": 0.5,
    "grade": "thriller_steel",
    "music": "mk_1091",
    "titles": [
     [
      0.25,
      6.15,
      "char_slide_left",
      "Không bỏ cuộc"
     ],
     [
      6.85,
      6.15,
      "word_box_cascade",
      "Dùng bền cả năm"
     ]
    ]
   },
   "clip": "style/clips/edit/sports_carry_on.mp4"
  },
  {
   "section": "edit",
   "id": "sports_games",
   "name": "Thế vận",
   "desc": "Breakbeat, 7 thanh quét lên, nhịp 90",
   "tags": [
    "thể thao",
    "beat"
   ],
   "dur": 13,
   "params": {
    "shots": [
     [
      7,
      1.3,
      "pulse_90bpm"
     ],
     [
      9,
      1.3,
      "pulse_90bpm"
     ],
     [
      2,
      1.3,
      "pulse_90bpm"
     ],
     [
      4,
      1.3,
      "pulse_90bpm"
     ],
     [
      6,
      1.3,
      "pulse_90bpm"
     ],
     [
      8,
      1.3,
      "pulse_90bpm"
     ],
     [
      10,
      1.3,
      "pulse_90bpm"
     ],
     [
      1,
      1.3,
      "pulse_90bpm"
     ],
     [
      3,
      1.3,
      "pulse_90bpm"
     ],
     [
      5,
      1.3,
      "pulse_90bpm"
     ]
    ],
    "trans": "bars_up_7",
    "td": 0.5,
    "grade": "vibrant_pop",
    "music": "mk_706",
    "titles": [
     [
      0.3,
      3.4,
      "words_alternate",
      "Sẵn sàng thi đấu"
     ]
    ]
   },
   "clip": "style/clips/edit/sports_games.mp4"
  },
  {
   "section": "edit",
   "id": "sports_rock_drive",
   "name": "Đua rock",
   "desc": "Lia rung, rung xe, tông thép",
   "tags": [
    "thể thao",
    "rock"
   ],
   "dur": 13.16,
   "params": {
    "shots": [
     [
      5,
      0.94,
      "car_ride"
     ],
     [
      7,
      0.94,
      "car_ride"
     ],
     [
      9,
      0.94,
      "car_ride"
     ],
     [
      2,
      0.94,
      "car_ride"
     ],
     [
      4,
      0.94,
      "car_ride"
     ],
     [
      6,
      0.94,
      "car_ride"
     ],
     [
      8,
      0.94,
      "car_ride"
     ],
     [
      10,
      0.94,
      "car_ride"
     ],
     [
      1,
      0.94,
      "car_ride"
     ],
     [
      3,
      0.94,
      "car_ride"
     ],
     [
      5,
      0.94,
      "car_ride"
     ],
     [
      7,
      0.94,
      "car_ride"
     ],
     [
      9,
      0.94,
      "car_ride"
     ],
     [
      2,
      0.94,
      "car_ride"
     ]
    ],
    "trans": "shake_whip",
    "td": 0.35,
    "grade": "cold_steel",
    "music": "mk_78",
    "titles": [
     [
      0.3,
      3.4,
      "char_skate",
      "FULL THROTTLE"
     ]
    ]
   },
   "clip": "style/clips/edit/sports_rock_drive.mp4"
  },
  {
   "section": "edit",
   "id": "sports_happy",
   "name": "Vui khoẻ",
   "desc": "Trời xanh, rơi nảy, chữ nhiều màu",
   "tags": [
    "thể thao",
    "vui"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      9,
      2.2,
      "reveal_drop"
     ],
     [
      2,
      2.2,
      "reveal_drop"
     ],
     [
      4,
      2.2,
      "reveal_drop"
     ],
     [
      6,
      2.2,
      "reveal_drop"
     ],
     [
      8,
      2.2,
      "reveal_drop"
     ],
     [
      10,
      2.2,
      "reveal_drop"
     ]
    ],
    "trans": "drop_bounce",
    "td": 0.6,
    "grade": "sky_pop",
    "music": "mk_158",
    "titles": [
     [
      0.3,
      3.4,
      "letter_colors",
      "Khoẻ – Vui – Đẹp"
     ]
    ]
   },
   "clip": "style/clips/edit/sports_happy.mp4"
  },
  {
   "section": "edit",
   "id": "sports_sounds_good",
   "name": "Nghe đã tai",
   "desc": "Funk rock, gập lên, punch xoay",
   "tags": [
    "thể thao",
    "funk"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      4,
      2.2,
      "zoom_punch_rotate"
     ],
     [
      6,
      2.2,
      "zoom_punch_rotate"
     ],
     [
      8,
      2.2,
      "zoom_punch_rotate"
     ],
     [
      10,
      2.2,
      "zoom_punch_rotate"
     ],
     [
      1,
      2.2,
      "zoom_punch_rotate"
     ],
     [
      3,
      2.2,
      "zoom_punch_rotate"
     ]
    ],
    "trans": "fold_up",
    "td": 0.6,
    "grade": "warm_contrast",
    "music": "mk_1077",
    "titles": [
     [
      0.25,
      6.15,
      "pop_stroke",
      "Sounds good!"
     ],
     [
      6.85,
      6.15,
      "sticker_slap",
      "Chốt đơn"
     ]
    ]
   },
   "clip": "style/clips/edit/sports_sounds_good.mp4"
  },
  {
   "section": "edit",
   "id": "travel_walk",
   "name": "Đi bộ khám phá",
   "desc": "Gimbal trôi, Kodak Gold, phụ đề",
   "tags": [
    "du lịch",
    "vlog"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      1,
      3.3,
      "drift_wander"
     ],
     [
      3,
      3.3,
      "drift_wander"
     ],
     [
      5,
      3.3,
      "drift_wander"
     ],
     [
      7,
      3.3,
      "drift_wander"
     ]
    ],
    "trans": "slide_fade_right",
    "td": 0.5,
    "grade": "kodak_gold",
    "music": "mk_963",
    "titles": [
     [
      0.25,
      6.15,
      "caption_pop",
      "Đi đâu cũng mang theo túi len"
     ],
     [
      6.85,
      6.15,
      "caption_pop",
      "Giặt nhẹ vẫn như mới"
     ]
    ]
   },
   "clip": "style/clips/edit/travel_walk.mp4"
  },
  {
   "section": "edit",
   "id": "travel_tears_joy",
   "name": "Hành trình",
   "desc": "Rò sáng ấm, đẩy + lia, nhãn du lịch",
   "tags": [
    "du lịch",
    "kể chuyện"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      2,
      3.3,
      "push_pan_right"
     ],
     [
      4,
      3.3,
      "push_pan_left"
     ],
     [
      6,
      3.3,
      "push_pan_right"
     ],
     [
      8,
      3.3,
      "push_pan_left"
     ]
    ],
    "trans": "light_leak",
    "td": 0.9,
    "grade": "portra_800",
    "music": "mk_839",
    "titles": [
     [
      0.25,
      3.95,
      "word_blur_up",
      "Mỗi chuyến đi"
     ],
     [
      4.65,
      3.95,
      "char_slide_left",
      "một kỷ niệm"
     ],
     [
      9.05,
      3.95,
      "pill_expand",
      "Túi len du lịch"
     ]
    ]
   },
   "clip": "style/clips/edit/travel_tears_joy.mp4"
  },
  {
   "section": "edit",
   "id": "travel_villa",
   "name": "Villa nghỉ dưỡng",
   "desc": "Xanh ngọc, mở bầu dục, trôi",
   "tags": [
    "du lịch",
    "sang"
   ],
   "dur": 11.7,
   "params": {
    "shots": [
     [
      2,
      3.9,
      "drift_figure8"
     ],
     [
      4,
      3.9,
      "drift_figure8"
     ],
     [
      6,
      3.9,
      "drift_figure8"
     ]
    ],
    "trans": "iris_oval_h",
    "td": 0.8,
    "grade": "jade",
    "music": "mk_339",
    "titles": [
     [
      0.3,
      3.4,
      "char_from_center",
      "VILLA MODE"
     ]
    ]
   },
   "clip": "style/clips/edit/travel_villa.mp4"
  },
  {
   "section": "edit",
   "id": "summer_ukulele",
   "name": "Ukulele",
   "desc": "Bơ vàng, sóng chữ, lắc thuyền",
   "tags": [
    "mùa hè",
    "vui"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      10,
      3.3,
      "boat_rock"
     ],
     [
      1,
      3.3,
      "boat_rock"
     ],
     [
      3,
      3.3,
      "boat_rock"
     ],
     [
      5,
      3.3,
      "boat_rock"
     ]
    ],
    "trans": "wave_wipe_down",
    "td": 0.7,
    "grade": "butter",
    "music": "mk_1072",
    "titles": [
     [
      0.25,
      6.15,
      "char_wave_in",
      "Summer vibes"
     ],
     [
      6.85,
      6.15,
      "sticker_slap",
      "Đi biển thôi"
     ]
    ]
   },
   "clip": "style/clips/edit/summer_ukulele.mp4"
  },
  {
   "section": "edit",
   "id": "summer_fun",
   "name": "Mùa hè vui",
   "desc": "Citrus, bật ra giữa, ký tự nhiều màu",
   "tags": [
    "mùa hè",
    "vui"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      10,
      2.2,
      "reveal_scale_pop"
     ],
     [
      1,
      2.2,
      "reveal_scale_pop"
     ],
     [
      3,
      2.2,
      "reveal_scale_pop"
     ],
     [
      5,
      2.2,
      "reveal_scale_pop"
     ],
     [
      7,
      2.2,
      "reveal_scale_pop"
     ],
     [
      9,
      2.2,
      "reveal_scale_pop"
     ]
    ],
    "trans": "pop_in",
    "td": 0.6,
    "grade": "citrus",
    "music": "mk_13",
    "titles": [
     [
      0.25,
      6.15,
      "letter_colors",
      "Hè rực rỡ"
     ],
     [
      6.85,
      6.15,
      "bounce_line",
      "Len màu tươi"
     ]
    ]
   },
   "clip": "style/clips/edit/summer_fun.mp4"
  },
  {
   "section": "edit",
   "id": "summer_park",
   "name": "Dạo công viên",
   "desc": "Fuji C200, trượt mờ, nhấp nhô",
   "tags": [
    "mùa hè",
    "vlog"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      1,
      3.3,
      "drift_bob"
     ],
     [
      3,
      3.3,
      "drift_bob"
     ],
     [
      5,
      3.3,
      "drift_bob"
     ],
     [
      7,
      3.3,
      "drift_bob"
     ]
    ],
    "trans": "slide_fade_up",
    "td": 0.5,
    "grade": "fuji_c200",
    "music": "mk_529",
    "titles": [
     [
      0.25,
      6.15,
      "caption_pop",
      "Cuối tuần ra công viên"
     ],
     [
      6.85,
      6.15,
      "caption_pop",
      "Outfit xinh hơn hẳn"
     ]
    ]
   },
   "clip": "style/clips/edit/summer_park.mp4"
  },
  {
   "section": "edit",
   "id": "summer_playground",
   "name": "Sân chơi",
   "desc": "Kẹo bông, trái tim, thạch rung",
   "tags": [
    "mùa hè",
    "dễ thương"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      7,
      2.2,
      "jelly"
     ],
     [
      9,
      2.2,
      "jelly"
     ],
     [
      2,
      2.2,
      "jelly"
     ],
     [
      4,
      2.2,
      "jelly"
     ],
     [
      6,
      2.2,
      "jelly"
     ],
     [
      8,
      2.2,
      "jelly"
     ]
    ],
    "trans": "iris_heart",
    "td": 0.7,
    "grade": "bubblegum",
    "music": "mk_12",
    "titles": [
     [
      0.25,
      6.15,
      "char_spring_pop",
      "Dễ thương xỉu"
     ],
     [
      6.85,
      6.15,
      "pill_expand",
      "Len Kẹo bông"
     ]
    ]
   },
   "clip": "style/clips/edit/summer_playground.mp4"
  },
  {
   "section": "edit",
   "id": "travel_forest",
   "name": "Rừng sâu",
   "desc": "Sau mưa, gợn sóng, chữ khói",
   "tags": [
    "du lịch",
    "tự nhiên"
   ],
   "dur": 11.4,
   "params": {
    "shots": [
     [
      8,
      3.8,
      "dream_drift_blur"
     ],
     [
      10,
      3.8,
      "dream_drift_blur"
     ],
     [
      1,
      3.8,
      "dream_drift_blur"
     ]
    ],
    "trans": "ripple",
    "td": 0.9,
    "grade": "after_rain",
    "music": "mk_607",
    "titles": [
     [
      0.3,
      3.4,
      "smoke_in",
      "Lạc vào rừng xanh"
     ]
    ]
   },
   "clip": "style/clips/edit/travel_forest.mp4"
  },
  {
   "section": "edit",
   "id": "travel_dance",
   "name": "Nhảy cùng",
   "desc": "Hoàng hôn hồng, lật dọc, nhịp",
   "tags": [
    "du lịch",
    "vui"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      4,
      2.2,
      "pulse_90bpm"
     ],
     [
      6,
      2.2,
      "pulse_90bpm"
     ],
     [
      8,
      2.2,
      "pulse_90bpm"
     ],
     [
      10,
      2.2,
      "pulse_90bpm"
     ],
     [
      1,
      2.2,
      "pulse_90bpm"
     ],
     [
      3,
      2.2,
      "pulse_90bpm"
     ]
    ],
    "trans": "flip_x_short",
    "td": 0.5,
    "grade": "dawn_pink",
    "music": "mk_695",
    "titles": [
     [
      0.3,
      3.4,
      "words_alternate",
      "Nhảy cùng túi mới"
     ]
    ]
   },
   "clip": "style/clips/edit/travel_dance.mp4"
  },
  {
   "section": "edit",
   "id": "summer_oh_lord",
   "name": "Nắng gắt",
   "desc": "Hạ, tia sáng quét, đẩy đều",
   "tags": [
    "mùa hè",
    "năng lượng"
   ],
   "dur": 13,
   "params": {
    "shots": [
     [
      7,
      1.3,
      "push_in_linear_strong"
     ],
     [
      9,
      1.3,
      "push_in_linear_strong"
     ],
     [
      2,
      1.3,
      "push_in_linear_strong"
     ],
     [
      4,
      1.3,
      "push_in_linear_strong"
     ],
     [
      6,
      1.3,
      "push_in_linear_strong"
     ],
     [
      8,
      1.3,
      "push_in_linear_strong"
     ],
     [
      10,
      1.3,
      "push_in_linear_strong"
     ],
     [
      1,
      1.3,
      "push_in_linear_strong"
     ],
     [
      3,
      1.3,
      "push_in_linear_strong"
     ],
     [
      5,
      1.3,
      "push_in_linear_strong"
     ]
    ],
    "trans": "scanline_wipe",
    "td": 0.4,
    "grade": "summer_heat",
    "music": "mk_200",
    "titles": [
     [
      0.25,
      6.05,
      "word_zoom_through",
      "NÓNG!"
     ],
     [
      6.75,
      6.05,
      "char_scale_down",
      "Len mềm, êm tay"
     ]
    ]
   },
   "clip": "style/clips/edit/summer_oh_lord.mp4"
  },
  {
   "section": "edit",
   "id": "fashion_runway",
   "name": "Sàn diễn",
   "desc": "Lùi phối cảnh, serif rộng, Bodoni",
   "tags": [
    "thời trang",
    "luxury"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      6,
      3.3,
      "perspective_pull"
     ],
     [
      8,
      3.3,
      "perspective_pull"
     ],
     [
      10,
      3.3,
      "perspective_pull"
     ],
     [
      1,
      3.3,
      "perspective_pull"
     ]
    ],
    "trans": "dip_navy",
    "td": 0.6,
    "grade": "chrome_cool",
    "music": "mk_1001",
    "titles": [
     [
      0.25,
      6.15,
      "tracking_in",
      "FALL / WINTER 26"
     ],
     [
      6.85,
      6.15,
      "split_halves",
      "Runway Knit"
     ]
    ]
   },
   "clip": "style/clips/edit/fashion_runway.mp4"
  },
  {
   "section": "edit",
   "id": "fashion_karma",
   "name": "Karma",
   "desc": "Lùi vào giữa, ruby, zoom 4 nấc",
   "tags": [
    "thời trang",
    "beat"
   ],
   "dur": 13,
   "params": {
    "shots": [
     [
      7,
      1.3,
      "step_in_4"
     ],
     [
      9,
      1.3,
      "step_in_4"
     ],
     [
      2,
      1.3,
      "step_in_4"
     ],
     [
      4,
      1.3,
      "step_in_4"
     ],
     [
      6,
      1.3,
      "step_in_4"
     ],
     [
      8,
      1.3,
      "step_in_4"
     ],
     [
      10,
      1.3,
      "step_in_4"
     ],
     [
      1,
      1.3,
      "step_in_4"
     ],
     [
      3,
      1.3,
      "step_in_4"
     ],
     [
      5,
      1.3,
      "step_in_4"
     ]
    ],
    "trans": "iris_inward",
    "td": 0.5,
    "grade": "ruby",
    "music": "mk_1183",
    "titles": [
     [
      0.3,
      3.4,
      "word_cycle",
      "Đẹp – Chất – Riêng – Bạn"
     ]
    ]
   },
   "clip": "style/clips/edit/fashion_karma.mp4"
  },
  {
   "section": "edit",
   "id": "fashion_off_mind",
   "name": "Không quên được",
   "desc": "Lilac, nét thở, ký tự lấy nét",
   "tags": [
    "thời trang",
    "aesthetic"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      7,
      3.3,
      "blur_breathe"
     ],
     [
      9,
      3.3,
      "blur_breathe"
     ],
     [
      2,
      3.3,
      "blur_breathe"
     ],
     [
      4,
      3.3,
      "blur_breathe"
     ]
    ],
    "trans": "blur_heavy",
    "td": 0.7,
    "grade": "lilac",
    "music": "mk_1210",
    "titles": [
     [
      0.3,
      3.4,
      "char_blur",
      "Can't get you off my mind"
     ]
    ]
   },
   "clip": "style/clips/edit/fashion_off_mind.mp4"
  },
  {
   "section": "edit",
   "id": "fashion_island",
   "name": "Island",
   "desc": "San hô, đẩy + lia, nhãn hồng",
   "tags": [
    "thời trang",
    "mùa hè"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      9,
      2.2,
      "push_pan_down"
     ],
     [
      2,
      2.2,
      "push_pan_down"
     ],
     [
      4,
      2.2,
      "push_pan_down"
     ],
     [
      6,
      2.2,
      "push_pan_down"
     ],
     [
      8,
      2.2,
      "push_pan_down"
     ],
     [
      10,
      2.2,
      "push_pan_down"
     ]
    ],
    "trans": "tilt_slide",
    "td": 0.5,
    "grade": "coral",
    "music": "mk_250",
    "titles": [
     [
      0.25,
      6.15,
      "stretch_in",
      "ISLAND KNIT"
     ],
     [
      6.85,
      6.15,
      "pill_expand",
      "Mùa hè 2026"
     ]
    ]
   },
   "clip": "style/clips/edit/fashion_island.mp4"
  },
  {
   "section": "edit",
   "id": "fashion_one_more",
   "name": "One more dance",
   "desc": "Duotone hồng–xanh, chồng thẻ",
   "tags": [
    "thời trang",
    "pop"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      3,
      2.2,
      "pulse_120bpm"
     ],
     [
      5,
      2.2,
      "pulse_120bpm"
     ],
     [
      7,
      2.2,
      "pulse_120bpm"
     ],
     [
      9,
      2.2,
      "pulse_120bpm"
     ],
     [
      2,
      2.2,
      "pulse_120bpm"
     ],
     [
      4,
      2.2,
      "pulse_120bpm"
     ]
    ],
    "trans": "rise_card",
    "td": 0.6,
    "grade": "pink_blue_duo",
    "music": "mk_288",
    "titles": [
     [
      0.3,
      3.4,
      "word_fall",
      "One more dance"
     ]
    ]
   },
   "clip": "style/clips/edit/fashion_one_more.mp4"
  },
  {
   "section": "edit",
   "id": "fashion_magazine",
   "name": "Bìa tạp chí",
   "desc": "Rose gold, lật cửa, chữ lật",
   "tags": [
    "thời trang",
    "tạp chí"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      7,
      3.3,
      "keystone_left"
     ],
     [
      9,
      3.3,
      "keystone_left"
     ],
     [
      2,
      3.3,
      "keystone_left"
     ],
     [
      4,
      3.3,
      "keystone_left"
     ]
    ],
    "trans": "swap_3d",
    "td": 0.7,
    "grade": "rose_gold",
    "music": "mk_1000",
    "titles": [
     [
      0.25,
      6.15,
      "word_flip_down",
      "Số tháng 11"
     ],
     [
      6.85,
      6.15,
      "char_from_center",
      "TUNND"
     ]
    ]
   },
   "clip": "style/clips/edit/fashion_magazine.mp4"
  },
  {
   "section": "edit",
   "id": "fashion_tech_house",
   "name": "Tech fashion",
   "desc": "Graphite, sọc 6 dải, crash góc",
   "tags": [
    "thời trang",
    "tech"
   ],
   "dur": 13,
   "params": {
    "shots": [
     [
      5,
      1.3,
      "crash_zoom_tl"
     ],
     [
      7,
      1.3,
      "crash_zoom_tl"
     ],
     [
      9,
      1.3,
      "crash_zoom_tl"
     ],
     [
      2,
      1.3,
      "crash_zoom_tl"
     ],
     [
      4,
      1.3,
      "crash_zoom_tl"
     ],
     [
      6,
      1.3,
      "crash_zoom_tl"
     ],
     [
      8,
      1.3,
      "crash_zoom_tl"
     ],
     [
      10,
      1.3,
      "crash_zoom_tl"
     ],
     [
      1,
      1.3,
      "crash_zoom_tl"
     ],
     [
      3,
      1.3,
      "crash_zoom_tl"
     ]
    ],
    "trans": "tiles_horizontal_6",
    "td": 0.5,
    "grade": "graphite",
    "music": "mk_130",
    "titles": [
     [
      0.25,
      6.05,
      "char_flip_x",
      "GRAPHITE"
     ],
     [
      6.75,
      6.05,
      "box_outline_draw",
      "Limited"
     ]
    ]
   },
   "clip": "style/clips/edit/fashion_tech_house.mp4"
  },
  {
   "section": "edit",
   "id": "fashion_editorial_bw",
   "name": "Editorial đen trắng",
   "desc": "Acros, dải chéo, lùi chậm",
   "tags": [
    "thời trang",
    "bw"
   ],
   "dur": 11.7,
   "params": {
    "shots": [
     [
      8,
      3.9,
      "pull_out_s_curve"
     ],
     [
      10,
      3.9,
      "pull_out_s_curve"
     ],
     [
      1,
      3.9,
      "pull_out_s_curve"
     ]
    ],
    "trans": "band_diagonal",
    "td": 0.8,
    "grade": "acros",
    "music": "mk_234",
    "titles": [
     [
      0.3,
      3.4,
      "word_blur_up",
      "Black & White Collection"
     ]
    ]
   },
   "clip": "style/clips/edit/fashion_editorial_bw.mp4"
  },
  {
   "section": "edit",
   "id": "story_dreaming_big",
   "name": "Mơ lớn",
   "desc": "Sáng dần, cẩu lên, chữ dựng",
   "tags": [
    "truyền cảm hứng",
    "kể chuyện"
   ],
   "dur": 13.7,
   "params": {
    "shots": [
     [
      5,
      3,
      "crane_up"
     ],
     [
      7,
      2.4,
      "crane_up"
     ],
     [
      9,
      1.9,
      "crane_up"
     ],
     [
      2,
      1.5,
      "crane_up"
     ],
     [
      4,
      1.2,
      "crane_up"
     ],
     [
      6,
      1,
      "crane_up"
     ],
     [
      8,
      0.8,
      "crane_up"
     ],
     [
      10,
      0.7,
      "crane_up"
     ],
     [
      1,
      0.6,
      "crane_up"
     ],
     [
      3,
      0.6,
      "crane_up"
     ]
    ],
    "trans": "glow_dissolve",
    "td": 0.6,
    "grade": "golden_hour",
    "music": "mk_31",
    "titles": [
     [
      0.25,
      6.4,
      "plane_rise",
      "Dream big"
     ],
     [
      7.1,
      6.4,
      "word_blur_up",
      "Bắt đầu từ một cuộn len"
     ]
    ]
   },
   "clip": "style/clips/edit/story_dreaming_big.mp4"
  },
  {
   "section": "edit",
   "id": "story_raising",
   "name": "Vươn lên",
   "desc": "Đẩy chữ S, nhãn kem, Portra 160",
   "tags": [
    "truyền cảm hứng"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      3,
      3.3,
      "push_in_s_curve"
     ],
     [
      5,
      3.3,
      "push_in_s_curve"
     ],
     [
      7,
      3.3,
      "push_in_s_curve"
     ],
     [
      9,
      3.3,
      "push_in_s_curve"
     ]
    ],
    "trans": "slide_fade_up",
    "td": 0.7,
    "grade": "portra_160",
    "music": "mk_34",
    "titles": [
     [
      0.25,
      6.15,
      "char_fade",
      "Mỗi ngày một tốt hơn"
     ],
     [
      6.85,
      6.15,
      "pill_expand",
      "Bắt đầu hôm nay"
     ]
    ]
   },
   "clip": "style/clips/edit/story_raising.mp4"
  },
  {
   "section": "edit",
   "id": "story_driving",
   "name": "Khát vọng",
   "desc": "Đẩy tăng tốc, Kodak Vision, tiêu đề ghép",
   "tags": [
    "truyền cảm hứng",
    "cinematic"
   ],
   "dur": 13.7,
   "params": {
    "shots": [
     [
      6,
      3,
      "push_in_ease_in"
     ],
     [
      8,
      2.4,
      "push_in_ease_in"
     ],
     [
      10,
      1.9,
      "push_in_ease_in"
     ],
     [
      1,
      1.5,
      "push_in_ease_in"
     ],
     [
      3,
      1.2,
      "push_in_ease_in"
     ],
     [
      5,
      1,
      "push_in_ease_in"
     ],
     [
      7,
      0.8,
      "push_in_ease_in"
     ],
     [
      9,
      0.7,
      "push_in_ease_in"
     ],
     [
      2,
      0.6,
      "push_in_ease_in"
     ],
     [
      4,
      0.6,
      "push_in_ease_in"
     ]
    ],
    "trans": "zoom_blur_swap",
    "td": 0.5,
    "grade": "kodak_vision",
    "music": "mk_32",
    "titles": [
     [
      0.25,
      6.4,
      "split_halves",
      "Ambition"
     ],
     [
      7.1,
      6.4,
      "shadow_lift",
      "TuNnD Handmade"
     ]
    ],
    "layout": [
     "bars"
    ]
   },
   "clip": "style/clips/edit/story_driving.mp4"
  },
  {
   "section": "edit",
   "id": "story_bw_to_color",
   "name": "Hồi sinh màu",
   "desc": "Đen trắng → màu, lấy nét",
   "tags": [
    "kể chuyện",
    "reveal"
   ],
   "dur": 7.8,
   "params": {
    "shots": [
     [
      10,
      3.9,
      "bw_to_color"
     ],
     [
      1,
      3.9,
      "bw_to_color"
     ]
    ],
    "trans": "luma_dissolve",
    "td": 0.8,
    "grade": "clean_feed",
    "music": "mk_1087",
    "titles": [
     [
      0.25,
      3.45,
      "fade_up",
      "Trước…"
     ],
     [
      4.15,
      3.45,
      "gradient_shine_chars",
      "…và sau khi đan"
     ]
    ]
   },
   "clip": "style/clips/edit/story_bw_to_color.mp4"
  },
  {
   "section": "edit",
   "id": "story_memory",
   "name": "Ký ức",
   "desc": "Màu → đen trắng, sepia, cuộn phim",
   "tags": [
    "kể chuyện",
    "retro"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      6,
      3.3,
      "color_to_bw"
     ],
     [
      8,
      3.3,
      "color_to_bw"
     ],
     [
      10,
      3.3,
      "color_to_bw"
     ],
     [
      1,
      3.3,
      "color_to_bw"
     ]
    ],
    "trans": "film_roll",
    "td": 0.6,
    "grade": "nostalgic_neg",
    "music": "mk_52",
    "titles": [
     [
      0.25,
      6.15,
      "word_blur_up",
      "Ngày đầu có túi mới"
     ],
     [
      6.85,
      6.15,
      "char_fade",
      "vẫn như mới"
     ]
    ],
    "layout": [
     "grain"
    ]
   },
   "clip": "style/clips/edit/story_memory.mp4"
  },
  {
   "section": "edit",
   "id": "story_happy_home",
   "name": "Về nhà",
   "desc": "Ấm áp, mật ong, trôi nhẹ",
   "tags": [
    "kể chuyện",
    "ấm"
   ],
   "dur": 11.4,
   "params": {
    "shots": [
     [
      8,
      3.8,
      "drift_sway"
     ],
     [
      10,
      3.8,
      "drift_sway"
     ],
     [
      1,
      3.8,
      "drift_sway"
     ]
    ],
    "trans": "dissolve_long",
    "td": 0.9,
    "grade": "honey",
    "music": "mk_801",
    "titles": [
     [
      0.25,
      5.25,
      "char_wave_in",
      "Ở nhà vui nhất"
     ],
     [
      5.95,
      5.25,
      "word_blur_up",
      "Góc làm việc xinh hơn"
     ]
    ]
   },
   "clip": "style/clips/edit/story_happy_home.mp4"
  },
  {
   "section": "edit",
   "id": "story_follow_home",
   "name": "Theo về",
   "desc": "Đẩy cuối cảnh, Astia, nhãn chat",
   "tags": [
    "kể chuyện",
    "chat"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      3,
      3.3,
      "push_in_late"
     ],
     [
      5,
      3.3,
      "push_in_late"
     ],
     [
      7,
      3.3,
      "push_in_late"
     ],
     [
      9,
      3.3,
      "push_in_late"
     ]
    ],
    "trans": "slide_fade_right",
    "td": 0.5,
    "grade": "astia",
    "music": "mk_350",
    "titles": [
     [
      0.25,
      6.15,
      "typing_bubble",
      "Shop ơi còn túi cam không?"
     ],
     [
      6.85,
      6.15,
      "typing_bubble",
      "Được luôn nha!"
     ]
    ]
   },
   "clip": "style/clips/edit/story_follow_home.mp4"
  },
  {
   "section": "edit",
   "id": "story_bopper",
   "name": "Bopper",
   "desc": "Đồng thau, xoay từng nấc, bảng lật",
   "tags": [
    "kể chuyện",
    "retro"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      1,
      2.2,
      "rotate_tick"
     ],
     [
      3,
      2.2,
      "rotate_tick"
     ],
     [
      5,
      2.2,
      "rotate_tick"
     ],
     [
      7,
      2.2,
      "rotate_tick"
     ],
     [
      9,
      2.2,
      "rotate_tick"
     ],
     [
      2,
      2.2,
      "rotate_tick"
     ]
    ],
    "trans": "vhs_roll",
    "td": 0.5,
    "grade": "bronze",
    "music": "mk_1131",
    "titles": [
     [
      0.25,
      6.15,
      "split_flap",
      "MEMPHIS 1959"
     ],
     [
      6.85,
      6.15,
      "extrude_grow",
      "RETRO"
     ]
    ]
   },
   "clip": "style/clips/edit/story_bopper.mp4"
  },
  {
   "section": "edit",
   "id": "ambient_opal",
   "name": "Opal",
   "desc": "Ngọc trai, mở tròn mờ, trôi mơ",
   "tags": [
    "ambient",
    "aesthetic"
   ],
   "dur": 11.1,
   "params": {
    "shots": [
     [
      10,
      3.7,
      "dream_drift_blur"
     ],
     [
      1,
      3.7,
      "dream_drift_blur"
     ],
     [
      3,
      3.7,
      "dream_drift_blur"
     ]
    ],
    "trans": "iris_soft",
    "td": 1,
    "grade": "pearl",
    "music": "mk_593",
    "titles": [
     [
      0.3,
      3.4,
      "char_fade",
      "opalescent"
     ]
    ]
   },
   "clip": "style/clips/edit/ambient_opal.mp4"
  },
  {
   "section": "edit",
   "id": "ambient_spirit",
   "name": "Linh hồn rừng",
   "desc": "Rêu rừng, chữ khói, mất nét",
   "tags": [
    "ambient",
    "tự nhiên"
   ],
   "dur": 11.1,
   "params": {
    "shots": [
     [
      8,
      3.7,
      "blur_breathe"
     ],
     [
      10,
      3.7,
      "blur_breathe"
     ],
     [
      1,
      3.7,
      "blur_breathe"
     ]
    ],
    "trans": "ripple",
    "td": 1,
    "grade": "forest_moss",
    "music": "mk_139",
    "titles": [
     [
      0.3,
      3.4,
      "smoke_in",
      "yên tĩnh"
     ]
    ]
   },
   "clip": "style/clips/edit/ambient_spirit.mp4"
  },
  {
   "section": "edit",
   "id": "ambient_cyber_city",
   "name": "Thành phố cyber",
   "desc": "Neon Hồng Kông, quét tia, LED",
   "tags": [
    "ambient",
    "tech",
    "tối"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      1,
      3.3,
      "dolly_side"
     ],
     [
      3,
      3.3,
      "dolly_side"
     ],
     [
      5,
      3.3,
      "dolly_side"
     ],
     [
      7,
      3.3,
      "dolly_side"
     ]
    ],
    "trans": "scanline_wipe",
    "td": 0.6,
    "grade": "hk_neon",
    "music": "mk_140",
    "titles": [
     [
      0.25,
      6.15,
      "neon_draw",
      "CYBER CITY"
     ],
     [
      6.85,
      6.15,
      "char_flip_x",
      "2077"
     ]
    ]
   },
   "clip": "style/clips/edit/ambient_cyber_city.mp4"
  },
  {
   "section": "edit",
   "id": "ambient_meditation",
   "name": "Thiền",
   "desc": "Oat be, hoà tan dài, thở",
   "tags": [
    "ambient",
    "nhẹ"
   ],
   "dur": 11.1,
   "params": {
    "shots": [
     [
      3,
      3.7,
      "breathing"
     ],
     [
      5,
      3.7,
      "breathing"
     ],
     [
      7,
      3.7,
      "breathing"
     ]
    ],
    "trans": "dissolve_long",
    "td": 1,
    "grade": "oat",
    "music": "mk_324",
    "titles": [
     [
      0.3,
      3.4,
      "char_fade",
      "hít vào… thở ra"
     ]
    ]
   },
   "clip": "style/clips/edit/ambient_meditation.mp4"
  },
  {
   "section": "edit",
   "id": "ambient_rest",
   "name": "Nghỉ ngơi",
   "desc": "Sương mù, mất nét cuối, chậm",
   "tags": [
    "ambient",
    "nhẹ"
   ],
   "dur": 7.4,
   "params": {
    "shots": [
     [
      6,
      3.7,
      "defocus_end"
     ],
     [
      8,
      3.7,
      "defocus_end"
     ]
    ],
    "trans": "glow_dissolve",
    "td": 1,
    "grade": "foggy",
    "music": "mk_584",
    "titles": [
     [
      0.3,
      3.4,
      "zoom_out_blur",
      "Rest now"
     ]
    ]
   },
   "clip": "style/clips/edit/ambient_rest.mp4"
  },
  {
   "section": "edit",
   "id": "aesthetic_matcha",
   "name": "Matcha latte",
   "desc": "Matcha, trượt mờ, chữ viết tay",
   "tags": [
    "aesthetic",
    "café"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      3,
      3.3,
      "drift_circle"
     ],
     [
      5,
      3.3,
      "drift_circle"
     ],
     [
      7,
      3.3,
      "drift_circle"
     ],
     [
      9,
      3.3,
      "drift_circle"
     ]
    ],
    "trans": "slide_fade_down",
    "td": 0.8,
    "grade": "matcha",
    "music": "mk_234",
    "titles": [
     [
      0.25,
      6.15,
      "handwrite",
      "matcha & túi len"
     ],
     [
      6.85,
      6.15,
      "char_fade",
      "một buổi chiều"
     ]
    ]
   },
   "clip": "style/clips/edit/aesthetic_matcha.mp4"
  },
  {
   "section": "edit",
   "id": "aesthetic_latte",
   "name": "Latte art",
   "desc": "Latte, mở khung bo, Polaroid",
   "tags": [
    "aesthetic",
    "café"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      6,
      3.3,
      "push_in_early"
     ],
     [
      8,
      3.3,
      "push_in_early"
     ],
     [
      10,
      3.3,
      "push_in_early"
     ],
     [
      1,
      3.3,
      "push_in_early"
     ]
    ],
    "trans": "iris_rounded",
    "td": 0.7,
    "grade": "latte",
    "music": "mk_528",
    "titles": [
     [
      0.3,
      3.4,
      "char_blur",
      "Coffee & Code"
     ]
    ]
   },
   "clip": "style/clips/edit/aesthetic_latte.mp4"
  },
  {
   "section": "edit",
   "id": "aesthetic_lilac",
   "name": "Lilac dreams",
   "desc": "Lilac, bokeh, trôi số 8",
   "tags": [
    "aesthetic",
    "dễ thương"
   ],
   "dur": 11.4,
   "params": {
    "shots": [
     [
      4,
      3.8,
      "drift_figure8"
     ],
     [
      6,
      3.8,
      "drift_figure8"
     ],
     [
      8,
      3.8,
      "drift_figure8"
     ]
    ],
    "trans": "bokeh_flash",
    "td": 0.9,
    "grade": "lilac",
    "music": "mk_493",
    "titles": [
     [
      0.3,
      3.4,
      "char_wave_in",
      "lilac dreams 💜"
     ]
    ]
   },
   "clip": "style/clips/edit/aesthetic_lilac.mp4"
  },
  {
   "section": "edit",
   "id": "sale_coin_rain",
   "name": "Mưa xu",
   "desc": "Tiếng xu, lấp lánh, giá đập nhịp",
   "tags": [
    "bán hàng",
    "sale"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      5,
      2.2,
      "reveal_scale_pop"
     ],
     [
      7,
      2.2,
      "reveal_scale_pop"
     ],
     [
      9,
      2.2,
      "reveal_scale_pop"
     ],
     [
      2,
      2.2,
      "reveal_scale_pop"
     ],
     [
      4,
      2.2,
      "reveal_scale_pop"
     ],
     [
      6,
      2.2,
      "reveal_scale_pop"
     ]
    ],
    "trans": "sparkle_burst",
    "td": 0.6,
    "grade": "vibrant_pop",
    "music": "mk_158",
    "titles": [
     [
      0.25,
      6.15,
      "heartbeat_text",
      "CHỈ 390K"
     ],
     [
      6.85,
      6.15,
      "pill_expand",
      "Mua ngay"
     ]
    ],
    "sfx": [
     [
      0.3,
      "mk_2069.mp3"
     ],
     [
      4.6,
      "mk_2069.mp3"
     ],
     [
      8.9,
      "mk_2069.mp3"
     ]
    ]
   },
   "clip": "style/clips/edit/sale_coin_rain.mp4"
  },
  {
   "section": "edit",
   "id": "sale_strike_price",
   "name": "Gạch giá",
   "desc": "Gạch giá cũ, nhúng đỏ, đẩy",
   "tags": [
    "bán hàng",
    "sale"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      1,
      3.3,
      "push_in_fast"
     ],
     [
      3,
      3.3,
      "push_in_fast"
     ],
     [
      5,
      3.3,
      "push_in_fast"
     ],
     [
      7,
      3.3,
      "push_in_fast"
     ]
    ],
    "trans": "dip_red",
    "td": 0.5,
    "grade": "punchy",
    "music": "mk_350",
    "titles": [
     [
      0.25,
      3.95,
      "strike_reveal",
      "490K"
     ],
     [
      4.65,
      3.95,
      "heartbeat_text",
      "390K"
     ],
     [
      9.05,
      3.95,
      "pill_expand",
      "Chỉ 3 ngày"
     ]
    ]
   },
   "clip": "style/clips/edit/sale_strike_price.mp4"
  },
  {
   "section": "edit",
   "id": "sale_marquee",
   "name": "Băng rôn chạy",
   "desc": "Chữ chạy, sọc dọc, phập",
   "tags": [
    "bán hàng",
    "sale"
   ],
   "dur": 13,
   "params": {
    "shots": [
     [
      8,
      1.3,
      "pulse_120bpm"
     ],
     [
      10,
      1.3,
      "pulse_120bpm"
     ],
     [
      1,
      1.3,
      "pulse_120bpm"
     ],
     [
      3,
      1.3,
      "pulse_120bpm"
     ],
     [
      5,
      1.3,
      "pulse_120bpm"
     ],
     [
      7,
      1.3,
      "pulse_120bpm"
     ],
     [
      9,
      1.3,
      "pulse_120bpm"
     ],
     [
      2,
      1.3,
      "pulse_120bpm"
     ],
     [
      4,
      1.3,
      "pulse_120bpm"
     ],
     [
      6,
      1.3,
      "pulse_120bpm"
     ]
    ],
    "trans": "tiles_vertical_6",
    "td": 0.5,
    "grade": "citrus",
    "music": "mk_836",
    "titles": [
     [
      0.3,
      3.4,
      "marquee",
      "FLASH SALE · GIẢM 20% · FREESHIP"
     ]
    ]
   },
   "clip": "style/clips/edit/sale_marquee.mp4"
  },
  {
   "section": "edit",
   "id": "sale_countdown_red",
   "name": "Đếm ngược đỏ",
   "desc": "Nhịp tim, rung tăng dần, đỏ",
   "tags": [
    "bán hàng",
    "kịch tính"
   ],
   "dur": 13.7,
   "params": {
    "shots": [
     [
      10,
      3,
      "tremor_build"
     ],
     [
      1,
      2.4,
      "tremor_build"
     ],
     [
      3,
      1.9,
      "tremor_build"
     ],
     [
      5,
      1.5,
      "tremor_build"
     ],
     [
      7,
      1.2,
      "tremor_build"
     ],
     [
      9,
      1,
      "tremor_build"
     ],
     [
      2,
      0.8,
      "tremor_build"
     ],
     [
      4,
      0.7,
      "tremor_build"
     ],
     [
      6,
      0.6,
      "tremor_build"
     ],
     [
      8,
      0.6,
      "tremor_build"
     ]
    ],
    "trans": "dip_red",
    "td": 0.4,
    "grade": "crimson",
    "music": "mk_404",
    "titles": [
     [
      0.25,
      6.4,
      "heartbeat_text",
      "Còn 3 giờ"
     ],
     [
      7.1,
      6.4,
      "word_zoom_through",
      "CHỐT ĐƠN"
     ]
    ],
    "sfx": [
     [
      0.2,
      "syn_heartbeat.mp3"
     ]
    ]
   },
   "clip": "style/clips/edit/sale_countdown_red.mp4"
  },
  {
   "section": "edit",
   "id": "sale_unbox",
   "name": "Đập hộp",
   "desc": "Lật vào dọc, sticker, chớp",
   "tags": [
    "bán hàng",
    "sản phẩm"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      5,
      3.3,
      "flip_reveal_x"
     ],
     [
      7,
      3.3,
      "flip_reveal_x"
     ],
     [
      9,
      3.3,
      "flip_reveal_x"
     ],
     [
      2,
      3.3,
      "flip_reveal_x"
     ]
    ],
    "trans": "unfold",
    "td": 0.6,
    "grade": "clean_feed",
    "music": "mk_158",
    "titles": [
     [
      0.25,
      6.15,
      "sticker_slap",
      "Unbox nè!"
     ],
     [
      6.85,
      6.15,
      "word_box_cascade",
      "Len · Kim móc · Hướng dẫn"
     ]
    ]
   },
   "clip": "style/clips/edit/sale_unbox.mp4"
  },
  {
   "section": "edit",
   "id": "sale_review_chat",
   "name": "Review qua chat",
   "desc": "Bong bóng đang nhập, K-drama",
   "tags": [
    "bán hàng",
    "review"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      2,
      3.3,
      "drift_bob"
     ],
     [
      4,
      3.3,
      "drift_bob"
     ],
     [
      6,
      3.3,
      "drift_bob"
     ],
     [
      8,
      3.3,
      "drift_bob"
     ]
    ],
    "trans": "slide_fade_up",
    "td": 0.5,
    "grade": "k_drama_soft",
    "music": "mk_1087",
    "titles": [
     [
      0.25,
      3.95,
      "typing_bubble",
      "Túi len có bền không shop?"
     ],
     [
      4.65,
      3.95,
      "typing_bubble",
      "1 năm vẫn đẹp nha!"
     ],
     [
      9.05,
      3.95,
      "sticker_slap",
      "5 ★"
     ]
    ]
   },
   "clip": "style/clips/edit/sale_review_chat.mp4"
  },
  {
   "section": "edit",
   "id": "sale_redacted",
   "name": "Giá bí mật",
   "desc": "Gỡ vạch che, đen trắng → màu",
   "tags": [
    "bán hàng",
    "reveal"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      9,
      3.3,
      "bw_to_color"
     ],
     [
      2,
      3.3,
      "bw_to_color"
     ],
     [
      4,
      3.3,
      "bw_to_color"
     ],
     [
      6,
      3.3,
      "bw_to_color"
     ]
    ],
    "trans": "band_diagonal",
    "td": 0.5,
    "grade": "clean_feed",
    "music": "mk_281",
    "titles": [
     [
      0.25,
      6.15,
      "redact_reveal",
      "Giá chỉ 390K"
     ],
     [
      6.85,
      6.15,
      "pill_expand",
      "Inbox ngay"
     ]
    ]
   },
   "clip": "style/clips/edit/sale_redacted.mp4"
  },
  {
   "section": "edit",
   "id": "product_tabletop",
   "name": "Mặt bàn sản phẩm",
   "desc": "Góc mặt bàn, phản chiếu, Space Gray",
   "tags": [
    "sản phẩm",
    "sang"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      7,
      3.3,
      "tabletop"
     ],
     [
      9,
      3.3,
      "orbit_slow"
     ],
     [
      2,
      3.3,
      "tabletop"
     ],
     [
      4,
      3.3,
      "orbit_slow"
     ]
    ],
    "trans": "rise_card",
    "td": 0.5,
    "grade": "space_gray",
    "music": "mk_468",
    "titles": [
     [
      0.25,
      6.15,
      "mirror_reflect",
      "Space Gray"
     ],
     [
      6.85,
      6.15,
      "box_outline_draw",
      "Vừa khít từng mm"
     ]
    ]
   },
   "clip": "style/clips/edit/product_tabletop.mp4"
  },
  {
   "section": "edit",
   "id": "product_starlight",
   "name": "Starlight",
   "desc": "Starlight, lấp lánh, quay quanh",
   "tags": [
    "sản phẩm",
    "sang"
   ],
   "dur": 11.7,
   "params": {
    "shots": [
     [
      5,
      3.9,
      "orbit_tilt"
     ],
     [
      7,
      3.9,
      "orbit_tilt"
     ],
     [
      9,
      3.9,
      "orbit_tilt"
     ]
    ],
    "trans": "sparkle_burst",
    "td": 0.8,
    "grade": "starlight",
    "music": "mk_470",
    "titles": [
     [
      0.25,
      5.4,
      "char_blur",
      "Starlight"
     ],
     [
      6.1,
      5.4,
      "gradient_shine_chars",
      "Lấp lánh như mới"
     ]
    ]
   },
   "clip": "style/clips/edit/product_starlight.mp4"
  },
  {
   "section": "edit",
   "id": "product_midnight",
   "name": "Midnight",
   "desc": "Midnight, lia 3D, neon vẽ",
   "tags": [
    "sản phẩm",
    "tối"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      4,
      3.3,
      "pan_3d_left"
     ],
     [
      6,
      3.3,
      "pan_3d_right"
     ],
     [
      8,
      3.3,
      "pan_3d_left"
     ],
     [
      10,
      3.3,
      "pan_3d_right"
     ]
    ],
    "trans": "dip_navy",
    "td": 0.7,
    "grade": "midnight_blue",
    "music": "mk_970",
    "titles": [
     [
      0.25,
      6.15,
      "neon_draw",
      "MIDNIGHT"
     ],
     [
      6.85,
      6.15,
      "word_blur_up",
      "Len mềm, màu tươi"
     ]
    ]
   },
   "clip": "style/clips/edit/product_midnight.mp4"
  },
  {
   "section": "edit",
   "id": "product_xray",
   "name": "Soi cấu tạo",
   "desc": "X-quang → màu, quét tia, mono",
   "tags": [
    "sản phẩm",
    "tech"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      4,
      3.3,
      "snap_in_hold_out"
     ],
     [
      6,
      3.3,
      "static"
     ],
     [
      8,
      3.3,
      "snap_in_hold_out"
     ],
     [
      10,
      3.3,
      "static"
     ]
    ],
    "trans": "scanline_wipe",
    "td": 0.5,
    "grade": "xray",
    "music": "mk_140",
    "titles": [
     [
      0.25,
      6.15,
      "cursor_select",
      "Lớp 1: vinyl 3M"
     ],
     [
      6.85,
      6.15,
      "cursor_select",
      "Lớp 2: lót trong mềm"
     ]
    ],
    "sfxCuts": "mk_1467.mp3"
   },
   "clip": "style/clips/edit/product_xray.mp4"
  },
  {
   "section": "edit",
   "id": "product_thermal",
   "name": "Kiểm tra nhiệt",
   "desc": "Ảnh nhiệt, chữ LED, chậm",
   "tags": [
    "sản phẩm",
    "tech"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      7,
      3.3,
      "static"
     ],
     [
      9,
      3.3,
      "static"
     ],
     [
      2,
      3.3,
      "static"
     ],
     [
      4,
      3.3,
      "static"
     ]
    ],
    "trans": "glitch_blocks",
    "td": 0.4,
    "grade": "thermal",
    "music": "mk_162",
    "titles": [
     [
      0.25,
      6.15,
      "split_flap",
      "TEMP · 32°C"
     ],
     [
      6.85,
      6.15,
      "word_blur_up",
      "Len mịn, ít xù"
     ]
    ]
   },
   "clip": "style/clips/edit/product_thermal.mp4"
  },
  {
   "section": "edit",
   "id": "tutorial_steps_bars",
   "name": "Hướng dẫn thanh quét",
   "desc": "Thanh quét 4, nhãn xanh, đẩy",
   "tags": [
    "hướng dẫn",
    "bước"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      6,
      3.3,
      "push_in_medium"
     ],
     [
      8,
      3.3,
      "push_in_medium"
     ],
     [
      10,
      3.3,
      "push_in_medium"
     ],
     [
      1,
      3.3,
      "push_in_medium"
     ]
    ],
    "trans": "bars_right_4",
    "td": 0.5,
    "grade": "noon_bright",
    "music": "mk_34",
    "titles": [
     [
      0.25,
      2.85,
      "char_slide_left",
      "01 · Lau sạch"
     ],
     [
      3.55,
      2.85,
      "char_slide_left",
      "02 · Móc viền"
     ],
     [
      6.85,
      2.85,
      "char_slide_left",
      "03 · Miết đều"
     ],
     [
      10.15,
      2.85,
      "char_slide_left",
      "04 · Hoàn tất"
     ]
    ],
    "sfxCuts": "x_6817172603304675330.mp3"
   },
   "clip": "style/clips/edit/tutorial_steps_bars.mp4"
  },
  {
   "section": "edit",
   "id": "tutorial_checklist",
   "name": "Checklist",
   "desc": "Khung vẽ, tick, sáng",
   "tags": [
    "hướng dẫn",
    "danh sách"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      7,
      3.3,
      "static"
     ],
     [
      9,
      3.3,
      "static"
     ],
     [
      2,
      3.3,
      "static"
     ],
     [
      4,
      3.3,
      "static"
     ]
    ],
    "trans": "wipe_soft_330",
    "td": 0.5,
    "grade": "bright_airy",
    "music": "mk_1087",
    "titles": [
     [
      0.25,
      3.95,
      "box_outline_draw",
      "✓ Mũi đan đều"
     ],
     [
      4.65,
      3.95,
      "box_outline_draw",
      "✓ Viền móc gọn"
     ],
     [
      9.05,
      3.95,
      "box_outline_draw",
      "✓ Không phai màu"
     ]
    ],
    "sfx": [
     [
      0.3,
      "syn_tick.mp3"
     ],
     [
      4.7,
      "syn_tick.mp3"
     ],
     [
      9.1,
      "syn_tick.mp3"
     ]
    ]
   },
   "clip": "style/clips/edit/tutorial_checklist.mp4"
  },
  {
   "section": "edit",
   "id": "tutorial_select_text",
   "name": "Ghi chú màn hình",
   "desc": "Bôi đen chữ, mono, quét tia",
   "tags": [
    "hướng dẫn",
    "tech"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      6,
      3.3,
      "push_in_early"
     ],
     [
      8,
      3.3,
      "push_in_early"
     ],
     [
      10,
      3.3,
      "push_in_early"
     ],
     [
      1,
      3.3,
      "push_in_early"
     ]
    ],
    "trans": "scanline_wipe",
    "td": 0.5,
    "grade": "tech_clean",
    "music": "mk_162",
    "titles": [
     [
      0.25,
      6.15,
      "cursor_select",
      "Mẹo: dùng thẻ gạt"
     ],
     [
      6.85,
      6.15,
      "cursor_select",
      "Miết từ giữa ra"
     ]
    ]
   },
   "clip": "style/clips/edit/tutorial_select_text.mp4"
  },
  {
   "section": "edit",
   "id": "tutorial_speed_steps",
   "name": "Tua các bước",
   "desc": "Tua 1.5x, 4 nấc zoom, bảng lật",
   "tags": [
    "hướng dẫn",
    "tua"
   ],
   "dur": 13,
   "params": {
    "shots": [
     [
      5,
      1.3,
      "fast_15"
     ],
     [
      7,
      1.3,
      "fast_15"
     ],
     [
      9,
      1.3,
      "fast_15"
     ],
     [
      2,
      1.3,
      "fast_15"
     ],
     [
      4,
      1.3,
      "fast_15"
     ],
     [
      6,
      1.3,
      "fast_15"
     ],
     [
      8,
      1.3,
      "fast_15"
     ],
     [
      10,
      1.3,
      "fast_15"
     ],
     [
      1,
      1.3,
      "fast_15"
     ],
     [
      3,
      1.3,
      "fast_15"
     ]
    ],
    "trans": "cut",
    "td": 0.5,
    "grade": "contrast_pop",
    "music": "mk_706",
    "titles": [
     [
      0.25,
      6.05,
      "split_flap",
      "STEP 1-2-3"
     ],
     [
      6.75,
      6.05,
      "word_cycle",
      "Chọn – Đan – Móc – Xong"
     ]
    ]
   },
   "clip": "style/clips/edit/tutorial_speed_steps.mp4"
  },
  {
   "section": "edit",
   "id": "brand_signature_v3",
   "name": "Signature v3",
   "desc": "Nhãn lợi ích nhà TuNnD bản 3: hộp từng từ, trượt mờ, Follow",
   "tags": [
    "nhà TuNnD",
    "bán hàng"
   ],
   "dur": 13.2,
   "params": {
    "shots": [
     [
      4,
      3.3,
      "push_in_s_curve"
     ],
     [
      6,
      3.3,
      "push_in_s_curve"
     ],
     [
      8,
      3.3,
      "push_in_s_curve"
     ],
     [
      10,
      3.3,
      "push_in_s_curve"
     ]
    ],
    "trans": "slide_fade_right",
    "td": 0.5,
    "grade": "clean_feed",
    "music": "7089350919879395330",
    "titles": [
     [
      0.25,
      2.85,
      "two_tone",
      "Len mềm, màu tươi"
     ],
     [
      3.55,
      2.85,
      "word_box_cascade",
      "Đáy túi đứng form"
     ],
     [
      6.85,
      2.85,
      "word_blur_up",
      "Đều tay từng mũi"
     ],
     [
      10.15,
      2.85,
      "pill_expand",
      "Follow TuNnD ngay 🔔"
     ]
    ]
   },
   "clip": "style/clips/edit/brand_signature_v3.mp4"
  },
  {
   "section": "edit",
   "id": "brand_outro_heart",
   "name": "Outro trái tim",
   "desc": "Mở trái tim, cảm ơn, Follow",
   "tags": [
    "nhà TuNnD",
    "outro"
   ],
   "dur": 7.8,
   "params": {
    "shots": [
     [
      1,
      3.9,
      "soft_glow_push"
     ],
     [
      3,
      3.9,
      "soft_glow_push"
     ]
    ],
    "trans": "iris_heart",
    "td": 0.8,
    "grade": "rose_gold",
    "music": "mk_493",
    "titles": [
     [
      0.25,
      3.45,
      "char_wave_in",
      "Cảm ơn bạn đã xem 💛"
     ],
     [
      4.15,
      3.45,
      "pill_expand",
      "Follow TuNnD"
     ]
    ]
   },
   "clip": "style/clips/edit/brand_outro_heart.mp4"
  },
  {
   "section": "edit",
   "id": "brand_intro_led",
   "name": "Intro LED",
   "desc": "Bảng lật logo, flash, đẩy",
   "tags": [
    "nhà TuNnD",
    "intro"
   ],
   "dur": 12.9,
   "params": {
    "shots": [
     [
      9,
      2.4,
      "flash_push"
     ],
     [
      2,
      1.1,
      "push_in_slow"
     ],
     [
      4,
      1.1,
      "flash_push"
     ],
     [
      6,
      1.1,
      "push_in_slow"
     ],
     [
      8,
      3.6,
      "flash_push"
     ],
     [
      10,
      3.6,
      "push_in_slow"
     ]
    ],
    "trans": "flash_quick",
    "td": 0.4,
    "grade": "contrast_pop",
    "music": "mk_1012",
    "titles": [
     [
      0.25,
      6,
      "split_flap",
      "TUNND HANDMADE"
     ],
     [
      6.7,
      6,
      "word_blur_up",
      "Túi len đan tay"
     ]
    ]
   },
   "clip": "style/clips/edit/brand_intro_led.mp4"
  },
  {
   "section": "font",
   "id": "be_vietnam_pro",
   "name": "Be Vietnam Pro",
   "desc": "Font chính hiện tại – vẽ riêng cho tiếng Việt, dấu chồng gọn",
   "tags": [
    "sans",
    "tiêu đề",
    "thân",
    "nhà TuNnD"
   ],
   "dur": 10,
   "clip": "style/clips/font/be_vietnam_pro.mp4"
  },
  {
   "section": "font",
   "id": "montserrat",
   "name": "Montserrat",
   "desc": "Tiêu đề hình học, mạnh, phổ biến",
   "tags": [
    "sans",
    "geometric",
    "tiêu đề"
   ],
   "dur": 10,
   "clip": "style/clips/font/montserrat.mp4"
  },
  {
   "section": "font",
   "id": "inter",
   "name": "Inter",
   "desc": "Chữ thân/CTA rất dễ đọc",
   "tags": [
    "sans",
    "thân",
    "UI"
   ],
   "dur": 10,
   "clip": "style/clips/font/inter.mp4"
  },
  {
   "section": "font",
   "id": "lexend",
   "name": "Lexend",
   "desc": "Rộng, thoáng, đọc nhanh trên điện thoại",
   "tags": [
    "sans",
    "thân",
    "dễ đọc"
   ],
   "dur": 10,
   "clip": "style/clips/font/lexend.mp4"
  },
  {
   "section": "font",
   "id": "plus_jakarta_sans",
   "name": "Plus Jakarta Sans",
   "desc": "Hiện đại, startup/tech",
   "tags": [
    "sans",
    "hiện đại"
   ],
   "dur": 10,
   "clip": "style/clips/font/plus_jakarta_sans.mp4"
  },
  {
   "section": "font",
   "id": "space_grotesk",
   "name": "Space Grotesk",
   "desc": "Tech, hơi cá tính",
   "tags": [
    "sans",
    "tech"
   ],
   "dur": 10,
   "clip": "style/clips/font/space_grotesk.mp4"
  },
  {
   "section": "font",
   "id": "bricolage_grotesque",
   "name": "Bricolage Grotesque",
   "desc": "Display trend 2025–26, cá tính",
   "tags": [
    "sans",
    "display",
    "trend"
   ],
   "dur": 10,
   "clip": "style/clips/font/bricolage_grotesque.mp4"
  },
  {
   "section": "font",
   "id": "archivo",
   "name": "Archivo",
   "desc": "Đậm khoẻ, tin tức/quảng cáo",
   "tags": [
    "sans",
    "đậm"
   ],
   "dur": 10,
   "clip": "style/clips/font/archivo.mp4"
  },
  {
   "section": "font",
   "id": "unbounded",
   "name": "Unbounded",
   "desc": "Rất rộng, tương lai",
   "tags": [
    "display",
    "rộng",
    "tech"
   ],
   "dur": 10,
   "clip": "style/clips/font/unbounded.mp4"
  },
  {
   "section": "font",
   "id": "josefin_sans",
   "name": "Josefin Sans",
   "desc": "Thanh lịch, vintage nhẹ",
   "tags": [
    "sans",
    "thanh lịch"
   ],
   "dur": 10,
   "clip": "style/clips/font/josefin_sans.mp4"
  },
  {
   "section": "font",
   "id": "quicksand",
   "name": "Quicksand",
   "desc": "Bo tròn, mềm mại",
   "tags": [
    "tròn",
    "dễ thương"
   ],
   "dur": 10,
   "clip": "style/clips/font/quicksand.mp4"
  },
  {
   "section": "font",
   "id": "comfortaa",
   "name": "Comfortaa",
   "desc": "Tròn, vui, trẻ",
   "tags": [
    "tròn",
    "dễ thương"
   ],
   "dur": 10,
   "clip": "style/clips/font/comfortaa.mp4"
  },
  {
   "section": "font",
   "id": "roboto_condensed",
   "name": "Roboto Condensed",
   "desc": "Hẹp, nhồi nhiều chữ",
   "tags": [
    "condensed",
    "thông số"
   ],
   "dur": 10,
   "clip": "style/clips/font/roboto_condensed.mp4"
  },
  {
   "section": "font",
   "id": "barlow_condensed",
   "name": "Barlow Condensed",
   "desc": "Hẹp, thể thao, năng lượng",
   "tags": [
    "condensed",
    "thể thao"
   ],
   "dur": 10,
   "clip": "style/clips/font/barlow_condensed.mp4"
  },
  {
   "section": "font",
   "id": "oswald",
   "name": "Oswald",
   "desc": "Poster, tiêu đề cao",
   "tags": [
    "condensed",
    "poster"
   ],
   "dur": 10,
   "clip": "style/clips/font/oswald.mp4"
  },
  {
   "section": "font",
   "id": "anton",
   "name": "Anton",
   "desc": "Rất đậm kiểu Impact – hook",
   "tags": [
    "condensed",
    "impact"
   ],
   "dur": 10,
   "clip": "style/clips/font/anton.mp4"
  },
  {
   "section": "font",
   "id": "big_shoulders",
   "name": "Big Shoulders",
   "desc": "Tiêu đề cao, công nghiệp",
   "tags": [
    "condensed",
    "display"
   ],
   "dur": 10,
   "clip": "style/clips/font/big_shoulders.mp4"
  },
  {
   "section": "font",
   "id": "saira",
   "name": "Saira",
   "desc": "Tech, xe, gaming",
   "tags": [
    "tech",
    "rộng"
   ],
   "dur": 10,
   "clip": "style/clips/font/saira.mp4"
  },
  {
   "section": "font",
   "id": "chakra_petch",
   "name": "Chakra Petch",
   "desc": "Góc cạnh, sci-fi",
   "tags": [
    "tech",
    "góc cạnh"
   ],
   "dur": 10,
   "clip": "style/clips/font/chakra_petch.mp4"
  },
  {
   "section": "font",
   "id": "tektur",
   "name": "Tektur",
   "desc": "Cyber/tech display",
   "tags": [
    "tech",
    "display"
   ],
   "dur": 10,
   "clip": "style/clips/font/tektur.mp4"
  },
  {
   "section": "font",
   "id": "exo2",
   "name": "Exo 2",
   "desc": "Tương lai, điện tử",
   "tags": [
    "tech",
    "tương lai"
   ],
   "dur": 10,
   "clip": "style/clips/font/exo2.mp4"
  },
  {
   "section": "font",
   "id": "kanit",
   "name": "Kanit",
   "desc": "Đậm, hơi nghiêng chất thể thao",
   "tags": [
    "sans",
    "đậm",
    "thể thao"
   ],
   "dur": 10,
   "clip": "style/clips/font/kanit.mp4"
  },
  {
   "section": "font",
   "id": "bungee",
   "name": "Bungee",
   "desc": "Biển hiệu, street",
   "tags": [
    "display",
    "street"
   ],
   "dur": 10,
   "clip": "style/clips/font/bungee.mp4"
  },
  {
   "section": "font",
   "id": "paytone_one",
   "name": "Paytone One",
   "desc": "Tròn đậm, vui, sale",
   "tags": [
    "display",
    "tròn đậm"
   ],
   "dur": 10,
   "clip": "style/clips/font/paytone_one.mp4"
  },
  {
   "section": "font",
   "id": "baloo2",
   "name": "Baloo 2",
   "desc": "Tròn đậm, thân thiện",
   "tags": [
    "tròn",
    "đậm",
    "vui"
   ],
   "dur": 10,
   "clip": "style/clips/font/baloo2.mp4"
  },
  {
   "section": "font",
   "id": "playfair_display",
   "name": "Playfair Display",
   "desc": "Serif sang trọng – slogan",
   "tags": [
    "serif",
    "luxury"
   ],
   "dur": 10,
   "clip": "style/clips/font/playfair_display.mp4"
  },
  {
   "section": "font",
   "id": "cormorant_garamond",
   "name": "Cormorant Garamond",
   "desc": "Serif mảnh, cao cấp",
   "tags": [
    "serif",
    "luxury",
    "mảnh"
   ],
   "dur": 10,
   "clip": "style/clips/font/cormorant_garamond.mp4"
  },
  {
   "section": "font",
   "id": "eb_garamond",
   "name": "EB Garamond",
   "desc": "Serif cổ điển, kể chuyện",
   "tags": [
    "serif",
    "cổ điển"
   ],
   "dur": 10,
   "clip": "style/clips/font/eb_garamond.mp4"
  },
  {
   "section": "font",
   "id": "lora",
   "name": "Lora",
   "desc": "Serif dễ đọc cho câu dài",
   "tags": [
    "serif",
    "thân"
   ],
   "dur": 10,
   "clip": "style/clips/font/lora.mp4"
  },
  {
   "section": "font",
   "id": "prata",
   "name": "Prata",
   "desc": "Didone thời trang",
   "tags": [
    "serif",
    "thời trang"
   ],
   "dur": 10,
   "clip": "style/clips/font/prata.mp4"
  },
  {
   "section": "font",
   "id": "yeseva_one",
   "name": "Yeseva One",
   "desc": "Serif display mềm, nữ tính",
   "tags": [
    "serif",
    "display"
   ],
   "dur": 10,
   "clip": "style/clips/font/yeseva_one.mp4"
  },
  {
   "section": "font",
   "id": "alegreya",
   "name": "Alegreya",
   "desc": "Serif văn học, đậm",
   "tags": [
    "serif",
    "đậm"
   ],
   "dur": 10,
   "clip": "style/clips/font/alegreya.mp4"
  },
  {
   "section": "font",
   "id": "roboto_slab",
   "name": "Roboto Slab",
   "desc": "Slab chắc chắn, kỹ thuật",
   "tags": [
    "slab",
    "chắc"
   ],
   "dur": 10,
   "clip": "style/clips/font/roboto_slab.mp4"
  },
  {
   "section": "font",
   "id": "dancing_script",
   "name": "Dancing Script",
   "desc": "Viết tay mềm – chữ ký",
   "tags": [
    "viết tay",
    "script"
   ],
   "dur": 10,
   "clip": "style/clips/font/dancing_script.mp4"
  },
  {
   "section": "font",
   "id": "pacifico",
   "name": "Pacifico",
   "desc": "Viết tay retro vui",
   "tags": [
    "viết tay",
    "vui"
   ],
   "dur": 10,
   "clip": "style/clips/font/pacifico.mp4"
  },
  {
   "section": "font",
   "id": "lobster",
   "name": "Lobster",
   "desc": "Script retro đậm",
   "tags": [
    "script",
    "retro"
   ],
   "dur": 10,
   "clip": "style/clips/font/lobster.mp4"
  },
  {
   "section": "font",
   "id": "charm",
   "name": "Charm",
   "desc": "Script thanh, lãng mạn",
   "tags": [
    "script",
    "thanh"
   ],
   "dur": 10,
   "clip": "style/clips/font/charm.mp4"
  },
  {
   "section": "font",
   "id": "pattaya",
   "name": "Pattaya",
   "desc": "Script đậm, quảng cáo",
   "tags": [
    "script",
    "đậm"
   ],
   "dur": 10,
   "clip": "style/clips/font/pattaya.mp4"
  },
  {
   "section": "font",
   "id": "alexandria",
   "name": "Alexandria",
   "desc": "Hình học rộng, hiện đại",
   "tags": [
    "sans",
    "hình học",
    "tech"
   ],
   "dur": 10,
   "clip": "style/clips/font/alexandria.mp4"
  },
  {
   "section": "font",
   "id": "archivo_narrow",
   "name": "Archivo Narrow",
   "desc": "Hẹp gọn, chữ thông số",
   "tags": [
    "condensed",
    "thông số"
   ],
   "dur": 10,
   "clip": "style/clips/font/archivo_narrow.mp4"
  },
  {
   "section": "font",
   "id": "bai_jamjuree",
   "name": "Bai Jamjuree",
   "desc": "Tech nhẹ, góc vát",
   "tags": [
    "tech",
    "góc cạnh"
   ],
   "dur": 10,
   "clip": "style/clips/font/bai_jamjuree.mp4"
  },
  {
   "section": "font",
   "id": "commissioner",
   "name": "Commissioner",
   "desc": "Sans mềm, dễ đọc",
   "tags": [
    "sans",
    "thân"
   ],
   "dur": 10,
   "clip": "style/clips/font/commissioner.mp4"
  },
  {
   "section": "font",
   "id": "epilogue",
   "name": "Epilogue",
   "desc": "Grotesk đậm, tạp chí",
   "tags": [
    "sans",
    "display"
   ],
   "dur": 10,
   "clip": "style/clips/font/epilogue.mp4"
  },
  {
   "section": "font",
   "id": "exo",
   "name": "Exo",
   "desc": "Tương lai, khoa học",
   "tags": [
    "tech",
    "tương lai"
   ],
   "dur": 10,
   "clip": "style/clips/font/exo.mp4"
  },
  {
   "section": "font",
   "id": "fira_sans",
   "name": "Fira Sans",
   "desc": "Thân bài rõ, nhân văn",
   "tags": [
    "sans",
    "thân"
   ],
   "dur": 10,
   "clip": "style/clips/font/fira_sans.mp4"
  },
  {
   "section": "font",
   "id": "geist",
   "name": "Geist",
   "desc": "Kiểu Vercel – tech tối giản",
   "tags": [
    "sans",
    "tech",
    "tối giản"
   ],
   "dur": 10,
   "clip": "style/clips/font/geist.mp4"
  },
  {
   "section": "font",
   "id": "geologica",
   "name": "Geologica",
   "desc": "Hiện đại, hơi vuông",
   "tags": [
    "sans",
    "hiện đại"
   ],
   "dur": 10,
   "clip": "style/clips/font/geologica.mp4"
  },
  {
   "section": "font",
   "id": "hanken_grotesk",
   "name": "Hanken Grotesk",
   "desc": "Grotesk sạch",
   "tags": [
    "sans",
    "tối giản"
   ],
   "dur": 10,
   "clip": "style/clips/font/hanken_grotesk.mp4"
  },
  {
   "section": "font",
   "id": "hubot_sans",
   "name": "Hubot Sans",
   "desc": "Kiểu GitHub – tech mạnh",
   "tags": [
    "sans",
    "tech",
    "rộng"
   ],
   "dur": 10,
   "clip": "style/clips/font/hubot_sans.mp4"
  },
  {
   "section": "font",
   "id": "ibm_plex_sans",
   "name": "IBM Plex Sans",
   "desc": "Kỹ thuật, doanh nghiệp",
   "tags": [
    "sans",
    "tech",
    "kỹ thuật"
   ],
   "dur": 10,
   "clip": "style/clips/font/ibm_plex_sans.mp4"
  },
  {
   "section": "font",
   "id": "inter_tight",
   "name": "Inter Tight",
   "desc": "Inter khít cho tiêu đề – rất Apple",
   "tags": [
    "sans",
    "tiêu đề",
    "apple"
   ],
   "dur": 10,
   "clip": "style/clips/font/inter_tight.mp4"
  },
  {
   "section": "font",
   "id": "jura",
   "name": "Jura",
   "desc": "Mảnh, sci-fi",
   "tags": [
    "tech",
    "mảnh"
   ],
   "dur": 10,
   "clip": "style/clips/font/jura.mp4"
  },
  {
   "section": "font",
   "id": "league_spartan",
   "name": "League Spartan",
   "desc": "Hình học đậm, poster",
   "tags": [
    "sans",
    "đậm",
    "hình học"
   ],
   "dur": 10,
   "clip": "style/clips/font/league_spartan.mp4"
  },
  {
   "section": "font",
   "id": "manrope",
   "name": "Manrope",
   "desc": "Hiện đại, mềm",
   "tags": [
    "sans",
    "hiện đại"
   ],
   "dur": 10,
   "clip": "style/clips/font/manrope.mp4"
  },
  {
   "section": "font",
   "id": "mona_sans",
   "name": "Mona Sans",
   "desc": "Display rộng, cá tính",
   "tags": [
    "sans",
    "display"
   ],
   "dur": 10,
   "clip": "style/clips/font/mona_sans.mp4"
  },
  {
   "section": "font",
   "id": "montserrat_alternates",
   "name": "Montserrat Alternates",
   "desc": "Montserrat với nét lạ mắt",
   "tags": [
    "sans",
    "cá tính"
   ],
   "dur": 10,
   "clip": "style/clips/font/montserrat_alternates.mp4"
  },
  {
   "section": "font",
   "id": "onest",
   "name": "Onest",
   "desc": "Sans trung tính, đọc tốt",
   "tags": [
    "sans",
    "thân"
   ],
   "dur": 10,
   "clip": "style/clips/font/onest.mp4"
  },
  {
   "section": "font",
   "id": "suse",
   "name": "SUSE",
   "desc": "Tech gọn",
   "tags": [
    "sans",
    "tech"
   ],
   "dur": 10,
   "clip": "style/clips/font/suse.mp4"
  },
  {
   "section": "font",
   "id": "tiktok_sans",
   "name": "TikTok Sans",
   "desc": "Font chính chủ TikTok",
   "tags": [
    "sans",
    "TikTok"
   ],
   "dur": 10,
   "clip": "style/clips/font/tiktok_sans.mp4"
  },
  {
   "section": "font",
   "id": "wix_madefor_display",
   "name": "Wix Madefor Display",
   "desc": "Display thân thiện",
   "tags": [
    "sans",
    "display"
   ],
   "dur": 10,
   "clip": "style/clips/font/wix_madefor_display.mp4"
  },
  {
   "section": "font",
   "id": "zalando_sans_expanded",
   "name": "Zalando Sans Expanded",
   "desc": "Rất rộng, thời trang",
   "tags": [
    "sans",
    "rộng",
    "thời trang"
   ],
   "dur": 10,
   "clip": "style/clips/font/zalando_sans_expanded.mp4"
  },
  {
   "section": "font",
   "id": "genos",
   "name": "Genos",
   "desc": "Tech hẹp, mảnh",
   "tags": [
    "tech",
    "condensed"
   ],
   "dur": 10,
   "clip": "style/clips/font/genos.mp4"
  },
  {
   "section": "font",
   "id": "goldman",
   "name": "Goldman",
   "desc": "Gaming, góc cạnh",
   "tags": [
    "tech",
    "display"
   ],
   "dur": 10,
   "clip": "style/clips/font/goldman.mp4"
  },
  {
   "section": "font",
   "id": "tilt_warp",
   "name": "Tilt Warp",
   "desc": "Méo 3D vui",
   "tags": [
    "display",
    "3d"
   ],
   "dur": 10,
   "clip": "style/clips/font/tilt_warp.mp4"
  },
  {
   "section": "font",
   "id": "tourney",
   "name": "Tourney",
   "desc": "Thể thao nghiêng",
   "tags": [
    "display",
    "thể thao"
   ],
   "dur": 10,
   "clip": "style/clips/font/tourney.mp4"
  },
  {
   "section": "font",
   "id": "black_ops_one",
   "name": "Black Ops One",
   "desc": "Stencil quân sự",
   "tags": [
    "display",
    "stencil",
    "quân sự"
   ],
   "dur": 10,
   "clip": "style/clips/font/black_ops_one.mp4"
  },
  {
   "section": "font",
   "id": "saira_stencil",
   "name": "Saira Stencil",
   "desc": "Stencil tech",
   "tags": [
    "display",
    "stencil",
    "tech"
   ],
   "dur": 10,
   "clip": "style/clips/font/saira_stencil.mp4"
  },
  {
   "section": "font",
   "id": "major_mono_display",
   "name": "Major Mono Display",
   "desc": "Mono hình học lạ",
   "tags": [
    "mono",
    "display"
   ],
   "dur": 10,
   "clip": "style/clips/font/major_mono_display.mp4"
  },
  {
   "section": "font",
   "id": "xanh_mono",
   "name": "Xanh Mono",
   "desc": "Mono có chân – tác giả Việt",
   "tags": [
    "mono",
    "serif",
    "Việt"
   ],
   "dur": 10,
   "clip": "style/clips/font/xanh_mono.mp4"
  },
  {
   "section": "font",
   "id": "jetbrains_mono",
   "name": "JetBrains Mono",
   "desc": "Code, terminal",
   "tags": [
    "mono",
    "code"
   ],
   "dur": 10,
   "clip": "style/clips/font/jetbrains_mono.mp4"
  },
  {
   "section": "font",
   "id": "space_mono",
   "name": "Space Mono",
   "desc": "Mono retro tech",
   "tags": [
    "mono",
    "retro tech"
   ],
   "dur": 10,
   "clip": "style/clips/font/space_mono.mp4"
  },
  {
   "section": "font",
   "id": "league_gothic",
   "name": "League Gothic",
   "desc": "Rất hẹp, cao – poster",
   "tags": [
    "condensed",
    "poster"
   ],
   "dur": 10,
   "clip": "style/clips/font/league_gothic.mp4"
  },
  {
   "section": "font",
   "id": "fjalla_one",
   "name": "Fjalla One",
   "desc": "Hẹp đậm, tin tức",
   "tags": [
    "condensed",
    "tiêu đề"
   ],
   "dur": 10,
   "clip": "style/clips/font/fjalla_one.mp4"
  },
  {
   "section": "font",
   "id": "francois_one",
   "name": "Francois One",
   "desc": "Hẹp đậm, quảng cáo",
   "tags": [
    "condensed",
    "đậm"
   ],
   "dur": 10,
   "clip": "style/clips/font/francois_one.mp4"
  },
  {
   "section": "font",
   "id": "yanone_kaffeesatz",
   "name": "Yanone Kaffeesatz",
   "desc": "Hẹp nhẹ nhàng",
   "tags": [
    "condensed",
    "nhẹ"
   ],
   "dur": 10,
   "clip": "style/clips/font/yanone_kaffeesatz.mp4"
  },
  {
   "section": "font",
   "id": "dela_gothic_one",
   "name": "Dela Gothic One",
   "desc": "Siêu đậm kiểu Nhật",
   "tags": [
    "display",
    "rất đậm"
   ],
   "dur": 10,
   "clip": "style/clips/font/dela_gothic_one.mp4"
  },
  {
   "section": "font",
   "id": "bungee_outline",
   "name": "Bungee Outline",
   "desc": "Chữ rỗng viền",
   "tags": [
    "display",
    "outline"
   ],
   "dur": 10,
   "clip": "style/clips/font/bungee_outline.mp4"
  },
  {
   "section": "font",
   "id": "rowdies",
   "name": "Rowdies",
   "desc": "Đậm vui, quảng cáo",
   "tags": [
    "display",
    "vui"
   ],
   "dur": 10,
   "clip": "style/clips/font/rowdies.mp4"
  },
  {
   "section": "font",
   "id": "protest_strike",
   "name": "Protest Strike",
   "desc": "Đậm méo, street",
   "tags": [
    "display",
    "cá tính"
   ],
   "dur": 10,
   "clip": "style/clips/font/protest_strike.mp4"
  },
  {
   "section": "font",
   "id": "alfa_slab_one",
   "name": "Alfa Slab One",
   "desc": "Slab siêu đậm, poster",
   "tags": [
    "slab",
    "poster"
   ],
   "dur": 10,
   "clip": "style/clips/font/alfa_slab_one.mp4"
  },
  {
   "section": "font",
   "id": "calistoga",
   "name": "Calistoga",
   "desc": "Retro mềm, thân thiện",
   "tags": [
    "display",
    "retro"
   ],
   "dur": 10,
   "clip": "style/clips/font/calistoga.mp4"
  },
  {
   "section": "font",
   "id": "libre_bodoni",
   "name": "Libre Bodoni",
   "desc": "Bodoni – thời trang cao cấp",
   "tags": [
    "serif",
    "didone",
    "luxury"
   ],
   "dur": 10,
   "clip": "style/clips/font/libre_bodoni.mp4"
  },
  {
   "section": "font",
   "id": "fraunces",
   "name": "Fraunces",
   "desc": "Serif mềm, tạp chí",
   "tags": [
    "serif",
    "tạp chí"
   ],
   "dur": 10,
   "clip": "style/clips/font/fraunces.mp4"
  },
  {
   "section": "font",
   "id": "playfair_display_sc",
   "name": "Playfair Display SC",
   "desc": "Chữ hoa nhỏ sang trọng",
   "tags": [
    "serif",
    "chữ hoa",
    "luxury"
   ],
   "dur": 10,
   "clip": "style/clips/font/playfair_display_sc.mp4"
  },
  {
   "section": "font",
   "id": "cormorant_unicase",
   "name": "Cormorant Unicase",
   "desc": "Unicase thanh lịch",
   "tags": [
    "serif",
    "luxury"
   ],
   "dur": 10,
   "clip": "style/clips/font/cormorant_unicase.mp4"
  },
  {
   "section": "font",
   "id": "luxurious_roman",
   "name": "Luxurious Roman",
   "desc": "La Mã cổ điển",
   "tags": [
    "serif",
    "luxury",
    "La Mã"
   ],
   "dur": 10,
   "clip": "style/clips/font/luxurious_roman.mp4"
  },
  {
   "section": "font",
   "id": "viaoda_libre",
   "name": "Viaoda Libre",
   "desc": "Didone tương phản cao",
   "tags": [
    "serif",
    "display"
   ],
   "dur": 10,
   "clip": "style/clips/font/viaoda_libre.mp4"
  },
  {
   "section": "font",
   "id": "bona_nova",
   "name": "Bona Nova",
   "desc": "Serif cổ điển Ba Lan",
   "tags": [
    "serif",
    "cổ điển"
   ],
   "dur": 10,
   "clip": "style/clips/font/bona_nova.mp4"
  },
  {
   "section": "font",
   "id": "noto_serif_display",
   "name": "Noto Serif Display",
   "desc": "Serif display tương phản",
   "tags": [
    "serif",
    "display",
    "luxury"
   ],
   "dur": 10,
   "clip": "style/clips/font/noto_serif_display.mp4"
  },
  {
   "section": "font",
   "id": "newsreader",
   "name": "Newsreader",
   "desc": "Báo chí, kể chuyện",
   "tags": [
    "serif",
    "báo chí"
   ],
   "dur": 10,
   "clip": "style/clips/font/newsreader.mp4"
  },
  {
   "section": "font",
   "id": "gfs_didot",
   "name": "GFS Didot",
   "desc": "Didot cổ điển",
   "tags": [
    "serif",
    "didone"
   ],
   "dur": 10,
   "clip": "style/clips/font/gfs_didot.mp4"
  },
  {
   "section": "font",
   "id": "great_vibes",
   "name": "Great Vibes",
   "desc": "Script sang – thiệp",
   "tags": [
    "script",
    "luxury"
   ],
   "dur": 10,
   "clip": "style/clips/font/great_vibes.mp4"
  },
  {
   "section": "font",
   "id": "alex_brush",
   "name": "Alex Brush",
   "desc": "Bút lông thanh",
   "tags": [
    "script",
    "bút"
   ],
   "dur": 10,
   "clip": "style/clips/font/alex_brush.mp4"
  },
  {
   "section": "font",
   "id": "pinyon_script",
   "name": "Pinyon Script",
   "desc": "Copperplate cổ điển",
   "tags": [
    "script",
    "cổ điển"
   ],
   "dur": 10,
   "clip": "style/clips/font/pinyon_script.mp4"
  },
  {
   "section": "font",
   "id": "italianno",
   "name": "Italianno",
   "desc": "Script mảnh, nghiêng",
   "tags": [
    "script",
    "mảnh"
   ],
   "dur": 10,
   "clip": "style/clips/font/italianno.mp4"
  },
  {
   "section": "font",
   "id": "luxurious_script",
   "name": "Luxurious Script",
   "desc": "Script luxury bay bổng",
   "tags": [
    "script",
    "luxury"
   ],
   "dur": 10,
   "clip": "style/clips/font/luxurious_script.mp4"
  },
  {
   "section": "font",
   "id": "ms_madi",
   "name": "Ms Madi",
   "desc": "Chữ ký nhanh",
   "tags": [
    "script",
    "chữ ký"
   ],
   "dur": 10,
   "clip": "style/clips/font/ms_madi.mp4"
  },
  {
   "section": "font",
   "id": "playball",
   "name": "Playball",
   "desc": "Script thể thao retro",
   "tags": [
    "script",
    "thể thao retro"
   ],
   "dur": 10,
   "clip": "style/clips/font/playball.mp4"
  },
  {
   "section": "font",
   "id": "sansita_swashed",
   "name": "Sansita Swashed",
   "desc": "Đậm có đuôi bay",
   "tags": [
    "display",
    "swash"
   ],
   "dur": 10,
   "clip": "style/clips/font/sansita_swashed.mp4"
  },
  {
   "section": "font",
   "id": "mansalva",
   "name": "Mansalva",
   "desc": "Bút marker",
   "tags": [
    "viết tay",
    "marker"
   ],
   "dur": 10,
   "clip": "style/clips/font/mansalva.mp4"
  },
  {
   "section": "font",
   "id": "shantell_sans",
   "name": "Shantell Sans",
   "desc": "Viết tay vui, dễ đọc",
   "tags": [
    "viết tay",
    "vui"
   ],
   "dur": 10,
   "clip": "style/clips/font/shantell_sans.mp4"
  },
  {
   "section": "font",
   "id": "patrick_hand",
   "name": "Patrick Hand",
   "desc": "Ghi chú viết tay",
   "tags": [
    "viết tay",
    "ghi chú"
   ],
   "dur": 10,
   "clip": "style/clips/font/patrick_hand.mp4"
  },
  {
   "section": "font",
   "id": "itim",
   "name": "Itim",
   "desc": "Tròn, viết tay",
   "tags": [
    "viết tay",
    "tròn"
   ],
   "dur": 10,
   "clip": "style/clips/font/itim.mp4"
  },
  {
   "section": "font",
   "id": "grandstander",
   "name": "Grandstander",
   "desc": "Tròn nảy, vui",
   "tags": [
    "display",
    "trẻ con",
    "vui"
   ],
   "dur": 10,
   "clip": "style/clips/font/grandstander.mp4"
  },
  {
   "section": "font",
   "id": "roboto",
   "name": "Roboto",
   "desc": "Phổ thông nhất, trung tính",
   "tags": [
    "sans",
    "thân",
    "UI"
   ],
   "dur": 10,
   "clip": "style/clips/font/roboto.mp4"
  },
  {
   "section": "font",
   "id": "open_sans",
   "name": "Open Sans",
   "desc": "Thân thiện, dễ đọc ở cỡ nhỏ",
   "tags": [
    "sans",
    "thân"
   ],
   "dur": 10,
   "clip": "style/clips/font/open_sans.mp4"
  },
  {
   "section": "font",
   "id": "nunito",
   "name": "Nunito",
   "desc": "Bo tròn nhẹ, thân thiện",
   "tags": [
    "sans",
    "tròn",
    "thân"
   ],
   "dur": 10,
   "clip": "style/clips/font/nunito.mp4"
  },
  {
   "section": "font",
   "id": "nunito_sans",
   "name": "Nunito Sans",
   "desc": "Nunito không bo – gọn gàng",
   "tags": [
    "sans",
    "thân"
   ],
   "dur": 10,
   "clip": "style/clips/font/nunito_sans.mp4"
  },
  {
   "section": "font",
   "id": "raleway",
   "name": "Raleway",
   "desc": "Thanh lịch, mảnh, tiêu đề sang",
   "tags": [
    "sans",
    "thanh lịch",
    "tiêu đề"
   ],
   "dur": 10,
   "clip": "style/clips/font/raleway.mp4"
  },
  {
   "section": "font",
   "id": "work_sans",
   "name": "Work Sans",
   "desc": "Grotesk hiện đại, dễ phối",
   "tags": [
    "sans",
    "hiện đại"
   ],
   "dur": 10,
   "clip": "style/clips/font/work_sans.mp4"
  },
  {
   "section": "font",
   "id": "mulish",
   "name": "Mulish",
   "desc": "Tối giản, sạch",
   "tags": [
    "sans",
    "tối giản"
   ],
   "dur": 10,
   "clip": "style/clips/font/mulish.mp4"
  },
  {
   "section": "font",
   "id": "public_sans",
   "name": "Public Sans",
   "desc": "Trung tính, kiểu cơ quan",
   "tags": [
    "sans",
    "trung tính"
   ],
   "dur": 10,
   "clip": "style/clips/font/public_sans.mp4"
  },
  {
   "section": "font",
   "id": "libre_franklin",
   "name": "Libre Franklin",
   "desc": "Franklin Gothic – báo chí, quảng cáo",
   "tags": [
    "sans",
    "báo chí"
   ],
   "dur": 10,
   "clip": "style/clips/font/libre_franklin.mp4"
  },
  {
   "section": "font",
   "id": "noto_sans",
   "name": "Noto Sans",
   "desc": "Chuẩn Google, dấu đẹp",
   "tags": [
    "sans",
    "thân"
   ],
   "dur": 10,
   "clip": "style/clips/font/noto_sans.mp4"
  },
  {
   "section": "font",
   "id": "noto_sans_display",
   "name": "Noto Sans Display",
   "desc": "Noto cho tiêu đề lớn",
   "tags": [
    "sans",
    "display"
   ],
   "dur": 10,
   "clip": "style/clips/font/noto_sans_display.mp4"
  },
  {
   "section": "font",
   "id": "cabin",
   "name": "Cabin",
   "desc": "Nhân văn, ấm",
   "tags": [
    "sans",
    "nhân văn"
   ],
   "dur": 10,
   "clip": "style/clips/font/cabin.mp4"
  },
  {
   "section": "font",
   "id": "chivo",
   "name": "Chivo",
   "desc": "Grotesk đậm, tạp chí",
   "tags": [
    "sans",
    "grotesk",
    "đậm"
   ],
   "dur": 10,
   "clip": "style/clips/font/chivo.mp4"
  },
  {
   "section": "font",
   "id": "barlow",
   "name": "Barlow",
   "desc": "Hơi vuông, năng động",
   "tags": [
    "sans",
    "thể thao"
   ],
   "dur": 10,
   "clip": "style/clips/font/barlow.mp4"
  },
  {
   "section": "font",
   "id": "barlow_semi_condensed",
   "name": "Barlow Semi Condensed",
   "desc": "Hẹp vừa, thông số",
   "tags": [
    "condensed",
    "thể thao"
   ],
   "dur": 10,
   "clip": "style/clips/font/barlow_semi_condensed.mp4"
  },
  {
   "section": "font",
   "id": "asap",
   "name": "Asap",
   "desc": "Gọn, bo nhẹ",
   "tags": [
    "sans",
    "UI"
   ],
   "dur": 10,
   "clip": "style/clips/font/asap.mp4"
  },
  {
   "section": "font",
   "id": "asap_condensed",
   "name": "Asap Condensed",
   "desc": "Hẹp, nhiều chữ",
   "tags": [
    "condensed"
   ],
   "dur": 10,
   "clip": "style/clips/font/asap_condensed.mp4"
  },
  {
   "section": "font",
   "id": "encode_sans",
   "name": "Encode Sans",
   "desc": "Kỹ thuật, rõ",
   "tags": [
    "sans",
    "kỹ thuật"
   ],
   "dur": 10,
   "clip": "style/clips/font/encode_sans.mp4"
  },
  {
   "section": "font",
   "id": "encode_sans_expanded",
   "name": "Encode Sans Expanded",
   "desc": "Rộng, sang",
   "tags": [
    "sans",
    "rộng"
   ],
   "dur": 10,
   "clip": "style/clips/font/encode_sans_expanded.mp4"
  },
  {
   "section": "font",
   "id": "encode_sans_condensed",
   "name": "Encode Sans Condensed",
   "desc": "Hẹp kỹ thuật",
   "tags": [
    "condensed"
   ],
   "dur": 10,
   "clip": "style/clips/font/encode_sans_condensed.mp4"
  },
  {
   "section": "font",
   "id": "lexend_deca",
   "name": "Lexend Deca",
   "desc": "Lexend rộng hơn một nấc",
   "tags": [
    "sans",
    "dễ đọc"
   ],
   "dur": 10,
   "clip": "style/clips/font/lexend_deca.mp4"
  },
  {
   "section": "font",
   "id": "lexend_giga",
   "name": "Lexend Giga",
   "desc": "Rất rộng, tech",
   "tags": [
    "sans",
    "rộng"
   ],
   "dur": 10,
   "clip": "style/clips/font/lexend_giga.mp4"
  },
  {
   "section": "font",
   "id": "lexend_zetta",
   "name": "Lexend Zetta",
   "desc": "Siêu rộng, logo",
   "tags": [
    "sans",
    "siêu rộng"
   ],
   "dur": 10,
   "clip": "style/clips/font/lexend_zetta.mp4"
  },
  {
   "section": "font",
   "id": "maven_pro",
   "name": "Maven Pro",
   "desc": "Tech mềm",
   "tags": [
    "tech",
    "tròn"
   ],
   "dur": 10,
   "clip": "style/clips/font/maven_pro.mp4"
  },
  {
   "section": "font",
   "id": "overpass",
   "name": "Overpass",
   "desc": "Kiểu biển báo giao thông",
   "tags": [
    "sans",
    "biển báo"
   ],
   "dur": 10,
   "clip": "style/clips/font/overpass.mp4"
  },
  {
   "section": "font",
   "id": "questrial",
   "name": "Questrial",
   "desc": "Hình học tối giản",
   "tags": [
    "hình học",
    "tối giản"
   ],
   "dur": 10,
   "clip": "style/clips/font/questrial.mp4"
  },
  {
   "section": "font",
   "id": "varela_round",
   "name": "Varela Round",
   "desc": "Tròn, UI thân thiện",
   "tags": [
    "tròn",
    "thân thiện"
   ],
   "dur": 10,
   "clip": "style/clips/font/varela_round.mp4"
  },
  {
   "section": "font",
   "id": "dosis",
   "name": "Dosis",
   "desc": "Tròn hẹp, nhẹ nhàng",
   "tags": [
    "tròn",
    "hẹp"
   ],
   "dur": 10,
   "clip": "style/clips/font/dosis.mp4"
  },
  {
   "section": "font",
   "id": "signika",
   "name": "Signika",
   "desc": "Biển hiệu, dễ đọc xa",
   "tags": [
    "sans",
    "biển hiệu"
   ],
   "dur": 10,
   "clip": "style/clips/font/signika.mp4"
  },
  {
   "section": "font",
   "id": "prompt",
   "name": "Prompt",
   "desc": "Đậm hiện đại, quảng cáo",
   "tags": [
    "sans",
    "đậm",
    "quảng cáo"
   ],
   "dur": 10,
   "clip": "style/clips/font/prompt.mp4"
  },
  {
   "section": "font",
   "id": "mitr",
   "name": "Mitr",
   "desc": "Tròn đậm, vui",
   "tags": [
    "tròn",
    "đậm"
   ],
   "dur": 10,
   "clip": "style/clips/font/mitr.mp4"
  },
  {
   "section": "font",
   "id": "sarabun",
   "name": "Sarabun",
   "desc": "Thân bài mềm",
   "tags": [
    "sans",
    "thân"
   ],
   "dur": 10,
   "clip": "style/clips/font/sarabun.mp4"
  },
  {
   "section": "font",
   "id": "readex_pro",
   "name": "Readex Pro",
   "desc": "Rộng, dễ đọc",
   "tags": [
    "sans",
    "rộng"
   ],
   "dur": 10,
   "clip": "style/clips/font/readex_pro.mp4"
  },
  {
   "section": "font",
   "id": "reddit_sans",
   "name": "Reddit Sans",
   "desc": "Sans mạng xã hội",
   "tags": [
    "sans",
    "mxh"
   ],
   "dur": 10,
   "clip": "style/clips/font/reddit_sans.mp4"
  },
  {
   "section": "font",
   "id": "radio_canada",
   "name": "Radio Canada",
   "desc": "Truyền thông, rõ ràng",
   "tags": [
    "sans",
    "báo chí"
   ],
   "dur": 10,
   "clip": "style/clips/font/radio_canada.mp4"
  },
  {
   "section": "font",
   "id": "familjen_grotesk",
   "name": "Familjen Grotesk",
   "desc": "Grotesk Bắc Âu",
   "tags": [
    "grotesk",
    "tạp chí"
   ],
   "dur": 10,
   "clip": "style/clips/font/familjen_grotesk.mp4"
  },
  {
   "section": "font",
   "id": "darker_grotesque",
   "name": "Darker Grotesque",
   "desc": "Grotesk cao, mảnh",
   "tags": [
    "grotesk",
    "mảnh"
   ],
   "dur": 10,
   "clip": "style/clips/font/darker_grotesque.mp4"
  },
  {
   "section": "font",
   "id": "anybody",
   "name": "Anybody",
   "desc": "Biến thể rộng, cá tính",
   "tags": [
    "display",
    "rộng"
   ],
   "dur": 10,
   "clip": "style/clips/font/anybody.mp4"
  },
  {
   "section": "font",
   "id": "georama",
   "name": "Georama",
   "desc": "Display co giãn",
   "tags": [
    "sans",
    "display"
   ],
   "dur": 10,
   "clip": "style/clips/font/georama.mp4"
  },
  {
   "section": "font",
   "id": "inclusive_sans",
   "name": "Inclusive Sans",
   "desc": "Tối ưu dễ đọc",
   "tags": [
    "sans",
    "dễ đọc"
   ],
   "dur": 10,
   "clip": "style/clips/font/inclusive_sans.mp4"
  },
  {
   "section": "font",
   "id": "afacad",
   "name": "Afacad",
   "desc": "Hiện đại, hơi hẹp",
   "tags": [
    "sans",
    "hiện đại"
   ],
   "dur": 10,
   "clip": "style/clips/font/afacad.mp4"
  },
  {
   "section": "font",
   "id": "alata",
   "name": "Alata",
   "desc": "Hình học, tiêu đề gọn",
   "tags": [
    "hình học",
    "tiêu đề"
   ],
   "dur": 10,
   "clip": "style/clips/font/alata.mp4"
  },
  {
   "section": "font",
   "id": "ar_one_sans",
   "name": "AR One Sans",
   "desc": "Tech, AR/VR",
   "tags": [
    "sans",
    "tech"
   ],
   "dur": 10,
   "clip": "style/clips/font/ar_one_sans.mp4"
  },
  {
   "section": "font",
   "id": "sn_pro",
   "name": "SN Pro",
   "desc": "UI bo tròn",
   "tags": [
    "sans",
    "tròn",
    "UI"
   ],
   "dur": 10,
   "clip": "style/clips/font/sn_pro.mp4"
  },
  {
   "section": "font",
   "id": "livvic",
   "name": "Livvic",
   "desc": "Mềm, thân thiện",
   "tags": [
    "tròn",
    "mềm"
   ],
   "dur": 10,
   "clip": "style/clips/font/livvic.mp4"
  },
  {
   "section": "font",
   "id": "red_rose",
   "name": "Red Rose",
   "desc": "Display mạnh, poster",
   "tags": [
    "display",
    "mạnh"
   ],
   "dur": 10,
   "clip": "style/clips/font/red_rose.mp4"
  },
  {
   "section": "font",
   "id": "zalando_sans",
   "name": "Zalando Sans",
   "desc": "Sans thời trang",
   "tags": [
    "sans",
    "thời trang"
   ],
   "dur": 10,
   "clip": "style/clips/font/zalando_sans.mp4"
  },
  {
   "section": "font",
   "id": "wix_madefor_text",
   "name": "Wix Madefor Text",
   "desc": "Thân bài thân thiện",
   "tags": [
    "sans",
    "thân"
   ],
   "dur": 10,
   "clip": "style/clips/font/wix_madefor_text.mp4"
  },
  {
   "section": "font",
   "id": "cal_sans",
   "name": "Cal Sans",
   "desc": "Display startup đậm",
   "tags": [
    "display",
    "startup"
   ],
   "dur": 10,
   "clip": "style/clips/font/cal_sans.mp4"
  },
  {
   "section": "font",
   "id": "fira_sans_condensed",
   "name": "Fira Sans Condensed",
   "desc": "Fira hẹp",
   "tags": [
    "condensed"
   ],
   "dur": 10,
   "clip": "style/clips/font/fira_sans_condensed.mp4"
  },
  {
   "section": "font",
   "id": "fira_sans_extra_condensed",
   "name": "Fira Sans Extra Condensed",
   "desc": "Rất hẹp, nhồi chữ",
   "tags": [
    "condensed",
    "rất hẹp"
   ],
   "dur": 10,
   "clip": "style/clips/font/fira_sans_extra_condensed.mp4"
  },
  {
   "section": "font",
   "id": "saira_condensed",
   "name": "Saira Condensed",
   "desc": "Tech hẹp",
   "tags": [
    "condensed",
    "tech"
   ],
   "dur": 10,
   "clip": "style/clips/font/saira_condensed.mp4"
  },
  {
   "section": "font",
   "id": "saira_extra_condensed",
   "name": "Saira Extra Condensed",
   "desc": "Tech rất hẹp",
   "tags": [
    "condensed",
    "tech"
   ],
   "dur": 10,
   "clip": "style/clips/font/saira_extra_condensed.mp4"
  },
  {
   "section": "font",
   "id": "alumni_sans",
   "name": "Alumni Sans",
   "desc": "Cao, hẹp, poster",
   "tags": [
    "condensed",
    "cao"
   ],
   "dur": 10,
   "clip": "style/clips/font/alumni_sans.mp4"
  },
  {
   "section": "font",
   "id": "big_shoulders_inline",
   "name": "Big Shoulders Inline",
   "desc": "Chữ có rãnh trong, công nghiệp",
   "tags": [
    "display",
    "viền trong"
   ],
   "dur": 10,
   "clip": "style/clips/font/big_shoulders_inline.mp4"
  },
  {
   "section": "font",
   "id": "bungee_inline",
   "name": "Bungee Inline",
   "desc": "Bungee có rãnh",
   "tags": [
    "display",
    "street"
   ],
   "dur": 10,
   "clip": "style/clips/font/bungee_inline.mp4"
  },
  {
   "section": "font",
   "id": "bungee_shade",
   "name": "Bungee Shade",
   "desc": "Bungee đổ khối",
   "tags": [
    "display",
    "3d"
   ],
   "dur": 10,
   "clip": "style/clips/font/bungee_shade.mp4"
  },
  {
   "section": "font",
   "id": "bungee_spice",
   "name": "Bungee Spice",
   "desc": "Bungee màu gradient sẵn",
   "tags": [
    "display",
    "màu"
   ],
   "dur": 10,
   "clip": "style/clips/font/bungee_spice.mp4"
  },
  {
   "section": "font",
   "id": "bangers",
   "name": "Bangers",
   "desc": "Truyện tranh, hài",
   "tags": [
    "display",
    "truyện tranh"
   ],
   "dur": 10,
   "clip": "style/clips/font/bangers.mp4"
  },
  {
   "section": "font",
   "id": "sigmar",
   "name": "Sigmar",
   "desc": "Tròn đậm, retro",
   "tags": [
    "display",
    "tròn đậm"
   ],
   "dur": 10,
   "clip": "style/clips/font/sigmar.mp4"
  },
  {
   "section": "font",
   "id": "lalezar",
   "name": "Lalezar",
   "desc": "Đậm, quảng cáo",
   "tags": [
    "display",
    "đậm"
   ],
   "dur": 10,
   "clip": "style/clips/font/lalezar.mp4"
  },
  {
   "section": "font",
   "id": "chonburi",
   "name": "Chonburi",
   "desc": "Serif display tương phản",
   "tags": [
    "serif",
    "display"
   ],
   "dur": 10,
   "clip": "style/clips/font/chonburi.mp4"
  },
  {
   "section": "font",
   "id": "potta_one",
   "name": "Potta One",
   "desc": "Bút lông đậm",
   "tags": [
    "brush",
    "display"
   ],
   "dur": 10,
   "clip": "style/clips/font/potta_one.mp4"
  },
  {
   "section": "font",
   "id": "cherry_bomb_one",
   "name": "Cherry Bomb One",
   "desc": "Tròn mập, dễ thương",
   "tags": [
    "tròn",
    "dễ thương"
   ],
   "dur": 10,
   "clip": "style/clips/font/cherry_bomb_one.mp4"
  },
  {
   "section": "font",
   "id": "coiny",
   "name": "Coiny",
   "desc": "Tròn vui, game",
   "tags": [
    "tròn",
    "vui"
   ],
   "dur": 10,
   "clip": "style/clips/font/coiny.mp4"
  },
  {
   "section": "font",
   "id": "denk_one",
   "name": "Denk One",
   "desc": "Đậm vui",
   "tags": [
    "display",
    "vui"
   ],
   "dur": 10,
   "clip": "style/clips/font/denk_one.mp4"
  },
  {
   "section": "font",
   "id": "vina_sans",
   "name": "Vina Sans",
   "desc": "Condensed poster – tác giả Việt",
   "tags": [
    "condensed",
    "Việt",
    "poster"
   ],
   "dur": 10,
   "clip": "style/clips/font/vina_sans.mp4"
  },
  {
   "section": "font",
   "id": "handjet",
   "name": "Handjet",
   "desc": "Chữ ma trận LED",
   "tags": [
    "pixel",
    "LED"
   ],
   "dur": 10,
   "clip": "style/clips/font/handjet.mp4"
  },
  {
   "section": "font",
   "id": "tilt_neon",
   "name": "Tilt Neon",
   "desc": "Ống neon",
   "tags": [
    "neon",
    "display"
   ],
   "dur": 10,
   "clip": "style/clips/font/tilt_neon.mp4"
  },
  {
   "section": "font",
   "id": "tilt_prism",
   "name": "Tilt Prism",
   "desc": "Lăng kính nhiều nét",
   "tags": [
    "display",
    "khối"
   ],
   "dur": 10,
   "clip": "style/clips/font/tilt_prism.mp4"
  },
  {
   "section": "font",
   "id": "nabla",
   "name": "Nabla",
   "desc": "Khối isometric màu",
   "tags": [
    "3d",
    "màu"
   ],
   "dur": 10,
   "clip": "style/clips/font/nabla.mp4"
  },
  {
   "section": "font",
   "id": "honk",
   "name": "Honk",
   "desc": "Khối 3D màu, vui",
   "tags": [
    "3d",
    "màu"
   ],
   "dur": 10,
   "clip": "style/clips/font/honk.mp4"
  },
  {
   "section": "font",
   "id": "foldit",
   "name": "Foldit",
   "desc": "Gập giấy nhiều màu",
   "tags": [
    "display",
    "gập"
   ],
   "dur": 10,
   "clip": "style/clips/font/foldit.mp4"
  },
  {
   "section": "font",
   "id": "kablammo",
   "name": "Kablammo",
   "desc": "Méo vui, hoạt hình",
   "tags": [
    "display",
    "vui"
   ],
   "dur": 10,
   "clip": "style/clips/font/kablammo.mp4"
  },
  {
   "section": "font",
   "id": "protest_riot",
   "name": "Protest Riot",
   "desc": "Đậm street",
   "tags": [
    "display",
    "street"
   ],
   "dur": 10,
   "clip": "style/clips/font/protest_riot.mp4"
  },
  {
   "section": "font",
   "id": "protest_revolution",
   "name": "Protest Revolution",
   "desc": "Bút lông biểu tình",
   "tags": [
    "brush",
    "street"
   ],
   "dur": 10,
   "clip": "style/clips/font/protest_revolution.mp4"
  },
  {
   "section": "font",
   "id": "unica_one",
   "name": "Unica One",
   "desc": "Hẹp chữ hoa, tech",
   "tags": [
    "hẹp",
    "tech"
   ],
   "dur": 10,
   "clip": "style/clips/font/unica_one.mp4"
  },
  {
   "section": "font",
   "id": "play",
   "name": "Play",
   "desc": "Tech gọn, game",
   "tags": [
    "tech"
   ],
   "dur": 10,
   "clip": "style/clips/font/play.mp4"
  },
  {
   "section": "font",
   "id": "monda",
   "name": "Monda",
   "desc": "Tech, màn hình",
   "tags": [
    "tech"
   ],
   "dur": 10,
   "clip": "style/clips/font/monda.mp4"
  },
  {
   "section": "font",
   "id": "recursive",
   "name": "Recursive",
   "desc": "Lai sans–mono",
   "tags": [
    "sans",
    "mono",
    "code"
   ],
   "dur": 10,
   "clip": "style/clips/font/recursive.mp4"
  },
  {
   "section": "font",
   "id": "roboto_mono",
   "name": "Roboto Mono",
   "desc": "Mono trung tính",
   "tags": [
    "mono",
    "code"
   ],
   "dur": 10,
   "clip": "style/clips/font/roboto_mono.mp4"
  },
  {
   "section": "font",
   "id": "ibm_plex_mono",
   "name": "IBM Plex Mono",
   "desc": "Mono kỹ thuật",
   "tags": [
    "mono",
    "kỹ thuật"
   ],
   "dur": 10,
   "clip": "style/clips/font/ibm_plex_mono.mp4"
  },
  {
   "section": "font",
   "id": "source_code_pro",
   "name": "Source Code Pro",
   "desc": "Mono code",
   "tags": [
    "mono",
    "code"
   ],
   "dur": 10,
   "clip": "style/clips/font/source_code_pro.mp4"
  },
  {
   "section": "font",
   "id": "inconsolata",
   "name": "Inconsolata",
   "desc": "Mono hẹp",
   "tags": [
    "mono",
    "code"
   ],
   "dur": 10,
   "clip": "style/clips/font/inconsolata.mp4"
  },
  {
   "section": "font",
   "id": "geist_mono",
   "name": "Geist Mono",
   "desc": "Mono kiểu Vercel",
   "tags": [
    "mono",
    "tech"
   ],
   "dur": 10,
   "clip": "style/clips/font/geist_mono.mp4"
  },
  {
   "section": "font",
   "id": "victor_mono",
   "name": "Victor Mono",
   "desc": "Mono nghiêng có nét",
   "tags": [
    "mono",
    "code"
   ],
   "dur": 10,
   "clip": "style/clips/font/victor_mono.mp4"
  },
  {
   "section": "font",
   "id": "overpass_mono",
   "name": "Overpass Mono",
   "desc": "Mono biển báo",
   "tags": [
    "mono"
   ],
   "dur": 10,
   "clip": "style/clips/font/overpass_mono.mp4"
  },
  {
   "section": "font",
   "id": "merriweather",
   "name": "Merriweather",
   "desc": "Serif dễ đọc trên màn hình",
   "tags": [
    "serif",
    "thân"
   ],
   "dur": 10,
   "clip": "style/clips/font/merriweather.mp4"
  },
  {
   "section": "font",
   "id": "noto_serif",
   "name": "Noto Serif",
   "desc": "Serif chuẩn, dấu đẹp",
   "tags": [
    "serif",
    "thân"
   ],
   "dur": 10,
   "clip": "style/clips/font/noto_serif.mp4"
  },
  {
   "section": "font",
   "id": "crimson_pro",
   "name": "Crimson Pro",
   "desc": "Serif sách",
   "tags": [
    "serif",
    "sách"
   ],
   "dur": 10,
   "clip": "style/clips/font/crimson_pro.mp4"
  },
  {
   "section": "font",
   "id": "literata",
   "name": "Literata",
   "desc": "Serif đọc sách",
   "tags": [
    "serif",
    "sách"
   ],
   "dur": 10,
   "clip": "style/clips/font/literata.mp4"
  },
  {
   "section": "font",
   "id": "spectral",
   "name": "Spectral",
   "desc": "Serif thanh, màn hình",
   "tags": [
    "serif",
    "thanh lịch"
   ],
   "dur": 10,
   "clip": "style/clips/font/spectral.mp4"
  },
  {
   "section": "font",
   "id": "vollkorn",
   "name": "Vollkorn",
   "desc": "Serif cổ điển đậm",
   "tags": [
    "serif",
    "cổ điển"
   ],
   "dur": 10,
   "clip": "style/clips/font/vollkorn.mp4"
  },
  {
   "section": "font",
   "id": "bitter",
   "name": "Bitter",
   "desc": "Slab dễ đọc",
   "tags": [
    "slab",
    "thân"
   ],
   "dur": 10,
   "clip": "style/clips/font/bitter.mp4"
  },
  {
   "section": "font",
   "id": "old_standard_tt",
   "name": "Old Standard TT",
   "desc": "Kiểu sách thế kỷ 19",
   "tags": [
    "serif",
    "cổ điển"
   ],
   "dur": 10,
   "clip": "style/clips/font/old_standard_tt.mp4"
  },
  {
   "section": "font",
   "id": "cormorant_sc",
   "name": "Cormorant SC",
   "desc": "Chữ hoa nhỏ Cormorant",
   "tags": [
    "serif",
    "chữ hoa",
    "luxury"
   ],
   "dur": 10,
   "clip": "style/clips/font/cormorant_sc.mp4"
  },
  {
   "section": "font",
   "id": "roboto_serif",
   "name": "Roboto Serif",
   "desc": "Serif hiện đại",
   "tags": [
    "serif",
    "hiện đại"
   ],
   "dur": 10,
   "clip": "style/clips/font/roboto_serif.mp4"
  },
  {
   "section": "font",
   "id": "gelasio",
   "name": "Gelasio",
   "desc": "Serif kiểu Georgia",
   "tags": [
    "serif",
    "thân"
   ],
   "dur": 10,
   "clip": "style/clips/font/gelasio.mp4"
  },
  {
   "section": "font",
   "id": "ibm_plex_serif",
   "name": "IBM Plex Serif",
   "desc": "Serif doanh nghiệp",
   "tags": [
    "serif",
    "kỹ thuật"
   ],
   "dur": 10,
   "clip": "style/clips/font/ibm_plex_serif.mp4"
  },
  {
   "section": "font",
   "id": "playfair",
   "name": "Playfair",
   "desc": "Playfair bản co giãn",
   "tags": [
    "serif",
    "display"
   ],
   "dur": 10,
   "clip": "style/clips/font/playfair.mp4"
  },
  {
   "section": "font",
   "id": "montagu_slab",
   "name": "Montagu Slab",
   "desc": "Slab display tương phản",
   "tags": [
    "slab",
    "display"
   ],
   "dur": 10,
   "clip": "style/clips/font/montagu_slab.mp4"
  },
  {
   "section": "font",
   "id": "texturina",
   "name": "Texturina",
   "desc": "Gothic dễ đọc",
   "tags": [
    "serif",
    "gothic"
   ],
   "dur": 10,
   "clip": "style/clips/font/texturina.mp4"
  },
  {
   "section": "font",
   "id": "grenze_gotisch",
   "name": "Grenze Gotisch",
   "desc": "Chữ gothic, rock",
   "tags": [
    "blackletter",
    "gothic"
   ],
   "dur": 10,
   "clip": "style/clips/font/grenze_gotisch.mp4"
  },
  {
   "section": "font",
   "id": "fruktur",
   "name": "Fruktur",
   "desc": "Blackletter mềm",
   "tags": [
    "blackletter"
   ],
   "dur": 10,
   "clip": "style/clips/font/fruktur.mp4"
  },
  {
   "section": "font",
   "id": "bevan",
   "name": "Bevan",
   "desc": "Slab siêu đậm",
   "tags": [
    "slab",
    "đậm"
   ],
   "dur": 10,
   "clip": "style/clips/font/bevan.mp4"
  },
  {
   "section": "font",
   "id": "philosopher",
   "name": "Philosopher",
   "desc": "Sans có nét cổ",
   "tags": [
    "sans",
    "cổ điển"
   ],
   "dur": 10,
   "clip": "style/clips/font/philosopher.mp4"
  },
  {
   "section": "font",
   "id": "allura",
   "name": "Allura",
   "desc": "Script thanh lịch",
   "tags": [
    "script",
    "thanh lịch"
   ],
   "dur": 10,
   "clip": "style/clips/font/allura.mp4"
  },
  {
   "section": "font",
   "id": "allison",
   "name": "Allison",
   "desc": "Script mảnh, nhanh",
   "tags": [
    "script",
    "mảnh"
   ],
   "dur": 10,
   "clip": "style/clips/font/allison.mp4"
  },
  {
   "section": "font",
   "id": "arizonia",
   "name": "Arizonia",
   "desc": "Script cổ điển",
   "tags": [
    "script",
    "cổ điển"
   ],
   "dur": 10,
   "clip": "style/clips/font/arizonia.mp4"
  },
  {
   "section": "font",
   "id": "bad_script",
   "name": "Bad Script",
   "desc": "Viết tay mảnh",
   "tags": [
    "viết tay",
    "mảnh"
   ],
   "dur": 10,
   "clip": "style/clips/font/bad_script.mp4"
  },
  {
   "section": "font",
   "id": "birthstone",
   "name": "Birthstone",
   "desc": "Script luxury",
   "tags": [
    "script",
    "luxury"
   ],
   "dur": 10,
   "clip": "style/clips/font/birthstone.mp4"
  },
  {
   "section": "font",
   "id": "corinthia",
   "name": "Corinthia",
   "desc": "Copperplate sang",
   "tags": [
    "script",
    "luxury"
   ],
   "dur": 10,
   "clip": "style/clips/font/corinthia.mp4"
  },
  {
   "section": "font",
   "id": "ephesis",
   "name": "Ephesis",
   "desc": "Script mềm",
   "tags": [
    "script"
   ],
   "dur": 10,
   "clip": "style/clips/font/ephesis.mp4"
  },
  {
   "section": "font",
   "id": "hurricane",
   "name": "Hurricane",
   "desc": "Bút lông nhanh",
   "tags": [
    "script",
    "bút"
   ],
   "dur": 10,
   "clip": "style/clips/font/hurricane.mp4"
  },
  {
   "section": "font",
   "id": "imperial_script",
   "name": "Imperial Script",
   "desc": "Script hoàng gia",
   "tags": [
    "script",
    "cổ điển"
   ],
   "dur": 10,
   "clip": "style/clips/font/imperial_script.mp4"
  },
  {
   "section": "font",
   "id": "lavishly_yours",
   "name": "Lavishly Yours",
   "desc": "Script bay bổng",
   "tags": [
    "script",
    "luxury"
   ],
   "dur": 10,
   "clip": "style/clips/font/lavishly_yours.mp4"
  },
  {
   "section": "font",
   "id": "moon_dance",
   "name": "Moon Dance",
   "desc": "Script nghệ thuật",
   "tags": [
    "script",
    "nghệ thuật"
   ],
   "dur": 10,
   "clip": "style/clips/font/moon_dance.mp4"
  },
  {
   "section": "font",
   "id": "monte_carlo",
   "name": "MonteCarlo",
   "desc": "Script kiểu thiệp",
   "tags": [
    "script",
    "luxury"
   ],
   "dur": 10,
   "clip": "style/clips/font/monte_carlo.mp4"
  },
  {
   "section": "font",
   "id": "style_script",
   "name": "Style Script",
   "desc": "Script retro đậm",
   "tags": [
    "script",
    "retro"
   ],
   "dur": 10,
   "clip": "style/clips/font/style_script.mp4"
  },
  {
   "section": "font",
   "id": "the_nautigal",
   "name": "The Nautigal",
   "desc": "Script mảnh dài",
   "tags": [
    "script",
    "mảnh"
   ],
   "dur": 10,
   "clip": "style/clips/font/the_nautigal.mp4"
  },
  {
   "section": "font",
   "id": "water_brush",
   "name": "Water Brush",
   "desc": "Bút nước",
   "tags": [
    "brush",
    "nghệ thuật"
   ],
   "dur": 10,
   "clip": "style/clips/font/water_brush.mp4"
  },
  {
   "section": "font",
   "id": "windsong",
   "name": "WindSong",
   "desc": "Script bay bổng",
   "tags": [
    "script",
    "bay bổng"
   ],
   "dur": 10,
   "clip": "style/clips/font/windsong.mp4"
  },
  {
   "section": "font",
   "id": "meow_script",
   "name": "Meow Script",
   "desc": "Script vui",
   "tags": [
    "script",
    "vui"
   ],
   "dur": 10,
   "clip": "style/clips/font/meow_script.mp4"
  },
  {
   "section": "font",
   "id": "merienda",
   "name": "Merienda",
   "desc": "Viết tay đậm, ấm",
   "tags": [
    "viết tay",
    "đậm"
   ],
   "dur": 10,
   "clip": "style/clips/font/merienda.mp4"
  },
  {
   "section": "font",
   "id": "sriracha",
   "name": "Sriracha",
   "desc": "Viết tay bút dạ",
   "tags": [
    "viết tay",
    "vui"
   ],
   "dur": 10,
   "clip": "style/clips/font/sriracha.mp4"
  },
  {
   "section": "font",
   "id": "mali",
   "name": "Mali",
   "desc": "Viết tay trẻ con",
   "tags": [
    "viết tay",
    "trẻ"
   ],
   "dur": 10,
   "clip": "style/clips/font/mali.mp4"
  },
  {
   "section": "font",
   "id": "pangolin",
   "name": "Pangolin",
   "desc": "Ghi chú tròn",
   "tags": [
    "viết tay",
    "ghi chú"
   ],
   "dur": 10,
   "clip": "style/clips/font/pangolin.mp4"
  },
  {
   "section": "font",
   "id": "amatic_sc",
   "name": "Amatic SC",
   "desc": "Viết tay hẹp chữ hoa",
   "tags": [
    "viết tay",
    "hẹp"
   ],
   "dur": 10,
   "clip": "style/clips/font/amatic_sc.mp4"
  },
  {
   "section": "font",
   "id": "fuzzy_bubbles",
   "name": "Fuzzy Bubbles",
   "desc": "Bong bóng mềm",
   "tags": [
    "viết tay",
    "tròn"
   ],
   "dur": 10,
   "clip": "style/clips/font/fuzzy_bubbles.mp4"
  },
  {
   "section": "font",
   "id": "grape_nuts",
   "name": "Grape Nuts",
   "desc": "Ghi chú bút bi",
   "tags": [
    "viết tay",
    "ghi chú"
   ],
   "dur": 10,
   "clip": "style/clips/font/grape_nuts.mp4"
  },
  {
   "section": "font",
   "id": "playpen_sans",
   "name": "Playpen Sans",
   "desc": "Viết tay dễ đọc, giáo dục",
   "tags": [
    "viết tay",
    "dễ đọc"
   ],
   "dur": 10,
   "clip": "style/clips/font/playpen_sans.mp4"
  },
  {
   "section": "font",
   "id": "sedgwick_ave",
   "name": "Sedgwick Ave",
   "desc": "Graffiti street",
   "tags": [
    "graffiti",
    "street"
   ],
   "dur": 10,
   "clip": "style/clips/font/sedgwick_ave.mp4"
  },
  {
   "section": "font",
   "id": "square_peg",
   "name": "Square Peg",
   "desc": "Viết tay nghệ thuật",
   "tags": [
    "viết tay",
    "nghệ thuật"
   ],
   "dur": 10,
   "clip": "style/clips/font/square_peg.mp4"
  },
  {
   "section": "font",
   "id": "gluten",
   "name": "Gluten",
   "desc": "Tròn dẻo, đồ ăn",
   "tags": [
    "display",
    "tròn",
    "vui"
   ],
   "dur": 10,
   "clip": "style/clips/font/gluten.mp4"
  },
  {
   "section": "font",
   "id": "borel",
   "name": "Borel",
   "desc": "Script tròn học trò",
   "tags": [
    "script",
    "tròn"
   ],
   "dur": 10,
   "clip": "style/clips/font/borel.mp4"
  },
  {
   "section": "text",
   "id": "fade_up",
   "name": "Mờ dâng lên",
   "desc": "An toàn cho mọi dòng chữ",
   "tags": [
    "nhẹ",
    "mặc định"
   ],
   "dur": 10,
   "clip": "style/clips/text/fade_up.mp4"
  },
  {
   "section": "text",
   "id": "blur_in",
   "name": "Lấy nét từ mờ",
   "desc": "Tiêu đề sang, chậm rãi",
   "tags": [
    "nhẹ",
    "sang"
   ],
   "dur": 10,
   "clip": "style/clips/text/blur_in.mp4"
  },
  {
   "section": "text",
   "id": "typewriter",
   "name": "Gõ chữ",
   "desc": "POV, kể chuyện, thông số",
   "tags": [
    "kể chuyện"
   ],
   "dur": 10,
   "params": {
    "text1": "POV: tự tay đan túi len"
   },
   "clip": "style/clips/text/typewriter.mp4"
  },
  {
   "section": "text",
   "id": "word_pop",
   "name": "Bật từng từ",
   "desc": "Hook năng lượng kiểu TikTok",
   "tags": [
    "hook",
    "năng lượng"
   ],
   "dur": 10,
   "clip": "style/clips/text/word_pop.mp4"
  },
  {
   "section": "text",
   "id": "char_rise",
   "name": "Từng ký tự trồi lên",
   "desc": "Tiêu đề ngắn, tinh tế",
   "tags": [
    "tinh tế"
   ],
   "dur": 10,
   "clip": "style/clips/text/char_rise.mp4"
  },
  {
   "section": "text",
   "id": "mask_reveal",
   "name": "Lộ từ mép cắt",
   "desc": "Kiểu keynote Apple",
   "tags": [
    "apple",
    "sang"
   ],
   "dur": 10,
   "clip": "style/clips/text/mask_reveal.mp4"
  },
  {
   "section": "text",
   "id": "slide_left",
   "name": "Trượt từ trái",
   "desc": "Nhãn bước, chuyển ý",
   "tags": [
    "bước"
   ],
   "dur": 10,
   "clip": "style/clips/text/slide_left.mp4"
  },
  {
   "section": "text",
   "id": "zoom_settle",
   "name": "Thu từ lớn về",
   "desc": "Hook gây chú ý ngay khung đầu",
   "tags": [
    "hook"
   ],
   "dur": 10,
   "clip": "style/clips/text/zoom_settle.mp4"
  },
  {
   "section": "text",
   "id": "tracking_in",
   "name": "Giãn chữ khép lại",
   "desc": "Logo, tên thương hiệu",
   "tags": [
    "sang",
    "logo"
   ],
   "dur": 10,
   "params": {
    "text1": "TUNND HANDMADE"
   },
   "clip": "style/clips/text/tracking_in.mp4"
  },
  {
   "section": "text",
   "id": "shine_sweep",
   "name": "Vệt sáng lướt",
   "desc": "Tên sản phẩm, khoe thành phẩm",
   "tags": [
    "sang",
    "reveal"
   ],
   "dur": 10,
   "clip": "style/clips/text/shine_sweep.mp4"
  },
  {
   "section": "text",
   "id": "neon_glow",
   "name": "Neon nhấp nháy",
   "desc": "Tech, đêm, gaming",
   "tags": [
    "tech",
    "neon"
   ],
   "dur": 10,
   "params": {
    "text1": "TUNND HANDMADE"
   },
   "clip": "style/clips/text/neon_glow.mp4"
  },
  {
   "section": "text",
   "id": "outline_fill",
   "name": "Viền rồi đổ đầy",
   "desc": "Nhấn từ khoá",
   "tags": [
    "nhấn"
   ],
   "dur": 10,
   "clip": "style/clips/text/outline_fill.mp4"
  },
  {
   "section": "text",
   "id": "gradient_flow",
   "name": "Gradient chảy",
   "desc": "Trẻ trung, nhiều màu",
   "tags": [
    "trẻ"
   ],
   "dur": 10,
   "clip": "style/clips/text/gradient_flow.mp4"
  },
  {
   "section": "text",
   "id": "flip3d",
   "name": "Lật 3D từng từ",
   "desc": "Chuyển ý, đếm bước",
   "tags": [
    "3d"
   ],
   "dur": 10,
   "clip": "style/clips/text/flip3d.mp4"
  },
  {
   "section": "text",
   "id": "bounce_drop",
   "name": "Rơi nảy",
   "desc": "Vui nhộn, hook",
   "tags": [
    "vui",
    "hook"
   ],
   "dur": 10,
   "clip": "style/clips/text/bounce_drop.mp4"
  },
  {
   "section": "text",
   "id": "karaoke",
   "name": "Tô màu theo nhịp",
   "desc": "Slogan theo beat",
   "tags": [
    "beat"
   ],
   "dur": 10,
   "clip": "style/clips/text/karaoke.mp4"
  },
  {
   "section": "text",
   "id": "underline_draw",
   "name": "Gạch chân vẽ ra",
   "desc": "Nhấn lợi ích",
   "tags": [
    "nhấn",
    "lợi ích"
   ],
   "dur": 10,
   "clip": "style/clips/text/underline_draw.mp4"
  },
  {
   "section": "text",
   "id": "marker_highlight",
   "name": "Bút dạ quang",
   "desc": "Ý chính, giải thích",
   "tags": [
    "nhấn"
   ],
   "dur": 10,
   "clip": "style/clips/text/marker_highlight.mp4"
  },
  {
   "section": "text",
   "id": "scramble",
   "name": "Giải mã ký tự",
   "desc": "Tech, số bước",
   "tags": [
    "tech"
   ],
   "dur": 10,
   "params": {
    "text1": "01 · MẶT LƯNG",
    "text2": "02 · QUAI ĐEO"
   },
   "clip": "style/clips/text/scramble.mp4"
  },
  {
   "section": "text",
   "id": "wave",
   "name": "Sóng chữ",
   "desc": "Vui, nhẹ",
   "tags": [
    "vui"
   ],
   "dur": 10,
   "clip": "style/clips/text/wave.mp4"
  },
  {
   "section": "text",
   "id": "glitch_rgb",
   "name": "Glitch RGB",
   "desc": "Tech/cyber",
   "tags": [
    "tech",
    "mạnh"
   ],
   "dur": 10,
   "params": {
    "text1": "TECH KNIT"
   },
   "clip": "style/clips/text/glitch_rgb.mp4"
  },
  {
   "section": "text",
   "id": "box_pop",
   "name": "Hộp nền bật ra",
   "desc": "Nhãn lợi ích, bước",
   "tags": [
    "lợi ích",
    "nhà TuNnD"
   ],
   "dur": 10,
   "params": {
    "text1": "Đáy túi đứng form",
    "text2": "Đều tay từng mũi"
   },
   "clip": "style/clips/text/box_pop.mp4"
  },
  {
   "section": "text",
   "id": "split_line",
   "name": "Tách đôi theo vạch",
   "desc": "Tiêu đề + phụ đề",
   "tags": [
    "sang"
   ],
   "dur": 10,
   "params": {
    "text1": "Túi len cam kèm túi phụ kiện",
    "text2": "Từng mũi đan đều tay"
   },
   "clip": "style/clips/text/split_line.mp4"
  },
  {
   "section": "text",
   "id": "long_shadow",
   "name": "Bóng đổ dài",
   "desc": "Retro, poster",
   "tags": [
    "retro"
   ],
   "dur": 10,
   "clip": "style/clips/text/long_shadow.mp4"
  },
  {
   "section": "text",
   "id": "chrome_metal",
   "name": "Kim loại chrome",
   "desc": "Tech sang, tên sản phẩm",
   "tags": [
    "tech",
    "sang"
   ],
   "dur": 10,
   "params": {
    "text1": "Túi len nắp lon",
    "text2": "Space Black"
   },
   "clip": "style/clips/text/chrome_metal.mp4"
  },
  {
   "section": "text",
   "id": "gold_luxury",
   "name": "Vàng sang trọng",
   "desc": "Luxury, slogan",
   "tags": [
    "luxury"
   ],
   "dur": 10,
   "params": {
    "text1": "TuNnD Handmade",
    "text2": "Xinh từng mũi len"
   },
   "clip": "style/clips/text/gold_luxury.mp4"
  },
  {
   "section": "text",
   "id": "glass_plate",
   "name": "Kính mờ",
   "desc": "Nhãn trên nền nhiều chi tiết",
   "tags": [
    "nhà TuNnD",
    "sang"
   ],
   "dur": 10,
   "params": {
    "text1": "Giữ đúng màu len",
    "text2": "Giặt không phai màu"
   },
   "clip": "style/clips/text/glass_plate.mp4"
  },
  {
   "section": "text",
   "id": "stamp",
   "name": "Đóng dấu",
   "desc": "Cảnh báo, 'ĐỈNH', giá",
   "tags": [
    "mạnh",
    "sale"
   ],
   "dur": 10,
   "params": {
    "text1": "Đỉnh thật sự",
    "text2": "Không xù"
   },
   "clip": "style/clips/text/stamp.mp4"
  },
  {
   "section": "text",
   "id": "counter",
   "name": "Đếm số",
   "desc": "'60 giây', '100%', giá",
   "tags": [
    "số"
   ],
   "dur": 10,
   "params": {
    "text1": "Chỉ 60 giây là xong",
    "text2": "Đan tay 100%"
   },
   "clip": "style/clips/text/counter.mp4"
  },
  {
   "section": "text",
   "id": "rotate_in",
   "name": "Xoay vào từng từ",
   "desc": "Năng động",
   "tags": [
    "năng lượng"
   ],
   "dur": 10,
   "clip": "style/clips/text/rotate_in.mp4"
  },
  {
   "section": "text",
   "id": "stroke_draw",
   "name": "Vẽ nét chữ",
   "desc": "Mở đầu, chữ ký",
   "tags": [
    "tinh tế"
   ],
   "dur": 10,
   "params": {
    "text1": "TuNnD Handmade",
    "text2": "Hoàn hảo"
   },
   "clip": "style/clips/text/stroke_draw.mp4"
  },
  {
   "section": "text",
   "id": "emoji_burst",
   "name": "Bung emoji",
   "desc": "Kết quả vui, khen",
   "tags": [
    "vui"
   ],
   "dur": 10,
   "params": {
    "text1": "Xong rồi nè!",
    "text2": "Quá đẹp luôn"
   },
   "clip": "style/clips/text/emoji_burst.mp4"
  },
  {
   "section": "text",
   "id": "spotlight",
   "name": "Rọi đèn",
   "desc": "Reveal sản phẩm",
   "tags": [
    "reveal",
    "sang"
   ],
   "dur": 10,
   "clip": "style/clips/text/spotlight.mp4"
  },
  {
   "section": "text",
   "id": "two_tone",
   "name": "Tiêu đề 2 màu",
   "desc": "Tiêu đề signature của TuNnD (màu nhấn theo máy)",
   "tags": [
    "nhà TuNnD"
   ],
   "dur": 10,
   "clip": "style/clips/text/two_tone.mp4"
  },
  {
   "section": "text",
   "id": "lower_third",
   "name": "Thanh tên (lower third)",
   "desc": "Giới thiệu sản phẩm/người",
   "tags": [
    "thông tin"
   ],
   "dur": 10,
   "params": {
    "text1": "Túi len nắp lon",
    "text2": "Màn hình từ tính"
   },
   "clip": "style/clips/text/lower_third.mp4"
  },
  {
   "section": "text",
   "id": "caption_pop",
   "name": "Phụ đề TikTok từng từ",
   "desc": "Phụ đề lời nói, vlog",
   "tags": [
    "phụ đề",
    "vlog"
   ],
   "dur": 10,
   "params": {
    "text1": "Hôm nay đan xong túi cam nè",
    "text2": "Màu này xinh quá trời luôn"
   },
   "clip": "style/clips/text/caption_pop.mp4"
  },
  {
   "section": "text",
   "id": "drop_blur",
   "name": "Rơi xuống từ mờ",
   "desc": "Tiêu đề mở cảnh",
   "tags": [
    "nhẹ"
   ],
   "dur": 10,
   "clip": "style/clips/text/drop_blur.mp4"
  },
  {
   "section": "text",
   "id": "slide_up_words",
   "name": "Trượt lên từng từ",
   "desc": "Phụ đề, nhãn bước",
   "tags": [
    "nhẹ",
    "phổ biến"
   ],
   "dur": 10,
   "clip": "style/clips/text/slide_up_words.mp4"
  },
  {
   "section": "text",
   "id": "slide_right",
   "name": "Trượt từ phải",
   "desc": "Đối xứng với trượt trái",
   "tags": [
    "bước"
   ],
   "dur": 10,
   "clip": "style/clips/text/slide_right.mp4"
  },
  {
   "section": "text",
   "id": "zoom_words",
   "name": "Thu từng từ về",
   "desc": "Hook từng nhịp",
   "tags": [
    "hook"
   ],
   "dur": 10,
   "clip": "style/clips/text/zoom_words.mp4"
  },
  {
   "section": "text",
   "id": "elastic",
   "name": "Bật đàn hồi",
   "desc": "Vui, năng lượng",
   "tags": [
    "vui"
   ],
   "dur": 10,
   "clip": "style/clips/text/elastic.mp4"
  },
  {
   "section": "text",
   "id": "swing",
   "name": "Đung đưa bản lề",
   "desc": "Bảng hiệu treo",
   "tags": [
    "vui"
   ],
   "dur": 10,
   "clip": "style/clips/text/swing.mp4"
  },
  {
   "section": "text",
   "id": "skew_in",
   "name": "Nghiêng lao vào",
   "desc": "Thể thao, tốc độ",
   "tags": [
    "năng lượng"
   ],
   "dur": 10,
   "clip": "style/clips/text/skew_in.mp4"
  },
  {
   "section": "text",
   "id": "letter_random",
   "name": "Ký tự hiện ngẫu nhiên",
   "desc": "Bí ẩn, tinh tế",
   "tags": [
    "tinh tế"
   ],
   "dur": 10,
   "clip": "style/clips/text/letter_random.mp4"
  },
  {
   "section": "text",
   "id": "letter_drop",
   "name": "Ký tự rơi nảy",
   "desc": "Vui, trẻ",
   "tags": [
    "vui"
   ],
   "dur": 10,
   "clip": "style/clips/text/letter_drop.mp4"
  },
  {
   "section": "text",
   "id": "letter_spin",
   "name": "Ký tự xoay 3D",
   "desc": "Tech, 3D",
   "tags": [
    "3d"
   ],
   "dur": 10,
   "clip": "style/clips/text/letter_spin.mp4"
  },
  {
   "section": "text",
   "id": "blur_words",
   "name": "Từng từ lấy nét",
   "desc": "Slogan chậm rãi",
   "tags": [
    "sang"
   ],
   "dur": 10,
   "clip": "style/clips/text/blur_words.mp4"
  },
  {
   "section": "text",
   "id": "scatter",
   "name": "Mảnh ghép tụ lại",
   "desc": "Logo, reveal",
   "tags": [
    "reveal"
   ],
   "dur": 10,
   "params": {
    "text1": "TUNND HANDMADE"
   },
   "clip": "style/clips/text/scatter.mp4"
  },
  {
   "section": "text",
   "id": "wipe_bar",
   "name": "Quét có vạch dẫn",
   "desc": "Tiêu đề tech",
   "tags": [
    "tech"
   ],
   "dur": 10,
   "clip": "style/clips/text/wipe_bar.mp4"
  },
  {
   "section": "text",
   "id": "diag_reveal",
   "name": "Lộ chéo",
   "desc": "Năng động",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "clip": "style/clips/text/diag_reveal.mp4"
  },
  {
   "section": "text",
   "id": "circle_reveal",
   "name": "Lộ vòng tròn",
   "desc": "Tập trung",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "clip": "style/clips/text/circle_reveal.mp4"
  },
  {
   "section": "text",
   "id": "shutter",
   "name": "Hai nửa ghép lại",
   "desc": "Tiêu đề điện ảnh",
   "tags": [
    "cinematic"
   ],
   "dur": 10,
   "clip": "style/clips/text/shutter.mp4"
  },
  {
   "section": "text",
   "id": "pulse_beat",
   "name": "Đập theo beat",
   "desc": "Theo nhịp nhạc",
   "tags": [
    "beat"
   ],
   "dur": 10,
   "clip": "style/clips/text/pulse_beat.mp4"
  },
  {
   "section": "text",
   "id": "jitter",
   "name": "Rung tay",
   "desc": "Vlog, ồn ào",
   "tags": [
    "vlog"
   ],
   "dur": 10,
   "clip": "style/clips/text/jitter.mp4"
  },
  {
   "section": "text",
   "id": "flicker_in",
   "name": "Nhấp nháy bật lên",
   "desc": "Phim cũ, neon",
   "tags": [
    "retro"
   ],
   "dur": 10,
   "clip": "style/clips/text/flicker_in.mp4"
  },
  {
   "section": "text",
   "id": "rainbow",
   "name": "Cầu vồng chảy",
   "desc": "Vui, trẻ",
   "tags": [
    "trẻ"
   ],
   "dur": 10,
   "clip": "style/clips/text/rainbow.mp4"
  },
  {
   "section": "text",
   "id": "glow_breathe",
   "name": "Phát sáng thở",
   "desc": "Đêm, tech",
   "tags": [
    "neon"
   ],
   "dur": 10,
   "clip": "style/clips/text/glow_breathe.mp4"
  },
  {
   "section": "text",
   "id": "box_wipe",
   "name": "Hộp quét lộ chữ",
   "desc": "Kinetic kiểu agency",
   "tags": [
    "kinetic"
   ],
   "dur": 10,
   "clip": "style/clips/text/box_wipe.mp4"
  },
  {
   "section": "text",
   "id": "brackets",
   "name": "Ngoặc mở ra",
   "desc": "Tech, ghi chú",
   "tags": [
    "tech"
   ],
   "dur": 10,
   "params": {
    "text1": "Túi len handmade",
    "text2": "Màn từ tính"
   },
   "clip": "style/clips/text/brackets.mp4"
  },
  {
   "section": "text",
   "id": "slot_roll",
   "name": "Quay số từng từ",
   "desc": "Bất ngờ, reveal",
   "tags": [
    "vui"
   ],
   "dur": 10,
   "clip": "style/clips/text/slot_roll.mp4"
  },
  {
   "section": "text",
   "id": "typewriter_box",
   "name": "Terminal gõ lệnh",
   "desc": "Tech, code",
   "tags": [
    "tech",
    "code"
   ],
   "dur": 10,
   "params": {
    "text1": "knit bag --handmade",
    "text2": "done ✓ 18 phút"
   },
   "clip": "style/clips/text/typewriter_box.mp4"
  },
  {
   "section": "text",
   "id": "handwrite",
   "name": "Viết tay hiện dần",
   "desc": "Chữ ký, cảm xúc",
   "tags": [
    "viết tay"
   ],
   "dur": 10,
   "params": {
    "text1": "TuNnD Handmade",
    "text2": "Cảm ơn bạn",
    "font": "dancing_script"
   },
   "clip": "style/clips/text/handwrite.mp4"
  },
  {
   "section": "text",
   "id": "echo_trail",
   "name": "Vệt bóng kéo",
   "desc": "Kinetic, nhịp nhanh",
   "tags": [
    "kinetic"
   ],
   "dur": 10,
   "clip": "style/clips/text/echo_trail.mp4"
  },
  {
   "section": "text",
   "id": "depth_3d",
   "name": "Khối 3D",
   "desc": "Poster, retro",
   "tags": [
    "3d",
    "retro"
   ],
   "dur": 10,
   "params": {
    "text1": "SALE 20%",
    "text2": "Đặt ngay"
   },
   "clip": "style/clips/text/depth_3d.mp4"
  },
  {
   "section": "text",
   "id": "outline_stack",
   "name": "Viền xếp tầng",
   "desc": "Kinetic, thời trang",
   "tags": [
    "kinetic"
   ],
   "dur": 10,
   "clip": "style/clips/text/outline_stack.mp4"
  },
  {
   "section": "text",
   "id": "news_ticker",
   "name": "Băng tin chạy",
   "desc": "Thông báo, khuyến mãi",
   "tags": [
    "thông tin"
   ],
   "dur": 10,
   "params": {
    "text1": "Giảm 20% túi len handmade",
    "text2": "Đan tay tại TuNnD – có sẵn, giao ngay"
   },
   "clip": "style/clips/text/news_ticker.mp4"
  },
  {
   "section": "text",
   "id": "sticker",
   "name": "Sticker viền trắng",
   "desc": "Vui, mạng xã hội",
   "tags": [
    "vui",
    "mxh"
   ],
   "dur": 10,
   "params": {
    "text1": "Xinh xỉu",
    "text2": "Hợp màu outfit"
   },
   "clip": "style/clips/text/sticker.mp4"
  },
  {
   "section": "text",
   "id": "bubble",
   "name": "Bong bóng thoại",
   "desc": "Lời thoại, hỏi đáp",
   "tags": [
    "vui"
   ],
   "dur": 10,
   "params": {
    "text1": "Len có bị xù không?",
    "text2": "Không hề nha!"
   },
   "clip": "style/clips/text/bubble.mp4"
  },
  {
   "section": "text",
   "id": "hashtag",
   "name": "Hashtag bật ra",
   "desc": "Mạng xã hội",
   "tags": [
    "mxh"
   ],
   "dur": 10,
   "params": {
    "text1": "túi len handmade",
    "text2": "đan đẹp, len mịn"
   },
   "clip": "style/clips/text/hashtag.mp4"
  },
  {
   "section": "text",
   "id": "badge_circle",
   "name": "Huy hiệu tròn",
   "desc": "Giá, khuyến mãi",
   "tags": [
    "sale"
   ],
   "dur": 10,
   "params": {
    "text1": "−20%",
    "text2": "Bảo hành 1 năm"
   },
   "clip": "style/clips/text/badge_circle.mp4"
  },
  {
   "section": "text",
   "id": "underline_slide",
   "name": "Gạch trên rồi chữ",
   "desc": "Tiêu đề tối giản",
   "tags": [
    "tối giản"
   ],
   "dur": 10,
   "clip": "style/clips/text/underline_slide.mp4"
  },
  {
   "section": "text",
   "id": "gradient_wipe",
   "name": "Quét gradient",
   "desc": "Reveal sang",
   "tags": [
    "sang"
   ],
   "dur": 10,
   "clip": "style/clips/text/gradient_wipe.mp4"
  },
  {
   "section": "text",
   "id": "p_hook_yellow",
   "name": "Hook vàng viền đen",
   "desc": "Kiểu TikTok viral: Anton vàng viền đen bật từng từ",
   "tags": [
    "preset",
    "hook",
    "tiktok"
   ],
   "dur": 10,
   "params": {
    "anim": "word_pop",
    "look": "yellow_stroke",
    "font": "anton",
    "text1": "ĐỪNG BỎ LỠ MẪU MỚI!"
   },
   "clip": "style/clips/text/p_hook_yellow.mp4"
  },
  {
   "section": "text",
   "id": "p_hook_white",
   "name": "Hook trắng viền đen",
   "desc": "Chữ hẹp cao, thu từ lớn về",
   "tags": [
    "preset",
    "hook"
   ],
   "dur": 10,
   "params": {
    "anim": "zoom_settle",
    "look": "white_stroke",
    "font": "league_gothic",
    "text1": "MẪU MỚI TINH"
   },
   "clip": "style/clips/text/p_hook_white.mp4"
  },
  {
   "section": "text",
   "id": "p_label_white_box",
   "name": "Nhãn hộp trắng",
   "desc": "Trượt lên trong hộp trắng – rõ trên mọi nền",
   "tags": [
    "preset",
    "nhãn"
   ],
   "dur": 10,
   "params": {
    "anim": "slide_up_words",
    "look": "black_on_white",
    "font": "inter"
   },
   "clip": "style/clips/text/p_label_white_box.mp4"
  },
  {
   "section": "text",
   "id": "p_label_black_box",
   "name": "Nhãn hộp đen",
   "desc": "Hộp đen tối giản",
   "tags": [
    "preset",
    "nhãn"
   ],
   "dur": 10,
   "params": {
    "anim": "fade_up",
    "look": "white_on_black",
    "font": "be_vietnam_pro"
   },
   "clip": "style/clips/text/p_label_black_box.mp4"
  },
  {
   "section": "text",
   "id": "p_pill_accent",
   "name": "Viên nhãn màu nhấn",
   "desc": "Bật đàn hồi trong viên bo tròn",
   "tags": [
    "preset",
    "nhãn",
    "nhà TuNnD"
   ],
   "dur": 10,
   "params": {
    "anim": "elastic",
    "look": "accent_box",
    "font": "plus_jakarta_sans",
    "text1": "Đan tay 100%",
    "text2": "Không bai, không dão"
   },
   "clip": "style/clips/text/p_pill_accent.mp4"
  },
  {
   "section": "text",
   "id": "p_gold_serif",
   "name": "Serif vàng sang",
   "desc": "Playfair vàng lấy nét chậm",
   "tags": [
    "preset",
    "luxury"
   ],
   "dur": 10,
   "params": {
    "anim": "blur_in",
    "look": "gold",
    "font": "playfair_display",
    "text1": "Đẳng cấp từng chi tiết",
    "text2": "TuNnD Handmade"
   },
   "clip": "style/clips/text/p_gold_serif.mp4"
  },
  {
   "section": "text",
   "id": "p_lux_bodoni",
   "name": "Bodoni thời trang",
   "desc": "Giãn chữ khép lại, kiểu tạp chí thời trang",
   "tags": [
    "preset",
    "luxury"
   ],
   "dur": 10,
   "params": {
    "anim": "tracking_in",
    "look": "gold",
    "font": "libre_bodoni",
    "text1": "TUNND",
    "text2": "Túi len handmade"
   },
   "clip": "style/clips/text/p_lux_bodoni.mp4"
  },
  {
   "section": "text",
   "id": "p_neon_cyan",
   "name": "Neon xanh tech",
   "desc": "Nhấp nháy bật lên, font tech",
   "tags": [
    "preset",
    "tech",
    "neon"
   ],
   "dur": 10,
   "params": {
    "anim": "flicker_in",
    "look": "neon_cyan",
    "font": "tektur",
    "text1": "TECH KNIT",
    "text2": "Màn từ tính"
   },
   "clip": "style/clips/text/p_neon_cyan.mp4"
  },
  {
   "section": "text",
   "id": "p_neon_pink",
   "name": "Neon hồng",
   "desc": "Đập theo beat, rộng, hồng neon",
   "tags": [
    "preset",
    "neon"
   ],
   "dur": 10,
   "params": {
    "anim": "pulse_beat",
    "look": "neon_pink",
    "font": "unbounded",
    "text1": "NIGHT MODE",
    "text2": "Len Midnight"
   },
   "clip": "style/clips/text/p_neon_pink.mp4"
  },
  {
   "section": "text",
   "id": "p_outline_kinetic",
   "name": "Chữ rỗng kinetic",
   "desc": "Viền trắng trượt lên từng từ",
   "tags": [
    "preset",
    "kinetic"
   ],
   "dur": 10,
   "params": {
    "anim": "slide_up_words",
    "look": "outline",
    "font": "anton",
    "text1": "BẢO VỆ TUYỆT ĐỐI"
   },
   "clip": "style/clips/text/p_outline_kinetic.mp4"
  },
  {
   "section": "text",
   "id": "p_hard_shadow",
   "name": "Bóng cứng vui nhộn",
   "desc": "Rơi nảy, bóng đổ cứng",
   "tags": [
    "preset",
    "vui"
   ],
   "dur": 10,
   "params": {
    "anim": "bounce_drop",
    "look": "hard_shadow",
    "font": "paytone_one"
   },
   "clip": "style/clips/text/p_hard_shadow.mp4"
  },
  {
   "section": "text",
   "id": "p_pastel_cute",
   "name": "Pastel dễ thương",
   "desc": "Sóng chữ hồng pastel, font tròn",
   "tags": [
    "preset",
    "dễ thương"
   ],
   "dur": 10,
   "params": {
    "anim": "wave",
    "look": "pastel",
    "font": "comfortaa",
    "text1": "Xinh như mới",
    "text2": "Màu hồng Blush"
   },
   "clip": "style/clips/text/p_pastel_cute.mp4"
  },
  {
   "section": "text",
   "id": "p_mint_fresh",
   "name": "Bạc hà tươi",
   "desc": "Ký tự rơi nảy, xanh bạc hà",
   "tags": [
    "preset",
    "tươi"
   ],
   "dur": 10,
   "params": {
    "anim": "letter_drop",
    "look": "mint",
    "font": "quicksand"
   },
   "clip": "style/clips/text/p_mint_fresh.mp4"
  },
  {
   "section": "text",
   "id": "p_breaking_red",
   "name": "Tin nóng đỏ",
   "desc": "Nghiêng lao vào trong hộp đỏ",
   "tags": [
    "preset",
    "khuyến mãi"
   ],
   "dur": 10,
   "params": {
    "anim": "skew_in",
    "look": "red_alert",
    "font": "oswald",
    "text1": "GIẢM 20% HÔM NAY",
    "text2": "CHỈ 3 NGÀY"
   },
   "clip": "style/clips/text/p_breaking_red.mp4"
  },
  {
   "section": "text",
   "id": "p_glass_label",
   "name": "Nhãn kính mờ",
   "desc": "Kính mờ + Manrope",
   "tags": [
    "preset",
    "sang"
   ],
   "dur": 10,
   "params": {
    "anim": "fade_up",
    "look": "glass",
    "font": "manrope",
    "text1": "Giữ đúng màu len",
    "text2": "Giặt không phai màu"
   },
   "clip": "style/clips/text/p_glass_label.mp4"
  },
  {
   "section": "text",
   "id": "p_thin_elegant",
   "name": "Mảnh thanh lịch",
   "desc": "Ký tự trồi lên, serif mảnh",
   "tags": [
    "preset",
    "luxury"
   ],
   "dur": 10,
   "params": {
    "anim": "char_rise",
    "look": "thin",
    "font": "cormorant_garamond",
    "text1": "Tinh tế trong từng góc"
   },
   "clip": "style/clips/text/p_thin_elegant.mp4"
  },
  {
   "section": "text",
   "id": "p_script_gold",
   "name": "Script vàng",
   "desc": "Great Vibes vàng lấy nét từng từ",
   "tags": [
    "preset",
    "luxury",
    "script"
   ],
   "dur": 10,
   "params": {
    "anim": "blur_words",
    "look": "gold",
    "font": "great_vibes",
    "text1": "TuNnD Handmade",
    "text2": "Made with love"
   },
   "clip": "style/clips/text/p_script_gold.mp4"
  },
  {
   "section": "text",
   "id": "p_mono_terminal",
   "name": "Mono kỹ thuật",
   "desc": "Gõ chữ trong hộp đen, font code",
   "tags": [
    "preset",
    "tech"
   ],
   "dur": 10,
   "params": {
    "anim": "typewriter",
    "look": "white_on_black",
    "font": "jetbrains_mono",
    "text1": "Mẫu: Túi len nắp lon",
    "text2": "Len: Cotton milk"
   },
   "clip": "style/clips/text/p_mono_terminal.mp4"
  },
  {
   "section": "text",
   "id": "p_sport_italic",
   "name": "Thể thao nghiêng",
   "desc": "Trượt nhanh, viền trắng, condensed",
   "tags": [
    "preset",
    "năng lượng"
   ],
   "dur": 10,
   "params": {
    "anim": "slide_left",
    "look": "white_stroke",
    "font": "barlow_condensed",
    "text1": "NHANH – GỌN – ĐẸP"
   },
   "clip": "style/clips/text/p_sport_italic.mp4"
  },
  {
   "section": "text",
   "id": "p_tech_spec",
   "name": "Thông số kỹ thuật",
   "desc": "Hộp đen + Space Mono",
   "tags": [
    "preset",
    "tech"
   ],
   "dur": 10,
   "params": {
    "anim": "slide_up_words",
    "look": "white_on_black",
    "font": "space_mono",
    "text1": "Dày 0.2mm · Chống xước",
    "text2": "Từ tính · Tháo lắp 1 giây"
   },
   "clip": "style/clips/text/p_tech_spec.mp4"
  },
  {
   "section": "text",
   "id": "p_minimal_apple",
   "name": "Tối giản Apple",
   "desc": "Lộ từ mép cắt, Inter Tight",
   "tags": [
    "preset",
    "apple",
    "tối giản"
   ],
   "dur": 10,
   "params": {
    "anim": "mask_reveal",
    "look": "white",
    "font": "inter_tight",
    "text1": "Pro. Bảo vệ. Đẹp.",
    "text2": "Túi len handmade"
   },
   "clip": "style/clips/text/p_minimal_apple.mp4"
  },
  {
   "section": "text",
   "id": "p_bold_poster",
   "name": "Poster siêu đậm",
   "desc": "Ký tự xoay 3D, Dela Gothic",
   "tags": [
    "preset",
    "poster"
   ],
   "dur": 10,
   "params": {
    "anim": "letter_spin",
    "look": "hard_shadow",
    "font": "dela_gothic_one",
    "text1": "ĐỈNH CAO"
   },
   "clip": "style/clips/text/p_bold_poster.mp4"
  },
  {
   "section": "text",
   "id": "p_handnote",
   "name": "Ghi chú viết tay",
   "desc": "Patrick Hand, mờ dâng",
   "tags": [
    "preset",
    "viết tay"
   ],
   "dur": 10,
   "params": {
    "anim": "fade_up",
    "look": "white",
    "font": "patrick_hand",
    "text1": "Nhớ giặt tay nhẹ nhàng nha",
    "text2": "Móc từ giữa ra viền"
   },
   "clip": "style/clips/text/p_handnote.mp4"
  },
  {
   "section": "text",
   "id": "p_round_fun",
   "name": "Chữ tròn vui",
   "desc": "Grandstander viền đen bật đàn hồi",
   "tags": [
    "preset",
    "vui"
   ],
   "dur": 10,
   "params": {
    "anim": "elastic",
    "look": "white_stroke",
    "font": "grandstander",
    "text1": "Yêu quá đi!",
    "text2": "Đẹp xuất sắc"
   },
   "clip": "style/clips/text/p_round_fun.mp4"
  },
  {
   "section": "text",
   "id": "p_editorial",
   "name": "Tạp chí",
   "desc": "Fraunces trượt lên từng từ",
   "tags": [
    "preset",
    "tạp chí"
   ],
   "dur": 10,
   "params": {
    "anim": "slide_up_words",
    "look": "white",
    "font": "fraunces",
    "text1": "Câu chuyện của một chiếc túi len"
   },
   "clip": "style/clips/text/p_editorial.mp4"
  },
  {
   "section": "text",
   "id": "p_y2k",
   "name": "Y2K",
   "desc": "Chữ rỗng Bungee, neon hồng hiện ngẫu nhiên",
   "tags": [
    "preset",
    "y2k"
   ],
   "dur": 10,
   "params": {
    "anim": "letter_random",
    "look": "neon_pink",
    "font": "bungee_outline",
    "text1": "Y2K KNIT"
   },
   "clip": "style/clips/text/p_y2k.mp4"
  },
  {
   "section": "text",
   "id": "p_luxury_caps",
   "name": "Chữ hoa sang",
   "desc": "Cormorant Unicase giãn chữ",
   "tags": [
    "preset",
    "luxury"
   ],
   "dur": 10,
   "params": {
    "anim": "tracking_in",
    "look": "white",
    "font": "cormorant_unicase",
    "text1": "TuNnD Atelier"
   },
   "clip": "style/clips/text/p_luxury_caps.mp4"
  },
  {
   "section": "text",
   "id": "p_tiktok_native",
   "name": "Chữ TikTok gốc",
   "desc": "TikTok Sans hộp trắng trượt lên",
   "tags": [
    "preset",
    "tiktok"
   ],
   "dur": 10,
   "params": {
    "anim": "slide_up_words",
    "look": "black_on_white",
    "font": "tiktok_sans",
    "text1": "Mình đan túi len nè",
    "text2": "Kết quả bất ngờ lắm"
   },
   "clip": "style/clips/text/p_tiktok_native.mp4"
  },
  {
   "section": "text",
   "id": "char_fade",
   "name": "Từng ký tự hiện mờ",
   "desc": "Nhẹ, tinh tế cho tiêu đề ngắn",
   "tags": [
    "nhẹ",
    "tinh tế"
   ],
   "dur": 10,
   "clip": "style/clips/text/char_fade.mp4"
  },
  {
   "section": "text",
   "id": "char_blur",
   "name": "Từng ký tự lấy nét",
   "desc": "Sang, chậm rãi",
   "tags": [
    "sang"
   ],
   "dur": 10,
   "clip": "style/clips/text/char_blur.mp4"
  },
  {
   "section": "text",
   "id": "char_scale_down",
   "name": "Ký tự thu từ lớn",
   "desc": "Hook, nhấn mạnh",
   "tags": [
    "hook"
   ],
   "dur": 10,
   "clip": "style/clips/text/char_scale_down.mp4"
  },
  {
   "section": "text",
   "id": "char_slide_left",
   "name": "Ký tự trượt nối đuôi",
   "desc": "Năng động, gọn",
   "tags": [
    "năng lượng"
   ],
   "dur": 10,
   "clip": "style/clips/text/char_slide_left.mp4"
  },
  {
   "section": "text",
   "id": "char_flip_x",
   "name": "Ký tự lật dọc 3D",
   "desc": "Tech, bảng lật",
   "tags": [
    "3d",
    "tech"
   ],
   "dur": 10,
   "clip": "style/clips/text/char_flip_x.mp4"
  },
  {
   "section": "text",
   "id": "char_wave_in",
   "name": "Ký tự sóng rồi lặng",
   "desc": "Vui, mềm mại",
   "tags": [
    "vui"
   ],
   "dur": 10,
   "clip": "style/clips/text/char_wave_in.mp4"
  },
  {
   "section": "text",
   "id": "char_color_cascade",
   "name": "Ký tự đổi màu lan",
   "desc": "Màu nhấn chạy qua chữ",
   "tags": [
    "nhấn"
   ],
   "dur": 10,
   "clip": "style/clips/text/char_color_cascade.mp4"
  },
  {
   "section": "text",
   "id": "char_spring_pop",
   "name": "Ký tự bật lò xo",
   "desc": "Vui, năng lượng",
   "tags": [
    "vui",
    "năng lượng"
   ],
   "dur": 10,
   "clip": "style/clips/text/char_spring_pop.mp4"
  },
  {
   "section": "text",
   "id": "char_skate",
   "name": "Ký tự trượt nghiêng",
   "desc": "Tốc độ, thể thao",
   "tags": [
    "năng lượng",
    "thể thao"
   ],
   "dur": 10,
   "clip": "style/clips/text/char_skate.mp4"
  },
  {
   "section": "text",
   "id": "char_from_center",
   "name": "Hiện từ giữa ra",
   "desc": "Logo, tên sản phẩm",
   "tags": [
    "sang",
    "logo"
   ],
   "dur": 10,
   "params": {
    "text1": "TUNND HANDMADE"
   },
   "clip": "style/clips/text/char_from_center.mp4"
  },
  {
   "section": "text",
   "id": "words_alternate",
   "name": "Từ vào xen trái phải",
   "desc": "Nhịp điệu, slogan",
   "tags": [
    "kinetic"
   ],
   "dur": 10,
   "clip": "style/clips/text/words_alternate.mp4"
  },
  {
   "section": "text",
   "id": "word_fall",
   "name": "Từ rơi xoay",
   "desc": "Vui, bất ngờ",
   "tags": [
    "vui"
   ],
   "dur": 10,
   "clip": "style/clips/text/word_fall.mp4"
  },
  {
   "section": "text",
   "id": "word_blur_up",
   "name": "Từ trồi lên lấy nét",
   "desc": "Phụ đề sang",
   "tags": [
    "sang",
    "phổ biến"
   ],
   "dur": 10,
   "clip": "style/clips/text/word_blur_up.mp4"
  },
  {
   "section": "text",
   "id": "word_flip_down",
   "name": "Từ lật xuống",
   "desc": "Bảng hiệu, 3D",
   "tags": [
    "3d"
   ],
   "dur": 10,
   "clip": "style/clips/text/word_flip_down.mp4"
  },
  {
   "section": "text",
   "id": "word_stretch",
   "name": "Từ co giãn ngang",
   "desc": "Kinetic mạnh",
   "tags": [
    "kinetic"
   ],
   "dur": 10,
   "clip": "style/clips/text/word_stretch.mp4"
  },
  {
   "section": "text",
   "id": "word_box_cascade",
   "name": "Hộp màu từng từ",
   "desc": "Nhãn lợi ích nổi bật",
   "tags": [
    "nhãn",
    "nhà TuNnD"
   ],
   "dur": 10,
   "params": {
    "text1": "Đáy túi đứng form",
    "text2": "Đều tay từng mũi"
   },
   "clip": "style/clips/text/word_box_cascade.mp4"
  },
  {
   "section": "text",
   "id": "word_highlight_seq",
   "name": "Tô nền từng từ",
   "desc": "Đọc theo nhịp, karaoke nền",
   "tags": [
    "beat"
   ],
   "dur": 10,
   "clip": "style/clips/text/word_highlight_seq.mp4"
  },
  {
   "section": "text",
   "id": "word_zoom_through",
   "name": "Từ lao từ camera",
   "desc": "Hook, kịch tính",
   "tags": [
    "hook",
    "mạnh"
   ],
   "dur": 10,
   "clip": "style/clips/text/word_zoom_through.mp4"
  },
  {
   "section": "text",
   "id": "word_cycle",
   "name": "Từng từ lớn rồi cả câu",
   "desc": "Flash card, nhịp nhanh",
   "tags": [
    "hook",
    "nhịp nhanh"
   ],
   "dur": 10,
   "params": {
    "text1": "Đan – Móc – Xong – Đẹp"
   },
   "clip": "style/clips/text/word_cycle.mp4"
  },
  {
   "section": "text",
   "id": "split_halves",
   "name": "Hai nửa trượt ghép",
   "desc": "Tiêu đề điện ảnh",
   "tags": [
    "cinematic"
   ],
   "dur": 10,
   "clip": "style/clips/text/split_halves.mp4"
  },
  {
   "section": "text",
   "id": "stretch_in",
   "name": "Kéo giãn ngang",
   "desc": "Đàn hồi, vui",
   "tags": [
    "vui"
   ],
   "dur": 10,
   "clip": "style/clips/text/stretch_in.mp4"
  },
  {
   "section": "text",
   "id": "squash_bounce",
   "name": "Nén nảy",
   "desc": "Hoạt hình, vui",
   "tags": [
    "vui"
   ],
   "dur": 10,
   "clip": "style/clips/text/squash_bounce.mp4"
  },
  {
   "section": "text",
   "id": "roll_down",
   "name": "Cuộn xuống 3D",
   "desc": "Bảng hiệu lật",
   "tags": [
    "3d"
   ],
   "dur": 10,
   "clip": "style/clips/text/roll_down.mp4"
  },
  {
   "section": "text",
   "id": "zoom_out_blur",
   "name": "Thu nhỏ từ mờ",
   "desc": "Mở cảnh mềm",
   "tags": [
    "nhẹ"
   ],
   "dur": 10,
   "clip": "style/clips/text/zoom_out_blur.mp4"
  },
  {
   "section": "text",
   "id": "plane_rise",
   "name": "Mặt phẳng dựng lên",
   "desc": "Phối cảnh, điện ảnh",
   "tags": [
    "cinematic",
    "3d"
   ],
   "dur": 10,
   "clip": "style/clips/text/plane_rise.mp4"
  },
  {
   "section": "text",
   "id": "marquee",
   "name": "Chữ chạy ngang",
   "desc": "Băng rôn, khuyến mãi",
   "tags": [
    "thông tin",
    "sale"
   ],
   "dur": 10,
   "params": {
    "text1": "Freeship toàn quốc",
    "text2": "Giảm 20% túi len"
   },
   "clip": "style/clips/text/marquee.mp4"
  },
  {
   "section": "text",
   "id": "split_flap",
   "name": "Bảng lật sân bay",
   "desc": "Thông số, mã, giờ",
   "tags": [
    "tech",
    "retro"
   ],
   "dur": 10,
   "params": {
    "text1": "TÚI LEN NẮP LON",
    "text2": "LEN MILK 4 SỢI"
   },
   "clip": "style/clips/text/split_flap.mp4"
  },
  {
   "section": "text",
   "id": "redact_reveal",
   "name": "Gỡ vạch che",
   "desc": "Bí mật, reveal",
   "tags": [
    "reveal"
   ],
   "dur": 10,
   "clip": "style/clips/text/redact_reveal.mp4"
  },
  {
   "section": "text",
   "id": "glitch_slice",
   "name": "Cắt lát glitch",
   "desc": "Tech, mạnh",
   "tags": [
    "tech",
    "mạnh"
   ],
   "dur": 10,
   "params": {
    "text1": "TECH KNIT"
   },
   "clip": "style/clips/text/glitch_slice.mp4"
  },
  {
   "section": "text",
   "id": "chromatic_settle",
   "name": "Tách màu hội tụ",
   "desc": "Tech sang",
   "tags": [
    "tech"
   ],
   "dur": 10,
   "clip": "style/clips/text/chromatic_settle.mp4"
  },
  {
   "section": "text",
   "id": "shadow_lift",
   "name": "Nhấc chữ đổ bóng",
   "desc": "Nổi khối nhẹ",
   "tags": [
    "nhẹ"
   ],
   "dur": 10,
   "clip": "style/clips/text/shadow_lift.mp4"
  },
  {
   "section": "text",
   "id": "extrude_grow",
   "name": "Khối 3D dày dần",
   "desc": "Poster, retro",
   "tags": [
    "3d",
    "retro"
   ],
   "dur": 10,
   "params": {
    "text1": "SALE 20%"
   },
   "clip": "style/clips/text/extrude_grow.mp4"
  },
  {
   "section": "text",
   "id": "mirror_reflect",
   "name": "Phản chiếu mặt bàn",
   "desc": "Sản phẩm, sang",
   "tags": [
    "sang"
   ],
   "dur": 10,
   "params": {
    "text1": "Túi len",
    "text2": "Midnight Edition"
   },
   "clip": "style/clips/text/mirror_reflect.mp4"
  },
  {
   "section": "text",
   "id": "strike_reveal",
   "name": "Gạch ngang rồi hiện",
   "desc": "Đổi ý, so sánh",
   "tags": [
    "nhấn"
   ],
   "dur": 10,
   "clip": "style/clips/text/strike_reveal.mp4"
  },
  {
   "section": "text",
   "id": "box_outline_draw",
   "name": "Khung vẽ quanh chữ",
   "desc": "Tối giản, nhãn",
   "tags": [
    "tối giản"
   ],
   "dur": 10,
   "clip": "style/clips/text/box_outline_draw.mp4"
  },
  {
   "section": "text",
   "id": "cursor_select",
   "name": "Bôi đen chọn chữ",
   "desc": "Kiểu màn hình máy tính",
   "tags": [
    "tech",
    "vui"
   ],
   "dur": 10,
   "clip": "style/clips/text/cursor_select.mp4"
  },
  {
   "section": "text",
   "id": "smoke_in",
   "name": "Tụ khói",
   "desc": "Bí ẩn, mềm",
   "tags": [
    "cinematic"
   ],
   "dur": 10,
   "clip": "style/clips/text/smoke_in.mp4"
  },
  {
   "section": "text",
   "id": "neon_draw",
   "name": "Neon vẽ nét",
   "desc": "Đêm, tech",
   "tags": [
    "neon",
    "tech"
   ],
   "dur": 10,
   "params": {
    "text1": "OPEN 24/7",
    "text2": "TUNND HANDMADE"
   },
   "clip": "style/clips/text/neon_draw.mp4"
  },
  {
   "section": "text",
   "id": "pop_stroke",
   "name": "Bật viền màu",
   "desc": "Sticker, vui",
   "tags": [
    "vui",
    "mxh"
   ],
   "dur": 10,
   "clip": "style/clips/text/pop_stroke.mp4"
  },
  {
   "section": "text",
   "id": "letter_colors",
   "name": "Ký tự nhiều màu",
   "desc": "Trẻ em, vui",
   "tags": [
    "vui",
    "trẻ"
   ],
   "dur": 10,
   "params": {
    "text1": "Siêu dễ thương",
    "text2": "Màu nào cũng có"
   },
   "clip": "style/clips/text/letter_colors.mp4"
  },
  {
   "section": "text",
   "id": "hue_chars",
   "name": "Cầu vồng từng chữ",
   "desc": "Holographic, vui",
   "tags": [
    "vui",
    "trẻ"
   ],
   "dur": 10,
   "clip": "style/clips/text/hue_chars.mp4"
  },
  {
   "section": "text",
   "id": "bounce_line",
   "name": "Cả dòng rơi nảy",
   "desc": "Vui, bất ngờ",
   "tags": [
    "vui"
   ],
   "dur": 10,
   "clip": "style/clips/text/bounce_line.mp4"
  },
  {
   "section": "text",
   "id": "tunnel_in",
   "name": "Đường hầm viền",
   "desc": "Tech, chiều sâu",
   "tags": [
    "tech"
   ],
   "dur": 10,
   "clip": "style/clips/text/tunnel_in.mp4"
  },
  {
   "section": "text",
   "id": "spin_in_2d",
   "name": "Xoay vào",
   "desc": "Năng động",
   "tags": [
    "năng lượng"
   ],
   "dur": 10,
   "clip": "style/clips/text/spin_in_2d.mp4"
  },
  {
   "section": "text",
   "id": "pill_expand",
   "name": "Viên nhãn mở rộng",
   "desc": "Nhãn bước, CTA",
   "tags": [
    "nhãn",
    "CTA"
   ],
   "dur": 10,
   "params": {
    "text1": "Đặt lịch ngay",
    "text2": "Bảo hành 1 năm"
   },
   "clip": "style/clips/text/pill_expand.mp4"
  },
  {
   "section": "text",
   "id": "heartbeat_text",
   "name": "Đập nhịp tim",
   "desc": "Hồi hộp, sale giờ chót",
   "tags": [
    "beat",
    "sale"
   ],
   "dur": 10,
   "params": {
    "text1": "Chỉ còn hôm nay"
   },
   "clip": "style/clips/text/heartbeat_text.mp4"
  },
  {
   "section": "text",
   "id": "typing_bubble",
   "name": "Đang nhập tin nhắn",
   "desc": "Hỏi đáp, chat",
   "tags": [
    "vui",
    "chat"
   ],
   "dur": 10,
   "params": {
    "text1": "Shop ơi đan mất bao lâu?",
    "text2": "18 phút thôi nha!"
   },
   "clip": "style/clips/text/typing_bubble.mp4"
  },
  {
   "section": "text",
   "id": "vertical_ticker",
   "name": "Từ xếp dọc",
   "desc": "Poster dọc, liệt kê",
   "tags": [
    "poster"
   ],
   "dur": 10,
   "params": {
    "text1": "Đan Móc Xong"
   },
   "clip": "style/clips/text/vertical_ticker.mp4"
  },
  {
   "section": "text",
   "id": "sticker_slap",
   "name": "Dán sticker",
   "desc": "Vui, mạng xã hội",
   "tags": [
    "vui",
    "mxh"
   ],
   "dur": 10,
   "params": {
    "text1": "Xinh xỉu",
    "text2": "Best seller"
   },
   "clip": "style/clips/text/sticker_slap.mp4"
  },
  {
   "section": "text",
   "id": "gradient_shine_chars",
   "name": "Vệt sáng màu nhấn",
   "desc": "Tên sản phẩm, sang",
   "tags": [
    "sang"
   ],
   "dur": 10,
   "clip": "style/clips/text/gradient_shine_chars.mp4"
  },
  {
   "section": "text",
   "id": "p_hook_orange",
   "name": "Hook cam viền đen",
   "desc": "Cam nổi, viền đen, bật lò xo từng ký tự",
   "tags": [
    "preset",
    "hook",
    "tiktok"
   ],
   "dur": 10,
   "params": {
    "anim": "char_spring_pop",
    "look": "orange_stroke",
    "font": "bangers",
    "text1": "ĐỪNG BỎ LỠ!"
   },
   "clip": "style/clips/text/p_hook_orange.mp4"
  },
  {
   "section": "text",
   "id": "p_hook_pink",
   "name": "Hook hồng viền đen",
   "desc": "Hồng TikTok, từ lao từ camera",
   "tags": [
    "preset",
    "hook"
   ],
   "dur": 10,
   "params": {
    "anim": "word_zoom_through",
    "look": "pink_stroke",
    "font": "anton",
    "text1": "XEM HẾT NHA!"
   },
   "clip": "style/clips/text/p_hook_pink.mp4"
  },
  {
   "section": "text",
   "id": "p_hook_cyan",
   "name": "Hook cyan tech",
   "desc": "Cyan viền tối, tách màu hội tụ",
   "tags": [
    "preset",
    "hook",
    "tech"
   ],
   "dur": 10,
   "params": {
    "anim": "chromatic_settle",
    "look": "cyan_stroke",
    "font": "chakra_petch",
    "text1": "NÂNG CẤP NGAY"
   },
   "clip": "style/clips/text/p_hook_cyan.mp4"
  },
  {
   "section": "text",
   "id": "p_hook_red",
   "name": "Hook đỏ viền trắng",
   "desc": "Đỏ cảnh báo, rung đập",
   "tags": [
    "preset",
    "hook",
    "sale"
   ],
   "dur": 10,
   "params": {
    "anim": "heartbeat_text",
    "look": "red_stroke",
    "font": "vina_sans",
    "text1": "SALE SẬP SÀN"
   },
   "clip": "style/clips/text/p_hook_red.mp4"
  },
  {
   "section": "text",
   "id": "p_lime_label",
   "name": "Nhãn chanh",
   "desc": "Hộp xanh chanh, từ trồi lấy nét",
   "tags": [
    "preset",
    "nhãn",
    "trẻ"
   ],
   "dur": 10,
   "params": {
    "anim": "word_blur_up",
    "look": "lime_box",
    "font": "cal_sans",
    "text1": "Mới về hôm nay",
    "text2": "Màu Lime Green"
   },
   "clip": "style/clips/text/p_lime_label.mp4"
  },
  {
   "section": "text",
   "id": "p_blue_label",
   "name": "Nhãn xanh dương",
   "desc": "Hộp xanh, trượt nối đuôi",
   "tags": [
    "preset",
    "nhãn",
    "tech"
   ],
   "dur": 10,
   "params": {
    "anim": "char_slide_left",
    "look": "blue_box",
    "font": "readex_pro",
    "text1": "Chính hãng 100%",
    "text2": "Bảo hành 12 tháng"
   },
   "clip": "style/clips/text/p_blue_label.mp4"
  },
  {
   "section": "text",
   "id": "p_pink_pill",
   "name": "Viên nhãn hồng",
   "desc": "Hộp hồng bo tròn, bật",
   "tags": [
    "preset",
    "nhãn",
    "dễ thương"
   ],
   "dur": 10,
   "params": {
    "anim": "stretch_in",
    "look": "pink_box",
    "font": "nunito",
    "text1": "Dễ thương xỉu",
    "text2": "Màu Blush Pink"
   },
   "clip": "style/clips/text/p_pink_pill.mp4"
  },
  {
   "section": "text",
   "id": "p_cream_serif",
   "name": "Serif kem",
   "desc": "Serif kem ấm, hiện từ giữa",
   "tags": [
    "preset",
    "luxury",
    "ấm"
   ],
   "dur": 10,
   "params": {
    "anim": "char_from_center",
    "look": "cream",
    "font": "cormorant_sc",
    "text1": "Atelier TuNnD",
    "text2": "Thủ công từng mũi"
   },
   "clip": "style/clips/text/p_cream_serif.mp4"
  },
  {
   "section": "text",
   "id": "p_purple_neon",
   "name": "Neon tím",
   "desc": "Phát sáng tím, vẽ nét",
   "tags": [
    "preset",
    "neon"
   ],
   "dur": 10,
   "params": {
    "anim": "neon_draw",
    "look": "purple_glow",
    "font": "tilt_neon",
    "text1": "NIGHT DROP",
    "text2": "Len Galaxy"
   },
   "clip": "style/clips/text/p_purple_neon.mp4"
  },
  {
   "section": "text",
   "id": "p_white_glow",
   "name": "Chữ trắng phát sáng",
   "desc": "Lấy nét từng ký tự, glow",
   "tags": [
    "preset",
    "sang"
   ],
   "dur": 10,
   "params": {
    "anim": "char_blur",
    "look": "white_glow",
    "font": "raleway",
    "text1": "Tinh khôi",
    "text2": "Starlight Edition"
   },
   "clip": "style/clips/text/p_white_glow.mp4"
  },
  {
   "section": "text",
   "id": "p_retro_sticker",
   "name": "Sticker retro",
   "desc": "Bóng đổ 2 lớp retro",
   "tags": [
    "preset",
    "retro"
   ],
   "dur": 10,
   "params": {
    "anim": "sticker_slap",
    "look": "retro_shadow",
    "font": "sigmar",
    "text1": "Groovy!",
    "text2": "Since 2020"
   },
   "clip": "style/clips/text/p_retro_sticker.mp4"
  },
  {
   "section": "text",
   "id": "p_ink_note",
   "name": "Ghi chú mực",
   "desc": "Hộp trắng mờ, chữ mực, viết tay",
   "tags": [
    "preset",
    "viết tay"
   ],
   "dur": 10,
   "params": {
    "anim": "word_blur_up",
    "look": "ink",
    "font": "grape_nuts",
    "text1": "Mẹo: giặt tay nước lạnh",
    "text2": "Miết từ giữa ra"
   },
   "clip": "style/clips/text/p_ink_note.mp4"
  },
  {
   "section": "text",
   "id": "p_led_board",
   "name": "Bảng LED",
   "desc": "Chữ ma trận, bảng lật",
   "tags": [
    "preset",
    "tech",
    "retro"
   ],
   "dur": 10,
   "params": {
    "anim": "split_flap",
    "look": "white",
    "font": "handjet",
    "text1": "GATE 07 · ĐAN LEN",
    "text2": "ON TIME ✓"
   },
   "clip": "style/clips/text/p_led_board.mp4"
  },
  {
   "section": "text",
   "id": "p_comic_pop",
   "name": "Truyện tranh",
   "desc": "Bangers viền cam, nảy",
   "tags": [
    "preset",
    "vui"
   ],
   "dur": 10,
   "params": {
    "anim": "squash_bounce",
    "look": "orange_stroke",
    "font": "bangers",
    "text1": "BÙM! ĐẸP QUÁ"
   },
   "clip": "style/clips/text/p_comic_pop.mp4"
  },
  {
   "section": "text",
   "id": "p_gothic_rock",
   "name": "Gothic rock",
   "desc": "Blackletter, cắt lát glitch",
   "tags": [
    "preset",
    "rock"
   ],
   "dur": 10,
   "params": {
    "anim": "glitch_slice",
    "look": "white_stroke",
    "font": "grenze_gotisch",
    "text1": "Dark Edition"
   },
   "clip": "style/clips/text/p_gothic_rock.mp4"
  },
  {
   "section": "text",
   "id": "p_graffiti",
   "name": "Graffiti",
   "desc": "Sedgwick Ave, xoay vào",
   "tags": [
    "preset",
    "street"
   ],
   "dur": 10,
   "params": {
    "anim": "spin_in_2d",
    "look": "pink_stroke",
    "font": "sedgwick_ave",
    "text1": "Street Knit"
   },
   "clip": "style/clips/text/p_graffiti.mp4"
  },
  {
   "section": "text",
   "id": "p_kids_color",
   "name": "Trẻ em nhiều màu",
   "desc": "Ký tự nhiều màu, chữ tròn",
   "tags": [
    "preset",
    "vui",
    "trẻ"
   ],
   "dur": 10,
   "params": {
    "anim": "letter_colors",
    "look": "white",
    "font": "cherry_bomb_one",
    "text1": "Cute quá trời",
    "text2": "Bé nào cũng mê"
   },
   "clip": "style/clips/text/p_kids_color.mp4"
  },
  {
   "section": "text",
   "id": "p_luxury_script_glow",
   "name": "Script phát sáng",
   "desc": "Corinthia glow, tụ khói",
   "tags": [
    "preset",
    "luxury",
    "script"
   ],
   "dur": 10,
   "params": {
    "anim": "smoke_in",
    "look": "white_glow",
    "font": "corinthia",
    "text1": "TuNnD Atelier",
    "text2": "Made to last"
   },
   "clip": "style/clips/text/p_luxury_script_glow.mp4"
  },
  {
   "section": "text",
   "id": "p_mono_select",
   "name": "Mono bôi đen",
   "desc": "Geist Mono, chọn chữ như màn hình",
   "tags": [
    "preset",
    "tech"
   ],
   "dur": 10,
   "params": {
    "anim": "cursor_select",
    "look": "white",
    "font": "geist_mono",
    "text1": "len.knit(túi)",
    "text2": "// không lỗi mũi"
   },
   "clip": "style/clips/text/p_mono_select.mp4"
  },
  {
   "section": "text",
   "id": "p_slab_poster",
   "name": "Slab poster",
   "desc": "Bevan khối dày dần",
   "tags": [
    "preset",
    "poster"
   ],
   "dur": 10,
   "params": {
    "anim": "extrude_grow",
    "look": "white",
    "font": "bevan",
    "text1": "CHẮC CHẮN"
   },
   "clip": "style/clips/text/p_slab_poster.mp4"
  },
  {
   "section": "text",
   "id": "p_magazine_flip",
   "name": "Tạp chí lật",
   "desc": "Playfair lật từng từ",
   "tags": [
    "preset",
    "tạp chí"
   ],
   "dur": 10,
   "params": {
    "anim": "word_flip_down",
    "look": "white",
    "font": "playfair",
    "text1": "Số đặc biệt tháng 11"
   },
   "clip": "style/clips/text/p_magazine_flip.mp4"
  },
  {
   "section": "text",
   "id": "p_grotesk_alt",
   "name": "Grotesk xen kẽ",
   "desc": "Familjen Grotesk vào trái phải",
   "tags": [
    "preset",
    "kinetic"
   ],
   "dur": 10,
   "params": {
    "anim": "words_alternate",
    "look": "white",
    "font": "familjen_grotesk",
    "text1": "Mỏng nhẹ bền đẹp"
   },
   "clip": "style/clips/text/p_grotesk_alt.mp4"
  },
  {
   "section": "text",
   "id": "p_wide_tech",
   "name": "Tech siêu rộng",
   "desc": "Lexend Zetta, hiện từ giữa",
   "tags": [
    "preset",
    "tech"
   ],
   "dur": 10,
   "params": {
    "anim": "char_from_center",
    "look": "white",
    "font": "lexend_zetta",
    "text1": "PRO KNIT"
   },
   "clip": "style/clips/text/p_wide_tech.mp4"
  },
  {
   "section": "text",
   "id": "p_condensed_ticker",
   "name": "Hẹp xếp dọc",
   "desc": "Fira Extra Condensed xếp từ dọc",
   "tags": [
    "preset",
    "poster"
   ],
   "dur": 10,
   "params": {
    "anim": "vertical_ticker",
    "look": "white_stroke",
    "font": "fira_sans_extra_condensed",
    "text1": "NHANH GỌN ĐẸP"
   },
   "clip": "style/clips/text/p_condensed_ticker.mp4"
  },
  {
   "section": "text",
   "id": "p_chat_bubble",
   "name": "Bong bóng chat",
   "desc": "Đang nhập rồi hiện tin nhắn",
   "tags": [
    "preset",
    "chat"
   ],
   "dur": 10,
   "params": {
    "anim": "typing_bubble",
    "look": "white",
    "font": "sn_pro",
    "text1": "Còn màu cam không shop?",
    "text2": "Còn nha bạn ơi!"
   },
   "clip": "style/clips/text/p_chat_bubble.mp4"
  },
  {
   "section": "text",
   "id": "p_price_heartbeat",
   "name": "Giá đập nhịp",
   "desc": "Prompt đậm, viền cam",
   "tags": [
    "preset",
    "sale"
   ],
   "dur": 10,
   "params": {
    "anim": "heartbeat_text",
    "look": "orange_stroke",
    "font": "prompt",
    "text1": "CHỈ 390K"
   },
   "clip": "style/clips/text/p_price_heartbeat.mp4"
  },
  {
   "section": "text",
   "id": "p_marquee_sale",
   "name": "Băng rôn sale",
   "desc": "Chữ chạy hộp chanh",
   "tags": [
    "preset",
    "sale"
   ],
   "dur": 10,
   "params": {
    "anim": "marquee",
    "look": "lime_box",
    "font": "barlow_semi_condensed",
    "text1": "FLASH SALE · GIẢM 20%"
   },
   "clip": "style/clips/text/p_marquee_sale.mp4"
  },
  {
   "section": "text",
   "id": "p_pill_cta",
   "name": "Nút CTA",
   "desc": "Viên nhãn mở rộng, Cal Sans",
   "tags": [
    "preset",
    "CTA",
    "nhà TuNnD"
   ],
   "dur": 10,
   "params": {
    "anim": "pill_expand",
    "look": "white",
    "font": "cal_sans",
    "text1": "Follow TuNnD ngay",
    "text2": "Inbox đặt lịch"
   },
   "clip": "style/clips/text/p_pill_cta.mp4"
  },
  {
   "section": "text",
   "id": "p_reflect_lux",
   "name": "Phản chiếu sang",
   "desc": "Noto Serif Display phản chiếu",
   "tags": [
    "preset",
    "luxury"
   ],
   "dur": 10,
   "params": {
    "anim": "mirror_reflect",
    "look": "white",
    "font": "noto_serif_display",
    "text1": "Midnight",
    "text2": "Limited Edition"
   },
   "clip": "style/clips/text/p_reflect_lux.mp4"
  },
  {
   "section": "text",
   "id": "p_box_outline_min",
   "name": "Khung tối giản",
   "desc": "Questrial trong khung vẽ",
   "tags": [
    "preset",
    "tối giản"
   ],
   "dur": 10,
   "params": {
    "anim": "box_outline_draw",
    "look": "white",
    "font": "questrial",
    "text1": "Less but better"
   },
   "clip": "style/clips/text/p_box_outline_min.mp4"
  },
  {
   "section": "text",
   "id": "p_redacted",
   "name": "Tài liệu mật",
   "desc": "Mono, gỡ vạch che",
   "tags": [
    "preset",
    "reveal"
   ],
   "dur": 10,
   "params": {
    "anim": "redact_reveal",
    "look": "white",
    "font": "ibm_plex_mono",
    "text1": "Giá chỉ 390K",
    "text2": "Không lỗi, không xù"
   },
   "clip": "style/clips/text/p_redacted.mp4"
  },
  {
   "section": "text",
   "id": "p_strike_price",
   "name": "Gạch giá cũ",
   "desc": "Strike rồi hiện giá mới",
   "tags": [
    "preset",
    "sale"
   ],
   "dur": 10,
   "params": {
    "anim": "strike_reveal",
    "look": "white",
    "font": "league_spartan",
    "text1": "490K → 390K"
   },
   "clip": "style/clips/text/p_strike_price.mp4"
  },
  {
   "section": "text",
   "id": "p_highlight_seq",
   "name": "Tô từng từ",
   "desc": "Tô nền từng từ, Nunito",
   "tags": [
    "preset",
    "beat"
   ],
   "dur": 10,
   "params": {
    "anim": "word_highlight_seq",
    "look": "white",
    "font": "nunito",
    "text1": "Mua một lần dùng cả năm"
   },
   "clip": "style/clips/text/p_highlight_seq.mp4"
  },
  {
   "section": "text",
   "id": "p_tunnel_tech",
   "name": "Đường hầm tech",
   "desc": "Unica One, đường hầm viền",
   "tags": [
    "preset",
    "tech"
   ],
   "dur": 10,
   "params": {
    "anim": "tunnel_in",
    "look": "white",
    "font": "unica_one",
    "text1": "WARP SPEED"
   },
   "clip": "style/clips/text/p_tunnel_tech.mp4"
  },
  {
   "section": "text",
   "id": "p_plane_cinema",
   "name": "Mặt phẳng điện ảnh",
   "desc": "Cinzel-like serif dựng lên",
   "tags": [
    "preset",
    "cinematic"
   ],
   "dur": 10,
   "params": {
    "anim": "plane_rise",
    "look": "cream",
    "font": "old_standard_tt",
    "text1": "Một câu chuyện về chiếc túi len"
   },
   "clip": "style/clips/text/p_plane_cinema.mp4"
  },
  {
   "section": "text",
   "id": "p_split_title",
   "name": "Tiêu đề ghép đôi",
   "desc": "Montagu Slab hai nửa trượt",
   "tags": [
    "preset",
    "cinematic"
   ],
   "dur": 10,
   "params": {
    "anim": "split_halves",
    "look": "white",
    "font": "montagu_slab",
    "text1": "HỒI KẾT"
   },
   "clip": "style/clips/text/p_split_title.mp4"
  },
  {
   "section": "text",
   "id": "p_zoom_blur_serif",
   "name": "Serif thu từ mờ",
   "desc": "Spectral thu nhỏ từ mờ",
   "tags": [
    "preset",
    "sang"
   ],
   "dur": 10,
   "params": {
    "anim": "zoom_out_blur",
    "look": "white",
    "font": "spectral",
    "text1": "Bình yên trong từng chi tiết"
   },
   "clip": "style/clips/text/p_zoom_blur_serif.mp4"
  },
  {
   "section": "text",
   "id": "p_neon_handjet",
   "name": "LED neon",
   "desc": "Handjet neon cyan",
   "tags": [
    "preset",
    "neon",
    "tech"
   ],
   "dur": 10,
   "params": {
    "anim": "char_flip_x",
    "look": "neon_cyan",
    "font": "handjet",
    "text1": "SYSTEM ONLINE"
   },
   "clip": "style/clips/text/p_neon_handjet.mp4"
  },
  {
   "section": "text",
   "id": "p_brush_drop",
   "name": "Bút lông rơi",
   "desc": "Potta One rơi xoay",
   "tags": [
    "preset",
    "brush"
   ],
   "dur": 10,
   "params": {
    "anim": "word_fall",
    "look": "white_stroke",
    "font": "potta_one",
    "text1": "Quá đỉnh luôn"
   },
   "clip": "style/clips/text/p_brush_drop.mp4"
  },
  {
   "section": "text",
   "id": "p_bubble_round",
   "name": "Bong bóng tròn",
   "desc": "Fuzzy Bubbles bật lò xo",
   "tags": [
    "preset",
    "dễ thương"
   ],
   "dur": 10,
   "params": {
    "anim": "char_spring_pop",
    "look": "pastel",
    "font": "fuzzy_bubbles",
    "text1": "Mềm mại dễ thương"
   },
   "clip": "style/clips/text/p_bubble_round.mp4"
  },
  {
   "section": "text",
   "id": "p_ukulele_script",
   "name": "Script mùa hè",
   "desc": "Style Script sóng chữ, kem",
   "tags": [
    "preset",
    "mùa hè"
   ],
   "dur": 10,
   "params": {
    "anim": "char_wave_in",
    "look": "cream",
    "font": "style_script",
    "text1": "Summer vibes",
    "text2": "Len màu biển"
   },
   "clip": "style/clips/text/p_ukulele_script.mp4"
  },
  {
   "section": "text",
   "id": "p_sport_skate",
   "name": "Thể thao lướt",
   "desc": "Saira Extra Condensed trượt nghiêng",
   "tags": [
    "preset",
    "thể thao"
   ],
   "dur": 10,
   "params": {
    "anim": "char_skate",
    "look": "white_stroke",
    "font": "saira_extra_condensed",
    "text1": "TĂNG TỐC"
   },
   "clip": "style/clips/text/p_sport_skate.mp4"
  },
  {
   "section": "text",
   "id": "p_jazz_script",
   "name": "Jazz bar",
   "desc": "MonteCarlo vàng, lấy nét",
   "tags": [
    "preset",
    "luxury",
    "jazz"
   ],
   "dur": 10,
   "params": {
    "anim": "char_blur",
    "look": "gold",
    "font": "monte_carlo",
    "text1": "Late night jazz"
   },
   "clip": "style/clips/text/p_jazz_script.mp4"
  },
  {
   "section": "text",
   "id": "p_house_beat",
   "name": "House beat",
   "desc": "Lexend Giga tô nền từng từ",
   "tags": [
    "preset",
    "beat"
   ],
   "dur": 10,
   "params": {
    "anim": "word_highlight_seq",
    "look": "white",
    "font": "lexend_giga",
    "text1": "FEEL THE BEAT"
   },
   "clip": "style/clips/text/p_house_beat.mp4"
  },
  {
   "section": "text",
   "id": "p_trap_glitch",
   "name": "Trap glitch",
   "desc": "Black Ops One cắt lát",
   "tags": [
    "preset",
    "street",
    "mạnh"
   ],
   "dur": 10,
   "params": {
    "anim": "glitch_slice",
    "look": "red_stroke",
    "font": "black_ops_one",
    "text1": "NO CAP"
   },
   "clip": "style/clips/text/p_trap_glitch.mp4"
  },
  {
   "section": "text",
   "id": "p_rock_stamp",
   "name": "Rock poster",
   "desc": "Alfa Slab khối, viền đỏ",
   "tags": [
    "preset",
    "rock"
   ],
   "dur": 10,
   "params": {
    "anim": "extrude_grow",
    "look": "red_stroke",
    "font": "alfa_slab_one",
    "text1": "ROCK SOLID"
   },
   "clip": "style/clips/text/p_rock_stamp.mp4"
  },
  {
   "section": "text",
   "id": "p_travel_tag",
   "name": "Nhãn du lịch",
   "desc": "Cabin trong hộp xanh, trượt",
   "tags": [
    "preset",
    "du lịch"
   ],
   "dur": 10,
   "params": {
    "anim": "char_slide_left",
    "look": "blue_box",
    "font": "cabin",
    "text1": "Mang theo mọi nơi",
    "text2": "Đựng đồ gọn khi đi chơi"
   },
   "clip": "style/clips/text/p_travel_tag.mp4"
  },
  {
   "section": "text",
   "id": "p_fashion_wide",
   "name": "Thời trang rộng",
   "desc": "Zalando Sans Expanded giãn",
   "tags": [
    "preset",
    "thời trang"
   ],
   "dur": 10,
   "params": {
    "anim": "tracking_in",
    "look": "white",
    "font": "zalando_sans_expanded",
    "text1": "FALL/WINTER 26"
   },
   "clip": "style/clips/text/p_fashion_wide.mp4"
  },
  {
   "section": "text",
   "id": "p_motivation",
   "name": "Truyền cảm hứng",
   "desc": "Merriweather trồi lấy nét",
   "tags": [
    "preset",
    "truyền cảm hứng"
   ],
   "dur": 10,
   "params": {
    "anim": "word_blur_up",
    "look": "white",
    "font": "merriweather",
    "text1": "Đầu tư cho món đồ bạn dùng mỗi ngày"
   },
   "clip": "style/clips/text/p_motivation.mp4"
  },
  {
   "section": "text",
   "id": "p_ambient_thin",
   "name": "Ambient mảnh",
   "desc": "Darker Grotesque hiện mờ",
   "tags": [
    "preset",
    "nhẹ"
   ],
   "dur": 10,
   "params": {
    "anim": "char_fade",
    "look": "thin",
    "font": "darker_grotesque",
    "text1": "chậm lại một chút"
   },
   "clip": "style/clips/text/p_ambient_thin.mp4"
  },
  {
   "section": "text",
   "id": "p_kawaii_stretch",
   "name": "Kawaii",
   "desc": "Gluten kéo giãn, hồng",
   "tags": [
    "preset",
    "dễ thương"
   ],
   "dur": 10,
   "params": {
    "anim": "stretch_in",
    "look": "pink_stroke",
    "font": "gluten",
    "text1": "Kawaii Knit"
   },
   "clip": "style/clips/text/p_kawaii_stretch.mp4"
  },
  {
   "section": "text",
   "id": "p_nabla_3d",
   "name": "Chữ khối màu",
   "desc": "Nabla isometric bật",
   "tags": [
    "preset",
    "3d",
    "vui"
   ],
   "dur": 10,
   "params": {
    "anim": "char_spring_pop",
    "look": "white",
    "font": "nabla",
    "text1": "3D KNIT"
   },
   "clip": "style/clips/text/p_nabla_3d.mp4"
  },
  {
   "section": "text",
   "id": "p_shade_poster",
   "name": "Bungee đổ khối",
   "desc": "Bungee Shade cuộn xuống",
   "tags": [
    "preset",
    "poster"
   ],
   "dur": 10,
   "params": {
    "anim": "roll_down",
    "look": "white",
    "font": "bungee_shade",
    "text1": "MỚI VỀ"
   },
   "clip": "style/clips/text/p_shade_poster.mp4"
  },
  {
   "section": "text",
   "id": "p_script_amber",
   "name": "Script hổ phách",
   "desc": "Allura kem, gradient sáng",
   "tags": [
    "preset",
    "luxury"
   ],
   "dur": 10,
   "params": {
    "anim": "gradient_shine_chars",
    "look": "cream",
    "font": "allura",
    "text1": "Signature Collection"
   },
   "clip": "style/clips/text/p_script_amber.mp4"
  },
  {
   "section": "text",
   "id": "p_hue_holo",
   "name": "Holographic",
   "desc": "Anybody cầu vồng từng chữ",
   "tags": [
    "preset",
    "holo"
   ],
   "dur": 10,
   "params": {
    "anim": "hue_chars",
    "look": "white",
    "font": "anybody",
    "text1": "HOLO KNIT"
   },
   "clip": "style/clips/text/p_hue_holo.mp4"
  },
  {
   "section": "transition",
   "id": "cut",
   "name": "Cắt thẳng",
   "desc": "Trong cùng một bước, như quay liền",
   "tags": [
    "nhẹ",
    "nhà TuNnD"
   ],
   "dur": 10,
   "params": {
    "td": 0.1
   },
   "clip": "style/clips/transition/cut.mp4"
  },
  {
   "section": "transition",
   "id": "dissolve",
   "name": "Hoà tan",
   "desc": "Đổi bước nhẹ nhàng",
   "tags": [
    "nhẹ",
    "nhà TuNnD"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/dissolve.mp4"
  },
  {
   "section": "transition",
   "id": "dreamy",
   "name": "Mơ màng",
   "desc": "Mờ + sáng, luxury/aesthetic",
   "tags": [
    "nhẹ",
    "sang"
   ],
   "dur": 10,
   "params": {
    "td": 0.9
   },
   "clip": "style/clips/transition/dreamy.mp4"
  },
  {
   "section": "transition",
   "id": "dip_black",
   "name": "Nhúng đen",
   "desc": "Kết thúc chương, sang cảnh mới",
   "tags": [
    "nhẹ",
    "nhà TuNnD"
   ],
   "dur": 10,
   "params": {
    "td": 0.8
   },
   "clip": "style/clips/transition/dip_black.mp4"
  },
  {
   "section": "transition",
   "id": "dip_white",
   "name": "Nhúng trắng",
   "desc": "Reveal thành phẩm",
   "tags": [
    "nhẹ"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/dip_white.mp4"
  },
  {
   "section": "transition",
   "id": "blur_dissolve",
   "name": "Hoà tan mờ",
   "desc": "Intro → thân bài",
   "tags": [
    "nhẹ",
    "nhà TuNnD"
   ],
   "dur": 10,
   "params": {
    "td": 0.7
   },
   "clip": "style/clips/transition/blur_dissolve.mp4"
  },
  {
   "section": "transition",
   "id": "zoom_in",
   "name": "Zoom xuyên",
   "desc": "Đi sâu vào chi tiết",
   "tags": [
    "mạnh"
   ],
   "dur": 10,
   "params": {
    "td": 0.5
   },
   "clip": "style/clips/transition/zoom_in.mp4"
  },
  {
   "section": "transition",
   "id": "zoom_out",
   "name": "Zoom lùi",
   "desc": "Lùi ra toàn cảnh",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "params": {
    "td": 0.5
   },
   "clip": "style/clips/transition/zoom_out.mp4"
  },
  {
   "section": "transition",
   "id": "zoom_blur",
   "name": "Zoom mờ",
   "desc": "Zoom nhẹ có nhoè",
   "tags": [
    "nhẹ"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/zoom_blur.mp4"
  },
  {
   "section": "transition",
   "id": "match_zoom",
   "name": "Cắt khớp zoom",
   "desc": "Nối 2 cảnh cùng bố cục",
   "tags": [
    "vừa",
    "match cut"
   ],
   "dur": 10,
   "params": {
    "td": 0.5
   },
   "clip": "style/clips/transition/match_zoom.mp4"
  },
  {
   "section": "transition",
   "id": "slide_left",
   "name": "Trượt phủ ngang",
   "desc": "Cảnh mới trượt đè lên",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "params": {
    "td": 0.5
   },
   "clip": "style/clips/transition/slide_left.mp4"
  },
  {
   "section": "transition",
   "id": "slide_up",
   "name": "Trượt phủ lên",
   "desc": "Kiểu lướt TikTok",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "params": {
    "td": 0.5
   },
   "clip": "style/clips/transition/slide_up.mp4"
  },
  {
   "section": "transition",
   "id": "push_left",
   "name": "Đẩy ngang",
   "desc": "Hai cảnh đẩy nhau",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "params": {
    "td": 0.5
   },
   "clip": "style/clips/transition/push_left.mp4"
  },
  {
   "section": "transition",
   "id": "push_up",
   "name": "Đẩy dọc",
   "desc": "Đẩy lên kiểu feed",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "params": {
    "td": 0.5
   },
   "clip": "style/clips/transition/push_up.mp4"
  },
  {
   "section": "transition",
   "id": "whip_pan",
   "name": "Lia nhanh ngang",
   "desc": "Năng lượng cao, đi kèm whoosh",
   "tags": [
    "mạnh"
   ],
   "dur": 10,
   "params": {
    "td": 0.35
   },
   "clip": "style/clips/transition/whip_pan.mp4"
  },
  {
   "section": "transition",
   "id": "whip_vertical",
   "name": "Lia nhanh dọc",
   "desc": "Năng lượng cao",
   "tags": [
    "mạnh"
   ],
   "dur": 10,
   "params": {
    "td": 0.35
   },
   "clip": "style/clips/transition/whip_vertical.mp4"
  },
  {
   "section": "transition",
   "id": "apple_slide",
   "name": "Trượt thu nhỏ (Apple)",
   "desc": "Keynote, sản phẩm",
   "tags": [
    "sang"
   ],
   "dur": 10,
   "params": {
    "td": 0.7
   },
   "clip": "style/clips/transition/apple_slide.mp4"
  },
  {
   "section": "transition",
   "id": "wipe_linear",
   "name": "Quét cứng",
   "desc": "Trước/sau rõ ràng",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "params": {
    "td": 0.5
   },
   "clip": "style/clips/transition/wipe_linear.mp4"
  },
  {
   "section": "transition",
   "id": "wipe_soft",
   "name": "Quét mềm",
   "desc": "Quét có biên mờ",
   "tags": [
    "nhẹ"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/wipe_soft.mp4"
  },
  {
   "section": "transition",
   "id": "wipe_diagonal",
   "name": "Quét chéo",
   "desc": "Năng động",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "params": {
    "td": 0.5
   },
   "clip": "style/clips/transition/wipe_diagonal.mp4"
  },
  {
   "section": "transition",
   "id": "iris_circle",
   "name": "Mở tròn",
   "desc": "Tập trung vào giữa",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/iris_circle.mp4"
  },
  {
   "section": "transition",
   "id": "iris_rect",
   "name": "Mở khung bo góc",
   "desc": "Kiểu app/UI",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/iris_rect.mp4"
  },
  {
   "section": "transition",
   "id": "barn_door",
   "name": "Mở cửa đôi",
   "desc": "Reveal",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/barn_door.mp4"
  },
  {
   "section": "transition",
   "id": "clock_wipe",
   "name": "Quét kim đồng hồ",
   "desc": "Thời gian trôi, đếm giờ",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "params": {
    "td": 0.7
   },
   "clip": "style/clips/transition/clock_wipe.mp4"
  },
  {
   "section": "transition",
   "id": "blinds",
   "name": "Rèm sáo",
   "desc": "Trang trí, retro",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/blinds.mp4"
  },
  {
   "section": "transition",
   "id": "spin",
   "name": "Xoay",
   "desc": "Vui nhộn",
   "tags": [
    "mạnh"
   ],
   "dur": 10,
   "params": {
    "td": 0.5
   },
   "clip": "style/clips/transition/spin.mp4"
  },
  {
   "section": "transition",
   "id": "flip3d",
   "name": "Lật 3D",
   "desc": "Lật trang, trước/sau",
   "tags": [
    "vừa",
    "3d"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/flip3d.mp4"
  },
  {
   "section": "transition",
   "id": "cube",
   "name": "Khối lập phương",
   "desc": "3D, giới thiệu nhiều mặt sản phẩm",
   "tags": [
    "vừa",
    "3d"
   ],
   "dur": 10,
   "params": {
    "td": 0.7
   },
   "clip": "style/clips/transition/cube.mp4"
  },
  {
   "section": "transition",
   "id": "squeeze",
   "name": "Ép ngang",
   "desc": "Vui, nhanh",
   "tags": [
    "mạnh"
   ],
   "dur": 10,
   "params": {
    "td": 0.4
   },
   "clip": "style/clips/transition/squeeze.mp4"
  },
  {
   "section": "transition",
   "id": "stretch",
   "name": "Kéo giãn dọc",
   "desc": "Nhanh, kéo giãn",
   "tags": [
    "mạnh"
   ],
   "dur": 10,
   "params": {
    "td": 0.4
   },
   "clip": "style/clips/transition/stretch.mp4"
  },
  {
   "section": "transition",
   "id": "light_leak",
   "name": "Rò sáng",
   "desc": "Ấm áp, cinematic",
   "tags": [
    "nhẹ",
    "cinematic"
   ],
   "dur": 10,
   "params": {
    "td": 0.9
   },
   "clip": "style/clips/transition/light_leak.mp4"
  },
  {
   "section": "transition",
   "id": "film_burn",
   "name": "Cháy phim",
   "desc": "Retro film",
   "tags": [
    "vừa",
    "retro"
   ],
   "dur": 10,
   "params": {
    "td": 0.8
   },
   "clip": "style/clips/transition/film_burn.mp4"
  },
  {
   "section": "transition",
   "id": "glow_flash",
   "name": "Loé sáng mềm",
   "desc": "Reveal, khoe thành phẩm",
   "tags": [
    "nhẹ"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/glow_flash.mp4"
  },
  {
   "section": "transition",
   "id": "glitch",
   "name": "Glitch",
   "desc": "Tech/cyber, đi kèm SFX glitch",
   "tags": [
    "mạnh",
    "tech"
   ],
   "dur": 10,
   "params": {
    "td": 0.4
   },
   "clip": "style/clips/transition/glitch.mp4"
  },
  {
   "section": "transition",
   "id": "shake_cut",
   "name": "Rung khi cắt",
   "desc": "Cú đập theo beat/impact",
   "tags": [
    "mạnh"
   ],
   "dur": 10,
   "params": {
    "td": 0.3
   },
   "clip": "style/clips/transition/shake_cut.mp4"
  },
  {
   "section": "transition",
   "id": "cross_zoom",
   "name": "Zoom chéo",
   "desc": "Zoom xuyên mềm, hiện đại",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/cross_zoom.mp4"
  },
  {
   "section": "transition",
   "id": "slide_fade_left",
   "name": "Trượt mờ nhẹ",
   "desc": "Trượt ngắn + mờ – rất êm",
   "tags": [
    "nhẹ",
    "nhà TuNnD"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/slide_fade_left.mp4"
  },
  {
   "section": "transition",
   "id": "blur_slide_up",
   "name": "Trượt lên nhoè",
   "desc": "Cuộn mềm lên",
   "tags": [
    "nhẹ"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/blur_slide_up.mp4"
  },
  {
   "section": "transition",
   "id": "slide_right",
   "name": "Trượt phủ từ trái",
   "desc": "Ngược hướng trượt phủ",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "params": {
    "td": 0.5
   },
   "clip": "style/clips/transition/slide_right.mp4"
  },
  {
   "section": "transition",
   "id": "slide_down",
   "name": "Trượt phủ xuống",
   "desc": "Rơi từ trên",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "params": {
    "td": 0.5
   },
   "clip": "style/clips/transition/slide_down.mp4"
  },
  {
   "section": "transition",
   "id": "push_right",
   "name": "Đẩy sang phải",
   "desc": "Đẩy ngược hướng",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "params": {
    "td": 0.5
   },
   "clip": "style/clips/transition/push_right.mp4"
  },
  {
   "section": "transition",
   "id": "push_down",
   "name": "Đẩy xuống",
   "desc": "Đẩy dọc xuống",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "params": {
    "td": 0.5
   },
   "clip": "style/clips/transition/push_down.mp4"
  },
  {
   "section": "transition",
   "id": "whip_right",
   "name": "Lia nhanh sang phải",
   "desc": "Năng lượng cao",
   "tags": [
    "mạnh"
   ],
   "dur": 10,
   "params": {
    "td": 0.35
   },
   "clip": "style/clips/transition/whip_right.mp4"
  },
  {
   "section": "transition",
   "id": "whip_up",
   "name": "Lia nhanh lên",
   "desc": "Năng lượng cao",
   "tags": [
    "mạnh"
   ],
   "dur": 10,
   "params": {
    "td": 0.35
   },
   "clip": "style/clips/transition/whip_up.mp4"
  },
  {
   "section": "transition",
   "id": "slide_bounce",
   "name": "Trượt nảy",
   "desc": "Trượt có nảy, vui",
   "tags": [
    "vui"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/slide_bounce.mp4"
  },
  {
   "section": "transition",
   "id": "slide_scale_up",
   "name": "Thẻ trồi lên",
   "desc": "Cảnh mới trồi lên như thẻ app",
   "tags": [
    "sang",
    "app"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/slide_scale_up.mp4"
  },
  {
   "section": "transition",
   "id": "parallax_slide",
   "name": "Trượt parallax",
   "desc": "Hai lớp trượt lệch tốc độ",
   "tags": [
    "sang"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/parallax_slide.mp4"
  },
  {
   "section": "transition",
   "id": "card_stack",
   "name": "Chồng thẻ",
   "desc": "Cảnh cũ lùi sau, cảnh mới phủ lên",
   "tags": [
    "sang",
    "app"
   ],
   "dur": 10,
   "params": {
    "td": 0.7
   },
   "clip": "style/clips/transition/card_stack.mp4"
  },
  {
   "section": "transition",
   "id": "carousel",
   "name": "Băng chuyền",
   "desc": "Thu nhỏ rồi trượt như carousel",
   "tags": [
    "app"
   ],
   "dur": 10,
   "params": {
    "td": 0.8
   },
   "clip": "style/clips/transition/carousel.mp4"
  },
  {
   "section": "transition",
   "id": "swipe_up_scale",
   "name": "Vuốt lên (feed)",
   "desc": "Như vuốt video tiếp theo",
   "tags": [
    "tiktok"
   ],
   "dur": 10,
   "params": {
    "td": 0.5
   },
   "clip": "style/clips/transition/swipe_up_scale.mp4"
  },
  {
   "section": "transition",
   "id": "wipe_rtl",
   "name": "Quét phải → trái",
   "desc": "Quét cứng ngược",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "params": {
    "td": 0.5
   },
   "clip": "style/clips/transition/wipe_rtl.mp4"
  },
  {
   "section": "transition",
   "id": "wipe_down",
   "name": "Quét xuống",
   "desc": "Quét cứng dọc",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "params": {
    "td": 0.5
   },
   "clip": "style/clips/transition/wipe_down.mp4"
  },
  {
   "section": "transition",
   "id": "wipe_up",
   "name": "Quét lên",
   "desc": "Quét cứng dọc lên",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "params": {
    "td": 0.5
   },
   "clip": "style/clips/transition/wipe_up.mp4"
  },
  {
   "section": "transition",
   "id": "wipe_soft_up",
   "name": "Quét mềm lên",
   "desc": "Biên mờ, dọc",
   "tags": [
    "nhẹ"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/wipe_soft_up.mp4"
  },
  {
   "section": "transition",
   "id": "wipe_soft_down",
   "name": "Quét mềm xuống",
   "desc": "Biên mờ, dọc",
   "tags": [
    "nhẹ"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/wipe_soft_down.mp4"
  },
  {
   "section": "transition",
   "id": "wipe_soft_rtl",
   "name": "Quét mềm ngược",
   "desc": "Biên mờ, phải → trái",
   "tags": [
    "nhẹ"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/wipe_soft_rtl.mp4"
  },
  {
   "section": "transition",
   "id": "wipe_diag_tr",
   "name": "Quét chéo ngược",
   "desc": "Chéo từ phải",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "params": {
    "td": 0.5
   },
   "clip": "style/clips/transition/wipe_diag_tr.mp4"
  },
  {
   "section": "transition",
   "id": "stripes_wipe",
   "name": "Sọc chéo",
   "desc": "Trang trí, năng động",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/stripes_wipe.mp4"
  },
  {
   "section": "transition",
   "id": "blinds_horizontal",
   "name": "Rèm ngang",
   "desc": "Rèm sáo nằm ngang",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/blinds_horizontal.mp4"
  },
  {
   "section": "transition",
   "id": "dots_reveal",
   "name": "Chấm tròn lan",
   "desc": "Lưới chấm lớn dần",
   "tags": [
    "vui"
   ],
   "dur": 10,
   "params": {
    "td": 0.7
   },
   "clip": "style/clips/transition/dots_reveal.mp4"
  },
  {
   "section": "transition",
   "id": "iris_diamond",
   "name": "Mở hình thoi",
   "desc": "Hình học",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/iris_diamond.mp4"
  },
  {
   "section": "transition",
   "id": "iris_star",
   "name": "Mở ngôi sao",
   "desc": "Vui, khen",
   "tags": [
    "vui"
   ],
   "dur": 10,
   "params": {
    "td": 0.7
   },
   "clip": "style/clips/transition/iris_star.mp4"
  },
  {
   "section": "transition",
   "id": "iris_hexagon",
   "name": "Mở lục giác",
   "desc": "Tech, tổ ong",
   "tags": [
    "tech"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/iris_hexagon.mp4"
  },
  {
   "section": "transition",
   "id": "iris_triangle",
   "name": "Mở tam giác",
   "desc": "Hình học",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/iris_triangle.mp4"
  },
  {
   "section": "transition",
   "id": "iris_plus",
   "name": "Mở dấu cộng",
   "desc": "Hình học",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/iris_plus.mp4"
  },
  {
   "section": "transition",
   "id": "iris_corner",
   "name": "Mở từ góc",
   "desc": "Lan từ góc dưới",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/iris_corner.mp4"
  },
  {
   "section": "transition",
   "id": "iris_point",
   "name": "Mở từ điểm",
   "desc": "Lan từ chi tiết",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/iris_point.mp4"
  },
  {
   "section": "transition",
   "id": "clock_wipe_ccw",
   "name": "Quét đồng hồ ngược",
   "desc": "Ngược chiều kim",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "params": {
    "td": 0.7
   },
   "clip": "style/clips/transition/clock_wipe_ccw.mp4"
  },
  {
   "section": "transition",
   "id": "radial_top",
   "name": "Quạt từ trên",
   "desc": "Xoè từ mép trên",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "params": {
    "td": 0.7
   },
   "clip": "style/clips/transition/radial_top.mp4"
  },
  {
   "section": "transition",
   "id": "barn_door_h",
   "name": "Mở cửa ngang",
   "desc": "Mở từ giữa ra trên/dưới",
   "tags": [
    "vừa",
    "cinematic"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/barn_door_h.mp4"
  },
  {
   "section": "transition",
   "id": "split_diagonal",
   "name": "Tách chéo",
   "desc": "Hai tam giác mở ra",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/split_diagonal.mp4"
  },
  {
   "section": "transition",
   "id": "zoom_in_rotate",
   "name": "Zoom xoay vào",
   "desc": "Mạnh, vui",
   "tags": [
    "mạnh"
   ],
   "dur": 10,
   "params": {
    "td": 0.5
   },
   "clip": "style/clips/transition/zoom_in_rotate.mp4"
  },
  {
   "section": "transition",
   "id": "zoom_out_rotate",
   "name": "Zoom xoay ra",
   "desc": "Mạnh",
   "tags": [
    "mạnh"
   ],
   "dur": 10,
   "params": {
    "td": 0.5
   },
   "clip": "style/clips/transition/zoom_out_rotate.mp4"
  },
  {
   "section": "transition",
   "id": "zoom_through",
   "name": "Xuyên qua cảnh",
   "desc": "Lao xuyên vào cảnh mới",
   "tags": [
    "mạnh"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/zoom_through.mp4"
  },
  {
   "section": "transition",
   "id": "zoom_spin",
   "name": "Zoom xoáy",
   "desc": "Xoáy + nhoè",
   "tags": [
    "mạnh"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/zoom_spin.mp4"
  },
  {
   "section": "transition",
   "id": "spin_ccw",
   "name": "Xoay ngược",
   "desc": "Xoay ngược chiều",
   "tags": [
    "mạnh"
   ],
   "dur": 10,
   "params": {
    "td": 0.5
   },
   "clip": "style/clips/transition/spin_ccw.mp4"
  },
  {
   "section": "transition",
   "id": "flash_dissolve",
   "name": "Hoà tan loé sáng",
   "desc": "Sáng bừng khi đổi",
   "tags": [
    "nhẹ"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/flash_dissolve.mp4"
  },
  {
   "section": "transition",
   "id": "desat_dissolve",
   "name": "Hoà tan mất màu",
   "desc": "Ký ức → hiện tại",
   "tags": [
    "cinematic"
   ],
   "dur": 10,
   "params": {
    "td": 0.8
   },
   "clip": "style/clips/transition/desat_dissolve.mp4"
  },
  {
   "section": "transition",
   "id": "hue_dissolve",
   "name": "Hoà tan đổi màu",
   "desc": "Ảo giác, vui",
   "tags": [
    "vui"
   ],
   "dur": 10,
   "params": {
    "td": 0.7
   },
   "clip": "style/clips/transition/hue_dissolve.mp4"
  },
  {
   "section": "transition",
   "id": "dissolve_long",
   "name": "Hoà tan dài",
   "desc": "1.2s rất chậm, cảm xúc",
   "tags": [
    "nhẹ",
    "sang"
   ],
   "dur": 10,
   "params": {
    "td": 1.2
   },
   "clip": "style/clips/transition/dissolve_long.mp4"
  },
  {
   "section": "transition",
   "id": "dip_gold",
   "name": "Nhúng vàng",
   "desc": "Luxury",
   "tags": [
    "luxury"
   ],
   "dur": 10,
   "params": {
    "td": 0.7
   },
   "clip": "style/clips/transition/dip_gold.mp4"
  },
  {
   "section": "transition",
   "id": "dip_blur",
   "name": "Nhúng mờ",
   "desc": "Mờ hẳn rồi rõ lại",
   "tags": [
    "nhẹ"
   ],
   "dur": 10,
   "params": {
    "td": 0.8
   },
   "clip": "style/clips/transition/dip_blur.mp4"
  },
  {
   "section": "transition",
   "id": "flip_vertical",
   "name": "Lật dọc 3D",
   "desc": "Lật lên xuống",
   "tags": [
    "3d"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/flip_vertical.mp4"
  },
  {
   "section": "transition",
   "id": "cube_vertical",
   "name": "Khối dọc",
   "desc": "Lập phương xoay dọc",
   "tags": [
    "3d"
   ],
   "dur": 10,
   "params": {
    "td": 0.7
   },
   "clip": "style/clips/transition/cube_vertical.mp4"
  },
  {
   "section": "transition",
   "id": "door_open",
   "name": "Mở cửa",
   "desc": "Cảnh cũ mở ra như cánh cửa",
   "tags": [
    "3d"
   ],
   "dur": 10,
   "params": {
    "td": 0.8
   },
   "clip": "style/clips/transition/door_open.mp4"
  },
  {
   "section": "transition",
   "id": "page_turn",
   "name": "Lật trang",
   "desc": "Như lật sách",
   "tags": [
    "3d"
   ],
   "dur": 10,
   "params": {
    "td": 0.8
   },
   "clip": "style/clips/transition/page_turn.mp4"
  },
  {
   "section": "transition",
   "id": "fold_down",
   "name": "Gập xuống",
   "desc": "Gập như giấy",
   "tags": [
    "3d"
   ],
   "dur": 10,
   "params": {
    "td": 0.7
   },
   "clip": "style/clips/transition/fold_down.mp4"
  },
  {
   "section": "transition",
   "id": "swing_in",
   "name": "Đu vào",
   "desc": "Cảnh mới đu từ trên",
   "tags": [
    "vui",
    "3d"
   ],
   "dur": 10,
   "params": {
    "td": 0.7
   },
   "clip": "style/clips/transition/swing_in.mp4"
  },
  {
   "section": "transition",
   "id": "stretch_h",
   "name": "Kéo giãn ngang",
   "desc": "Nhanh, kéo giãn",
   "tags": [
    "mạnh"
   ],
   "dur": 10,
   "params": {
    "td": 0.4
   },
   "clip": "style/clips/transition/stretch_h.mp4"
  },
  {
   "section": "transition",
   "id": "squeeze_v",
   "name": "Ép dọc",
   "desc": "Nhanh, ép",
   "tags": [
    "mạnh"
   ],
   "dur": 10,
   "params": {
    "td": 0.4
   },
   "clip": "style/clips/transition/squeeze_v.mp4"
  },
  {
   "section": "transition",
   "id": "smear",
   "name": "Vệt nhoè ngang",
   "desc": "Nhoè chuyển động",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "params": {
    "td": 0.5
   },
   "clip": "style/clips/transition/smear.mp4"
  },
  {
   "section": "transition",
   "id": "glitch_soft",
   "name": "Glitch nhẹ",
   "desc": "Lệch nhẹ, dùng được cho tech sang",
   "tags": [
    "tech",
    "vừa"
   ],
   "dur": 10,
   "params": {
    "td": 0.35
   },
   "clip": "style/clips/transition/glitch_soft.mp4"
  },
  {
   "section": "transition",
   "id": "earthquake",
   "name": "Động đất",
   "desc": "Rung rất mạnh",
   "tags": [
    "mạnh"
   ],
   "dur": 10,
   "params": {
    "td": 0.4
   },
   "clip": "style/clips/transition/earthquake.mp4"
  },
  {
   "section": "transition",
   "id": "shake_zoom",
   "name": "Rung + zoom",
   "desc": "Đập beat mạnh",
   "tags": [
    "mạnh",
    "beat"
   ],
   "dur": 10,
   "params": {
    "td": 0.35
   },
   "clip": "style/clips/transition/shake_zoom.mp4"
  },
  {
   "section": "transition",
   "id": "lens_flare",
   "name": "Loé ống kính",
   "desc": "Vệt sáng chéo",
   "tags": [
    "cinematic"
   ],
   "dur": 10,
   "params": {
    "td": 0.8
   },
   "clip": "style/clips/transition/lens_flare.mp4"
  },
  {
   "section": "transition",
   "id": "light_sweep",
   "name": "Vệt sáng quét",
   "desc": "Dải sáng trắng quét ngang",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/light_sweep.mp4"
  },
  {
   "section": "transition",
   "id": "sunburst",
   "name": "Tia nắng",
   "desc": "Tia sáng xoay",
   "tags": [
    "vui"
   ],
   "dur": 10,
   "params": {
    "td": 0.8
   },
   "clip": "style/clips/transition/sunburst.mp4"
  },
  {
   "section": "transition",
   "id": "bloom_dissolve",
   "name": "Hoà tan bloom",
   "desc": "Sáng mờ mơ màng",
   "tags": [
    "nhẹ",
    "aesthetic"
   ],
   "dur": 10,
   "params": {
    "td": 0.8
   },
   "clip": "style/clips/transition/bloom_dissolve.mp4"
  },
  {
   "section": "transition",
   "id": "film_flash",
   "name": "Chớp phim",
   "desc": "Chớp sáng phim cũ",
   "tags": [
    "retro"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/film_flash.mp4"
  },
  {
   "section": "transition",
   "id": "ink_bleed",
   "name": "Loang mực",
   "desc": "Lan tròn biên mềm",
   "tags": [
    "nhẹ",
    "aesthetic"
   ],
   "dur": 10,
   "params": {
    "td": 0.8
   },
   "clip": "style/clips/transition/ink_bleed.mp4"
  },
  {
   "section": "transition",
   "id": "wipe_angle_30",
   "name": "Quét cứng 30°",
   "desc": "Quét theo góc chéo – cạnh sắc",
   "tags": [
    "vừa",
    "quét"
   ],
   "dur": 10,
   "params": {
    "td": 0.5
   },
   "clip": "style/clips/transition/wipe_angle_30.mp4"
  },
  {
   "section": "transition",
   "id": "wipe_angle_60",
   "name": "Quét cứng 60°",
   "desc": "Quét theo góc chéo – cạnh sắc",
   "tags": [
    "vừa",
    "quét"
   ],
   "dur": 10,
   "params": {
    "td": 0.5
   },
   "clip": "style/clips/transition/wipe_angle_60.mp4"
  },
  {
   "section": "transition",
   "id": "wipe_angle_120",
   "name": "Quét cứng 120°",
   "desc": "Quét theo góc chéo – cạnh sắc",
   "tags": [
    "vừa",
    "quét"
   ],
   "dur": 10,
   "params": {
    "td": 0.5
   },
   "clip": "style/clips/transition/wipe_angle_120.mp4"
  },
  {
   "section": "transition",
   "id": "wipe_angle_150",
   "name": "Quét cứng 150°",
   "desc": "Quét theo góc chéo – cạnh sắc",
   "tags": [
    "vừa",
    "quét"
   ],
   "dur": 10,
   "params": {
    "td": 0.5
   },
   "clip": "style/clips/transition/wipe_angle_150.mp4"
  },
  {
   "section": "transition",
   "id": "wipe_angle_210",
   "name": "Quét cứng 210°",
   "desc": "Quét theo góc chéo – cạnh sắc",
   "tags": [
    "vừa",
    "quét"
   ],
   "dur": 10,
   "params": {
    "td": 0.5
   },
   "clip": "style/clips/transition/wipe_angle_210.mp4"
  },
  {
   "section": "transition",
   "id": "wipe_angle_240",
   "name": "Quét cứng 240°",
   "desc": "Quét theo góc chéo – cạnh sắc",
   "tags": [
    "vừa",
    "quét"
   ],
   "dur": 10,
   "params": {
    "td": 0.5
   },
   "clip": "style/clips/transition/wipe_angle_240.mp4"
  },
  {
   "section": "transition",
   "id": "wipe_angle_300",
   "name": "Quét cứng 300°",
   "desc": "Quét theo góc chéo – cạnh sắc",
   "tags": [
    "vừa",
    "quét"
   ],
   "dur": 10,
   "params": {
    "td": 0.5
   },
   "clip": "style/clips/transition/wipe_angle_300.mp4"
  },
  {
   "section": "transition",
   "id": "wipe_angle_330",
   "name": "Quét cứng 330°",
   "desc": "Quét theo góc chéo – cạnh sắc",
   "tags": [
    "vừa",
    "quét"
   ],
   "dur": 10,
   "params": {
    "td": 0.5
   },
   "clip": "style/clips/transition/wipe_angle_330.mp4"
  },
  {
   "section": "transition",
   "id": "wipe_soft_30",
   "name": "Quét mềm 30°",
   "desc": "Quét theo góc chéo – biên mờ",
   "tags": [
    "nhẹ",
    "quét"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/wipe_soft_30.mp4"
  },
  {
   "section": "transition",
   "id": "wipe_soft_60",
   "name": "Quét mềm 60°",
   "desc": "Quét theo góc chéo – biên mờ",
   "tags": [
    "nhẹ",
    "quét"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/wipe_soft_60.mp4"
  },
  {
   "section": "transition",
   "id": "wipe_soft_120",
   "name": "Quét mềm 120°",
   "desc": "Quét theo góc chéo – biên mờ",
   "tags": [
    "nhẹ",
    "quét"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/wipe_soft_120.mp4"
  },
  {
   "section": "transition",
   "id": "wipe_soft_150",
   "name": "Quét mềm 150°",
   "desc": "Quét theo góc chéo – biên mờ",
   "tags": [
    "nhẹ",
    "quét"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/wipe_soft_150.mp4"
  },
  {
   "section": "transition",
   "id": "wipe_soft_210",
   "name": "Quét mềm 210°",
   "desc": "Quét theo góc chéo – biên mờ",
   "tags": [
    "nhẹ",
    "quét"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/wipe_soft_210.mp4"
  },
  {
   "section": "transition",
   "id": "wipe_soft_240",
   "name": "Quét mềm 240°",
   "desc": "Quét theo góc chéo – biên mờ",
   "tags": [
    "nhẹ",
    "quét"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/wipe_soft_240.mp4"
  },
  {
   "section": "transition",
   "id": "wipe_soft_300",
   "name": "Quét mềm 300°",
   "desc": "Quét theo góc chéo – biên mờ",
   "tags": [
    "nhẹ",
    "quét"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/wipe_soft_300.mp4"
  },
  {
   "section": "transition",
   "id": "wipe_soft_330",
   "name": "Quét mềm 330°",
   "desc": "Quét theo góc chéo – biên mờ",
   "tags": [
    "nhẹ",
    "quét"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/wipe_soft_330.mp4"
  },
  {
   "section": "transition",
   "id": "bars_down_4",
   "name": "4 thanh quét xuống",
   "desc": "4 thanh nối đuôi nhau lộ cảnh mới",
   "tags": [
    "vừa",
    "thanh"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/bars_down_4.mp4"
  },
  {
   "section": "transition",
   "id": "bars_down_7",
   "name": "7 thanh quét xuống",
   "desc": "7 thanh nối đuôi nhau lộ cảnh mới",
   "tags": [
    "vừa",
    "thanh"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/bars_down_7.mp4"
  },
  {
   "section": "transition",
   "id": "bars_down_12",
   "name": "12 thanh quét xuống",
   "desc": "12 thanh nối đuôi nhau lộ cảnh mới",
   "tags": [
    "vừa",
    "thanh"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/bars_down_12.mp4"
  },
  {
   "section": "transition",
   "id": "bars_up_4",
   "name": "4 thanh quét lên",
   "desc": "4 thanh nối đuôi nhau lộ cảnh mới",
   "tags": [
    "vừa",
    "thanh"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/bars_up_4.mp4"
  },
  {
   "section": "transition",
   "id": "bars_up_7",
   "name": "7 thanh quét lên",
   "desc": "7 thanh nối đuôi nhau lộ cảnh mới",
   "tags": [
    "vừa",
    "thanh"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/bars_up_7.mp4"
  },
  {
   "section": "transition",
   "id": "bars_up_12",
   "name": "12 thanh quét lên",
   "desc": "12 thanh nối đuôi nhau lộ cảnh mới",
   "tags": [
    "vừa",
    "thanh"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/bars_up_12.mp4"
  },
  {
   "section": "transition",
   "id": "bars_right_4",
   "name": "4 thanh quét sang phải",
   "desc": "4 thanh nối đuôi nhau lộ cảnh mới",
   "tags": [
    "vừa",
    "thanh"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/bars_right_4.mp4"
  },
  {
   "section": "transition",
   "id": "bars_right_7",
   "name": "7 thanh quét sang phải",
   "desc": "7 thanh nối đuôi nhau lộ cảnh mới",
   "tags": [
    "vừa",
    "thanh"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/bars_right_7.mp4"
  },
  {
   "section": "transition",
   "id": "bars_right_12",
   "name": "12 thanh quét sang phải",
   "desc": "12 thanh nối đuôi nhau lộ cảnh mới",
   "tags": [
    "vừa",
    "thanh"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/bars_right_12.mp4"
  },
  {
   "section": "transition",
   "id": "bars_left_4",
   "name": "4 thanh quét sang trái",
   "desc": "4 thanh nối đuôi nhau lộ cảnh mới",
   "tags": [
    "vừa",
    "thanh"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/bars_left_4.mp4"
  },
  {
   "section": "transition",
   "id": "bars_left_7",
   "name": "7 thanh quét sang trái",
   "desc": "7 thanh nối đuôi nhau lộ cảnh mới",
   "tags": [
    "vừa",
    "thanh"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/bars_left_7.mp4"
  },
  {
   "section": "transition",
   "id": "bars_left_12",
   "name": "12 thanh quét sang trái",
   "desc": "12 thanh nối đuôi nhau lộ cảnh mới",
   "tags": [
    "vừa",
    "thanh"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/bars_left_12.mp4"
  },
  {
   "section": "transition",
   "id": "tiles_vertical_6",
   "name": "6 dải dọc cùng lúc",
   "desc": "Rèm dọc bản to",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/tiles_vertical_6.mp4"
  },
  {
   "section": "transition",
   "id": "tiles_vertical_12",
   "name": "12 dải dọc cùng lúc",
   "desc": "Rèm dọc mảnh",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/tiles_vertical_12.mp4"
  },
  {
   "section": "transition",
   "id": "tiles_horizontal_6",
   "name": "6 dải ngang cùng lúc",
   "desc": "Rèm ngang bản to",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/tiles_horizontal_6.mp4"
  },
  {
   "section": "transition",
   "id": "tiles_horizontal_12",
   "name": "12 dải ngang cùng lúc",
   "desc": "Rèm ngang mảnh",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/tiles_horizontal_12.mp4"
  },
  {
   "section": "transition",
   "id": "iris_heart",
   "name": "Mở trái tim",
   "desc": "Dễ thương, cảm ơn khách",
   "tags": [
    "vui",
    "dễ thương"
   ],
   "dur": 10,
   "params": {
    "td": 0.7
   },
   "clip": "style/clips/transition/iris_heart.mp4"
  },
  {
   "section": "transition",
   "id": "iris_cross",
   "name": "Mở chữ X",
   "desc": "Hình học mạnh",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/iris_cross.mp4"
  },
  {
   "section": "transition",
   "id": "iris_octagon",
   "name": "Mở bát giác",
   "desc": "Hình học, tech",
   "tags": [
    "tech"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/iris_octagon.mp4"
  },
  {
   "section": "transition",
   "id": "iris_pentagon",
   "name": "Mở ngũ giác",
   "desc": "Hình học",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/iris_pentagon.mp4"
  },
  {
   "section": "transition",
   "id": "iris_oval_h",
   "name": "Mở bầu dục ngang",
   "desc": "Mềm, điện ảnh",
   "tags": [
    "nhẹ"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/iris_oval_h.mp4"
  },
  {
   "section": "transition",
   "id": "iris_oval_v",
   "name": "Mở bầu dục dọc",
   "desc": "Hợp khung dọc",
   "tags": [
    "nhẹ"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/iris_oval_v.mp4"
  },
  {
   "section": "transition",
   "id": "iris_rounded",
   "name": "Mở khung bo tròn",
   "desc": "Như mở app",
   "tags": [
    "app",
    "sang"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/iris_rounded.mp4"
  },
  {
   "section": "transition",
   "id": "iris_soft",
   "name": "Mở tròn biên mờ",
   "desc": "Rất êm",
   "tags": [
    "nhẹ"
   ],
   "dur": 10,
   "params": {
    "td": 0.7
   },
   "clip": "style/clips/transition/iris_soft.mp4"
  },
  {
   "section": "transition",
   "id": "iris_top",
   "name": "Lan tròn từ trên",
   "desc": "Từ mép trên",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/iris_top.mp4"
  },
  {
   "section": "transition",
   "id": "iris_bottom",
   "name": "Lan tròn từ dưới",
   "desc": "Từ mép dưới",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/iris_bottom.mp4"
  },
  {
   "section": "transition",
   "id": "iris_left",
   "name": "Lan tròn từ trái",
   "desc": "Từ mép trái",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/iris_left.mp4"
  },
  {
   "section": "transition",
   "id": "iris_right",
   "name": "Lan tròn từ phải",
   "desc": "Từ mép phải",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/iris_right.mp4"
  },
  {
   "section": "transition",
   "id": "iris_close_open",
   "name": "Đóng tròn rồi mở",
   "desc": "Kiểu phim hoạt hình cũ",
   "tags": [
    "retro",
    "vui"
   ],
   "dur": 10,
   "params": {
    "td": 0.8
   },
   "clip": "style/clips/transition/iris_close_open.mp4"
  },
  {
   "section": "transition",
   "id": "iris_inward",
   "name": "Khép vào giữa",
   "desc": "Cảnh mới lấn từ viền vào",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "params": {
    "td": 0.7
   },
   "clip": "style/clips/transition/iris_inward.mp4"
  },
  {
   "section": "transition",
   "id": "wave_wipe_down",
   "name": "Quét sóng xuống",
   "desc": "Mép lượn sóng, mềm mại",
   "tags": [
    "vui"
   ],
   "dur": 10,
   "params": {
    "td": 0.7
   },
   "clip": "style/clips/transition/wave_wipe_down.mp4"
  },
  {
   "section": "transition",
   "id": "wave_wipe_right",
   "name": "Quét sóng ngang",
   "desc": "Mép lượn sóng",
   "tags": [
    "vui"
   ],
   "dur": 10,
   "params": {
    "td": 0.7
   },
   "clip": "style/clips/transition/wave_wipe_right.mp4"
  },
  {
   "section": "transition",
   "id": "tear_wipe_down",
   "name": "Xé giấy xuống",
   "desc": "Mép răng cưa như xé",
   "tags": [
    "vừa",
    "thủ công"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/tear_wipe_down.mp4"
  },
  {
   "section": "transition",
   "id": "tear_wipe_right",
   "name": "Xé giấy ngang",
   "desc": "Mép răng cưa",
   "tags": [
    "vừa",
    "thủ công"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/tear_wipe_right.mp4"
  },
  {
   "section": "transition",
   "id": "liquid_wipe_up",
   "name": "Chất lỏng rút lên",
   "desc": "Cảnh cũ rút lên như nước",
   "tags": [
    "vui"
   ],
   "dur": 10,
   "params": {
    "td": 0.7
   },
   "clip": "style/clips/transition/liquid_wipe_up.mp4"
  },
  {
   "section": "transition",
   "id": "blur_slide_down",
   "name": "Trượt xuống nhoè",
   "desc": "Cuộn mềm xuống",
   "tags": [
    "nhẹ"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/blur_slide_down.mp4"
  },
  {
   "section": "transition",
   "id": "blur_slide_left",
   "name": "Trượt trái nhoè",
   "desc": "Lướt ngang mềm",
   "tags": [
    "nhẹ"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/blur_slide_left.mp4"
  },
  {
   "section": "transition",
   "id": "blur_slide_right",
   "name": "Trượt phải nhoè",
   "desc": "Lướt ngang mềm",
   "tags": [
    "nhẹ"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/blur_slide_right.mp4"
  },
  {
   "section": "transition",
   "id": "slide_fade_right",
   "name": "Trượt mờ sang phải",
   "desc": "Rất êm",
   "tags": [
    "nhẹ",
    "nhà TuNnD"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/slide_fade_right.mp4"
  },
  {
   "section": "transition",
   "id": "slide_fade_up",
   "name": "Trượt mờ lên",
   "desc": "Rất êm, dọc",
   "tags": [
    "nhẹ"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/slide_fade_up.mp4"
  },
  {
   "section": "transition",
   "id": "slide_fade_down",
   "name": "Trượt mờ xuống",
   "desc": "Rất êm, dọc",
   "tags": [
    "nhẹ"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/slide_fade_down.mp4"
  },
  {
   "section": "transition",
   "id": "dip_red",
   "name": "Nhúng đỏ",
   "desc": "Sale, cảnh báo",
   "tags": [
    "mạnh",
    "sale"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/dip_red.mp4"
  },
  {
   "section": "transition",
   "id": "dip_blue",
   "name": "Nhúng xanh",
   "desc": "Tech, thương hiệu",
   "tags": [
    "tech"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/dip_blue.mp4"
  },
  {
   "section": "transition",
   "id": "dip_navy",
   "name": "Nhúng xanh đêm",
   "desc": "Sang, tối",
   "tags": [
    "sang"
   ],
   "dur": 10,
   "params": {
    "td": 0.7
   },
   "clip": "style/clips/transition/dip_navy.mp4"
  },
  {
   "section": "transition",
   "id": "dip_pastel",
   "name": "Nhúng hồng pastel",
   "desc": "Dễ thương",
   "tags": [
    "aesthetic"
   ],
   "dur": 10,
   "params": {
    "td": 0.7
   },
   "clip": "style/clips/transition/dip_pastel.mp4"
  },
  {
   "section": "transition",
   "id": "dip_purple",
   "name": "Nhúng tím",
   "desc": "Đêm, neon",
   "tags": [
    "neon"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/dip_purple.mp4"
  },
  {
   "section": "transition",
   "id": "pop_in",
   "name": "Bật ra giữa",
   "desc": "Cảnh mới bật lò xo",
   "tags": [
    "vui"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/pop_in.mp4"
  },
  {
   "section": "transition",
   "id": "drop_bounce",
   "name": "Rơi nảy",
   "desc": "Cảnh mới rơi từ trên",
   "tags": [
    "vui"
   ],
   "dur": 10,
   "params": {
    "td": 0.7
   },
   "clip": "style/clips/transition/drop_bounce.mp4"
  },
  {
   "section": "transition",
   "id": "zoom_swap",
   "name": "Thu – phóng đổi cảnh",
   "desc": "Cũ thu nhỏ, mới phóng ra",
   "tags": [
    "mạnh"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/zoom_swap.mp4"
  },
  {
   "section": "transition",
   "id": "swap_3d",
   "name": "Lật cửa 3D",
   "desc": "Hai cảnh xoay quanh mép",
   "tags": [
    "3d",
    "sang"
   ],
   "dur": 10,
   "params": {
    "td": 0.7
   },
   "clip": "style/clips/transition/swap_3d.mp4"
  },
  {
   "section": "transition",
   "id": "tilt_slide",
   "name": "Trượt nghiêng",
   "desc": "Đẩy ngang có xoay",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "params": {
    "td": 0.5
   },
   "clip": "style/clips/transition/tilt_slide.mp4"
  },
  {
   "section": "transition",
   "id": "fly_corner",
   "name": "Bay ra góc",
   "desc": "Cảnh cũ bay khỏi khung",
   "tags": [
    "vui"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/fly_corner.mp4"
  },
  {
   "section": "transition",
   "id": "roll_corner",
   "name": "Lăn quanh góc",
   "desc": "Xoay quanh góc dưới",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/roll_corner.mp4"
  },
  {
   "section": "transition",
   "id": "fall_away",
   "name": "Rơi đi",
   "desc": "Cảnh cũ rơi xuống",
   "tags": [
    "vui"
   ],
   "dur": 10,
   "params": {
    "td": 0.7
   },
   "clip": "style/clips/transition/fall_away.mp4"
  },
  {
   "section": "transition",
   "id": "unfold",
   "name": "Mở gập",
   "desc": "Cảnh mới mở từ trên xuống",
   "tags": [
    "3d"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/unfold.mp4"
  },
  {
   "section": "transition",
   "id": "zoom_blur_swap",
   "name": "Zoom nhoè đổi cảnh",
   "desc": "Lao vào rồi lộ cảnh mới",
   "tags": [
    "mạnh"
   ],
   "dur": 10,
   "params": {
    "td": 0.5
   },
   "clip": "style/clips/transition/zoom_blur_swap.mp4"
  },
  {
   "section": "transition",
   "id": "swirl",
   "name": "Xoáy",
   "desc": "Xoay + phóng + nhoè",
   "tags": [
    "mạnh",
    "vui"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/swirl.mp4"
  },
  {
   "section": "transition",
   "id": "rubber_band",
   "name": "Dây thun",
   "desc": "Trượt vào có nảy",
   "tags": [
    "vui"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/rubber_band.mp4"
  },
  {
   "section": "transition",
   "id": "shrink_card",
   "name": "Thu thành thẻ bay lên",
   "desc": "Như vuốt bỏ app",
   "tags": [
    "app"
   ],
   "dur": 10,
   "params": {
    "td": 0.7
   },
   "clip": "style/clips/transition/shrink_card.mp4"
  },
  {
   "section": "transition",
   "id": "rise_card",
   "name": "Thẻ mới trồi lên",
   "desc": "Cảnh cũ lùi tối",
   "tags": [
    "app",
    "sang"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/rise_card.mp4"
  },
  {
   "section": "transition",
   "id": "scale_rotate_left",
   "name": "Xoay thu đổi cảnh",
   "desc": "Năng động",
   "tags": [
    "mạnh"
   ],
   "dur": 10,
   "params": {
    "td": 0.5
   },
   "clip": "style/clips/transition/scale_rotate_left.mp4"
  },
  {
   "section": "transition",
   "id": "flip_x_short",
   "name": "Lật dọc nhanh",
   "desc": "Lật trước/sau",
   "tags": [
    "3d"
   ],
   "dur": 10,
   "params": {
    "td": 0.5
   },
   "clip": "style/clips/transition/flip_x_short.mp4"
  },
  {
   "section": "transition",
   "id": "fold_up",
   "name": "Gập lên",
   "desc": "Cảnh cũ gập như giấy",
   "tags": [
    "3d"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/fold_up.mp4"
  },
  {
   "section": "transition",
   "id": "pull_back_reveal",
   "name": "Lùi xa lộ cảnh",
   "desc": "Cảnh cũ thu nhỏ biến mất",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "params": {
    "td": 0.7
   },
   "clip": "style/clips/transition/pull_back_reveal.mp4"
  },
  {
   "section": "transition",
   "id": "push_scale",
   "name": "Đẩy có thu",
   "desc": "Đẩy ngang kiểu carousel",
   "tags": [
    "app"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/push_scale.mp4"
  },
  {
   "section": "transition",
   "id": "chroma_split",
   "name": "Tách màu RGB",
   "desc": "Tech, glitch nhẹ",
   "tags": [
    "tech",
    "mạnh"
   ],
   "dur": 10,
   "params": {
    "td": 0.4
   },
   "clip": "style/clips/transition/chroma_split.mp4"
  },
  {
   "section": "transition",
   "id": "glitch_blocks",
   "name": "Khối glitch",
   "desc": "Mảng màu nhiễu",
   "tags": [
    "tech",
    "mạnh"
   ],
   "dur": 10,
   "params": {
    "td": 0.4
   },
   "clip": "style/clips/transition/glitch_blocks.mp4"
  },
  {
   "section": "transition",
   "id": "vhs_roll",
   "name": "Cuộn băng VHS",
   "desc": "Retro, scanline",
   "tags": [
    "retro"
   ],
   "dur": 10,
   "params": {
    "td": 0.5
   },
   "clip": "style/clips/transition/vhs_roll.mp4"
  },
  {
   "section": "transition",
   "id": "strobe",
   "name": "Chớp đen trắng",
   "desc": "Rất mạnh, theo drop",
   "tags": [
    "mạnh",
    "beat"
   ],
   "dur": 10,
   "params": {
    "td": 0.4
   },
   "clip": "style/clips/transition/strobe.mp4"
  },
  {
   "section": "transition",
   "id": "flash_quick",
   "name": "Chớp trắng nhanh",
   "desc": "Cắt theo beat",
   "tags": [
    "beat"
   ],
   "dur": 10,
   "params": {
    "td": 0.3
   },
   "clip": "style/clips/transition/flash_quick.mp4"
  },
  {
   "section": "transition",
   "id": "light_leak_cool",
   "name": "Rò sáng lạnh",
   "desc": "Xanh tím, tech",
   "tags": [
    "cinematic",
    "lạnh"
   ],
   "dur": 10,
   "params": {
    "td": 0.9
   },
   "clip": "style/clips/transition/light_leak_cool.mp4"
  },
  {
   "section": "transition",
   "id": "light_leak_rainbow",
   "name": "Rò sáng cầu vồng",
   "desc": "Lăng kính, vui",
   "tags": [
    "vui"
   ],
   "dur": 10,
   "params": {
    "td": 0.9
   },
   "clip": "style/clips/transition/light_leak_rainbow.mp4"
  },
  {
   "section": "transition",
   "id": "light_leak_red",
   "name": "Rò sáng đỏ cam",
   "desc": "Ấm, phim",
   "tags": [
    "cinematic",
    "ấm"
   ],
   "dur": 10,
   "params": {
    "td": 0.9
   },
   "clip": "style/clips/transition/light_leak_red.mp4"
  },
  {
   "section": "transition",
   "id": "prism",
   "name": "Lăng kính đổi màu",
   "desc": "Đổi hue khi chuyển",
   "tags": [
    "holo"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/prism.mp4"
  },
  {
   "section": "transition",
   "id": "film_roll",
   "name": "Cuộn phim",
   "desc": "Kéo phim dọc có lỗ răng",
   "tags": [
    "retro",
    "film"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/film_roll.mp4"
  },
  {
   "section": "transition",
   "id": "scanline_wipe",
   "name": "Quét tia sáng",
   "desc": "Máy quét tech",
   "tags": [
    "tech"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/scanline_wipe.mp4"
  },
  {
   "section": "transition",
   "id": "bokeh_flash",
   "name": "Bokeh loé",
   "desc": "Đốm sáng bay",
   "tags": [
    "sang"
   ],
   "dur": 10,
   "params": {
    "td": 0.8
   },
   "clip": "style/clips/transition/bokeh_flash.mp4"
  },
  {
   "section": "transition",
   "id": "sparkle_burst",
   "name": "Bung lấp lánh",
   "desc": "Khoe thành phẩm",
   "tags": [
    "sang",
    "reveal"
   ],
   "dur": 10,
   "params": {
    "td": 0.7
   },
   "clip": "style/clips/transition/sparkle_burst.mp4"
  },
  {
   "section": "transition",
   "id": "luma_dissolve",
   "name": "Hoà tan sáng",
   "desc": "Loé sáng giữa hai cảnh",
   "tags": [
    "nhẹ"
   ],
   "dur": 10,
   "params": {
    "td": 0.7
   },
   "clip": "style/clips/transition/luma_dissolve.mp4"
  },
  {
   "section": "transition",
   "id": "sepia_dissolve",
   "name": "Hoà tan sepia",
   "desc": "Hoài niệm",
   "tags": [
    "retro"
   ],
   "dur": 10,
   "params": {
    "td": 0.8
   },
   "clip": "style/clips/transition/sepia_dissolve.mp4"
  },
  {
   "section": "transition",
   "id": "contrast_dissolve",
   "name": "Hoà tan tương phản",
   "desc": "Gắt, kịch tính",
   "tags": [
    "kịch tính"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/contrast_dissolve.mp4"
  },
  {
   "section": "transition",
   "id": "blur_heavy",
   "name": "Nhoè đậm",
   "desc": "Mờ hẳn rồi rõ",
   "tags": [
    "nhẹ"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/blur_heavy.mp4"
  },
  {
   "section": "transition",
   "id": "glow_dissolve",
   "name": "Hoà tan phát sáng",
   "desc": "Mơ màng",
   "tags": [
    "sang"
   ],
   "dur": 10,
   "params": {
    "td": 0.8
   },
   "clip": "style/clips/transition/glow_dissolve.mp4"
  },
  {
   "section": "transition",
   "id": "pixel_blocks",
   "name": "Ô vuông ngẫu nhiên",
   "desc": "Lộ cảnh theo từng ô",
   "tags": [
    "tech",
    "vui"
   ],
   "dur": 10,
   "params": {
    "td": 0.7
   },
   "clip": "style/clips/transition/pixel_blocks.mp4"
  },
  {
   "section": "transition",
   "id": "tiles_clock",
   "name": "Lưới quét đồng hồ",
   "desc": "Mỗi ô quét kim đồng hồ",
   "tags": [
    "vui"
   ],
   "dur": 10,
   "params": {
    "td": 0.7
   },
   "clip": "style/clips/transition/tiles_clock.mp4"
  },
  {
   "section": "transition",
   "id": "curtain_wave",
   "name": "Rèm sóng mở",
   "desc": "Mở rèm từ giữa, mép lượn",
   "tags": [
    "sang"
   ],
   "dur": 10,
   "params": {
    "td": 0.8
   },
   "clip": "style/clips/transition/curtain_wave.mp4"
  },
  {
   "section": "transition",
   "id": "band_diagonal",
   "name": "Dải chéo mở rộng",
   "desc": "Từ đường chéo lan ra",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/band_diagonal.mp4"
  },
  {
   "section": "transition",
   "id": "shutter_close",
   "name": "Đóng cửa chớp",
   "desc": "Hai nửa đen đóng mở",
   "tags": [
    "cinematic"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/shutter_close.mp4"
  },
  {
   "section": "transition",
   "id": "zoom_into_dot",
   "name": "Thu vào chấm",
   "desc": "Cảnh cũ thu thành chấm",
   "tags": [
    "vui",
    "retro"
   ],
   "dur": 10,
   "params": {
    "td": 0.8
   },
   "clip": "style/clips/transition/zoom_into_dot.mp4"
  },
  {
   "section": "transition",
   "id": "slide_stack_up",
   "name": "Chồng lên từ dưới",
   "desc": "Cảnh mới phủ có bóng",
   "tags": [
    "app"
   ],
   "dur": 10,
   "params": {
    "td": 0.6
   },
   "clip": "style/clips/transition/slide_stack_up.mp4"
  },
  {
   "section": "transition",
   "id": "whip_diag",
   "name": "Lia chéo nhanh",
   "desc": "Năng lượng cao",
   "tags": [
    "mạnh"
   ],
   "dur": 10,
   "params": {
    "td": 0.35
   },
   "clip": "style/clips/transition/whip_diag.mp4"
  },
  {
   "section": "transition",
   "id": "spin_blur_cw",
   "name": "Xoay nhoè",
   "desc": "Xoay 90° có nhoè",
   "tags": [
    "mạnh"
   ],
   "dur": 10,
   "params": {
    "td": 0.5
   },
   "clip": "style/clips/transition/spin_blur_cw.mp4"
  },
  {
   "section": "transition",
   "id": "ripple",
   "name": "Gợn sóng",
   "desc": "Như mặt nước",
   "tags": [
    "nhẹ"
   ],
   "dur": 10,
   "params": {
    "td": 0.7
   },
   "clip": "style/clips/transition/ripple.mp4"
  },
  {
   "section": "transition",
   "id": "shake_whip",
   "name": "Lia rung",
   "desc": "Lia ngang có rung",
   "tags": [
    "mạnh"
   ],
   "dur": 10,
   "params": {
    "td": 0.4
   },
   "clip": "style/clips/transition/shake_whip.mp4"
  },
  {
   "section": "camera",
   "id": "static",
   "name": "Khung tĩnh",
   "desc": "Để thao tác tự nói",
   "tags": [
    "nhẹ"
   ],
   "dur": 10,
   "clip": "style/clips/camera/static.mp4"
  },
  {
   "section": "camera",
   "id": "push_in_slow",
   "name": "Đẩy vào chậm",
   "desc": "Mặc định cho cảnh giữ",
   "tags": [
    "nhẹ",
    "nhà TuNnD"
   ],
   "dur": 10,
   "clip": "style/clips/camera/push_in_slow.mp4"
  },
  {
   "section": "camera",
   "id": "pull_out_slow",
   "name": "Kéo ra chậm",
   "desc": "Mở toàn cảnh, outro",
   "tags": [
    "nhẹ"
   ],
   "dur": 10,
   "clip": "style/clips/camera/pull_out_slow.mp4"
  },
  {
   "section": "camera",
   "id": "punch_in",
   "name": "Punch-in chi tiết",
   "desc": "Nhấn chi tiết giữa cảnh",
   "tags": [
    "vừa",
    "nhà TuNnD"
   ],
   "dur": 10,
   "clip": "style/clips/camera/punch_in.mp4"
  },
  {
   "section": "camera",
   "id": "punch_in_out",
   "name": "Punch-in rồi trả",
   "desc": "Nhấn rồi về khung",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "clip": "style/clips/camera/punch_in_out.mp4"
  },
  {
   "section": "camera",
   "id": "ken_burns_lr",
   "name": "Lia trái → phải",
   "desc": "Ken Burns ngang",
   "tags": [
    "nhẹ"
   ],
   "dur": 10,
   "clip": "style/clips/camera/ken_burns_lr.mp4"
  },
  {
   "section": "camera",
   "id": "ken_burns_rl",
   "name": "Lia phải → trái",
   "desc": "Ken Burns ngang",
   "tags": [
    "nhẹ"
   ],
   "dur": 10,
   "clip": "style/clips/camera/ken_burns_rl.mp4"
  },
  {
   "section": "camera",
   "id": "pan_up",
   "name": "Lia lên",
   "desc": "Khoe từ dưới lên",
   "tags": [
    "nhẹ"
   ],
   "dur": 10,
   "clip": "style/clips/camera/pan_up.mp4"
  },
  {
   "section": "camera",
   "id": "pan_down",
   "name": "Lia xuống",
   "desc": "Từ trên xuống",
   "tags": [
    "nhẹ"
   ],
   "dur": 10,
   "clip": "style/clips/camera/pan_down.mp4"
  },
  {
   "section": "camera",
   "id": "drift_diag",
   "name": "Trôi chéo",
   "desc": "Chuyển động tự nhiên",
   "tags": [
    "nhẹ"
   ],
   "dur": 10,
   "clip": "style/clips/camera/drift_diag.mp4"
  },
  {
   "section": "camera",
   "id": "rotate_drift",
   "name": "Xoay trôi",
   "desc": "Cảm giác bay",
   "tags": [
    "nhẹ"
   ],
   "dur": 10,
   "clip": "style/clips/camera/rotate_drift.mp4"
  },
  {
   "section": "camera",
   "id": "rotate_push",
   "name": "Xoay & đẩy",
   "desc": "Năng động hơn push-in",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "clip": "style/clips/camera/rotate_push.mp4"
  },
  {
   "section": "camera",
   "id": "dutch_tilt",
   "name": "Nghiêng Dutch",
   "desc": "Cá tính, kịch tính",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "clip": "style/clips/camera/dutch_tilt.mp4"
  },
  {
   "section": "camera",
   "id": "handheld",
   "name": "Cầm tay",
   "desc": "Vlog, chân thực",
   "tags": [
    "vlog"
   ],
   "dur": 10,
   "clip": "style/clips/camera/handheld.mp4"
  },
  {
   "section": "camera",
   "id": "breathing",
   "name": "Thở (zoom lặp)",
   "desc": "Cảnh giữ lâu đỡ chán",
   "tags": [
    "nhẹ"
   ],
   "dur": 10,
   "clip": "style/clips/camera/breathing.mp4"
  },
  {
   "section": "camera",
   "id": "float",
   "name": "Lơ lửng",
   "desc": "Sản phẩm bay nhẹ",
   "tags": [
    "nhẹ"
   ],
   "dur": 10,
   "clip": "style/clips/camera/float.mp4"
  },
  {
   "section": "camera",
   "id": "impact_shake",
   "name": "Rung impact",
   "desc": "Theo cú đập/beat",
   "tags": [
    "mạnh"
   ],
   "dur": 10,
   "clip": "style/clips/camera/impact_shake.mp4"
  },
  {
   "section": "camera",
   "id": "beat_pulse",
   "name": "Nhịp beat",
   "desc": "Zoom phập theo beat",
   "tags": [
    "beat"
   ],
   "dur": 10,
   "clip": "style/clips/camera/beat_pulse.mp4"
  },
  {
   "section": "camera",
   "id": "bounce_zoom",
   "name": "Zoom nảy",
   "desc": "Zoom theo nhịp",
   "tags": [
    "beat"
   ],
   "dur": 10,
   "clip": "style/clips/camera/bounce_zoom.mp4"
  },
  {
   "section": "camera",
   "id": "zoom_steps",
   "name": "Zoom bậc thang",
   "desc": "3 nấc zoom theo beat",
   "tags": [
    "beat"
   ],
   "dur": 10,
   "clip": "style/clips/camera/zoom_steps.mp4"
  },
  {
   "section": "camera",
   "id": "spring_zoom",
   "name": "Zoom lò xo",
   "desc": "Vào cảnh có nảy",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "clip": "style/clips/camera/spring_zoom.mp4"
  },
  {
   "section": "camera",
   "id": "roll_in",
   "name": "Lăn vào",
   "desc": "Vào cảnh xoay nảy",
   "tags": [
    "mạnh"
   ],
   "dur": 10,
   "clip": "style/clips/camera/roll_in.mp4"
  },
  {
   "section": "camera",
   "id": "crash_zoom",
   "name": "Crash zoom",
   "desc": "Zoom giật meme/hook",
   "tags": [
    "mạnh"
   ],
   "dur": 10,
   "clip": "style/clips/camera/crash_zoom.mp4"
  },
  {
   "section": "camera",
   "id": "zoom_out_reveal",
   "name": "Zoom lùi reveal",
   "desc": "Từ chi tiết ra toàn cảnh",
   "tags": [
    "reveal"
   ],
   "dur": 10,
   "clip": "style/clips/camera/zoom_out_reveal.mp4"
  },
  {
   "section": "camera",
   "id": "snap_detail",
   "name": "Zoom chớp vào chi tiết",
   "desc": "Chỉ vào 1 điểm",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "clip": "style/clips/camera/snap_detail.mp4"
  },
  {
   "section": "camera",
   "id": "whip_in",
   "name": "Lia vào cảnh",
   "desc": "Vào cảnh có motion blur",
   "tags": [
    "mạnh"
   ],
   "dur": 10,
   "clip": "style/clips/camera/whip_in.mp4"
  },
  {
   "section": "camera",
   "id": "orbit",
   "name": "Quay quanh (3D)",
   "desc": "Khoe sản phẩm",
   "tags": [
    "sang",
    "3d"
   ],
   "dur": 10,
   "clip": "style/clips/camera/orbit.mp4"
  },
  {
   "section": "camera",
   "id": "parallax_tilt",
   "name": "Nghiêng phối cảnh",
   "desc": "3D nhẹ",
   "tags": [
    "sang",
    "3d"
   ],
   "dur": 10,
   "clip": "style/clips/camera/parallax_tilt.mp4"
  },
  {
   "section": "camera",
   "id": "focus_pull",
   "name": "Kéo nét",
   "desc": "Mở/kết cảnh bằng lấy nét",
   "tags": [
    "cinematic"
   ],
   "dur": 10,
   "clip": "style/clips/camera/focus_pull.mp4"
  },
  {
   "section": "camera",
   "id": "slow_mo_push",
   "name": "Slow-mo 0.5x + đẩy",
   "desc": "Outro, khoe thành phẩm",
   "tags": [
    "slow-mo",
    "nhà TuNnD"
   ],
   "dur": 10,
   "clip": "style/clips/camera/slow_mo_push.mp4"
  },
  {
   "section": "camera",
   "id": "slow_mo_static",
   "name": "Slow-mo 0.5x",
   "desc": "Thao tác đẹp, ASMR",
   "tags": [
    "slow-mo"
   ],
   "dur": 10,
   "clip": "style/clips/camera/slow_mo_static.mp4"
  },
  {
   "section": "camera",
   "id": "fast_forward",
   "name": "Tua nhanh 1.8x",
   "desc": "Bước dài, nhàm",
   "tags": [
    "tua"
   ],
   "dur": 10,
   "clip": "style/clips/camera/fast_forward.mp4"
  },
  {
   "section": "camera",
   "id": "freeze_zoom",
   "name": "Dừng hình + zoom",
   "desc": "Chỉ chi tiết, chú thích",
   "tags": [
    "freeze"
   ],
   "dur": 10,
   "clip": "style/clips/camera/freeze_zoom.mp4"
  },
  {
   "section": "camera",
   "id": "push_in_fast",
   "name": "Đẩy vào nhanh",
   "desc": "Đẩy vào dứt khoát",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "clip": "style/clips/camera/push_in_fast.mp4"
  },
  {
   "section": "camera",
   "id": "push_in_medium",
   "name": "Đẩy vào vừa",
   "desc": "Đẩy vào rõ hơn mặc định",
   "tags": [
    "nhẹ"
   ],
   "dur": 10,
   "clip": "style/clips/camera/push_in_medium.mp4"
  },
  {
   "section": "camera",
   "id": "push_in_extreme",
   "name": "Đẩy vào cực mạnh",
   "desc": "Lao vào chi tiết",
   "tags": [
    "mạnh"
   ],
   "dur": 10,
   "clip": "style/clips/camera/push_in_extreme.mp4"
  },
  {
   "section": "camera",
   "id": "pull_out_fast",
   "name": "Kéo ra nhanh",
   "desc": "Lùi ra dứt khoát",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "clip": "style/clips/camera/pull_out_fast.mp4"
  },
  {
   "section": "camera",
   "id": "pull_out_medium",
   "name": "Kéo ra vừa",
   "desc": "Lùi ra rõ",
   "tags": [
    "nhẹ"
   ],
   "dur": 10,
   "clip": "style/clips/camera/pull_out_medium.mp4"
  },
  {
   "section": "camera",
   "id": "pan_left_fast",
   "name": "Lia trái nhanh",
   "desc": "Lia ngang nhanh",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "clip": "style/clips/camera/pan_left_fast.mp4"
  },
  {
   "section": "camera",
   "id": "pan_right_fast",
   "name": "Lia phải nhanh",
   "desc": "Lia ngang nhanh",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "clip": "style/clips/camera/pan_right_fast.mp4"
  },
  {
   "section": "camera",
   "id": "pan_up_fast",
   "name": "Lia lên nhanh",
   "desc": "Lia dọc nhanh",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "clip": "style/clips/camera/pan_up_fast.mp4"
  },
  {
   "section": "camera",
   "id": "pan_down_fast",
   "name": "Lia xuống nhanh",
   "desc": "Lia dọc nhanh",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "clip": "style/clips/camera/pan_down_fast.mp4"
  },
  {
   "section": "camera",
   "id": "drift_diag_tr",
   "name": "Trôi chéo lên phải",
   "desc": "Trôi tự nhiên",
   "tags": [
    "nhẹ"
   ],
   "dur": 10,
   "clip": "style/clips/camera/drift_diag_tr.mp4"
  },
  {
   "section": "camera",
   "id": "drift_diag_bl",
   "name": "Trôi chéo xuống trái",
   "desc": "Trôi tự nhiên",
   "tags": [
    "nhẹ"
   ],
   "dur": 10,
   "clip": "style/clips/camera/drift_diag_bl.mp4"
  },
  {
   "section": "camera",
   "id": "drift_diag_br",
   "name": "Trôi chéo lên trái",
   "desc": "Trôi tự nhiên",
   "tags": [
    "nhẹ"
   ],
   "dur": 10,
   "clip": "style/clips/camera/drift_diag_br.mp4"
  },
  {
   "section": "camera",
   "id": "zoom_to_tl",
   "name": "Đẩy vào góc trên trái",
   "desc": "Nhấn chi tiết góc",
   "tags": [
    "chi tiết"
   ],
   "dur": 10,
   "clip": "style/clips/camera/zoom_to_tl.mp4"
  },
  {
   "section": "camera",
   "id": "zoom_to_tc",
   "name": "Đẩy vào giữa trên",
   "desc": "Nhấn chi tiết trên",
   "tags": [
    "chi tiết"
   ],
   "dur": 10,
   "clip": "style/clips/camera/zoom_to_tc.mp4"
  },
  {
   "section": "camera",
   "id": "zoom_to_tr",
   "name": "Đẩy vào góc trên phải",
   "desc": "Nhấn chi tiết góc",
   "tags": [
    "chi tiết"
   ],
   "dur": 10,
   "clip": "style/clips/camera/zoom_to_tr.mp4"
  },
  {
   "section": "camera",
   "id": "zoom_to_ml",
   "name": "Đẩy vào giữa trái",
   "desc": "Nhấn chi tiết trái",
   "tags": [
    "chi tiết"
   ],
   "dur": 10,
   "clip": "style/clips/camera/zoom_to_ml.mp4"
  },
  {
   "section": "camera",
   "id": "zoom_to_mr",
   "name": "Đẩy vào giữa phải",
   "desc": "Nhấn chi tiết phải",
   "tags": [
    "chi tiết"
   ],
   "dur": 10,
   "clip": "style/clips/camera/zoom_to_mr.mp4"
  },
  {
   "section": "camera",
   "id": "zoom_to_bl",
   "name": "Đẩy vào góc dưới trái",
   "desc": "Nhấn chi tiết góc",
   "tags": [
    "chi tiết"
   ],
   "dur": 10,
   "clip": "style/clips/camera/zoom_to_bl.mp4"
  },
  {
   "section": "camera",
   "id": "zoom_to_bc",
   "name": "Đẩy vào giữa dưới",
   "desc": "Nhấn thao tác tay",
   "tags": [
    "chi tiết"
   ],
   "dur": 10,
   "clip": "style/clips/camera/zoom_to_bc.mp4"
  },
  {
   "section": "camera",
   "id": "zoom_to_br",
   "name": "Đẩy vào góc dưới phải",
   "desc": "Nhấn chi tiết góc",
   "tags": [
    "chi tiết"
   ],
   "dur": 10,
   "clip": "style/clips/camera/zoom_to_br.mp4"
  },
  {
   "section": "camera",
   "id": "rotate_cw_slow",
   "name": "Xoay phải chậm",
   "desc": "Bay nhẹ",
   "tags": [
    "nhẹ"
   ],
   "dur": 10,
   "clip": "style/clips/camera/rotate_cw_slow.mp4"
  },
  {
   "section": "camera",
   "id": "rotate_ccw_slow",
   "name": "Xoay trái chậm",
   "desc": "Bay nhẹ",
   "tags": [
    "nhẹ"
   ],
   "dur": 10,
   "clip": "style/clips/camera/rotate_ccw_slow.mp4"
  },
  {
   "section": "camera",
   "id": "spin_360",
   "name": "Xoay 360°",
   "desc": "Xoay trọn vòng – vui",
   "tags": [
    "mạnh"
   ],
   "dur": 10,
   "clip": "style/clips/camera/spin_360.mp4"
  },
  {
   "section": "camera",
   "id": "tilt_left",
   "name": "Nghiêng trái",
   "desc": "Bẻ khung cá tính",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "clip": "style/clips/camera/tilt_left.mp4"
  },
  {
   "section": "camera",
   "id": "tilt_right",
   "name": "Nghiêng phải",
   "desc": "Bẻ khung cá tính",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "clip": "style/clips/camera/tilt_right.mp4"
  },
  {
   "section": "camera",
   "id": "shake_light",
   "name": "Rung nhẹ",
   "desc": "Sống động nhẹ",
   "tags": [
    "nhẹ"
   ],
   "dur": 10,
   "clip": "style/clips/camera/shake_light.mp4"
  },
  {
   "section": "camera",
   "id": "shake_medium",
   "name": "Rung vừa",
   "desc": "Căng thẳng",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "clip": "style/clips/camera/shake_medium.mp4"
  },
  {
   "section": "camera",
   "id": "earthquake",
   "name": "Động đất",
   "desc": "Rung cực mạnh",
   "tags": [
    "mạnh"
   ],
   "dur": 10,
   "clip": "style/clips/camera/earthquake.mp4"
  },
  {
   "section": "camera",
   "id": "vibration",
   "name": "Rung máy",
   "desc": "Rung tần số cao",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "clip": "style/clips/camera/vibration.mp4"
  },
  {
   "section": "camera",
   "id": "heartbeat_zoom",
   "name": "Nhịp tim",
   "desc": "Phập 2 nhịp mỗi giây",
   "tags": [
    "beat"
   ],
   "dur": 10,
   "clip": "style/clips/camera/heartbeat_zoom.mp4"
  },
  {
   "section": "camera",
   "id": "beat_pulse_fast",
   "name": "Phập beat nhanh",
   "desc": "Mỗi 1/4 giây",
   "tags": [
    "beat"
   ],
   "dur": 10,
   "clip": "style/clips/camera/beat_pulse_fast.mp4"
  },
  {
   "section": "camera",
   "id": "beat_pulse_slow",
   "name": "Phập beat chậm",
   "desc": "Mỗi 1 giây",
   "tags": [
    "beat"
   ],
   "dur": 10,
   "clip": "style/clips/camera/beat_pulse_slow.mp4"
  },
  {
   "section": "camera",
   "id": "beat_shake",
   "name": "Rung theo beat",
   "desc": "Rung mỗi nhịp",
   "tags": [
    "beat",
    "mạnh"
   ],
   "dur": 10,
   "clip": "style/clips/camera/beat_shake.mp4"
  },
  {
   "section": "camera",
   "id": "zoom_steps_out",
   "name": "Zoom bậc lùi",
   "desc": "3 nấc lùi theo beat",
   "tags": [
    "beat"
   ],
   "dur": 10,
   "clip": "style/clips/camera/zoom_steps_out.mp4"
  },
  {
   "section": "camera",
   "id": "bounce_zoom_out",
   "name": "Zoom nảy lùi",
   "desc": "Nảy lùi theo nhịp",
   "tags": [
    "beat"
   ],
   "dur": 10,
   "clip": "style/clips/camera/bounce_zoom_out.mp4"
  },
  {
   "section": "camera",
   "id": "elastic_in",
   "name": "Vào cảnh đàn hồi",
   "desc": "Zoom lò xo nhẹ",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "clip": "style/clips/camera/elastic_in.mp4"
  },
  {
   "section": "camera",
   "id": "slow_mo_quarter",
   "name": "Slow-mo 0.25x",
   "desc": "Siêu chậm",
   "tags": [
    "slow-mo"
   ],
   "dur": 10,
   "clip": "style/clips/camera/slow_mo_quarter.mp4"
  },
  {
   "section": "camera",
   "id": "slow_mo_075",
   "name": "Slow-mo 0.75x",
   "desc": "Chậm nhẹ, tự nhiên",
   "tags": [
    "slow-mo",
    "nhẹ"
   ],
   "dur": 10,
   "clip": "style/clips/camera/slow_mo_075.mp4"
  },
  {
   "section": "camera",
   "id": "slow_mo_pull",
   "name": "Slow-mo + kéo ra",
   "desc": "Outro chậm",
   "tags": [
    "slow-mo"
   ],
   "dur": 10,
   "clip": "style/clips/camera/slow_mo_pull.mp4"
  },
  {
   "section": "camera",
   "id": "slow_mo_pan",
   "name": "Slow-mo + lia",
   "desc": "Khoe sản phẩm",
   "tags": [
    "slow-mo",
    "sang"
   ],
   "dur": 10,
   "clip": "style/clips/camera/slow_mo_pan.mp4"
  },
  {
   "section": "camera",
   "id": "fast_15",
   "name": "Tua 1.5x",
   "desc": "Tua nhẹ",
   "tags": [
    "tua"
   ],
   "dur": 10,
   "clip": "style/clips/camera/fast_15.mp4"
  },
  {
   "section": "camera",
   "id": "fast_25",
   "name": "Tua 2.5x",
   "desc": "Tua nhanh",
   "tags": [
    "tua"
   ],
   "dur": 10,
   "clip": "style/clips/camera/fast_25.mp4"
  },
  {
   "section": "camera",
   "id": "freeze_end",
   "name": "Dừng hình cuối",
   "desc": "Dừng ở 70% + zoom",
   "tags": [
    "freeze"
   ],
   "dur": 10,
   "clip": "style/clips/camera/freeze_end.mp4"
  },
  {
   "section": "camera",
   "id": "freeze_bw",
   "name": "Dừng hình đen trắng",
   "desc": "Dừng + mất màu – chú thích",
   "tags": [
    "freeze"
   ],
   "dur": 10,
   "clip": "style/clips/camera/freeze_bw.mp4"
  },
  {
   "section": "camera",
   "id": "orbit_reverse",
   "name": "Quay quanh ngược",
   "desc": "Khoe sản phẩm",
   "tags": [
    "3d",
    "sang"
   ],
   "dur": 10,
   "clip": "style/clips/camera/orbit_reverse.mp4"
  },
  {
   "section": "camera",
   "id": "tilt_3d_down",
   "name": "Nghiêng phối cảnh xuống",
   "desc": "3D nhẹ",
   "tags": [
    "3d"
   ],
   "dur": 10,
   "clip": "style/clips/camera/tilt_3d_down.mp4"
  },
  {
   "section": "camera",
   "id": "swing_3d",
   "name": "Đu đưa 3D",
   "desc": "Lắc trái phải 3D",
   "tags": [
    "3d"
   ],
   "dur": 10,
   "clip": "style/clips/camera/swing_3d.mp4"
  },
  {
   "section": "camera",
   "id": "perspective_push",
   "name": "Đẩy phối cảnh",
   "desc": "Vừa đẩy vừa nắn 3D",
   "tags": [
    "3d",
    "sang"
   ],
   "dur": 10,
   "clip": "style/clips/camera/perspective_push.mp4"
  },
  {
   "section": "camera",
   "id": "vertigo",
   "name": "Vertigo",
   "desc": "Méo phối cảnh nhẹ",
   "tags": [
    "cinematic"
   ],
   "dur": 10,
   "clip": "style/clips/camera/vertigo.mp4"
  },
  {
   "section": "camera",
   "id": "focus_in",
   "name": "Lấy nét mở cảnh",
   "desc": "Mờ → rõ",
   "tags": [
    "cinematic"
   ],
   "dur": 10,
   "clip": "style/clips/camera/focus_in.mp4"
  },
  {
   "section": "camera",
   "id": "focus_out_end",
   "name": "Mất nét kết cảnh",
   "desc": "Rõ → mờ",
   "tags": [
    "cinematic"
   ],
   "dur": 10,
   "clip": "style/clips/camera/focus_out_end.mp4"
  },
  {
   "section": "camera",
   "id": "dreamy_blur",
   "name": "Mơ màng",
   "desc": "Nhoè nhẹ dao động",
   "tags": [
    "aesthetic"
   ],
   "dur": 10,
   "clip": "style/clips/camera/dreamy_blur.mp4"
  },
  {
   "section": "camera",
   "id": "whip_in_right",
   "name": "Lia vào từ trái",
   "desc": "Vào cảnh có motion blur",
   "tags": [
    "mạnh"
   ],
   "dur": 10,
   "clip": "style/clips/camera/whip_in_right.mp4"
  },
  {
   "section": "camera",
   "id": "whip_in_up",
   "name": "Lia vào từ dưới",
   "desc": "Vào cảnh có motion blur",
   "tags": [
    "mạnh"
   ],
   "dur": 10,
   "clip": "style/clips/camera/whip_in_up.mp4"
  },
  {
   "section": "camera",
   "id": "whip_in_down",
   "name": "Lia vào từ trên",
   "desc": "Vào cảnh có motion blur",
   "tags": [
    "mạnh"
   ],
   "dur": 10,
   "clip": "style/clips/camera/whip_in_down.mp4"
  },
  {
   "section": "camera",
   "id": "whip_out_end",
   "name": "Lia ra cuối cảnh",
   "desc": "Rời cảnh có motion blur",
   "tags": [
    "mạnh"
   ],
   "dur": 10,
   "clip": "style/clips/camera/whip_out_end.mp4"
  },
  {
   "section": "camera",
   "id": "crash_zoom_mid",
   "name": "Crash zoom giữa",
   "desc": "Giật zoom giữa cảnh",
   "tags": [
    "mạnh"
   ],
   "dur": 10,
   "clip": "style/clips/camera/crash_zoom_mid.mp4"
  },
  {
   "section": "camera",
   "id": "crash_zoom_out",
   "name": "Crash zoom lùi",
   "desc": "Giật lùi giữa cảnh",
   "tags": [
    "mạnh"
   ],
   "dur": 10,
   "clip": "style/clips/camera/crash_zoom_out.mp4"
  },
  {
   "section": "camera",
   "id": "handheld_heavy",
   "name": "Cầm tay mạnh",
   "desc": "Run tay rõ, vlog đường phố",
   "tags": [
    "vlog"
   ],
   "dur": 10,
   "clip": "style/clips/camera/handheld_heavy.mp4"
  },
  {
   "section": "camera",
   "id": "handheld_subtle",
   "name": "Cầm tay rất nhẹ",
   "desc": "Sống động tinh tế",
   "tags": [
    "nhẹ"
   ],
   "dur": 10,
   "clip": "style/clips/camera/handheld_subtle.mp4"
  },
  {
   "section": "camera",
   "id": "walking",
   "name": "Bước đi",
   "desc": "Nhún theo bước chân",
   "tags": [
    "vlog"
   ],
   "dur": 10,
   "clip": "style/clips/camera/walking.mp4"
  },
  {
   "section": "camera",
   "id": "ken_burns_out_pan",
   "name": "Lùi + lia",
   "desc": "Ken Burns lùi",
   "tags": [
    "nhẹ"
   ],
   "dur": 10,
   "clip": "style/clips/camera/ken_burns_out_pan.mp4"
  },
  {
   "section": "camera",
   "id": "push_rotate_left",
   "name": "Đẩy + xoay trái",
   "desc": "Năng động nhẹ",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "clip": "style/clips/camera/push_rotate_left.mp4"
  },
  {
   "section": "camera",
   "id": "drift_breathe",
   "name": "Trôi + thở",
   "desc": "Cảnh giữ lâu",
   "tags": [
    "nhẹ"
   ],
   "dur": 10,
   "clip": "style/clips/camera/drift_breathe.mp4"
  },
  {
   "section": "camera",
   "id": "yo_yo_zoom",
   "name": "Zoom qua lại",
   "desc": "Zoom vào ra liên tục",
   "tags": [
    "vui"
   ],
   "dur": 10,
   "clip": "style/clips/camera/yo_yo_zoom.mp4"
  },
  {
   "section": "camera",
   "id": "mirror_flip",
   "name": "Lật gương",
   "desc": "Lật ngang giữa cảnh",
   "tags": [
    "vui"
   ],
   "dur": 10,
   "clip": "style/clips/camera/mirror_flip.mp4"
  },
  {
   "section": "camera",
   "id": "zoom_snap_back",
   "name": "Zoom chớp rồi trả",
   "desc": "Nhấn nhanh rồi về",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "clip": "style/clips/camera/zoom_snap_back.mp4"
  },
  {
   "section": "camera",
   "id": "push_in_ease_in",
   "name": "Đẩy vào tăng tốc",
   "desc": "Chậm rồi nhanh dần",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "clip": "style/clips/camera/push_in_ease_in.mp4"
  },
  {
   "section": "camera",
   "id": "push_in_linear_strong",
   "name": "Đẩy vào đều mạnh",
   "desc": "Đẩy đều tay, rõ",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "clip": "style/clips/camera/push_in_linear_strong.mp4"
  },
  {
   "section": "camera",
   "id": "push_in_s_curve",
   "name": "Đẩy vào chữ S",
   "desc": "Êm đầu, êm cuối",
   "tags": [
    "nhẹ"
   ],
   "dur": 10,
   "clip": "style/clips/camera/push_in_s_curve.mp4"
  },
  {
   "section": "camera",
   "id": "push_in_late",
   "name": "Đẩy vào cuối cảnh",
   "desc": "Giữ rồi mới đẩy",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "clip": "style/clips/camera/push_in_late.mp4"
  },
  {
   "section": "camera",
   "id": "push_in_early",
   "name": "Đẩy vào đầu cảnh",
   "desc": "Đẩy ngay rồi giữ",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "clip": "style/clips/camera/push_in_early.mp4"
  },
  {
   "section": "camera",
   "id": "pull_out_ease_in",
   "name": "Kéo ra tăng tốc",
   "desc": "Chậm rồi lùi nhanh",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "clip": "style/clips/camera/pull_out_ease_in.mp4"
  },
  {
   "section": "camera",
   "id": "pull_out_s_curve",
   "name": "Kéo ra chữ S",
   "desc": "Lùi êm",
   "tags": [
    "nhẹ"
   ],
   "dur": 10,
   "clip": "style/clips/camera/pull_out_s_curve.mp4"
  },
  {
   "section": "camera",
   "id": "pull_out_late",
   "name": "Kéo ra cuối cảnh",
   "desc": "Giữ rồi lùi",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "clip": "style/clips/camera/pull_out_late.mp4"
  },
  {
   "section": "camera",
   "id": "push_pan_left",
   "name": "Đẩy + lia trái",
   "desc": "Vừa tiến vừa lia",
   "tags": [
    "sang"
   ],
   "dur": 10,
   "clip": "style/clips/camera/push_pan_left.mp4"
  },
  {
   "section": "camera",
   "id": "push_pan_right",
   "name": "Đẩy + lia phải",
   "desc": "Vừa tiến vừa lia",
   "tags": [
    "sang"
   ],
   "dur": 10,
   "clip": "style/clips/camera/push_pan_right.mp4"
  },
  {
   "section": "camera",
   "id": "push_pan_up",
   "name": "Đẩy + lia lên",
   "desc": "Khoe từ dưới lên",
   "tags": [
    "sang"
   ],
   "dur": 10,
   "clip": "style/clips/camera/push_pan_up.mp4"
  },
  {
   "section": "camera",
   "id": "push_pan_down",
   "name": "Đẩy + lia xuống",
   "desc": "Từ trên xuống",
   "tags": [
    "sang"
   ],
   "dur": 10,
   "clip": "style/clips/camera/push_pan_down.mp4"
  },
  {
   "section": "camera",
   "id": "pull_pan_left",
   "name": "Lùi + lia trái",
   "desc": "Mở toàn cảnh",
   "tags": [
    "sang"
   ],
   "dur": 10,
   "clip": "style/clips/camera/pull_pan_left.mp4"
  },
  {
   "section": "camera",
   "id": "pull_pan_right",
   "name": "Lùi + lia phải",
   "desc": "Mở toàn cảnh",
   "tags": [
    "sang"
   ],
   "dur": 10,
   "clip": "style/clips/camera/pull_pan_right.mp4"
  },
  {
   "section": "camera",
   "id": "pull_pan_up",
   "name": "Lùi + lia lên",
   "desc": "Mở toàn cảnh",
   "tags": [
    "sang"
   ],
   "dur": 10,
   "clip": "style/clips/camera/pull_pan_up.mp4"
  },
  {
   "section": "camera",
   "id": "pull_pan_down",
   "name": "Lùi + lia xuống",
   "desc": "Mở toàn cảnh",
   "tags": [
    "sang"
   ],
   "dur": 10,
   "clip": "style/clips/camera/pull_pan_down.mp4"
  },
  {
   "section": "camera",
   "id": "drift_diag_tl",
   "name": "Trôi chéo lên trái",
   "desc": "Trôi tự nhiên",
   "tags": [
    "nhẹ"
   ],
   "dur": 10,
   "clip": "style/clips/camera/drift_diag_tl.mp4"
  },
  {
   "section": "camera",
   "id": "drift_circle",
   "name": "Trôi vòng tròn",
   "desc": "Lơ lửng quanh tâm",
   "tags": [
    "nhẹ"
   ],
   "dur": 10,
   "clip": "style/clips/camera/drift_circle.mp4"
  },
  {
   "section": "camera",
   "id": "drift_figure8",
   "name": "Trôi hình số 8",
   "desc": "Lơ lửng tự nhiên",
   "tags": [
    "nhẹ"
   ],
   "dur": 10,
   "clip": "style/clips/camera/drift_figure8.mp4"
  },
  {
   "section": "camera",
   "id": "drift_wander",
   "name": "Trôi ngẫu nhiên",
   "desc": "Như cầm gimbal",
   "tags": [
    "nhẹ",
    "vlog"
   ],
   "dur": 10,
   "clip": "style/clips/camera/drift_wander.mp4"
  },
  {
   "section": "camera",
   "id": "drift_sway",
   "name": "Đung đưa ngang",
   "desc": "Nhẹ nhàng",
   "tags": [
    "nhẹ"
   ],
   "dur": 10,
   "clip": "style/clips/camera/drift_sway.mp4"
  },
  {
   "section": "camera",
   "id": "drift_bob",
   "name": "Nhấp nhô",
   "desc": "Như đang bước",
   "tags": [
    "nhẹ"
   ],
   "dur": 10,
   "clip": "style/clips/camera/drift_bob.mp4"
  },
  {
   "section": "camera",
   "id": "roll_left_push",
   "name": "Đẩy + nghiêng trái",
   "desc": "Năng động",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "clip": "style/clips/camera/roll_left_push.mp4"
  },
  {
   "section": "camera",
   "id": "roll_right_push",
   "name": "Đẩy + nghiêng phải",
   "desc": "Năng động",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "clip": "style/clips/camera/roll_right_push.mp4"
  },
  {
   "section": "camera",
   "id": "roll_left_pull",
   "name": "Lùi + thẳng lại (trái)",
   "desc": "Ổn định khung",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "clip": "style/clips/camera/roll_left_pull.mp4"
  },
  {
   "section": "camera",
   "id": "roll_right_pull",
   "name": "Lùi + thẳng lại (phải)",
   "desc": "Ổn định khung",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "clip": "style/clips/camera/roll_right_pull.mp4"
  },
  {
   "section": "camera",
   "id": "spin_slow_zoom",
   "name": "Xoay chậm + zoom",
   "desc": "Hút mắt",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "clip": "style/clips/camera/spin_slow_zoom.mp4"
  },
  {
   "section": "camera",
   "id": "rotate_snap_45",
   "name": "Bẻ góc 45°",
   "desc": "Bất ngờ giữa cảnh",
   "tags": [
    "mạnh"
   ],
   "dur": 10,
   "clip": "style/clips/camera/rotate_snap_45.mp4"
  },
  {
   "section": "camera",
   "id": "rotate_tick",
   "name": "Xoay từng nấc",
   "desc": "Như kim đồng hồ",
   "tags": [
    "beat"
   ],
   "dur": 10,
   "clip": "style/clips/camera/rotate_tick.mp4"
  },
  {
   "section": "camera",
   "id": "barrel_roll",
   "name": "Lộn vòng 360",
   "desc": "Cú xoay giữa cảnh",
   "tags": [
    "mạnh"
   ],
   "dur": 10,
   "clip": "style/clips/camera/barrel_roll.mp4"
  },
  {
   "section": "camera",
   "id": "tilt_3d_up",
   "name": "Ngửa 3D",
   "desc": "Phối cảnh ngửa lên",
   "tags": [
    "3d"
   ],
   "dur": 10,
   "clip": "style/clips/camera/tilt_3d_up.mp4"
  },
  {
   "section": "camera",
   "id": "pan_3d_left",
   "name": "Lia 3D trái",
   "desc": "Xoay phối cảnh",
   "tags": [
    "3d",
    "sang"
   ],
   "dur": 10,
   "clip": "style/clips/camera/pan_3d_left.mp4"
  },
  {
   "section": "camera",
   "id": "pan_3d_right",
   "name": "Lia 3D phải",
   "desc": "Xoay phối cảnh",
   "tags": [
    "3d",
    "sang"
   ],
   "dur": 10,
   "clip": "style/clips/camera/pan_3d_right.mp4"
  },
  {
   "section": "camera",
   "id": "crane_up",
   "name": "Cẩu lên",
   "desc": "Máy nâng lên cao",
   "tags": [
    "cinematic"
   ],
   "dur": 10,
   "clip": "style/clips/camera/crane_up.mp4"
  },
  {
   "section": "camera",
   "id": "crane_down",
   "name": "Cẩu xuống",
   "desc": "Máy hạ xuống",
   "tags": [
    "cinematic"
   ],
   "dur": 10,
   "clip": "style/clips/camera/crane_down.mp4"
  },
  {
   "section": "camera",
   "id": "dolly_side",
   "name": "Dolly ngang",
   "desc": "Ray trượt ngang có phối cảnh",
   "tags": [
    "cinematic",
    "3d"
   ],
   "dur": 10,
   "clip": "style/clips/camera/dolly_side.mp4"
  },
  {
   "section": "camera",
   "id": "orbit_slow",
   "name": "Quay quanh chậm",
   "desc": "Khoe sản phẩm nhẹ",
   "tags": [
    "sang",
    "3d"
   ],
   "dur": 10,
   "clip": "style/clips/camera/orbit_slow.mp4"
  },
  {
   "section": "camera",
   "id": "orbit_tilt",
   "name": "Quay quanh + ngửa",
   "desc": "Khoe sản phẩm",
   "tags": [
    "sang",
    "3d"
   ],
   "dur": 10,
   "clip": "style/clips/camera/orbit_tilt.mp4"
  },
  {
   "section": "camera",
   "id": "flip_reveal_x",
   "name": "Lật vào dọc",
   "desc": "Cảnh lật lên từ dưới",
   "tags": [
    "3d",
    "reveal"
   ],
   "dur": 10,
   "clip": "style/clips/camera/flip_reveal_x.mp4"
  },
  {
   "section": "camera",
   "id": "flip_reveal_y",
   "name": "Lật vào ngang",
   "desc": "Cảnh mở như cửa",
   "tags": [
    "3d",
    "reveal"
   ],
   "dur": 10,
   "clip": "style/clips/camera/flip_reveal_y.mp4"
  },
  {
   "section": "camera",
   "id": "perspective_pull",
   "name": "Lùi phối cảnh",
   "desc": "Lùi + ngửa",
   "tags": [
    "3d"
   ],
   "dur": 10,
   "clip": "style/clips/camera/perspective_pull.mp4"
  },
  {
   "section": "camera",
   "id": "tabletop",
   "name": "Góc mặt bàn",
   "desc": "Nhìn nghiêng mặt bàn",
   "tags": [
    "3d",
    "sản phẩm"
   ],
   "dur": 10,
   "clip": "style/clips/camera/tabletop.mp4"
  },
  {
   "section": "camera",
   "id": "car_ride",
   "name": "Rung xe chạy",
   "desc": "Ngồi trong xe",
   "tags": [
    "vlog"
   ],
   "dur": 10,
   "clip": "style/clips/camera/car_ride.mp4"
  },
  {
   "section": "camera",
   "id": "helicopter",
   "name": "Rung trực thăng",
   "desc": "Rung tần số cao",
   "tags": [
    "mạnh"
   ],
   "dur": 10,
   "clip": "style/clips/camera/helicopter.mp4"
  },
  {
   "section": "camera",
   "id": "drunk_sway",
   "name": "Chao đảo",
   "desc": "Say, mơ hồ",
   "tags": [
    "vui"
   ],
   "dur": 10,
   "clip": "style/clips/camera/drunk_sway.mp4"
  },
  {
   "section": "camera",
   "id": "boat_rock",
   "name": "Lắc thuyền",
   "desc": "Bập bềnh",
   "tags": [
    "nhẹ"
   ],
   "dur": 10,
   "clip": "style/clips/camera/boat_rock.mp4"
  },
  {
   "section": "camera",
   "id": "wind_sway",
   "name": "Gió lay",
   "desc": "Nghiêng nhẹ theo gió",
   "tags": [
    "nhẹ"
   ],
   "dur": 10,
   "clip": "style/clips/camera/wind_sway.mp4"
  },
  {
   "section": "camera",
   "id": "jolt_start",
   "name": "Giật đầu cảnh",
   "desc": "Va chạm khi vào cảnh",
   "tags": [
    "mạnh"
   ],
   "dur": 10,
   "clip": "style/clips/camera/jolt_start.mp4"
  },
  {
   "section": "camera",
   "id": "jolt_end",
   "name": "Giật cuối cảnh",
   "desc": "Va chạm khi hết cảnh",
   "tags": [
    "mạnh"
   ],
   "dur": 10,
   "clip": "style/clips/camera/jolt_end.mp4"
  },
  {
   "section": "camera",
   "id": "aftershock",
   "name": "Dư chấn",
   "desc": "Rung tắt dần",
   "tags": [
    "mạnh"
   ],
   "dur": 10,
   "clip": "style/clips/camera/aftershock.mp4"
  },
  {
   "section": "camera",
   "id": "tremor_build",
   "name": "Rung tăng dần",
   "desc": "Hồi hộp trước drop",
   "tags": [
    "kịch tính"
   ],
   "dur": 10,
   "clip": "style/clips/camera/tremor_build.mp4"
  },
  {
   "section": "camera",
   "id": "bump_beats",
   "name": "Rung theo beat",
   "desc": "Rung ngắn mỗi nhịp",
   "tags": [
    "beat"
   ],
   "dur": 10,
   "clip": "style/clips/camera/bump_beats.mp4"
  },
  {
   "section": "camera",
   "id": "pulse_120bpm",
   "name": "Phập 120 BPM",
   "desc": "Phập theo nhạc 120",
   "tags": [
    "beat"
   ],
   "dur": 10,
   "clip": "style/clips/camera/pulse_120bpm.mp4"
  },
  {
   "section": "camera",
   "id": "pulse_90bpm",
   "name": "Phập 90 BPM",
   "desc": "Phập theo nhạc 90",
   "tags": [
    "beat"
   ],
   "dur": 10,
   "clip": "style/clips/camera/pulse_90bpm.mp4"
  },
  {
   "section": "camera",
   "id": "double_pulse",
   "name": "Phập đôi",
   "desc": "Hai nhịp sát nhau",
   "tags": [
    "beat"
   ],
   "dur": 10,
   "clip": "style/clips/camera/double_pulse.mp4"
  },
  {
   "section": "camera",
   "id": "triple_step_in",
   "name": "3 nấc zoom vào",
   "desc": "Nhấn 3 lần",
   "tags": [
    "beat"
   ],
   "dur": 10,
   "clip": "style/clips/camera/triple_step_in.mp4"
  },
  {
   "section": "camera",
   "id": "step_in_4",
   "name": "4 nấc zoom vào",
   "desc": "Nhấn 4 lần",
   "tags": [
    "beat"
   ],
   "dur": 10,
   "clip": "style/clips/camera/step_in_4.mp4"
  },
  {
   "section": "camera",
   "id": "step_out_4",
   "name": "4 nấc zoom ra",
   "desc": "Lùi 4 lần",
   "tags": [
    "beat"
   ],
   "dur": 10,
   "clip": "style/clips/camera/step_out_4.mp4"
  },
  {
   "section": "camera",
   "id": "kick_snare",
   "name": "Kick + snare",
   "desc": "Phập kick, nghiêng snare",
   "tags": [
    "beat"
   ],
   "dur": 10,
   "clip": "style/clips/camera/kick_snare.mp4"
  },
  {
   "section": "camera",
   "id": "zoom_bounce_elastic",
   "name": "Zoom dây thun",
   "desc": "Vào cảnh nảy đàn hồi",
   "tags": [
    "vui"
   ],
   "dur": 10,
   "clip": "style/clips/camera/zoom_bounce_elastic.mp4"
  },
  {
   "section": "camera",
   "id": "zoom_jitter_beat",
   "name": "Zoom rung beat",
   "desc": "Phập + rung",
   "tags": [
    "beat",
    "mạnh"
   ],
   "dur": 10,
   "clip": "style/clips/camera/zoom_jitter_beat.mp4"
  },
  {
   "section": "camera",
   "id": "pump_and_drift",
   "name": "Phập + trôi",
   "desc": "Phập nhẹ trong lúc lia",
   "tags": [
    "beat"
   ],
   "dur": 10,
   "clip": "style/clips/camera/pump_and_drift.mp4"
  },
  {
   "section": "camera",
   "id": "snap_zoom_out",
   "name": "Bật lùi",
   "desc": "Vào cảnh bằng cú lùi nhanh",
   "tags": [
    "mạnh"
   ],
   "dur": 10,
   "clip": "style/clips/camera/snap_zoom_out.mp4"
  },
  {
   "section": "camera",
   "id": "snap_in_hold_out",
   "name": "Chớp vào – giữ – ra",
   "desc": "Nhấn chi tiết giữa cảnh",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "clip": "style/clips/camera/snap_in_hold_out.mp4"
  },
  {
   "section": "camera",
   "id": "crash_zoom_tl",
   "name": "Crash zoom góc trên",
   "desc": "Giật vào góc trên trái",
   "tags": [
    "mạnh"
   ],
   "dur": 10,
   "clip": "style/clips/camera/crash_zoom_tl.mp4"
  },
  {
   "section": "camera",
   "id": "crash_zoom_br",
   "name": "Crash zoom góc dưới",
   "desc": "Giật vào góc dưới phải",
   "tags": [
    "mạnh"
   ],
   "dur": 10,
   "clip": "style/clips/camera/crash_zoom_br.mp4"
  },
  {
   "section": "camera",
   "id": "double_crash",
   "name": "Crash zoom 2 lần",
   "desc": "Hai cú giật",
   "tags": [
    "mạnh"
   ],
   "dur": 10,
   "clip": "style/clips/camera/double_crash.mp4"
  },
  {
   "section": "camera",
   "id": "zoom_punch_rotate",
   "name": "Punch + xoay",
   "desc": "Nhấn có xoay nhẹ",
   "tags": [
    "mạnh"
   ],
   "dur": 10,
   "clip": "style/clips/camera/zoom_punch_rotate.mp4"
  },
  {
   "section": "camera",
   "id": "whip_out_left",
   "name": "Lia thoát trái",
   "desc": "Kết cảnh bằng lia nhanh",
   "tags": [
    "mạnh"
   ],
   "dur": 10,
   "clip": "style/clips/camera/whip_out_left.mp4"
  },
  {
   "section": "camera",
   "id": "whip_in_left",
   "name": "Lia vào từ phải",
   "desc": "Vào cảnh bằng lia",
   "tags": [
    "mạnh"
   ],
   "dur": 10,
   "clip": "style/clips/camera/whip_in_left.mp4"
  },
  {
   "section": "camera",
   "id": "rack_focus_mid",
   "name": "Mất nét giữa cảnh",
   "desc": "Kéo nét qua lại",
   "tags": [
    "cinematic"
   ],
   "dur": 10,
   "clip": "style/clips/camera/rack_focus_mid.mp4"
  },
  {
   "section": "camera",
   "id": "blur_breathe",
   "name": "Nét thở",
   "desc": "Nét – mờ – nét",
   "tags": [
    "aesthetic"
   ],
   "dur": 10,
   "clip": "style/clips/camera/blur_breathe.mp4"
  },
  {
   "section": "camera",
   "id": "blur_pulse_beat",
   "name": "Nhoè theo beat",
   "desc": "Mờ chớp theo nhịp",
   "tags": [
    "beat"
   ],
   "dur": 10,
   "clip": "style/clips/camera/blur_pulse_beat.mp4"
  },
  {
   "section": "camera",
   "id": "defocus_end",
   "name": "Mất nét cuối cảnh",
   "desc": "Kết mềm",
   "tags": [
    "nhẹ"
   ],
   "dur": 10,
   "clip": "style/clips/camera/defocus_end.mp4"
  },
  {
   "section": "camera",
   "id": "motion_blur_pan",
   "name": "Lia có nhoè",
   "desc": "Lia ngang nhanh",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "clip": "style/clips/camera/motion_blur_pan.mp4"
  },
  {
   "section": "camera",
   "id": "zoom_blur_in",
   "name": "Zoom nhoè vào",
   "desc": "Lao vào cuối cảnh",
   "tags": [
    "mạnh"
   ],
   "dur": 10,
   "clip": "style/clips/camera/zoom_blur_in.mp4"
  },
  {
   "section": "camera",
   "id": "soft_glow_push",
   "name": "Đẩy + sáng dần",
   "desc": "Mơ màng, outro",
   "tags": [
    "sang"
   ],
   "dur": 10,
   "clip": "style/clips/camera/soft_glow_push.mp4"
  },
  {
   "section": "camera",
   "id": "dream_drift_blur",
   "name": "Trôi mơ màng",
   "desc": "Mờ nhẹ + trôi",
   "tags": [
    "aesthetic"
   ],
   "dur": 10,
   "clip": "style/clips/camera/dream_drift_blur.mp4"
  },
  {
   "section": "camera",
   "id": "stutter_steps",
   "name": "Zoom giật cục",
   "desc": "Stop-motion",
   "tags": [
    "vui"
   ],
   "dur": 10,
   "clip": "style/clips/camera/stutter_steps.mp4"
  },
  {
   "section": "camera",
   "id": "strobe_zoom",
   "name": "Zoom chớp sáng",
   "desc": "Club, beat",
   "tags": [
    "beat",
    "mạnh"
   ],
   "dur": 10,
   "clip": "style/clips/camera/strobe_zoom.mp4"
  },
  {
   "section": "camera",
   "id": "flash_push",
   "name": "Loé sáng + đẩy",
   "desc": "Vào cảnh bằng chớp",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "clip": "style/clips/camera/flash_push.mp4"
  },
  {
   "section": "camera",
   "id": "exposure_rise",
   "name": "Sáng dần",
   "desc": "Mở mắt, bình minh",
   "tags": [
    "nhẹ"
   ],
   "dur": 10,
   "clip": "style/clips/camera/exposure_rise.mp4"
  },
  {
   "section": "camera",
   "id": "fade_in_black",
   "name": "Hiện từ đen",
   "desc": "Mở video",
   "tags": [
    "nhẹ"
   ],
   "dur": 10,
   "clip": "style/clips/camera/fade_in_black.mp4"
  },
  {
   "section": "camera",
   "id": "fade_out_black",
   "name": "Tắt về đen",
   "desc": "Kết video",
   "tags": [
    "nhẹ"
   ],
   "dur": 10,
   "clip": "style/clips/camera/fade_out_black.mp4"
  },
  {
   "section": "camera",
   "id": "bw_to_color",
   "name": "Đen trắng → màu",
   "desc": "Hồi sinh màu",
   "tags": [
    "reveal"
   ],
   "dur": 10,
   "clip": "style/clips/camera/bw_to_color.mp4"
  },
  {
   "section": "camera",
   "id": "color_to_bw",
   "name": "Màu → đen trắng",
   "desc": "Hoài niệm",
   "tags": [
    "retro"
   ],
   "dur": 10,
   "clip": "style/clips/camera/color_to_bw.mp4"
  },
  {
   "section": "camera",
   "id": "reveal_blur_zoom",
   "name": "Lộ từ mờ + thu",
   "desc": "Mở cảnh điện ảnh",
   "tags": [
    "cinematic"
   ],
   "dur": 10,
   "clip": "style/clips/camera/reveal_blur_zoom.mp4"
  },
  {
   "section": "camera",
   "id": "reveal_slide_up",
   "name": "Trồi lên vào cảnh",
   "desc": "Như mở app",
   "tags": [
    "app"
   ],
   "dur": 10,
   "clip": "style/clips/camera/reveal_slide_up.mp4"
  },
  {
   "section": "camera",
   "id": "reveal_drop",
   "name": "Rơi vào cảnh",
   "desc": "Rơi có nảy",
   "tags": [
    "vui"
   ],
   "dur": 10,
   "clip": "style/clips/camera/reveal_drop.mp4"
  },
  {
   "section": "camera",
   "id": "reveal_scale_pop",
   "name": "Bật vào cảnh",
   "desc": "Phóng có nảy",
   "tags": [
    "vui"
   ],
   "dur": 10,
   "clip": "style/clips/camera/reveal_scale_pop.mp4"
  },
  {
   "section": "camera",
   "id": "reveal_rotate_in",
   "name": "Xoay vào cảnh",
   "desc": "Năng động",
   "tags": [
    "mạnh"
   ],
   "dur": 10,
   "clip": "style/clips/camera/reveal_rotate_in.mp4"
  },
  {
   "section": "camera",
   "id": "exit_slide_up",
   "name": "Trượt lên thoát",
   "desc": "Kết như vuốt",
   "tags": [
    "app"
   ],
   "dur": 10,
   "clip": "style/clips/camera/exit_slide_up.mp4"
  },
  {
   "section": "camera",
   "id": "exit_shrink",
   "name": "Thu nhỏ thoát",
   "desc": "Kết vui",
   "tags": [
    "vui"
   ],
   "dur": 10,
   "clip": "style/clips/camera/exit_shrink.mp4"
  },
  {
   "section": "camera",
   "id": "exit_rotate_out",
   "name": "Xoay thoát",
   "desc": "Kết mạnh",
   "tags": [
    "mạnh"
   ],
   "dur": 10,
   "clip": "style/clips/camera/exit_rotate_out.mp4"
  },
  {
   "section": "camera",
   "id": "wobble_skew",
   "name": "Lắc méo",
   "desc": "Vui, hoạt hình",
   "tags": [
    "vui"
   ],
   "dur": 10,
   "clip": "style/clips/camera/wobble_skew.mp4"
  },
  {
   "section": "camera",
   "id": "jelly",
   "name": "Thạch rung",
   "desc": "Nảy như thạch mỗi nhịp",
   "tags": [
    "vui",
    "beat"
   ],
   "dur": 10,
   "clip": "style/clips/camera/jelly.mp4"
  },
  {
   "section": "camera",
   "id": "squash_beat",
   "name": "Nén theo beat",
   "desc": "Nén giãn mỗi nhịp",
   "tags": [
    "beat",
    "vui"
   ],
   "dur": 10,
   "clip": "style/clips/camera/squash_beat.mp4"
  },
  {
   "section": "camera",
   "id": "keystone_left",
   "name": "Nghiêng phối cảnh trái",
   "desc": "3D nhẹ",
   "tags": [
    "3d"
   ],
   "dur": 10,
   "clip": "style/clips/camera/keystone_left.mp4"
  },
  {
   "section": "camera",
   "id": "keystone_right",
   "name": "Nghiêng phối cảnh phải",
   "desc": "3D nhẹ",
   "tags": [
    "3d"
   ],
   "dur": 10,
   "clip": "style/clips/camera/keystone_right.mp4"
  },
  {
   "section": "camera",
   "id": "swing_pendulum",
   "name": "Con lắc",
   "desc": "Đung đưa như treo",
   "tags": [
    "vui"
   ],
   "dur": 10,
   "clip": "style/clips/camera/swing_pendulum.mp4"
  },
  {
   "section": "camera",
   "id": "spiral_in",
   "name": "Xoắn vào",
   "desc": "Đẩy vào có xoay",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "clip": "style/clips/camera/spiral_in.mp4"
  },
  {
   "section": "camera",
   "id": "spiral_out",
   "name": "Xoắn ra",
   "desc": "Lùi ra có xoay về thẳng",
   "tags": [
    "vừa"
   ],
   "dur": 10,
   "clip": "style/clips/camera/spiral_out.mp4"
  },
  {
   "section": "camera",
   "id": "push_in_bounce",
   "name": "Đẩy vào nảy",
   "desc": "Vào cảnh có nảy nhẹ",
   "tags": [
    "vui"
   ],
   "dur": 10,
   "clip": "style/clips/camera/push_in_bounce.mp4"
  },
  {
   "section": "camera",
   "id": "pull_out_bounce",
   "name": "Lùi ra nảy",
   "desc": "Lùi có nảy nhẹ",
   "tags": [
    "vui"
   ],
   "dur": 10,
   "clip": "style/clips/camera/pull_out_bounce.mp4"
  },
  {
   "section": "camera",
   "id": "float_tilt",
   "name": "Lơ lửng 3D",
   "desc": "Nghiêng nhẹ hai trục",
   "tags": [
    "sang",
    "3d"
   ],
   "dur": 10,
   "clip": "style/clips/camera/float_tilt.mp4"
  },
  {
   "section": "grade",
   "id": "contrast_pop",
   "name": "Tương phản nổi",
   "desc": "Mặc định nhà TuNnD, giữ màu thật",
   "tags": [
    "giữ màu len",
    "nhà TuNnD"
   ],
   "dur": 10,
   "clip": "style/clips/grade/contrast_pop.mp4"
  },
  {
   "section": "grade",
   "id": "silver",
   "name": "Bạc",
   "desc": "Bạc/space gray",
   "tags": [
    "giữ màu len"
   ],
   "dur": 10,
   "clip": "style/clips/grade/silver.mp4"
  },
  {
   "section": "grade",
   "id": "vivid",
   "name": "Rực rỡ",
   "desc": "Len màu tươi",
   "tags": [
    "giữ màu len",
    "nhà TuNnD"
   ],
   "dur": 10,
   "clip": "style/clips/grade/vivid.mp4"
  },
  {
   "section": "grade",
   "id": "classic_chrome",
   "name": "Classic Chrome",
   "desc": "Trung tính kiểu Fuji",
   "tags": [
    "giữ màu len"
   ],
   "dur": 10,
   "clip": "style/clips/grade/classic_chrome.mp4"
  },
  {
   "section": "grade",
   "id": "soft_light",
   "name": "Ánh sáng mềm",
   "desc": "Dịu, ít tương phản",
   "tags": [
    "giữ màu len"
   ],
   "dur": 10,
   "clip": "style/clips/grade/soft_light.mp4"
  },
  {
   "section": "grade",
   "id": "apple_crisp",
   "name": "Trong trẻo (Apple)",
   "desc": "Sạch, nét, sáng",
   "tags": [
    "giữ màu len"
   ],
   "dur": 10,
   "clip": "style/clips/grade/apple_crisp.mp4"
  },
  {
   "section": "grade",
   "id": "tech_clean",
   "name": "Tech sạch",
   "desc": "Hơi lạnh, công nghệ",
   "tags": [
    "giữ màu len"
   ],
   "dur": 10,
   "clip": "style/clips/grade/tech_clean.mp4"
  },
  {
   "section": "grade",
   "id": "teal_orange",
   "name": "Teal & Orange",
   "desc": "Điện ảnh Hollywood",
   "tags": [
    "cinematic"
   ],
   "dur": 10,
   "clip": "style/clips/grade/teal_orange.mp4"
  },
  {
   "section": "grade",
   "id": "warm_golden",
   "name": "Vàng ấm",
   "desc": "Ấm áp, vlog",
   "tags": [
    "ấm"
   ],
   "dur": 10,
   "clip": "style/clips/grade/warm_golden.mp4"
  },
  {
   "section": "grade",
   "id": "cool_blue",
   "name": "Xanh lạnh",
   "desc": "Lạnh, tech",
   "tags": [
    "lạnh"
   ],
   "dur": 10,
   "clip": "style/clips/grade/cool_blue.mp4"
  },
  {
   "section": "grade",
   "id": "matte_film",
   "name": "Phim matte",
   "desc": "Đen nâng, kiểu phim",
   "tags": [
    "film"
   ],
   "dur": 10,
   "clip": "style/clips/grade/matte_film.mp4"
  },
  {
   "section": "grade",
   "id": "faded_film",
   "name": "Phim bạc màu",
   "desc": "Hoài cổ, có grain",
   "tags": [
    "film",
    "retro"
   ],
   "dur": 10,
   "clip": "style/clips/grade/faded_film.mp4"
  },
  {
   "section": "grade",
   "id": "bw_classic",
   "name": "Đen trắng",
   "desc": "Cổ điển",
   "tags": [
    "bw"
   ],
   "dur": 10,
   "clip": "style/clips/grade/bw_classic.mp4"
  },
  {
   "section": "grade",
   "id": "bw_noir",
   "name": "Noir",
   "desc": "Đen trắng tương phản mạnh",
   "tags": [
    "bw",
    "kịch tính"
   ],
   "dur": 10,
   "clip": "style/clips/grade/bw_noir.mp4"
  },
  {
   "section": "grade",
   "id": "sepia_vintage",
   "name": "Sepia cổ",
   "desc": "Vintage",
   "tags": [
    "retro"
   ],
   "dur": 10,
   "clip": "style/clips/grade/sepia_vintage.mp4"
  },
  {
   "section": "grade",
   "id": "kodak_warm",
   "name": "Kodak ấm",
   "desc": "Màu phim Kodak",
   "tags": [
    "film",
    "ấm"
   ],
   "dur": 10,
   "clip": "style/clips/grade/kodak_warm.mp4"
  },
  {
   "section": "grade",
   "id": "fuji_green",
   "name": "Fuji xanh lá",
   "desc": "Màu phim Fuji",
   "tags": [
    "film"
   ],
   "dur": 10,
   "clip": "style/clips/grade/fuji_green.mp4"
  },
  {
   "section": "grade",
   "id": "moody_dark",
   "name": "Tối tâm trạng",
   "desc": "Moody, sang",
   "tags": [
    "tối"
   ],
   "dur": 10,
   "clip": "style/clips/grade/moody_dark.mp4"
  },
  {
   "section": "grade",
   "id": "bright_airy",
   "name": "Sáng thoáng",
   "desc": "Trong trẻo, nhẹ",
   "tags": [
    "sáng"
   ],
   "dur": 10,
   "clip": "style/clips/grade/bright_airy.mp4"
  },
  {
   "section": "grade",
   "id": "pastel",
   "name": "Pastel",
   "desc": "Dịu, dễ thương",
   "tags": [
    "aesthetic"
   ],
   "dur": 10,
   "clip": "style/clips/grade/pastel.mp4"
  },
  {
   "section": "grade",
   "id": "cyberpunk",
   "name": "Cyberpunk",
   "desc": "Hồng – cyan",
   "tags": [
    "tech",
    "mạnh"
   ],
   "dur": 10,
   "clip": "style/clips/grade/cyberpunk.mp4"
  },
  {
   "section": "grade",
   "id": "neon_night",
   "name": "Đêm neon",
   "desc": "Tím đêm, tech",
   "tags": [
    "tech",
    "tối"
   ],
   "dur": 10,
   "clip": "style/clips/grade/neon_night.mp4"
  },
  {
   "section": "grade",
   "id": "desert",
   "name": "Sa mạc",
   "desc": "Cam nóng",
   "tags": [
    "ấm"
   ],
   "dur": 10,
   "clip": "style/clips/grade/desert.mp4"
  },
  {
   "section": "grade",
   "id": "cold_steel",
   "name": "Thép lạnh",
   "desc": "Kim loại, ít màu",
   "tags": [
    "lạnh"
   ],
   "dur": 10,
   "clip": "style/clips/grade/cold_steel.mp4"
  },
  {
   "section": "grade",
   "id": "luxury_gold",
   "name": "Vàng luxury",
   "desc": "Sang trọng, vignette",
   "tags": [
    "luxury"
   ],
   "dur": 10,
   "clip": "style/clips/grade/luxury_gold.mp4"
  },
  {
   "section": "grade",
   "id": "rose",
   "name": "Hồng phấn",
   "desc": "Nữ tính",
   "tags": [
    "aesthetic"
   ],
   "dur": 10,
   "clip": "style/clips/grade/rose.mp4"
  },
  {
   "section": "grade",
   "id": "cross_process",
   "name": "Cross process",
   "desc": "Màu lệch thời trang",
   "tags": [
    "mạnh"
   ],
   "dur": 10,
   "clip": "style/clips/grade/cross_process.mp4"
  },
  {
   "section": "grade",
   "id": "bleach_bypass",
   "name": "Bleach bypass",
   "desc": "Bạc màu, gai góc",
   "tags": [
    "kịch tính"
   ],
   "dur": 10,
   "clip": "style/clips/grade/bleach_bypass.mp4"
  },
  {
   "section": "grade",
   "id": "high_key",
   "name": "High-key",
   "desc": "Rất sáng",
   "tags": [
    "sáng"
   ],
   "dur": 10,
   "clip": "style/clips/grade/high_key.mp4"
  },
  {
   "section": "grade",
   "id": "low_key",
   "name": "Low-key",
   "desc": "Rất tối, vignette",
   "tags": [
    "tối"
   ],
   "dur": 10,
   "clip": "style/clips/grade/low_key.mp4"
  },
  {
   "section": "grade",
   "id": "vhs_retro",
   "name": "VHS retro",
   "desc": "Scanline + grain",
   "tags": [
    "retro"
   ],
   "dur": 10,
   "clip": "style/clips/grade/vhs_retro.mp4"
  },
  {
   "section": "grade",
   "id": "sunset_glow",
   "name": "Hoàng hôn",
   "desc": "Cam hồng",
   "tags": [
    "ấm"
   ],
   "dur": 10,
   "clip": "style/clips/grade/sunset_glow.mp4"
  },
  {
   "section": "grade",
   "id": "mint_fresh",
   "name": "Bạc hà",
   "desc": "Tươi mát",
   "tags": [
    "aesthetic"
   ],
   "dur": 10,
   "clip": "style/clips/grade/mint_fresh.mp4"
  },
  {
   "section": "grade",
   "id": "dramatic_hdr",
   "name": "HDR kịch tính",
   "desc": "Tương phản + bão hoà",
   "tags": [
    "kịch tính"
   ],
   "dur": 10,
   "clip": "style/clips/grade/dramatic_hdr.mp4"
  },
  {
   "section": "grade",
   "id": "lomo",
   "name": "Lomo",
   "desc": "Bão hoà + vignette đậm",
   "tags": [
    "retro"
   ],
   "dur": 10,
   "clip": "style/clips/grade/lomo.mp4"
  },
  {
   "section": "grade",
   "id": "duotone",
   "name": "Duotone",
   "desc": "Hai màu xanh–cam",
   "tags": [
    "mạnh"
   ],
   "dur": 10,
   "clip": "style/clips/grade/duotone.mp4"
  },
  {
   "section": "grade",
   "id": "portra",
   "name": "Portra",
   "desc": "Phim Kodak Portra – da đẹp, pastel ấm",
   "tags": [
    "film",
    "ấm"
   ],
   "dur": 10,
   "clip": "style/clips/grade/portra.mp4"
  },
  {
   "section": "grade",
   "id": "ektar",
   "name": "Ektar",
   "desc": "Phim bão hoà cao",
   "tags": [
    "film"
   ],
   "dur": 10,
   "clip": "style/clips/grade/ektar.mp4"
  },
  {
   "section": "grade",
   "id": "cinestill_800t",
   "name": "CineStill 800T",
   "desc": "Đêm tungsten xanh–đỏ",
   "tags": [
    "film",
    "tối"
   ],
   "dur": 10,
   "clip": "style/clips/grade/cinestill_800t.mp4"
  },
  {
   "section": "grade",
   "id": "velvia",
   "name": "Velvia",
   "desc": "Siêu bão hoà",
   "tags": [
    "film",
    "mạnh"
   ],
   "dur": 10,
   "clip": "style/clips/grade/velvia.mp4"
  },
  {
   "section": "grade",
   "id": "tri_x",
   "name": "Tri-X",
   "desc": "Đen trắng hạt",
   "tags": [
    "bw",
    "film"
   ],
   "dur": 10,
   "clip": "style/clips/grade/tri_x.mp4"
  },
  {
   "section": "grade",
   "id": "ilford_hp5",
   "name": "Ilford HP5",
   "desc": "Đen trắng mềm có hạt",
   "tags": [
    "bw",
    "film"
   ],
   "dur": 10,
   "clip": "style/clips/grade/ilford_hp5.mp4"
  },
  {
   "section": "grade",
   "id": "polaroid",
   "name": "Polaroid",
   "desc": "Bạc màu ấm + vignette",
   "tags": [
    "retro"
   ],
   "dur": 10,
   "clip": "style/clips/grade/polaroid.mp4"
  },
  {
   "section": "grade",
   "id": "instax",
   "name": "Instax",
   "desc": "Sáng, xanh nhẹ",
   "tags": [
    "retro",
    "sáng"
   ],
   "dur": 10,
   "clip": "style/clips/grade/instax.mp4"
  },
  {
   "section": "grade",
   "id": "superia",
   "name": "Fuji Superia",
   "desc": "Xanh lá nhẹ, bão hoà",
   "tags": [
    "film"
   ],
   "dur": 10,
   "clip": "style/clips/grade/superia.mp4"
  },
  {
   "section": "grade",
   "id": "gold_200",
   "name": "Kodak Gold 200",
   "desc": "Vàng ấm du lịch",
   "tags": [
    "film",
    "ấm"
   ],
   "dur": 10,
   "clip": "style/clips/grade/gold_200.mp4"
  },
  {
   "section": "grade",
   "id": "kodachrome",
   "name": "Kodachrome",
   "desc": "Đỏ cam cổ điển",
   "tags": [
    "film"
   ],
   "dur": 10,
   "clip": "style/clips/grade/kodachrome.mp4"
  },
  {
   "section": "grade",
   "id": "agfa_vista",
   "name": "Agfa Vista",
   "desc": "Hồng đỏ",
   "tags": [
    "film"
   ],
   "dur": 10,
   "clip": "style/clips/grade/agfa_vista.mp4"
  },
  {
   "section": "grade",
   "id": "blockbuster",
   "name": "Blockbuster",
   "desc": "Teal & orange mạnh",
   "tags": [
    "cinematic",
    "mạnh"
   ],
   "dur": 10,
   "clip": "style/clips/grade/blockbuster.mp4"
  },
  {
   "section": "grade",
   "id": "matrix_green",
   "name": "Matrix",
   "desc": "Xanh lá lạnh",
   "tags": [
    "cinematic",
    "tech"
   ],
   "dur": 10,
   "clip": "style/clips/grade/matrix_green.mp4"
  },
  {
   "section": "grade",
   "id": "blade_runner",
   "name": "Blade Runner",
   "desc": "Cam – xanh mù sương",
   "tags": [
    "cinematic"
   ],
   "dur": 10,
   "clip": "style/clips/grade/blade_runner.mp4"
  },
  {
   "section": "grade",
   "id": "wes_pastel",
   "name": "Wes Anderson",
   "desc": "Pastel đối xứng",
   "tags": [
    "cinematic",
    "aesthetic"
   ],
   "dur": 10,
   "clip": "style/clips/grade/wes_pastel.mp4"
  },
  {
   "section": "grade",
   "id": "nolan_cool",
   "name": "Nolan lạnh",
   "desc": "Xanh thép trầm",
   "tags": [
    "cinematic",
    "lạnh"
   ],
   "dur": 10,
   "clip": "style/clips/grade/nolan_cool.mp4"
  },
  {
   "section": "grade",
   "id": "fincher",
   "name": "Fincher",
   "desc": "Vàng xanh u ám",
   "tags": [
    "cinematic",
    "tối"
   ],
   "dur": 10,
   "clip": "style/clips/grade/fincher.mp4"
  },
  {
   "section": "grade",
   "id": "mad_max",
   "name": "Mad Max",
   "desc": "Cam cháy tương phản",
   "tags": [
    "cinematic",
    "mạnh"
   ],
   "dur": 10,
   "clip": "style/clips/grade/mad_max.mp4"
  },
  {
   "section": "grade",
   "id": "moonlight",
   "name": "Moonlight",
   "desc": "Hồng – cyan",
   "tags": [
    "cinematic"
   ],
   "dur": 10,
   "clip": "style/clips/grade/moonlight.mp4"
  },
  {
   "section": "grade",
   "id": "drive_neon",
   "name": "Drive",
   "desc": "Hồng neon đêm",
   "tags": [
    "cinematic",
    "neon"
   ],
   "dur": 10,
   "clip": "style/clips/grade/drive_neon.mp4"
  },
  {
   "section": "grade",
   "id": "noir_blue",
   "name": "Noir xanh",
   "desc": "Đen trắng ánh xanh",
   "tags": [
    "bw",
    "cinematic"
   ],
   "dur": 10,
   "clip": "style/clips/grade/noir_blue.mp4"
  },
  {
   "section": "grade",
   "id": "blue_hour",
   "name": "Giờ xanh",
   "desc": "Chạng vạng xanh",
   "tags": [
    "lạnh"
   ],
   "dur": 10,
   "clip": "style/clips/grade/blue_hour.mp4"
  },
  {
   "section": "grade",
   "id": "golden_hour",
   "name": "Giờ vàng",
   "desc": "Nắng chiều vàng",
   "tags": [
    "ấm"
   ],
   "dur": 10,
   "clip": "style/clips/grade/golden_hour.mp4"
  },
  {
   "section": "grade",
   "id": "magic_hour",
   "name": "Giờ hồng",
   "desc": "Hồng cam hoàng hôn",
   "tags": [
    "ấm",
    "aesthetic"
   ],
   "dur": 10,
   "clip": "style/clips/grade/magic_hour.mp4"
  },
  {
   "section": "grade",
   "id": "midnight",
   "name": "Nửa đêm",
   "desc": "Xanh đêm sâu",
   "tags": [
    "tối"
   ],
   "dur": 10,
   "clip": "style/clips/grade/midnight.mp4"
  },
  {
   "section": "grade",
   "id": "arctic",
   "name": "Bắc cực",
   "desc": "Trắng lạnh",
   "tags": [
    "lạnh",
    "sáng"
   ],
   "dur": 10,
   "clip": "style/clips/grade/arctic.mp4"
  },
  {
   "section": "grade",
   "id": "emerald",
   "name": "Ngọc lục bảo",
   "desc": "Xanh ngọc",
   "tags": [
    "màu"
   ],
   "dur": 10,
   "clip": "style/clips/grade/emerald.mp4"
  },
  {
   "section": "grade",
   "id": "amber",
   "name": "Hổ phách",
   "desc": "Cam vàng",
   "tags": [
    "ấm"
   ],
   "dur": 10,
   "clip": "style/clips/grade/amber.mp4"
  },
  {
   "section": "grade",
   "id": "lavender",
   "name": "Oải hương",
   "desc": "Tím nhạt",
   "tags": [
    "aesthetic"
   ],
   "dur": 10,
   "clip": "style/clips/grade/lavender.mp4"
  },
  {
   "section": "grade",
   "id": "peach",
   "name": "Đào",
   "desc": "Cam hồng nhẹ",
   "tags": [
    "aesthetic",
    "ấm"
   ],
   "dur": 10,
   "clip": "style/clips/grade/peach.mp4"
  },
  {
   "section": "grade",
   "id": "cocoa",
   "name": "Cacao",
   "desc": "Nâu ấm",
   "tags": [
    "ấm"
   ],
   "dur": 10,
   "clip": "style/clips/grade/cocoa.mp4"
  },
  {
   "section": "grade",
   "id": "ocean",
   "name": "Đại dương",
   "desc": "Xanh biển",
   "tags": [
    "lạnh"
   ],
   "dur": 10,
   "clip": "style/clips/grade/ocean.mp4"
  },
  {
   "section": "grade",
   "id": "crimson",
   "name": "Đỏ thẫm",
   "desc": "Đỏ kịch tính",
   "tags": [
    "mạnh"
   ],
   "dur": 10,
   "clip": "style/clips/grade/crimson.mp4"
  },
  {
   "section": "grade",
   "id": "sakura",
   "name": "Hoa anh đào",
   "desc": "Hồng phấn",
   "tags": [
    "aesthetic"
   ],
   "dur": 10,
   "clip": "style/clips/grade/sakura.mp4"
  },
  {
   "section": "grade",
   "id": "forest_moss",
   "name": "Rêu rừng",
   "desc": "Xanh rêu",
   "tags": [
    "tự nhiên"
   ],
   "dur": 10,
   "clip": "style/clips/grade/forest_moss.mp4"
  },
  {
   "section": "grade",
   "id": "sand",
   "name": "Cát",
   "desc": "Be cát",
   "tags": [
    "ấm"
   ],
   "dur": 10,
   "clip": "style/clips/grade/sand.mp4"
  },
  {
   "section": "grade",
   "id": "hud_cyan",
   "name": "HUD cyan",
   "desc": "Màn hình HUD",
   "tags": [
    "tech"
   ],
   "dur": 10,
   "clip": "style/clips/grade/hud_cyan.mp4"
  },
  {
   "section": "grade",
   "id": "terminal_green",
   "name": "Terminal",
   "desc": "Xanh lá màn hình",
   "tags": [
    "tech"
   ],
   "dur": 10,
   "clip": "style/clips/grade/terminal_green.mp4"
  },
  {
   "section": "grade",
   "id": "ice_tech",
   "name": "Tech băng",
   "desc": "Xanh băng sáng",
   "tags": [
    "tech",
    "lạnh"
   ],
   "dur": 10,
   "clip": "style/clips/grade/ice_tech.mp4"
  },
  {
   "section": "grade",
   "id": "carbon",
   "name": "Carbon",
   "desc": "Tối, gần như không màu",
   "tags": [
    "tech",
    "tối"
   ],
   "dur": 10,
   "clip": "style/clips/grade/carbon.mp4"
  },
  {
   "section": "grade",
   "id": "titanium",
   "name": "Titanium",
   "desc": "Xám kim loại",
   "tags": [
    "tech",
    "giữ màu len"
   ],
   "dur": 10,
   "clip": "style/clips/grade/titanium.mp4"
  },
  {
   "section": "grade",
   "id": "holo",
   "name": "Holographic",
   "desc": "Ánh cầu vồng",
   "tags": [
    "tech",
    "mạnh"
   ],
   "dur": 10,
   "clip": "style/clips/grade/holo.mp4"
  },
  {
   "section": "grade",
   "id": "ultraviolet",
   "name": "Ultraviolet",
   "desc": "Tím UV",
   "tags": [
    "tech",
    "tối"
   ],
   "dur": 10,
   "clip": "style/clips/grade/ultraviolet.mp4"
  },
  {
   "section": "grade",
   "id": "punchy",
   "name": "Punchy",
   "desc": "Tương phản + bão hoà",
   "tags": [
    "giữ màu len",
    "mạnh"
   ],
   "dur": 10,
   "clip": "style/clips/grade/punchy.mp4"
  },
  {
   "section": "grade",
   "id": "flat_log",
   "name": "Log phẳng",
   "desc": "Như footage LOG chưa chỉnh",
   "tags": [
    "kỹ thuật"
   ],
   "dur": 10,
   "clip": "style/clips/grade/flat_log.mp4"
  },
  {
   "section": "grade",
   "id": "crush_blacks",
   "name": "Đen sâu",
   "desc": "Ép đen, tương phản",
   "tags": [
    "kịch tính"
   ],
   "dur": 10,
   "clip": "style/clips/grade/crush_blacks.mp4"
  },
  {
   "section": "grade",
   "id": "lifted_fade",
   "name": "Nâng đen",
   "desc": "Đen bạc mờ",
   "tags": [
    "film"
   ],
   "dur": 10,
   "clip": "style/clips/grade/lifted_fade.mp4"
  },
  {
   "section": "grade",
   "id": "clarity",
   "name": "Clarity",
   "desc": "Nét, rõ – giữ màu",
   "tags": [
    "giữ màu len"
   ],
   "dur": 10,
   "clip": "style/clips/grade/clarity.mp4"
  },
  {
   "section": "grade",
   "id": "muted_earth",
   "name": "Đất trầm",
   "desc": "Màu đất dịu",
   "tags": [
    "tự nhiên"
   ],
   "dur": 10,
   "clip": "style/clips/grade/muted_earth.mp4"
  },
  {
   "section": "grade",
   "id": "vibrant_pop",
   "name": "Vibrant",
   "desc": "Rực, sáng",
   "tags": [
    "mạnh"
   ],
   "dur": 10,
   "clip": "style/clips/grade/vibrant_pop.mp4"
  },
  {
   "section": "grade",
   "id": "warm_contrast",
   "name": "Ấm tương phản",
   "desc": "Ấm + gắt",
   "tags": [
    "ấm"
   ],
   "dur": 10,
   "clip": "style/clips/grade/warm_contrast.mp4"
  },
  {
   "section": "grade",
   "id": "cool_contrast",
   "name": "Lạnh tương phản",
   "desc": "Lạnh + gắt",
   "tags": [
    "lạnh"
   ],
   "dur": 10,
   "clip": "style/clips/grade/cool_contrast.mp4"
  },
  {
   "section": "grade",
   "id": "bw_soft",
   "name": "Đen trắng mềm",
   "desc": "Xám dịu",
   "tags": [
    "bw"
   ],
   "dur": 10,
   "clip": "style/clips/grade/bw_soft.mp4"
  },
  {
   "section": "grade",
   "id": "bw_warm",
   "name": "Đen trắng ấm",
   "desc": "Ánh nâu",
   "tags": [
    "bw"
   ],
   "dur": 10,
   "clip": "style/clips/grade/bw_warm.mp4"
  },
  {
   "section": "grade",
   "id": "selenium",
   "name": "Selenium",
   "desc": "Đen trắng ánh lạnh",
   "tags": [
    "bw"
   ],
   "dur": 10,
   "clip": "style/clips/grade/selenium.mp4"
  },
  {
   "section": "grade",
   "id": "cyanotype",
   "name": "Cyanotype",
   "desc": "Xanh lam đơn sắc",
   "tags": [
    "bw",
    "retro"
   ],
   "dur": 10,
   "clip": "style/clips/grade/cyanotype.mp4"
  },
  {
   "section": "grade",
   "id": "split_tone",
   "name": "Split tone",
   "desc": "Cam sáng – xanh tối",
   "tags": [
    "cinematic"
   ],
   "dur": 10,
   "clip": "style/clips/grade/split_tone.mp4"
  },
  {
   "section": "grade",
   "id": "red_duotone",
   "name": "Duotone đỏ",
   "desc": "Hai tông đỏ",
   "tags": [
    "mạnh"
   ],
   "dur": 10,
   "clip": "style/clips/grade/red_duotone.mp4"
  },
  {
   "section": "grade",
   "id": "purple_duotone",
   "name": "Duotone tím",
   "desc": "Hai tông tím",
   "tags": [
    "mạnh"
   ],
   "dur": 10,
   "clip": "style/clips/grade/purple_duotone.mp4"
  },
  {
   "section": "grade",
   "id": "green_duotone",
   "name": "Duotone xanh lá",
   "desc": "Hai tông xanh",
   "tags": [
    "mạnh"
   ],
   "dur": 10,
   "clip": "style/clips/grade/green_duotone.mp4"
  },
  {
   "section": "grade",
   "id": "gold_duotone",
   "name": "Duotone vàng",
   "desc": "Hai tông vàng – luxury",
   "tags": [
    "luxury"
   ],
   "dur": 10,
   "clip": "style/clips/grade/gold_duotone.mp4"
  },
  {
   "section": "grade",
   "id": "vintage_70s",
   "name": "Thập niên 70",
   "desc": "Cam bạc, hạt",
   "tags": [
    "retro"
   ],
   "dur": 10,
   "clip": "style/clips/grade/vintage_70s.mp4"
  },
  {
   "section": "grade",
   "id": "y2k_digicam",
   "name": "Máy ảnh số Y2K",
   "desc": "Sáng, bão hoà, flash",
   "tags": [
    "retro",
    "y2k"
   ],
   "dur": 10,
   "clip": "style/clips/grade/y2k_digicam.mp4"
  },
  {
   "section": "grade",
   "id": "portra_160",
   "name": "Portra 160",
   "desc": "Phim da đẹp, rất dịu",
   "tags": [
    "film",
    "giữ màu len"
   ],
   "dur": 10,
   "clip": "style/clips/grade/portra_160.mp4"
  },
  {
   "section": "grade",
   "id": "portra_800",
   "name": "Portra 800",
   "desc": "Phim ấm, hạt nhẹ",
   "tags": [
    "film",
    "ấm"
   ],
   "dur": 10,
   "clip": "style/clips/grade/portra_800.mp4"
  },
  {
   "section": "grade",
   "id": "kodak_gold",
   "name": "Kodak Gold",
   "desc": "Vàng ấm kiểu phim du lịch",
   "tags": [
    "film",
    "ấm"
   ],
   "dur": 10,
   "clip": "style/clips/grade/kodak_gold.mp4"
  },
  {
   "section": "grade",
   "id": "ultramax",
   "name": "Ultramax",
   "desc": "Phim bão hoà, ấm",
   "tags": [
    "film"
   ],
   "dur": 10,
   "clip": "style/clips/grade/ultramax.mp4"
  },
  {
   "section": "grade",
   "id": "ektachrome",
   "name": "Ektachrome",
   "desc": "Phim dương bản, xanh trong",
   "tags": [
    "film",
    "lạnh"
   ],
   "dur": 10,
   "clip": "style/clips/grade/ektachrome.mp4"
  },
  {
   "section": "grade",
   "id": "fuji_400h",
   "name": "Fuji 400H",
   "desc": "Pastel xanh bạc hà, cưới",
   "tags": [
    "film",
    "aesthetic"
   ],
   "dur": 10,
   "clip": "style/clips/grade/fuji_400h.mp4"
  },
  {
   "section": "grade",
   "id": "fuji_c200",
   "name": "Fuji C200",
   "desc": "Xanh lá nhẹ, hạt phim",
   "tags": [
    "film"
   ],
   "dur": 10,
   "clip": "style/clips/grade/fuji_c200.mp4"
  },
  {
   "section": "grade",
   "id": "eterna",
   "name": "Eterna",
   "desc": "Phim điện ảnh Fuji, ít màu",
   "tags": [
    "film",
    "cinematic"
   ],
   "dur": 10,
   "clip": "style/clips/grade/eterna.mp4"
  },
  {
   "section": "grade",
   "id": "classic_neg",
   "name": "Classic Neg",
   "desc": "Âm bản cổ điển, xanh – cam",
   "tags": [
    "film"
   ],
   "dur": 10,
   "clip": "style/clips/grade/classic_neg.mp4"
  },
  {
   "section": "grade",
   "id": "nostalgic_neg",
   "name": "Nostalgic Neg",
   "desc": "Ấm hoài niệm, vignette",
   "tags": [
    "film",
    "retro"
   ],
   "dur": 10,
   "clip": "style/clips/grade/nostalgic_neg.mp4"
  },
  {
   "section": "grade",
   "id": "provia",
   "name": "Provia",
   "desc": "Chuẩn, trung tính",
   "tags": [
    "film",
    "giữ màu len"
   ],
   "dur": 10,
   "clip": "style/clips/grade/provia.mp4"
  },
  {
   "section": "grade",
   "id": "astia",
   "name": "Astia",
   "desc": "Mềm, da đẹp",
   "tags": [
    "film",
    "giữ màu len"
   ],
   "dur": 10,
   "clip": "style/clips/grade/astia.mp4"
  },
  {
   "section": "grade",
   "id": "acros",
   "name": "Acros",
   "desc": "Đen trắng mịn có hạt",
   "tags": [
    "bw",
    "film"
   ],
   "dur": 10,
   "clip": "style/clips/grade/acros.mp4"
  },
  {
   "section": "grade",
   "id": "ilford_delta",
   "name": "Ilford Delta",
   "desc": "Đen trắng tương phản cao",
   "tags": [
    "bw",
    "film"
   ],
   "dur": 10,
   "clip": "style/clips/grade/ilford_delta.mp4"
  },
  {
   "section": "grade",
   "id": "ilford_panf",
   "name": "Ilford Pan F",
   "desc": "Đen trắng sáng, mịn",
   "tags": [
    "bw",
    "film"
   ],
   "dur": 10,
   "clip": "style/clips/grade/ilford_panf.mp4"
  },
  {
   "section": "grade",
   "id": "lomo_purple",
   "name": "LomoChrome Purple",
   "desc": "Lá cây hoá tím",
   "tags": [
    "film",
    "mạnh"
   ],
   "dur": 10,
   "clip": "style/clips/grade/lomo_purple.mp4"
  },
  {
   "section": "grade",
   "id": "cinestill_50d",
   "name": "CineStill 50D",
   "desc": "Ban ngày, trong trẻo",
   "tags": [
    "film",
    "sáng"
   ],
   "dur": 10,
   "clip": "style/clips/grade/cinestill_50d.mp4"
  },
  {
   "section": "grade",
   "id": "agfa_ultra",
   "name": "Agfa Ultra",
   "desc": "Đỏ rực, bão hoà",
   "tags": [
    "film",
    "mạnh"
   ],
   "dur": 10,
   "clip": "style/clips/grade/agfa_ultra.mp4"
  },
  {
   "section": "grade",
   "id": "kodak_vision",
   "name": "Kodak Vision3",
   "desc": "Màu phim điện ảnh",
   "tags": [
    "film",
    "cinematic"
   ],
   "dur": 10,
   "clip": "style/clips/grade/kodak_vision.mp4"
  },
  {
   "section": "grade",
   "id": "technicolor",
   "name": "Technicolor",
   "desc": "Rực rỡ kiểu phim cổ",
   "tags": [
    "cinematic",
    "mạnh"
   ],
   "dur": 10,
   "clip": "style/clips/grade/technicolor.mp4"
  },
  {
   "section": "grade",
   "id": "western_dust",
   "name": "Viễn Tây bụi",
   "desc": "Vàng nâu, khô",
   "tags": [
    "cinematic",
    "ấm"
   ],
   "dur": 10,
   "clip": "style/clips/grade/western_dust.mp4"
  },
  {
   "section": "grade",
   "id": "heist_cool",
   "name": "Phi vụ lạnh",
   "desc": "Xanh thép, căng",
   "tags": [
    "cinematic",
    "lạnh"
   ],
   "dur": 10,
   "clip": "style/clips/grade/heist_cool.mp4"
  },
  {
   "section": "grade",
   "id": "romcom_warm",
   "name": "Rom-com",
   "desc": "Hồng ấm, ngọt ngào",
   "tags": [
    "cinematic",
    "ấm"
   ],
   "dur": 10,
   "clip": "style/clips/grade/romcom_warm.mp4"
  },
  {
   "section": "grade",
   "id": "horror_green",
   "name": "Kinh dị xanh",
   "desc": "Xanh bệnh, tối",
   "tags": [
    "cinematic",
    "tối"
   ],
   "dur": 10,
   "clip": "style/clips/grade/horror_green.mp4"
  },
  {
   "section": "grade",
   "id": "thriller_steel",
   "name": "Thriller thép",
   "desc": "Ít màu, xanh xám",
   "tags": [
    "cinematic",
    "lạnh"
   ],
   "dur": 10,
   "clip": "style/clips/grade/thriller_steel.mp4"
  },
  {
   "section": "grade",
   "id": "war_desat",
   "name": "Chiến tranh",
   "desc": "Bạc màu, gai góc",
   "tags": [
    "cinematic",
    "kịch tính"
   ],
   "dur": 10,
   "clip": "style/clips/grade/war_desat.mp4"
  },
  {
   "section": "grade",
   "id": "musical_pop",
   "name": "Nhạc kịch",
   "desc": "Hồng – xanh rực rỡ",
   "tags": [
    "cinematic",
    "vui"
   ],
   "dur": 10,
   "clip": "style/clips/grade/musical_pop.mp4"
  },
  {
   "section": "grade",
   "id": "space_cold",
   "name": "Vũ trụ lạnh",
   "desc": "Xanh đêm, sci-fi",
   "tags": [
    "cinematic",
    "tech"
   ],
   "dur": 10,
   "clip": "style/clips/grade/space_cold.mp4"
  },
  {
   "section": "grade",
   "id": "dystopia_yellow",
   "name": "Dystopia vàng",
   "desc": "Vàng bệnh, tương lai u ám",
   "tags": [
    "cinematic"
   ],
   "dur": 10,
   "clip": "style/clips/grade/dystopia_yellow.mp4"
  },
  {
   "section": "grade",
   "id": "summer_film",
   "name": "Phim mùa hè",
   "desc": "Vàng cam nắng",
   "tags": [
    "cinematic",
    "ấm"
   ],
   "dur": 10,
   "clip": "style/clips/grade/summer_film.mp4"
  },
  {
   "section": "grade",
   "id": "indie_faded",
   "name": "Indie bạc màu",
   "desc": "Tím nhạt, phim độc lập",
   "tags": [
    "film",
    "aesthetic"
   ],
   "dur": 10,
   "clip": "style/clips/grade/indie_faded.mp4"
  },
  {
   "section": "grade",
   "id": "anime_bright",
   "name": "Anime sáng",
   "desc": "Trời xanh, nắng vàng",
   "tags": [
    "aesthetic",
    "sáng"
   ],
   "dur": 10,
   "clip": "style/clips/grade/anime_bright.mp4"
  },
  {
   "section": "grade",
   "id": "k_drama_soft",
   "name": "K-drama",
   "desc": "Hồng nhạt, mềm, sáng",
   "tags": [
    "aesthetic",
    "giữ màu len"
   ],
   "dur": 10,
   "clip": "style/clips/grade/k_drama_soft.mp4"
  },
  {
   "section": "grade",
   "id": "hk_neon",
   "name": "Neon Hồng Kông",
   "desc": "Xanh lá – hồng đêm",
   "tags": [
    "cinematic",
    "tối"
   ],
   "dur": 10,
   "clip": "style/clips/grade/hk_neon.mp4"
  },
  {
   "section": "grade",
   "id": "nordic_noir",
   "name": "Nordic noir",
   "desc": "Xanh xám Bắc Âu",
   "tags": [
    "cinematic",
    "lạnh"
   ],
   "dur": 10,
   "clip": "style/clips/grade/nordic_noir.mp4"
  },
  {
   "section": "grade",
   "id": "bollywood_rich",
   "name": "Bollywood",
   "desc": "Cam hồng đậm đà",
   "tags": [
    "cinematic",
    "mạnh"
   ],
   "dur": 10,
   "clip": "style/clips/grade/bollywood_rich.mp4"
  },
  {
   "section": "grade",
   "id": "dawn_pink",
   "name": "Bình minh hồng",
   "desc": "Hồng cam sớm mai",
   "tags": [
    "ấm"
   ],
   "dur": 10,
   "clip": "style/clips/grade/dawn_pink.mp4"
  },
  {
   "section": "grade",
   "id": "morning_mist",
   "name": "Sương sớm",
   "desc": "Mờ sương, sáng",
   "tags": [
    "sáng",
    "nhẹ"
   ],
   "dur": 10,
   "clip": "style/clips/grade/morning_mist.mp4"
  },
  {
   "section": "grade",
   "id": "noon_bright",
   "name": "Trưa nắng",
   "desc": "Sáng gắt, rõ",
   "tags": [
    "sáng"
   ],
   "dur": 10,
   "clip": "style/clips/grade/noon_bright.mp4"
  },
  {
   "section": "grade",
   "id": "overcast",
   "name": "Trời âm u",
   "desc": "Xám dịu",
   "tags": [
    "lạnh"
   ],
   "dur": 10,
   "clip": "style/clips/grade/overcast.mp4"
  },
  {
   "section": "grade",
   "id": "storm",
   "name": "Bão",
   "desc": "Tối, xanh đen",
   "tags": [
    "tối",
    "kịch tính"
   ],
   "dur": 10,
   "clip": "style/clips/grade/storm.mp4"
  },
  {
   "section": "grade",
   "id": "after_rain",
   "name": "Sau mưa",
   "desc": "Xanh tươi, ẩm",
   "tags": [
    "tự nhiên"
   ],
   "dur": 10,
   "clip": "style/clips/grade/after_rain.mp4"
  },
  {
   "section": "grade",
   "id": "dusk_purple",
   "name": "Chạng vạng tím",
   "desc": "Tím – cam",
   "tags": [
    "ấm"
   ],
   "dur": 10,
   "clip": "style/clips/grade/dusk_purple.mp4"
  },
  {
   "section": "grade",
   "id": "twilight",
   "name": "Hoàng hôn xanh",
   "desc": "Xanh đậm – cam",
   "tags": [
    "cinematic"
   ],
   "dur": 10,
   "clip": "style/clips/grade/twilight.mp4"
  },
  {
   "section": "grade",
   "id": "night_sodium",
   "name": "Đèn đường",
   "desc": "Cam đèn natri",
   "tags": [
    "tối",
    "ấm"
   ],
   "dur": 10,
   "clip": "style/clips/grade/night_sodium.mp4"
  },
  {
   "section": "grade",
   "id": "candlelight",
   "name": "Ánh nến",
   "desc": "Cam ấm, tối",
   "tags": [
    "ấm",
    "tối"
   ],
   "dur": 10,
   "clip": "style/clips/grade/candlelight.mp4"
  },
  {
   "section": "grade",
   "id": "snow_day",
   "name": "Ngày tuyết",
   "desc": "Trắng xanh, sáng",
   "tags": [
    "lạnh",
    "sáng"
   ],
   "dur": 10,
   "clip": "style/clips/grade/snow_day.mp4"
  },
  {
   "section": "grade",
   "id": "foggy",
   "name": "Sương mù",
   "desc": "Mờ đục",
   "tags": [
    "nhẹ"
   ],
   "dur": 10,
   "clip": "style/clips/grade/foggy.mp4"
  },
  {
   "section": "grade",
   "id": "spring_bloom",
   "name": "Xuân",
   "desc": "Hồng – xanh non",
   "tags": [
    "aesthetic"
   ],
   "dur": 10,
   "clip": "style/clips/grade/spring_bloom.mp4"
  },
  {
   "section": "grade",
   "id": "summer_heat",
   "name": "Hạ",
   "desc": "Vàng nóng",
   "tags": [
    "ấm"
   ],
   "dur": 10,
   "clip": "style/clips/grade/summer_heat.mp4"
  },
  {
   "section": "grade",
   "id": "autumn_leaf",
   "name": "Thu",
   "desc": "Cam đỏ lá",
   "tags": [
    "ấm"
   ],
   "dur": 10,
   "clip": "style/clips/grade/autumn_leaf.mp4"
  },
  {
   "section": "grade",
   "id": "winter_frost",
   "name": "Đông",
   "desc": "Xanh băng",
   "tags": [
    "lạnh"
   ],
   "dur": 10,
   "clip": "style/clips/grade/winter_frost.mp4"
  },
  {
   "section": "grade",
   "id": "space_gray",
   "name": "Space Gray",
   "desc": "Xám không gian",
   "tags": [
    "giữ màu len",
    "tech"
   ],
   "dur": 10,
   "clip": "style/clips/grade/space_gray.mp4"
  },
  {
   "section": "grade",
   "id": "starlight",
   "name": "Starlight",
   "desc": "Vàng ánh sao – Starlight",
   "tags": [
    "giữ màu len",
    "sang"
   ],
   "dur": 10,
   "clip": "style/clips/grade/starlight.mp4"
  },
  {
   "section": "grade",
   "id": "midnight_blue",
   "name": "Midnight",
   "desc": "Xanh đêm – Midnight",
   "tags": [
    "tối",
    "sang"
   ],
   "dur": 10,
   "clip": "style/clips/grade/midnight_blue.mp4"
  },
  {
   "section": "grade",
   "id": "rose_gold",
   "name": "Rose Gold",
   "desc": "Vàng hồng",
   "tags": [
    "sang",
    "aesthetic"
   ],
   "dur": 10,
   "clip": "style/clips/grade/rose_gold.mp4"
  },
  {
   "section": "grade",
   "id": "sierra_blue",
   "name": "Sierra Blue",
   "desc": "Xanh xám nhạt",
   "tags": [
    "sang"
   ],
   "dur": 10,
   "clip": "style/clips/grade/sierra_blue.mp4"
  },
  {
   "section": "grade",
   "id": "deep_purple",
   "name": "Deep Purple",
   "desc": "Tím sâu",
   "tags": [
    "sang"
   ],
   "dur": 10,
   "clip": "style/clips/grade/deep_purple.mp4"
  },
  {
   "section": "grade",
   "id": "graphite",
   "name": "Graphite",
   "desc": "Than chì, ít màu",
   "tags": [
    "tech"
   ],
   "dur": 10,
   "clip": "style/clips/grade/graphite.mp4"
  },
  {
   "section": "grade",
   "id": "champagne",
   "name": "Champagne",
   "desc": "Vàng champagne",
   "tags": [
    "luxury"
   ],
   "dur": 10,
   "clip": "style/clips/grade/champagne.mp4"
  },
  {
   "section": "grade",
   "id": "pearl",
   "name": "Ngọc trai",
   "desc": "Trắng óng, mềm",
   "tags": [
    "luxury",
    "sáng"
   ],
   "dur": 10,
   "clip": "style/clips/grade/pearl.mp4"
  },
  {
   "section": "grade",
   "id": "obsidian",
   "name": "Obsidian",
   "desc": "Đen sâu, tương phản",
   "tags": [
    "tối",
    "luxury"
   ],
   "dur": 10,
   "clip": "style/clips/grade/obsidian.mp4"
  },
  {
   "section": "grade",
   "id": "chrome_cool",
   "name": "Chrome lạnh",
   "desc": "Kim loại sáng",
   "tags": [
    "tech"
   ],
   "dur": 10,
   "clip": "style/clips/grade/chrome_cool.mp4"
  },
  {
   "section": "grade",
   "id": "copper",
   "name": "Đồng đỏ",
   "desc": "Ấm kim loại",
   "tags": [
    "ấm"
   ],
   "dur": 10,
   "clip": "style/clips/grade/copper.mp4"
  },
  {
   "section": "grade",
   "id": "bronze",
   "name": "Đồng thau",
   "desc": "Nâu kim loại",
   "tags": [
    "ấm",
    "retro"
   ],
   "dur": 10,
   "clip": "style/clips/grade/bronze.mp4"
  },
  {
   "section": "grade",
   "id": "jade",
   "name": "Ngọc bích",
   "desc": "Xanh ngọc",
   "tags": [
    "aesthetic"
   ],
   "dur": 10,
   "clip": "style/clips/grade/jade.mp4"
  },
  {
   "section": "grade",
   "id": "sapphire",
   "name": "Sapphire",
   "desc": "Xanh lam đậm",
   "tags": [
    "sang"
   ],
   "dur": 10,
   "clip": "style/clips/grade/sapphire.mp4"
  },
  {
   "section": "grade",
   "id": "ruby",
   "name": "Ruby",
   "desc": "Đỏ đậm",
   "tags": [
    "sang"
   ],
   "dur": 10,
   "clip": "style/clips/grade/ruby.mp4"
  },
  {
   "section": "grade",
   "id": "creamy",
   "name": "Kem sữa",
   "desc": "Kem ấm, mềm",
   "tags": [
    "aesthetic"
   ],
   "dur": 10,
   "clip": "style/clips/grade/creamy.mp4"
  },
  {
   "section": "grade",
   "id": "honey",
   "name": "Mật ong",
   "desc": "Vàng mật",
   "tags": [
    "ấm"
   ],
   "dur": 10,
   "clip": "style/clips/grade/honey.mp4"
  },
  {
   "section": "grade",
   "id": "latte",
   "name": "Latte",
   "desc": "Nâu sữa café",
   "tags": [
    "aesthetic",
    "ấm"
   ],
   "dur": 10,
   "clip": "style/clips/grade/latte.mp4"
  },
  {
   "section": "grade",
   "id": "matcha",
   "name": "Matcha",
   "desc": "Xanh trà",
   "tags": [
    "aesthetic"
   ],
   "dur": 10,
   "clip": "style/clips/grade/matcha.mp4"
  },
  {
   "section": "grade",
   "id": "oat",
   "name": "Yến mạch",
   "desc": "Be nhạt, tối giản",
   "tags": [
    "aesthetic",
    "tối giản"
   ],
   "dur": 10,
   "clip": "style/clips/grade/oat.mp4"
  },
  {
   "section": "grade",
   "id": "mocha",
   "name": "Mocha",
   "desc": "Nâu đậm café",
   "tags": [
    "ấm",
    "tối"
   ],
   "dur": 10,
   "clip": "style/clips/grade/mocha.mp4"
  },
  {
   "section": "grade",
   "id": "berry",
   "name": "Berry",
   "desc": "Hồng tím quả mọng",
   "tags": [
    "aesthetic"
   ],
   "dur": 10,
   "clip": "style/clips/grade/berry.mp4"
  },
  {
   "section": "grade",
   "id": "citrus",
   "name": "Citrus",
   "desc": "Vàng chanh tươi",
   "tags": [
    "tươi"
   ],
   "dur": 10,
   "clip": "style/clips/grade/citrus.mp4"
  },
  {
   "section": "grade",
   "id": "cotton_candy",
   "name": "Kẹo bông",
   "desc": "Hồng – xanh pastel",
   "tags": [
    "aesthetic",
    "dễ thương"
   ],
   "dur": 10,
   "clip": "style/clips/grade/cotton_candy.mp4"
  },
  {
   "section": "grade",
   "id": "bubblegum",
   "name": "Bubblegum",
   "desc": "Hồng kẹo",
   "tags": [
    "dễ thương"
   ],
   "dur": 10,
   "clip": "style/clips/grade/bubblegum.mp4"
  },
  {
   "section": "grade",
   "id": "lilac",
   "name": "Tử đinh hương",
   "desc": "Tím nhạt",
   "tags": [
    "aesthetic"
   ],
   "dur": 10,
   "clip": "style/clips/grade/lilac.mp4"
  },
  {
   "section": "grade",
   "id": "sky_pop",
   "name": "Trời xanh",
   "desc": "Xanh trời tươi",
   "tags": [
    "sáng"
   ],
   "dur": 10,
   "clip": "style/clips/grade/sky_pop.mp4"
  },
  {
   "section": "grade",
   "id": "coral",
   "name": "San hô",
   "desc": "Cam hồng",
   "tags": [
    "ấm"
   ],
   "dur": 10,
   "clip": "style/clips/grade/coral.mp4"
  },
  {
   "section": "grade",
   "id": "butter",
   "name": "Bơ",
   "desc": "Vàng bơ nhạt",
   "tags": [
    "ấm",
    "sáng"
   ],
   "dur": 10,
   "clip": "style/clips/grade/butter.mp4"
  },
  {
   "section": "grade",
   "id": "mint_cream",
   "name": "Kem bạc hà",
   "desc": "Bạc hà nhạt",
   "tags": [
    "aesthetic"
   ],
   "dur": 10,
   "clip": "style/clips/grade/mint_cream.mp4"
  },
  {
   "section": "grade",
   "id": "clean_feed",
   "name": "Feed sạch",
   "desc": "Rõ, sáng, giữ màu thật",
   "tags": [
    "giữ màu len",
    "nhà TuNnD"
   ],
   "dur": 10,
   "clip": "style/clips/grade/clean_feed.mp4"
  },
  {
   "section": "grade",
   "id": "pink_blue_duo",
   "name": "Duotone hồng – xanh",
   "desc": "Hai màu pop",
   "tags": [
    "duotone"
   ],
   "dur": 10,
   "clip": "style/clips/grade/pink_blue_duo.mp4"
  },
  {
   "section": "grade",
   "id": "teal_magenta_duo",
   "name": "Duotone teal – magenta",
   "desc": "Hai màu neon",
   "tags": [
    "duotone"
   ],
   "dur": 10,
   "clip": "style/clips/grade/teal_magenta_duo.mp4"
  },
  {
   "section": "grade",
   "id": "navy_peach_duo",
   "name": "Duotone navy – đào",
   "desc": "Hai màu dịu",
   "tags": [
    "duotone"
   ],
   "dur": 10,
   "clip": "style/clips/grade/navy_peach_duo.mp4"
  },
  {
   "section": "grade",
   "id": "black_lime_duo",
   "name": "Duotone đen – chanh",
   "desc": "Hai màu street",
   "tags": [
    "duotone"
   ],
   "dur": 10,
   "clip": "style/clips/grade/black_lime_duo.mp4"
  },
  {
   "section": "grade",
   "id": "violet_yellow_duo",
   "name": "Duotone tím – vàng",
   "desc": "Hai màu đối lập",
   "tags": [
    "duotone"
   ],
   "dur": 10,
   "clip": "style/clips/grade/violet_yellow_duo.mp4"
  },
  {
   "section": "grade",
   "id": "cyan_red_duo",
   "name": "Duotone cyan – đỏ",
   "desc": "Hai màu 3D",
   "tags": [
    "duotone"
   ],
   "dur": 10,
   "clip": "style/clips/grade/cyan_red_duo.mp4"
  },
  {
   "section": "grade",
   "id": "brown_cream_duo",
   "name": "Duotone nâu – kem",
   "desc": "Hai màu cổ",
   "tags": [
    "duotone",
    "retro"
   ],
   "dur": 10,
   "clip": "style/clips/grade/brown_cream_duo.mp4"
  },
  {
   "section": "grade",
   "id": "mono_blue",
   "name": "Đơn sắc xanh",
   "desc": "Một màu xanh",
   "tags": [
    "duotone"
   ],
   "dur": 10,
   "clip": "style/clips/grade/mono_blue.mp4"
  },
  {
   "section": "grade",
   "id": "infrared",
   "name": "Hồng ngoại",
   "desc": "Lá hoá hồng",
   "tags": [
    "mạnh"
   ],
   "dur": 10,
   "clip": "style/clips/grade/infrared.mp4"
  },
  {
   "section": "grade",
   "id": "thermal",
   "name": "Tông ảnh nhiệt",
   "desc": "Phủ dải tím – đỏ – vàng kiểu camera nhiệt",
   "tags": [
    "mạnh",
    "tech"
   ],
   "dur": 10,
   "clip": "style/clips/grade/thermal.mp4"
  },
  {
   "section": "grade",
   "id": "night_vision",
   "name": "Nhìn đêm",
   "desc": "Xanh lá quân sự",
   "tags": [
    "tech"
   ],
   "dur": 10,
   "clip": "style/clips/grade/night_vision.mp4"
  },
  {
   "section": "grade",
   "id": "xray",
   "name": "X-quang",
   "desc": "Âm bản xanh",
   "tags": [
    "tech"
   ],
   "dur": 10,
   "clip": "style/clips/grade/xray.mp4"
  },
  {
   "section": "grade",
   "id": "halation",
   "name": "Halation",
   "desc": "Viền sáng đỏ của phim",
   "tags": [
    "film",
    "cinematic"
   ],
   "dur": 10,
   "clip": "style/clips/grade/halation.mp4"
  },
  {
   "section": "grade",
   "id": "dream_glow",
   "name": "Phát sáng mơ",
   "desc": "Sáng mềm giữa khung",
   "tags": [
    "aesthetic"
   ],
   "dur": 10,
   "clip": "style/clips/grade/dream_glow.mp4"
  },
  {
   "section": "grade",
   "id": "hdr_soft",
   "name": "HDR mềm",
   "desc": "Rõ chi tiết, không gắt",
   "tags": [
    "giữ màu len"
   ],
   "dur": 10,
   "clip": "style/clips/grade/hdr_soft.mp4"
  },
  {
   "section": "grade",
   "id": "bloom_warm",
   "name": "Bloom ấm",
   "desc": "Quầng sáng ấm",
   "tags": [
    "ấm",
    "sang"
   ],
   "dur": 10,
   "clip": "style/clips/grade/bloom_warm.mp4"
  },
  {
   "section": "grade",
   "id": "sunrise_gold",
   "name": "Bình minh vàng",
   "desc": "Vàng cam sáng sớm",
   "tags": [
    "ấm"
   ],
   "dur": 10,
   "clip": "style/clips/grade/sunrise_gold.mp4"
  },
  {
   "section": "grade",
   "id": "sea_glass",
   "name": "Thuỷ tinh biển",
   "desc": "Xanh ngọc nhạt, mát",
   "tags": [
    "aesthetic",
    "lạnh"
   ],
   "dur": 10,
   "clip": "style/clips/grade/sea_glass.mp4"
  },
  {
   "section": "grade",
   "id": "velvet_red",
   "name": "Nhung đỏ",
   "desc": "Đỏ rượu, sang",
   "tags": [
    "luxury",
    "tối"
   ],
   "dur": 10,
   "clip": "style/clips/grade/velvet_red.mp4"
  },
  {
   "section": "grade",
   "id": "ash_gray",
   "name": "Xám tro",
   "desc": "Gần đơn sắc, tối giản",
   "tags": [
    "tối giản"
   ],
   "dur": 10,
   "clip": "style/clips/grade/ash_gray.mp4"
  },
  {
   "section": "grade",
   "id": "teal_orange_soft",
   "name": "Teal & Orange nhẹ",
   "desc": "Điện ảnh nhưng giữ da",
   "tags": [
    "cinematic",
    "giữ màu len"
   ],
   "dur": 10,
   "clip": "style/clips/grade/teal_orange_soft.mp4"
  },
  {
   "section": "sfx",
   "id": "7055113164392531970",
   "name": "Bass impact(1171693)",
   "tags": [
    "impact",
    "gentle"
   ],
   "fit": 0.75,
   "dur": 10,
   "desc": "Đập/nện · thư viện CapCut",
   "params": {
    "file": "x_7055113164392531970.mp3",
    "len": 2.53,
    "role": "impact",
    "peak": 0
   },
   "clip": "style/clips/sfx/7055113164392531970.mp4"
  },
  {
   "section": "sfx",
   "id": "6817201550289537025",
   "name": "CINEMATIC IMPACT 02",
   "tags": [
    "impact",
    "gentle"
   ],
   "fit": 0.75,
   "dur": 10,
   "desc": "Đập/nện · thư viện CapCut",
   "params": {
    "file": "x_6817201550289537025.mp3",
    "len": 4.55,
    "role": "impact",
    "peak": 0
   },
   "clip": "style/clips/sfx/6817201550289537025.mp4"
  },
  {
   "section": "sfx",
   "id": "6817541706175481858",
   "name": "CINEMATIC RISER ATMO",
   "tags": [
    "riser",
    "gentle"
   ],
   "fit": 0.75,
   "dur": 10,
   "desc": "Dâng lên · thư viện CapCut",
   "params": {
    "file": "x_6817541706175481858.mp3",
    "len": 4.55,
    "role": "riser",
    "peak": 3.5
   },
   "clip": "style/clips/sfx/6817541706175481858.mp4"
  },
  {
   "section": "sfx",
   "id": "6817667040564742146",
   "name": "Cinematic hit impact! 13",
   "tags": [
    "impact",
    "gentle"
   ],
   "fit": 0.75,
   "dur": 10,
   "desc": "Đập/nện · thư viện CapCut",
   "params": {
    "file": "x_6817667040564742146.mp3",
    "len": 4.55,
    "role": "impact",
    "peak": 0
   },
   "clip": "style/clips/sfx/6817667040564742146.mp4"
  },
  {
   "section": "sfx",
   "id": "6817341588763576322",
   "name": "Computer beep, interface",
   "tags": [
    "gentle",
    "rejected",
    "ui"
   ],
   "fit": 0.3,
   "dur": 10,
   "desc": "Âm giao diện · thư viện CapCut",
   "params": {
    "file": "x_6817341588763576322.mp3",
    "len": 4.55,
    "role": "ui",
    "peak": 3
   },
   "clip": "style/clips/sfx/6817341588763576322.mp4"
  },
  {
   "section": "sfx",
   "id": "6817422597882382338",
   "name": "Gentle Swoosh",
   "tags": [
    "whoosh",
    "gentle"
   ],
   "fit": 0.75,
   "dur": 10,
   "desc": "Vút chuyển cảnh · thư viện CapCut",
   "params": {
    "file": "x_6817422597882382338.mp3",
    "len": 2.77,
    "role": "whoosh",
    "peak": 0
   },
   "clip": "style/clips/sfx/6817422597882382338.mp4"
  },
  {
   "section": "sfx",
   "id": "6995835233664763905",
   "name": "Magic reveal",
   "tags": [
    "shimmer",
    "gentle"
   ],
   "fit": 0.75,
   "dur": 10,
   "desc": "Lấp lánh · thư viện CapCut",
   "params": {
    "file": "x_6995835233664763905.mp3",
    "len": 2.06,
    "role": "shimmer",
    "peak": 0
   },
   "clip": "style/clips/sfx/6995835233664763905.mp4"
  },
  {
   "section": "sfx",
   "id": "6864813599039162369",
   "name": "Movie transition",
   "tags": [
    "gentle",
    "rejected",
    "whoosh"
   ],
   "fit": 0.3,
   "dur": 10,
   "desc": "Vút chuyển cảnh · thư viện CapCut",
   "params": {
    "file": "x_6864813599039162369.mp3",
    "len": 4.55,
    "role": "whoosh",
    "peak": 0
   },
   "clip": "style/clips/sfx/6864813599039162369.mp4"
  },
  {
   "section": "sfx",
   "id": "7008594932173408258",
   "name": "Pon! Pop UI sound(1091665)",
   "tags": [
    "click",
    "gentle",
    "rejected"
   ],
   "fit": 0.3,
   "dur": 10,
   "desc": "Click · thư viện CapCut",
   "params": {
    "file": "x_7008594932173408258.mp3",
    "len": 0.13,
    "role": "click",
    "peak": 0
   },
   "clip": "style/clips/sfx/7008594932173408258.mp4"
  },
  {
   "section": "sfx",
   "id": "6817442514526537730",
   "name": "Pop (lower) telop sound etc",
   "tags": [
    "ui",
    "gentle"
   ],
   "fit": 0.75,
   "dur": 10,
   "desc": "Âm giao diện · thư viện CapCut",
   "params": {
    "file": "x_6817442514526537730.mp3",
    "len": 0.21,
    "role": "ui",
    "peak": 0
   },
   "clip": "style/clips/sfx/6817442514526537730.mp4"
  },
  {
   "section": "sfx",
   "id": "6817341614785038338",
   "name": "RISER_01",
   "tags": [
    "riser",
    "gentle"
   ],
   "fit": 0.75,
   "dur": 10,
   "desc": "Dâng lên · thư viện CapCut",
   "params": {
    "file": "x_6817341614785038338.mp3",
    "len": 4.13,
    "role": "riser",
    "peak": 3
   },
   "clip": "style/clips/sfx/6817341614785038338.mp4"
  },
  {
   "section": "sfx",
   "id": "7314370579727960065",
   "name": "SWOOSH│SWOOSH│Transition(1495965)",
   "tags": [
    "whoosh",
    "gentle"
   ],
   "fit": 0.75,
   "dur": 10,
   "desc": "Vút chuyển cảnh · thư viện CapCut",
   "params": {
    "file": "x_7314370579727960065.mp3",
    "len": 4.55,
    "role": "whoosh",
    "peak": 0
   },
   "clip": "style/clips/sfx/7314370579727960065.mp4"
  },
  {
   "section": "sfx",
   "id": "6839366211201927169",
   "name": "Sparkle (Sharan)(52607)",
   "tags": [
    "shimmer",
    "gentle"
   ],
   "fit": 0.75,
   "dur": 10,
   "desc": "Lấp lánh · thư viện CapCut",
   "params": {
    "file": "x_6839366211201927169.mp3",
    "len": 4.55,
    "role": "shimmer",
    "peak": 1
   },
   "clip": "style/clips/sfx/6839366211201927169.mp4"
  },
  {
   "section": "sfx",
   "id": "6817133816939808770",
   "name": "Sparkle and simple scene change",
   "tags": [
    "shimmer",
    "gentle"
   ],
   "fit": 0.75,
   "dur": 10,
   "desc": "Lấp lánh · thư viện CapCut",
   "params": {
    "file": "x_6817133816939808770.mp3",
    "len": 1.33,
    "role": "shimmer",
    "peak": 0
   },
   "clip": "style/clips/sfx/6817133816939808770.mp4"
  },
  {
   "section": "sfx",
   "id": "6817172603304675330",
   "name": "Tech button sound 1 (Tarari ↑)",
   "tags": [
    "click",
    "gentle"
   ],
   "fit": 0.75,
   "dur": 10,
   "desc": "Click · thư viện CapCut",
   "params": {
    "file": "x_6817172603304675330.mp3",
    "len": 0.73,
    "role": "click",
    "peak": 0
   },
   "clip": "style/clips/sfx/6817172603304675330.mp4"
  },
  {
   "section": "sfx",
   "id": "6873513110422980609",
   "name": "User interface sound(810598)",
   "tags": [
    "gentle",
    "rejected",
    "ui"
   ],
   "fit": 0.3,
   "dur": 10,
   "desc": "Âm giao diện · thư viện CapCut",
   "params": {
    "file": "x_6873513110422980609.mp3",
    "len": 2.95,
    "role": "ui",
    "peak": 0
   },
   "clip": "style/clips/sfx/6873513110422980609.mp4"
  },
  {
   "section": "sfx",
   "id": "7314368921511315457",
   "name": "Whoosh movie 6(1503715)",
   "tags": [
    "whoosh",
    "gentle"
   ],
   "fit": 0.75,
   "dur": 10,
   "desc": "Vút chuyển cảnh · thư viện CapCut",
   "params": {
    "file": "x_7314368921511315457.mp3",
    "len": 2.4,
    "role": "whoosh",
    "peak": 0
   },
   "clip": "style/clips/sfx/7314368921511315457.mp4"
  },
  {
   "section": "sfx",
   "id": "7267991355162232833",
   "name": "riser cinematic looming(1470984)",
   "tags": [
    "gentle",
    "rejected",
    "riser"
   ],
   "fit": 0.3,
   "dur": 10,
   "desc": "Dâng lên · thư viện CapCut",
   "params": {
    "file": "x_7267991355162232833.mp3",
    "len": 4.55,
    "role": "riser",
    "peak": 3
   },
   "clip": "style/clips/sfx/7267991355162232833.mp4"
  },
  {
   "section": "sfx",
   "id": "7200469361016965122",
   "name": "wind noise_whoosh(1397209)",
   "tags": [
    "whoosh",
    "gentle"
   ],
   "fit": 0.75,
   "dur": 10,
   "desc": "Vút chuyển cảnh · thư viện CapCut",
   "params": {
    "file": "x_7200469361016965122.mp3",
    "len": 3.53,
    "role": "whoosh",
    "peak": 1
   },
   "clip": "style/clips/sfx/7200469361016965122.mp4"
  },
  {
   "section": "sfx",
   "id": "6974545635760408578",
   "name": "Simple Whoosh sound(1039322)",
   "tags": [
    "whoosh",
    "soft"
   ],
   "fit": 0.65,
   "dur": 10,
   "desc": "Vút chuyển cảnh · thư viện CapCut",
   "params": {
    "file": "x_6974545635760408578.mp3",
    "len": 2.82,
    "role": "whoosh",
    "peak": 0
   },
   "clip": "style/clips/sfx/6974545635760408578.mp4"
  },
  {
   "section": "sfx",
   "id": "7314368952598956033",
   "name": "Whoosh movie 10(1503719)",
   "tags": [
    "whoosh",
    "soft"
   ],
   "fit": 0.65,
   "dur": 10,
   "desc": "Vút chuyển cảnh · thư viện CapCut",
   "params": {
    "file": "x_7314368952598956033.mp3",
    "len": 3.13,
    "role": "whoosh",
    "peak": 0
   },
   "clip": "style/clips/sfx/7314368952598956033.mp4"
  },
  {
   "section": "sfx",
   "id": "7428290431262525476",
   "name": "穿梭特效音 科技高端转场",
   "tags": [
    "rejected",
    "soft",
    "whoosh"
   ],
   "fit": 0.3,
   "dur": 10,
   "desc": "Vút chuyển cảnh · thư viện CapCut",
   "params": {
    "file": "x_7428290431262525476.mp3",
    "len": 3.34,
    "role": "whoosh",
    "peak": 0
   },
   "clip": "style/clips/sfx/7428290431262525476.mp4"
  },
  {
   "section": "sfx",
   "id": "syn_pop",
   "name": "Pop bật nhẹ",
   "tags": [
    "pop",
    "ui",
    "gentle",
    "tự tổng hợp"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Chữ/nhãn bật lên, sticker xuất hiện",
   "params": {
    "file": "syn_pop.mp3",
    "len": 0.29,
    "role": "pop",
    "peak": 0
   },
   "clip": "style/clips/sfx/syn_pop.mp4"
  },
  {
   "section": "sfx",
   "id": "syn_click",
   "name": "Click chuột",
   "tags": [
    "click",
    "ui",
    "tự tổng hợp"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Bấm nút, chọn mục, hiện bullet",
   "params": {
    "file": "syn_click.mp3",
    "len": 0.13,
    "role": "click",
    "peak": 0
   },
   "clip": "style/clips/sfx/syn_click.mp4"
  },
  {
   "section": "sfx",
   "id": "syn_tick",
   "name": "Tích tắc",
   "tags": [
    "click",
    "timer",
    "tự tổng hợp"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Đếm giờ, đánh số bước",
   "params": {
    "file": "syn_tick.mp3",
    "len": 1.23,
    "role": "click",
    "peak": 0
   },
   "clip": "style/clips/sfx/syn_tick.mp4"
  },
  {
   "section": "sfx",
   "id": "syn_shutter",
   "name": "Màn trập máy ảnh",
   "tags": [
    "click",
    "photo",
    "tự tổng hợp"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Khung hình đứng (freeze), chụp thành phẩm",
   "params": {
    "file": "syn_shutter.mp3",
    "len": 0.34,
    "role": "click",
    "peak": 0
   },
   "clip": "style/clips/sfx/syn_shutter.mp4"
  },
  {
   "section": "sfx",
   "id": "syn_typing",
   "name": "Gõ phím",
   "tags": [
    "ui",
    "typewriter",
    "tự tổng hợp"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Đi kèm hiệu ứng chữ gõ",
   "params": {
    "file": "syn_typing.mp3",
    "len": 1.65,
    "role": "ui",
    "peak": 0
   },
   "clip": "style/clips/sfx/syn_typing.mp4"
  },
  {
   "section": "sfx",
   "id": "syn_ding",
   "name": "Ding chuông",
   "tags": [
    "bell",
    "reveal",
    "tự tổng hợp"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Khoe thành phẩm, ý chính",
   "params": {
    "file": "syn_ding.mp3",
    "len": 1.65,
    "role": "shimmer",
    "peak": 0
   },
   "clip": "style/clips/sfx/syn_ding.mp4"
  },
  {
   "section": "sfx",
   "id": "syn_chime",
   "name": "Chime 3 nốt đi lên",
   "tags": [
    "bell",
    "reveal",
    "positive",
    "tự tổng hợp"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Kết quả tốt, check-list xong",
   "params": {
    "file": "syn_chime.mp3",
    "len": 1.65,
    "role": "shimmer",
    "peak": 0
   },
   "clip": "style/clips/sfx/syn_chime.mp4"
  },
  {
   "section": "sfx",
   "id": "syn_notify",
   "name": "Thông báo 2 nốt",
   "tags": [
    "ui",
    "bell",
    "tự tổng hợp"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Popup thông tin, CTA, nút Follow",
   "params": {
    "file": "syn_notify.mp3",
    "len": 1.65,
    "role": "ui",
    "peak": 0
   },
   "clip": "style/clips/sfx/syn_notify.mp4"
  },
  {
   "section": "sfx",
   "id": "syn_sparkle",
   "name": "Lấp lánh cao",
   "tags": [
    "shimmer",
    "reveal",
    "tự tổng hợp"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Bề mặt bóng, máy sạch như mới",
   "params": {
    "file": "syn_sparkle.mp3",
    "len": 1.65,
    "role": "shimmer",
    "peak": 0
   },
   "clip": "style/clips/sfx/syn_sparkle.mp4"
  },
  {
   "section": "sfx",
   "id": "syn_subdrop",
   "name": "Sub drop trầm",
   "tags": [
    "impact",
    "bass",
    "drop",
    "tự tổng hợp"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Ngay điểm drop của nhạc, cú cắt vào thân",
   "params": {
    "file": "syn_subdrop.mp3",
    "len": 1.54,
    "role": "impact",
    "peak": 0
   },
   "clip": "style/clips/sfx/syn_subdrop.mp4"
  },
  {
   "section": "sfx",
   "id": "syn_boom",
   "name": "Boom điện ảnh",
   "tags": [
    "impact",
    "cinematic",
    "tự tổng hợp"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Tiêu đề lớn đập vào, mở hook",
   "params": {
    "file": "syn_boom.mp3",
    "len": 1.83,
    "role": "impact",
    "peak": 0
   },
   "clip": "style/clips/sfx/syn_boom.mp4"
  },
  {
   "section": "sfx",
   "id": "syn_heartbeat",
   "name": "Nhịp tim",
   "tags": [
    "impact",
    "tension",
    "tự tổng hợp"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Tạo hồi hộp trước reveal",
   "params": {
    "file": "syn_heartbeat.mp3",
    "len": 1.65,
    "role": "impact",
    "peak": 0
   },
   "clip": "style/clips/sfx/syn_heartbeat.mp4"
  },
  {
   "section": "sfx",
   "id": "syn_whoosh",
   "name": "Whoosh gió",
   "tags": [
    "whoosh",
    "gentle",
    "tự tổng hợp"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Chuyển cảnh lia/trượt",
   "params": {
    "file": "syn_whoosh.mp3",
    "len": 1.04,
    "role": "whoosh",
    "peak": 0
   },
   "clip": "style/clips/sfx/syn_whoosh.mp4"
  },
  {
   "section": "sfx",
   "id": "syn_swipe",
   "name": "Swipe ngắn",
   "tags": [
    "whoosh",
    "fast",
    "tự tổng hợp"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Chữ trượt vào, chuyển cảnh nhanh",
   "params": {
    "file": "syn_swipe.mp3",
    "len": 0.5,
    "role": "whoosh",
    "peak": 0
   },
   "clip": "style/clips/sfx/syn_swipe.mp4"
  },
  {
   "section": "sfx",
   "id": "syn_riser",
   "name": "Riser dâng",
   "tags": [
    "riser",
    "build-up",
    "tự tổng hợp"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Dồn lên trước reveal / drop",
   "params": {
    "file": "syn_riser.mp3",
    "len": 2.64,
    "role": "riser",
    "peak": 2.64
   },
   "clip": "style/clips/sfx/syn_riser.mp4"
  },
  {
   "section": "sfx",
   "id": "syn_swell",
   "name": "Reverse swell",
   "tags": [
    "riser",
    "reverse",
    "tự tổng hợp"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Hút vào ngay trước cú cắt",
   "params": {
    "file": "syn_swell.mp3",
    "len": 1.65,
    "role": "riser",
    "peak": 1.65
   },
   "clip": "style/clips/sfx/syn_swell.mp4"
  },
  {
   "section": "sfx",
   "id": "syn_glitch",
   "name": "Glitch số",
   "tags": [
    "glitch",
    "tech",
    "tự tổng hợp"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Chuyển cảnh glitch, chữ tech",
   "params": {
    "file": "syn_glitch.mp3",
    "len": 0.78,
    "role": "ui",
    "peak": 0
   },
   "clip": "style/clips/sfx/syn_glitch.mp4"
  },
  {
   "section": "sfx",
   "id": "syn_laser",
   "name": "Laser zap",
   "tags": [
    "tech",
    "fast",
    "tự tổng hợp"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Đường kẻ/scan quét qua",
   "params": {
    "file": "syn_laser.mp3",
    "len": 0.55,
    "role": "ui",
    "peak": 0
   },
   "clip": "style/clips/sfx/syn_laser.mp4"
  },
  {
   "section": "sfx",
   "id": "syn_bubble",
   "name": "Bong bóng",
   "tags": [
    "pop",
    "cute",
    "tự tổng hợp"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Emoji/sticker vui",
   "params": {
    "file": "syn_bubble.mp3",
    "len": 0.34,
    "role": "pop",
    "peak": 0
   },
   "clip": "style/clips/sfx/syn_bubble.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_1489",
   "name": "Air woosh",
   "tags": [
    "Vút",
    "Mixkit",
    "woosh",
    "whoosh"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Vút chuyển cảnh · Mixkit",
   "params": {
    "file": "mk_1489.mp3",
    "len": 2.35,
    "role": "whoosh",
    "peak": 0.7
   },
   "clip": "style/clips/sfx/mk_1489.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_1492",
   "name": "Cinematic whoosh fast transition",
   "tags": [
    "Vút",
    "Mixkit",
    "cinematic",
    "whoosh"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Vút chuyển cảnh · Mixkit",
   "params": {
    "file": "mk_1492.mp3",
    "len": 1.38,
    "role": "whoosh",
    "peak": 1.06
   },
   "clip": "style/clips/sfx/mk_1492.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_1491",
   "name": "Arrow whoosh",
   "tags": [
    "Vút",
    "Mixkit",
    "whoosh",
    "woosh"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Vút chuyển cảnh · Mixkit",
   "params": {
    "file": "mk_1491.mp3",
    "len": 1.15,
    "role": "whoosh",
    "peak": 0.28
   },
   "clip": "style/clips/sfx/mk_1491.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_1714",
   "name": "Fast rocket whoosh",
   "tags": [
    "Vút",
    "Mixkit",
    "whoosh",
    "rocket"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Vút chuyển cảnh · Mixkit",
   "params": {
    "file": "mk_1714.mp3",
    "len": 4.55,
    "role": "whoosh",
    "peak": 1.08
   },
   "clip": "style/clips/sfx/mk_1714.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_1490",
   "name": "Fast whoosh transition",
   "tags": [
    "Vút",
    "Mixkit",
    "woosh",
    "whoosh"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Vút chuyển cảnh · Mixkit",
   "params": {
    "file": "mk_1490.mp3",
    "len": 1.8,
    "role": "whoosh",
    "peak": 0.72
   },
   "clip": "style/clips/sfx/mk_1490.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_1486",
   "name": "Cinematic tunnel reverb woosh",
   "tags": [
    "Vút",
    "Mixkit",
    "swoosh",
    "cinematic"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Vút chuyển cảnh · Mixkit",
   "params": {
    "file": "mk_1486.mp3",
    "len": 4.55,
    "role": "whoosh",
    "peak": 0.62
   },
   "clip": "style/clips/sfx/mk_1486.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_166",
   "name": "Fast small sweep transition",
   "tags": [
    "Vút",
    "Mixkit",
    "sweep",
    "swoosh"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Vút chuyển cảnh · Mixkit",
   "params": {
    "file": "mk_166.mp3",
    "len": 0.81,
    "role": "whoosh",
    "peak": 0.28
   },
   "clip": "style/clips/sfx/mk_166.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_1474",
   "name": "Transition windy swoosh",
   "tags": [
    "Vút",
    "Mixkit",
    "swoosh",
    "wind"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Vút chuyển cảnh · Mixkit",
   "params": {
    "file": "mk_1474.mp3",
    "len": 3.24,
    "role": "whoosh",
    "peak": 1.16
   },
   "clip": "style/clips/sfx/mk_1474.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_1465",
   "name": "Vacuum swoosh transition",
   "tags": [
    "Vút",
    "Mixkit",
    "swoosh",
    "transition"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Vút chuyển cảnh · Mixkit",
   "params": {
    "file": "mk_1465.mp3",
    "len": 2.3,
    "role": "whoosh",
    "peak": 1.54
   },
   "clip": "style/clips/sfx/mk_1465.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_1471",
   "name": "Cinematic wind swoosh",
   "tags": [
    "Vút",
    "Mixkit",
    "wind",
    "swoosh"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Vút chuyển cảnh · Mixkit",
   "params": {
    "file": "mk_1471.mp3",
    "len": 1.49,
    "role": "whoosh",
    "peak": 0.38
   },
   "clip": "style/clips/sfx/mk_1471.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_1461",
   "name": "Short wind swoosh",
   "tags": [
    "Vút",
    "Mixkit",
    "swoosh",
    "wind"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Vút chuyển cảnh · Mixkit",
   "params": {
    "file": "mk_1461.mp3",
    "len": 1.44,
    "role": "whoosh",
    "peak": 0.16
   },
   "clip": "style/clips/sfx/mk_1461.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_2908",
   "name": "Movie trailer epic impact",
   "tags": [
    "Chuyển cảnh",
    "Mixkit",
    "movie",
    "impact"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Vút chuyển cảnh · Mixkit",
   "params": {
    "file": "mk_2908.mp3",
    "len": 4.55,
    "role": "whoosh",
    "peak": 0.92
   },
   "clip": "style/clips/sfx/mk_2908.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_2608",
   "name": "Air zoom vacuum",
   "tags": [
    "Chuyển cảnh",
    "Mixkit",
    "woosh",
    "wind"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Vút chuyển cảnh · Mixkit",
   "params": {
    "file": "mk_2608.mp3",
    "len": 1.31,
    "role": "whoosh",
    "peak": 0.42
   },
   "clip": "style/clips/sfx/mk_2608.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_2909",
   "name": "Cool impact movie trailer",
   "tags": [
    "Chuyển cảnh",
    "Mixkit",
    "movie",
    "drum"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Vút chuyển cảnh · Mixkit",
   "params": {
    "file": "mk_2909.mp3",
    "len": 4.55,
    "role": "whoosh",
    "peak": 2.04
   },
   "clip": "style/clips/sfx/mk_2909.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_1287",
   "name": "Cinematic laser gun thunder",
   "tags": [
    "Chuyển cảnh",
    "Mixkit",
    "cinematic",
    "thunder"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Vút chuyển cảnh · Mixkit",
   "params": {
    "file": "mk_1287.mp3",
    "len": 4.55,
    "role": "whoosh",
    "peak": 1.04
   },
   "clip": "style/clips/sfx/mk_1287.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_3120",
   "name": "Technology transition slide",
   "tags": [
    "Chuyển cảnh",
    "Mixkit",
    "technology",
    "slide"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Vút chuyển cảnh · Mixkit",
   "params": {
    "file": "mk_3120.mp3",
    "len": 1.7,
    "role": "whoosh",
    "peak": 0.12
   },
   "clip": "style/clips/sfx/mk_3120.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_175",
   "name": "Short transition sweep",
   "tags": [
    "Chuyển cảnh",
    "Mixkit",
    "sweep",
    "movie"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Vút chuyển cảnh · Mixkit",
   "params": {
    "file": "mk_175.mp3",
    "len": 0.65,
    "role": "whoosh",
    "peak": 0.48
   },
   "clip": "style/clips/sfx/mk_175.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_2198",
   "name": "Strong punches to the body",
   "tags": [
    "Đập",
    "Mixkit",
    "impact",
    "hit"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Đập/nện · Mixkit",
   "params": {
    "file": "mk_2198.mp3",
    "len": 3.08,
    "role": "impact",
    "peak": 1.4
   },
   "clip": "style/clips/sfx/mk_2198.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_677",
   "name": "Cinematic glass hit suspense",
   "tags": [
    "Đập",
    "Mixkit",
    "hit",
    "suspense music"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Đập/nện · Mixkit",
   "params": {
    "file": "mk_677.mp3",
    "len": 4.55,
    "role": "impact",
    "peak": 0.2
   },
   "clip": "style/clips/sfx/mk_677.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_2047",
   "name": "Martial arts fast punch",
   "tags": [
    "Đập",
    "Mixkit",
    "punch",
    "game"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Đập/nện · Mixkit",
   "params": {
    "file": "mk_2047.mp3",
    "len": 1.38,
    "role": "impact",
    "peak": 0.24
   },
   "clip": "style/clips/sfx/mk_2047.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_498",
   "name": "Deep heartbeat impact",
   "tags": [
    "Đập",
    "Mixkit",
    "impact",
    "hit"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Đập/nện · Mixkit",
   "params": {
    "file": "mk_498.mp3",
    "len": 3.5,
    "role": "impact",
    "peak": 0.08
   },
   "clip": "style/clips/sfx/mk_498.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_2182",
   "name": "Wood hard hit",
   "tags": [
    "Đập",
    "Mixkit",
    "hit",
    "wood"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Đập/nện · Mixkit",
   "params": {
    "file": "mk_2182.mp3",
    "len": 0.44,
    "role": "impact",
    "peak": 0.04
   },
   "clip": "style/clips/sfx/mk_2182.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_2902",
   "name": "Movie impact intro presentation",
   "tags": [
    "Boom",
    "Mixkit",
    "movie",
    "intro"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Đập/nện · Mixkit",
   "params": {
    "file": "mk_2902.mp3",
    "len": 4.55,
    "role": "impact",
    "peak": 1.3
   },
   "clip": "style/clips/sfx/mk_2902.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_490",
   "name": "Human single heart beat",
   "tags": [
    "Boom",
    "Mixkit",
    "heartbeat",
    "boom"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Đập/nện · Mixkit",
   "params": {
    "file": "mk_490.mp3",
    "len": 1.15,
    "role": "impact",
    "peak": 0.02
   },
   "clip": "style/clips/sfx/mk_490.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_2779",
   "name": "8-bit explosion gun",
   "tags": [
    "Boom",
    "Mixkit",
    "battle",
    "gun"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Đập/nện · Mixkit",
   "params": {
    "file": "mk_2779.mp3",
    "len": 2.06,
    "role": "impact",
    "peak": 0.62
   },
   "clip": "style/clips/sfx/mk_2779.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_1694",
   "name": "Short explosion",
   "tags": [
    "Boom",
    "Mixkit",
    "explosion",
    "boom"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Đập/nện · Mixkit",
   "params": {
    "file": "mk_1694.mp3",
    "len": 1.31,
    "role": "impact",
    "peak": 0.04
   },
   "clip": "style/clips/sfx/mk_1694.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_1143",
   "name": "Cinematic whoosh deep impact",
   "tags": [
    "Điện ảnh",
    "Mixkit",
    "impact",
    "cinematic"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Đập/nện · Mixkit",
   "params": {
    "file": "mk_1143.mp3",
    "len": 4.1,
    "role": "impact",
    "peak": 0.54
   },
   "clip": "style/clips/sfx/mk_1143.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_790",
   "name": "Cinematic trailer riser",
   "tags": [
    "Điện ảnh",
    "Mixkit",
    "cinematic",
    "movie"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Đập/nện · Mixkit",
   "params": {
    "file": "mk_790.mp3",
    "len": 2.61,
    "role": "impact",
    "peak": 2.52
   },
   "clip": "style/clips/sfx/mk_790.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_2350",
   "name": "Magic sparkle whoosh",
   "tags": [
    "Điện ảnh",
    "Mixkit",
    "magic",
    "video game"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Đập/nện · Mixkit",
   "params": {
    "file": "mk_2350.mp3",
    "len": 3.53,
    "role": "impact",
    "peak": 0.82
   },
   "clip": "style/clips/sfx/mk_2350.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_1088",
   "name": "Tape rewind cinematic transition",
   "tags": [
    "Điện ảnh",
    "Mixkit",
    "rewind",
    "movie"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Đập/nện · Mixkit",
   "params": {
    "file": "mk_1088.mp3",
    "len": 4.44,
    "role": "impact",
    "peak": 1.4
   },
   "clip": "style/clips/sfx/mk_1088.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_1144",
   "name": "Short space stutter intro riser",
   "tags": [
    "Điện ảnh",
    "Mixkit",
    "movie",
    "cinematic"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Đập/nện · Mixkit",
   "params": {
    "file": "mk_1144.mp3",
    "len": 3.84,
    "role": "impact",
    "peak": 3.5
   },
   "clip": "style/clips/sfx/mk_1144.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_565",
   "name": "Hard horror hit drum",
   "tags": [
    "Điện ảnh",
    "Mixkit",
    "drum",
    "hit"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Đập/nện · Mixkit",
   "params": {
    "file": "mk_565.mp3",
    "len": 4.18,
    "role": "impact",
    "peak": 0.06
   },
   "clip": "style/clips/sfx/mk_565.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_1133",
   "name": "Camera shutter click",
   "tags": [
    "Click",
    "Mixkit",
    "click",
    "camera"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Click · Mixkit",
   "params": {
    "file": "mk_1133.mp3",
    "len": 0.39,
    "role": "click",
    "peak": 0.18
   },
   "clip": "style/clips/sfx/mk_1133.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_275",
   "name": "Fast double click on mouse",
   "tags": [
    "Click",
    "Mixkit",
    "click",
    "mouse"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Click · Mixkit",
   "params": {
    "file": "mk_275.mp3",
    "len": 0.5,
    "role": "click",
    "peak": 0.2
   },
   "clip": "style/clips/sfx/mk_275.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_1109",
   "name": "Select click",
   "tags": [
    "Click",
    "Mixkit",
    "interface",
    "click"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Click · Mixkit",
   "params": {
    "file": "mk_1109.mp3",
    "len": 1.15,
    "role": "click",
    "peak": 0.06
   },
   "clip": "style/clips/sfx/mk_1109.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_900",
   "name": "Sci fi click",
   "tags": [
    "Click",
    "Mixkit",
    "sci-fi",
    "click"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Click · Mixkit",
   "params": {
    "file": "mk_900.mp3",
    "len": 0.73,
    "role": "click",
    "peak": 0.14
   },
   "clip": "style/clips/sfx/mk_900.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_2358",
   "name": "Long pop",
   "tags": [
    "Pop",
    "Mixkit",
    "pop",
    "alerts"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Bật · Mixkit",
   "params": {
    "file": "mk_2358.mp3",
    "len": 0.52,
    "role": "pop",
    "peak": 0.02
   },
   "clip": "style/clips/sfx/mk_2358.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_2354",
   "name": "Message pop alert",
   "tags": [
    "Pop",
    "Mixkit",
    "pop",
    "alerts"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Bật · Mixkit",
   "params": {
    "file": "mk_2354.mp3",
    "len": 1.1,
    "role": "pop",
    "peak": 0.04
   },
   "clip": "style/clips/sfx/mk_2354.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_2364",
   "name": "Hard pop click",
   "tags": [
    "Pop",
    "Mixkit",
    "pop",
    "water"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Bật · Mixkit",
   "params": {
    "file": "mk_2364.mp3",
    "len": 1.2,
    "role": "pop",
    "peak": 0
   },
   "clip": "style/clips/sfx/mk_2364.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_3005",
   "name": "Explainer video pops whoosh light pop",
   "tags": [
    "Pop",
    "Mixkit",
    "pop",
    "thud"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Bật · Mixkit",
   "params": {
    "file": "mk_3005.mp3",
    "len": 0.21,
    "role": "pop",
    "peak": 0.02
   },
   "clip": "style/clips/sfx/mk_3005.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_2870",
   "name": "Correct answer tone",
   "tags": [
    "Thông báo",
    "Mixkit",
    "tones",
    "notification"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Âm giao diện · Mixkit",
   "params": {
    "file": "mk_2870.mp3",
    "len": 2.01,
    "role": "ui",
    "peak": 0.02
   },
   "clip": "style/clips/sfx/mk_2870.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_933",
   "name": "Bell notification",
   "tags": [
    "Thông báo",
    "Mixkit",
    "bell",
    "notification"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Âm giao diện · Mixkit",
   "params": {
    "file": "mk_933.mp3",
    "len": 3.4,
    "role": "ui",
    "peak": 0.2
   },
   "clip": "style/clips/sfx/mk_933.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_2574",
   "name": "Software interface start",
   "tags": [
    "Thông báo",
    "Mixkit",
    "interface",
    "notification"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Âm giao diện · Mixkit",
   "params": {
    "file": "mk_2574.mp3",
    "len": 2.38,
    "role": "ui",
    "peak": 0.12
   },
   "clip": "style/clips/sfx/mk_2574.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_2357",
   "name": "Bubble pop up alert notification",
   "tags": [
    "Thông báo",
    "Mixkit",
    "pop",
    "alerts"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Âm giao diện · Mixkit",
   "params": {
    "file": "mk_2357.mp3",
    "len": 0.42,
    "role": "ui",
    "peak": 0.22
   },
   "clip": "style/clips/sfx/mk_2357.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_2575",
   "name": "Software interface back",
   "tags": [
    "Giao diện",
    "Mixkit",
    "interface",
    "notification"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Âm giao diện · Mixkit",
   "params": {
    "file": "mk_2575.mp3",
    "len": 1.36,
    "role": "ui",
    "peak": 0.12
   },
   "clip": "style/clips/sfx/mk_2575.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_2568",
   "name": "Cool interface click tone",
   "tags": [
    "Giao diện",
    "Mixkit",
    "interface",
    "click"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Âm giao diện · Mixkit",
   "params": {
    "file": "mk_2568.mp3",
    "len": 0.24,
    "role": "ui",
    "peak": 0
   },
   "clip": "style/clips/sfx/mk_2568.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_2573",
   "name": "Interface option select",
   "tags": [
    "Giao diện",
    "Mixkit",
    "interface",
    "technology"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Âm giao diện · Mixkit",
   "params": {
    "file": "mk_2573.mp3",
    "len": 1.59,
    "role": "ui",
    "peak": 0.12
   },
   "clip": "style/clips/sfx/mk_2573.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_871",
   "name": "Fairy magic sparkle",
   "tags": [
    "Phép thuật/lấp lánh",
    "Mixkit",
    "magic",
    "sparkle"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Lấp lánh · Mixkit",
   "params": {
    "file": "mk_871.mp3",
    "len": 1.33,
    "role": "shimmer",
    "peak": 0.26
   },
   "clip": "style/clips/sfx/mk_871.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_2344",
   "name": "Magic notification ring",
   "tags": [
    "Phép thuật/lấp lánh",
    "Mixkit",
    "magic",
    "notification"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Lấp lánh · Mixkit",
   "params": {
    "file": "mk_2344.mp3",
    "len": 3.06,
    "role": "shimmer",
    "peak": 0.1
   },
   "clip": "style/clips/sfx/mk_2344.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_2638",
   "name": "Magic transition sweep presentation",
   "tags": [
    "Phép thuật/lấp lánh",
    "Mixkit",
    "woosh",
    "magic"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Lấp lánh · Mixkit",
   "params": {
    "file": "mk_2638.mp3",
    "len": 4,
    "role": "shimmer",
    "peak": 1.3
   },
   "clip": "style/clips/sfx/mk_2638.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_869",
   "name": "Fairy sparkle whoosh",
   "tags": [
    "Phép thuật/lấp lánh",
    "Mixkit",
    "fairy",
    "sparkle"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Lấp lánh · Mixkit",
   "params": {
    "file": "mk_869.mp3",
    "len": 4.55,
    "role": "shimmer",
    "peak": 1.36
   },
   "clip": "style/clips/sfx/mk_869.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_2353",
   "name": "Magic glitter shot",
   "tags": [
    "Phép thuật/lấp lánh",
    "Mixkit",
    "magic",
    "cinematic"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Lấp lánh · Mixkit",
   "params": {
    "file": "mk_2353.mp3",
    "len": 4.55,
    "role": "shimmer",
    "peak": 0.88
   },
   "clip": "style/clips/sfx/mk_2353.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_937",
   "name": "Happy bells notification",
   "tags": [
    "Chuông",
    "Mixkit",
    "bell",
    "notification"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Lấp lánh · Mixkit",
   "params": {
    "file": "mk_937.mp3",
    "len": 3.06,
    "role": "shimmer",
    "peak": 1.16
   },
   "clip": "style/clips/sfx/mk_937.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_600",
   "name": "Achievement bell",
   "tags": [
    "Chuông",
    "Mixkit",
    "bell",
    "win"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Lấp lánh · Mixkit",
   "params": {
    "file": "mk_600.mp3",
    "len": 2.43,
    "role": "shimmer",
    "peak": 0.16
   },
   "clip": "style/clips/sfx/mk_600.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_110",
   "name": "Cartoon door melodic bell",
   "tags": [
    "Chuông",
    "Mixkit",
    "doorbell",
    "doors"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Lấp lánh · Mixkit",
   "params": {
    "file": "mk_110.mp3",
    "len": 2.53,
    "role": "shimmer",
    "peak": 0.28
   },
   "clip": "style/clips/sfx/mk_110.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_2595",
   "name": "Small electric glitch",
   "tags": [
    "Glitch",
    "Mixkit",
    "electricity",
    "glitch"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Glitch · Mixkit",
   "params": {
    "file": "mk_2595.mp3",
    "len": 1.07,
    "role": "glitch",
    "peak": 0.3
   },
   "clip": "style/clips/sfx/mk_2595.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_1457",
   "name": "Glitch static",
   "tags": [
    "Glitch",
    "Mixkit",
    "static",
    "glitch"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Glitch · Mixkit",
   "params": {
    "file": "mk_1457.mp3",
    "len": 1.44,
    "role": "glitch",
    "peak": 0.36
   },
   "clip": "style/clips/sfx/mk_1457.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_2563",
   "name": "Broken radio frequency signal",
   "tags": [
    "Glitch",
    "Mixkit",
    "radio",
    "static"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Glitch · Mixkit",
   "params": {
    "file": "mk_2563.mp3",
    "len": 4.55,
    "role": "glitch",
    "peak": 3.5
   },
   "clip": "style/clips/sfx/mk_2563.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_1033",
   "name": "Glitch roar",
   "tags": [
    "Glitch",
    "Mixkit",
    "roar",
    "glitch"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Glitch · Mixkit",
   "params": {
    "file": "mk_1033.mp3",
    "len": 1.12,
    "role": "glitch",
    "peak": 0.02
   },
   "clip": "style/clips/sfx/mk_1033.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_1430",
   "name": "Camera shutter hard click",
   "tags": [
    "Máy ảnh",
    "Mixkit",
    "camera"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Click · Mixkit",
   "params": {
    "file": "mk_1430.mp3",
    "len": 0.68,
    "role": "click",
    "peak": 0.14
   },
   "clip": "style/clips/sfx/mk_1430.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_1438",
   "name": "Vintage camera shutter",
   "tags": [
    "Máy ảnh",
    "Mixkit",
    "camera",
    "movie projector"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Click · Mixkit",
   "params": {
    "file": "mk_1438.mp3",
    "len": 1.2,
    "role": "click",
    "peak": 0.1
   },
   "clip": "style/clips/sfx/mk_1438.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_1432",
   "name": "Camera digital shutter",
   "tags": [
    "Máy ảnh",
    "Mixkit",
    "camera"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Click · Mixkit",
   "params": {
    "file": "mk_1432.mp3",
    "len": 1.54,
    "role": "click",
    "peak": 0.3
   },
   "clip": "style/clips/sfx/mk_1432.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_1393",
   "name": "Smartphone typing",
   "tags": [
    "Gõ phím",
    "Mixkit",
    "phone",
    "type"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Âm giao diện · Mixkit",
   "params": {
    "file": "mk_1393.mp3",
    "len": 4.55,
    "role": "ui",
    "peak": 1
   },
   "clip": "style/clips/sfx/mk_1393.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_1376",
   "name": "Typing on an electronic device",
   "tags": [
    "Gõ phím",
    "Mixkit",
    "typewriter"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Âm giao diện · Mixkit",
   "params": {
    "file": "mk_1376.mp3",
    "len": 3.92,
    "role": "ui",
    "peak": 0.6
   },
   "clip": "style/clips/sfx/mk_1376.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_2866",
   "name": "Digital quick tone",
   "tags": [
    "Số/điện tử",
    "Mixkit",
    "tones",
    "bleep"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Âm giao diện · Mixkit",
   "params": {
    "file": "mk_2866.mp3",
    "len": 1.33,
    "role": "ui",
    "peak": 0.12
   },
   "clip": "style/clips/sfx/mk_2866.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_2951",
   "name": "Digital glitch break",
   "tags": [
    "Số/điện tử",
    "Mixkit",
    "break",
    "glitch"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Âm giao diện · Mixkit",
   "params": {
    "file": "mk_2951.mp3",
    "len": 1.1,
    "role": "ui",
    "peak": 0
   },
   "clip": "style/clips/sfx/mk_2951.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_2548",
   "name": "Digital signal interference",
   "tags": [
    "Số/điện tử",
    "Mixkit",
    "radio",
    "static"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Âm giao diện · Mixkit",
   "params": {
    "file": "mk_2548.mp3",
    "len": 2.93,
    "role": "ui",
    "peak": 1.12
   },
   "clip": "style/clips/sfx/mk_2548.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_1487",
   "name": "Dagger woosh",
   "tags": [
    "Vút",
    "Mixkit",
    "woosh",
    "swoosh"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Vút chuyển cảnh · Mixkit",
   "params": {
    "file": "mk_1487.mp3",
    "len": 0.31,
    "role": "whoosh",
    "peak": 0.08
   },
   "clip": "style/clips/sfx/mk_1487.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_2627",
   "name": "Fast swipe zoom",
   "tags": [
    "Vút",
    "Mixkit",
    "zoom",
    "woosh"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Vút chuyển cảnh · Mixkit",
   "params": {
    "file": "mk_2627.mp3",
    "len": 1.1,
    "role": "whoosh",
    "peak": 0.22
   },
   "clip": "style/clips/sfx/mk_2627.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_1168",
   "name": "Woosh wind",
   "tags": [
    "Vút",
    "Mixkit",
    "wind",
    "woosh"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Vút chuyển cảnh · Mixkit",
   "params": {
    "file": "mk_1168.mp3",
    "len": 3.97,
    "role": "whoosh",
    "peak": 1.78
   },
   "clip": "style/clips/sfx/mk_1168.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_2637",
   "name": "Fast air transition sweep",
   "tags": [
    "Vút",
    "Mixkit",
    "hit",
    "woosh"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Vút chuyển cảnh · Mixkit",
   "params": {
    "file": "mk_2637.mp3",
    "len": 0.99,
    "role": "whoosh",
    "peak": 0.46
   },
   "clip": "style/clips/sfx/mk_2637.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_2607",
   "name": "Fast air woosh",
   "tags": [
    "Vút",
    "Mixkit",
    "woosh",
    "wind"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Vút chuyển cảnh · Mixkit",
   "params": {
    "file": "mk_2607.mp3",
    "len": 1.78,
    "role": "whoosh",
    "peak": 0.46
   },
   "clip": "style/clips/sfx/mk_2607.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_2639",
   "name": "Quick metal transition sweep",
   "tags": [
    "Vút",
    "Mixkit",
    "sweeping",
    "woosh"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Vút chuyển cảnh · Mixkit",
   "params": {
    "file": "mk_2639.mp3",
    "len": 1.75,
    "role": "whoosh",
    "peak": 0.62
   },
   "clip": "style/clips/sfx/mk_2639.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_2161",
   "name": "Air in a hit",
   "tags": [
    "Vút",
    "Mixkit",
    "hit",
    "punch"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Vút chuyển cảnh · Mixkit",
   "params": {
    "file": "mk_2161.mp3",
    "len": 1.31,
    "role": "whoosh",
    "peak": 0.08
   },
   "clip": "style/clips/sfx/mk_2161.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_1495",
   "name": "Horror swish",
   "tags": [
    "Vút",
    "Mixkit",
    "swish",
    "horror"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Vút chuyển cảnh · Mixkit",
   "params": {
    "file": "mk_1495.mp3",
    "len": 2.87,
    "role": "whoosh",
    "peak": 0.94
   },
   "clip": "style/clips/sfx/mk_1495.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_1506",
   "name": "Sword blade swish",
   "tags": [
    "Vút",
    "Mixkit",
    "swish",
    "sword"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Vút chuyển cảnh · Mixkit",
   "params": {
    "file": "mk_1506.mp3",
    "len": 1.7,
    "role": "whoosh",
    "peak": 0.46
   },
   "clip": "style/clips/sfx/mk_1506.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_1494",
   "name": "Sand swish",
   "tags": [
    "Vút",
    "Mixkit",
    "swish",
    "fairy"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Vút chuyển cảnh · Mixkit",
   "params": {
    "file": "mk_1494.mp3",
    "len": 1.93,
    "role": "whoosh",
    "peak": 0.16
   },
   "clip": "style/clips/sfx/mk_1494.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_1530",
   "name": "Paper slide",
   "tags": [
    "Trượt",
    "Mixkit",
    "slide",
    "paper"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Vút chuyển cảnh · Mixkit",
   "params": {
    "file": "mk_1530.mp3",
    "len": 1.12,
    "role": "whoosh",
    "peak": 0.34
   },
   "clip": "style/clips/sfx/mk_1530.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_1523",
   "name": "Heavy sliding door",
   "tags": [
    "Trượt",
    "Mixkit",
    "slide",
    "doors"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Vút chuyển cảnh · Mixkit",
   "params": {
    "file": "mk_1523.mp3",
    "len": 1.31,
    "role": "whoosh",
    "peak": 0.44
   },
   "clip": "style/clips/sfx/mk_1523.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_201",
   "name": "Prison metal door close",
   "tags": [
    "Trượt",
    "Mixkit",
    "doors",
    "metal"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Vút chuyển cảnh · Mixkit",
   "params": {
    "file": "mk_201.mp3",
    "len": 1.83,
    "role": "whoosh",
    "peak": 0.18
   },
   "clip": "style/clips/sfx/mk_201.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_2158",
   "name": "Quick saber cut",
   "tags": [
    "Trượt",
    "Mixkit",
    "fight",
    "sword"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Vút chuyển cảnh · Mixkit",
   "params": {
    "file": "mk_2158.mp3",
    "len": 2.09,
    "role": "whoosh",
    "peak": 0.06
   },
   "clip": "style/clips/sfx/mk_2158.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_1522",
   "name": "Sliding wooden light door",
   "tags": [
    "Trượt",
    "Mixkit",
    "slide"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Vút chuyển cảnh · Mixkit",
   "params": {
    "file": "mk_1522.mp3",
    "len": 2.3,
    "role": "whoosh",
    "peak": 0.42
   },
   "clip": "style/clips/sfx/mk_1522.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_2155",
   "name": "Impact of a strong punch",
   "tags": [
    "Đấm",
    "Mixkit",
    "fight",
    "punch"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Đập/nện · Mixkit",
   "params": {
    "file": "mk_2155.mp3",
    "len": 1.72,
    "role": "impact",
    "peak": 0.26
   },
   "clip": "style/clips/sfx/mk_2155.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_2151",
   "name": "Soft quick punch",
   "tags": [
    "Đấm",
    "Mixkit",
    "punch",
    "hit"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Đập/nện · Mixkit",
   "params": {
    "file": "mk_2151.mp3",
    "len": 0.52,
    "role": "impact",
    "peak": 0.14
   },
   "clip": "style/clips/sfx/mk_2151.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_2141",
   "name": "Punch through air",
   "tags": [
    "Đấm",
    "Mixkit",
    "punch",
    "hit"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Đập/nện · Mixkit",
   "params": {
    "file": "mk_2141.mp3",
    "len": 2.09,
    "role": "impact",
    "peak": 0.36
   },
   "clip": "style/clips/sfx/mk_2141.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_2153",
   "name": "Body punch quick hit",
   "tags": [
    "Đấm",
    "Mixkit",
    "fight",
    "hit"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Đập/nện · Mixkit",
   "params": {
    "file": "mk_2153.mp3",
    "len": 0.5,
    "role": "impact",
    "peak": 0.04
   },
   "clip": "style/clips/sfx/mk_2153.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_2167",
   "name": "Short slap or clap",
   "tags": [
    "Đấm",
    "Mixkit",
    "clapping",
    "hit"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Đập/nện · Mixkit",
   "params": {
    "file": "mk_2167.mp3",
    "len": 3.13,
    "role": "impact",
    "peak": 0.1
   },
   "clip": "style/clips/sfx/mk_2167.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_2782",
   "name": "Epic impact afar explosion",
   "tags": [
    "Nổ",
    "Mixkit",
    "battle",
    "gun"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Đập/nện · Mixkit",
   "params": {
    "file": "mk_2782.mp3",
    "len": 4.55,
    "role": "impact",
    "peak": 0.38
   },
   "clip": "style/clips/sfx/mk_2782.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_1687",
   "name": "Dramatic metal explosion impact",
   "tags": [
    "Nổ",
    "Mixkit",
    "explosion",
    "impact"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Đập/nện · Mixkit",
   "params": {
    "file": "mk_1687.mp3",
    "len": 4.05,
    "role": "impact",
    "peak": 0.04
   },
   "clip": "style/clips/sfx/mk_1687.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_2780",
   "name": "Drums of war call",
   "tags": [
    "Nổ",
    "Mixkit",
    "battle",
    "gun"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Đập/nện · Mixkit",
   "params": {
    "file": "mk_2780.mp3",
    "len": 4.15,
    "role": "impact",
    "peak": 1.06
   },
   "clip": "style/clips/sfx/mk_2780.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_2599",
   "name": "Heavy electric shockwave impact",
   "tags": [
    "Nổ",
    "Mixkit",
    "electricity",
    "impact"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Đập/nện · Mixkit",
   "params": {
    "file": "mk_2599.mp3",
    "len": 4.55,
    "role": "impact",
    "peak": 3.5
   },
   "clip": "style/clips/sfx/mk_2599.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_1616",
   "name": "Truck crash with explosion",
   "tags": [
    "Nổ",
    "Mixkit",
    "truck",
    "explosion"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Đập/nện · Mixkit",
   "params": {
    "file": "mk_1616.mp3",
    "len": 3.32,
    "role": "impact",
    "peak": 0.12
   },
   "clip": "style/clips/sfx/mk_1616.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_2299",
   "name": "Short bass hit",
   "tags": [
    "Trống",
    "Mixkit",
    "bass",
    "hit"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Đập/nện · Mixkit",
   "params": {
    "file": "mk_2299.mp3",
    "len": 1.15,
    "role": "impact",
    "peak": 0.08
   },
   "clip": "style/clips/sfx/mk_2299.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_546",
   "name": "Cinematic mystery trailer drum hit",
   "tags": [
    "Trống",
    "Mixkit",
    "cinematic",
    "drum"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Đập/nện · Mixkit",
   "params": {
    "file": "mk_546.mp3",
    "len": 4.55,
    "role": "impact",
    "peak": 0.18
   },
   "clip": "style/clips/sfx/mk_546.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_563",
   "name": "Drum deep impact",
   "tags": [
    "Trống",
    "Mixkit",
    "cinematic",
    "movie"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Đập/nện · Mixkit",
   "params": {
    "file": "mk_563.mp3",
    "len": 4.55,
    "role": "impact",
    "peak": 0.16
   },
   "clip": "style/clips/sfx/mk_563.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_579",
   "name": "Drum joke accent",
   "tags": [
    "Trống",
    "Mixkit",
    "drum",
    "funny"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Đập/nện · Mixkit",
   "params": {
    "file": "mk_579.mp3",
    "len": 2.53,
    "role": "impact",
    "peak": 0.28
   },
   "clip": "style/clips/sfx/mk_579.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_2569",
   "name": "Negative tone interface tap",
   "tags": [
    "Trống",
    "Mixkit",
    "interface",
    "click"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Đập/nện · Mixkit",
   "params": {
    "file": "mk_2569.mp3",
    "len": 1.31,
    "role": "impact",
    "peak": 0.06
   },
   "clip": "style/clips/sfx/mk_2569.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_559",
   "name": "Horror deep drum heartbeat",
   "tags": [
    "Trống",
    "Mixkit",
    "drum",
    "heartbeat"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Đập/nện · Mixkit",
   "params": {
    "file": "mk_559.mp3",
    "len": 4.36,
    "role": "impact",
    "peak": 0.04
   },
   "clip": "style/clips/sfx/mk_559.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_833",
   "name": "Metal hammer hit",
   "tags": [
    "Kim loại",
    "Mixkit",
    "impact",
    "hit"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Đập/nện · Mixkit",
   "params": {
    "file": "mk_833.mp3",
    "len": 0.81,
    "role": "impact",
    "peak": 0.12
   },
   "clip": "style/clips/sfx/mk_833.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_2858",
   "name": "Gear metallic lock sound",
   "tags": [
    "Kim loại",
    "Mixkit",
    "lock",
    "metal"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Đập/nện · Mixkit",
   "params": {
    "file": "mk_2858.mp3",
    "len": 1.15,
    "role": "impact",
    "peak": 0.22
   },
   "clip": "style/clips/sfx/mk_2858.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_2160",
   "name": "Metallic sword strike",
   "tags": [
    "Kim loại",
    "Mixkit",
    "metal",
    "sword"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Đập/nện · Mixkit",
   "params": {
    "file": "mk_2160.mp3",
    "len": 1.36,
    "role": "impact",
    "peak": 0.04
   },
   "clip": "style/clips/sfx/mk_2160.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_2857",
   "name": "Gear fast lock tap",
   "tags": [
    "Kim loại",
    "Mixkit",
    "lock",
    "metal"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Đập/nện · Mixkit",
   "params": {
    "file": "mk_2857.mp3",
    "len": 1.18,
    "role": "impact",
    "peak": 0.08
   },
   "clip": "style/clips/sfx/mk_2857.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_914",
   "name": "Sci Fi confirmation",
   "tags": [
    "Sci-fi",
    "Mixkit",
    "sci-fi",
    "notification"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Glitch · Mixkit",
   "params": {
    "file": "mk_914.mp3",
    "len": 1.07,
    "role": "glitch",
    "peak": 0.48
   },
   "clip": "style/clips/sfx/mk_914.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_911",
   "name": "Interface hint notification",
   "tags": [
    "Sci-fi",
    "Mixkit",
    "notification",
    "alarm"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Glitch · Mixkit",
   "params": {
    "file": "mk_911.mp3",
    "len": 1.75,
    "role": "glitch",
    "peak": 0.3
   },
   "clip": "style/clips/sfx/mk_911.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_896",
   "name": "Sci-Fi reject notification",
   "tags": [
    "Sci-fi",
    "Mixkit",
    "notification",
    "sci-fi"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Glitch · Mixkit",
   "params": {
    "file": "mk_896.mp3",
    "len": 3.24,
    "role": "glitch",
    "peak": 0.42
   },
   "clip": "style/clips/sfx/mk_896.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_1093",
   "name": "Glitch sci fi rewind transition",
   "tags": [
    "Sci-fi",
    "Mixkit",
    "glitch",
    "rewind"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Glitch · Mixkit",
   "params": {
    "file": "mk_1093.mp3",
    "len": 3.74,
    "role": "glitch",
    "peak": 0.82
   },
   "clip": "style/clips/sfx/mk_1093.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_3114",
   "name": "Fast sci fi transition sweep",
   "tags": [
    "Sci-fi",
    "Mixkit",
    "transition",
    "sci-fi"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Glitch · Mixkit",
   "params": {
    "file": "mk_3114.mp3",
    "len": 1.25,
    "role": "glitch",
    "peak": 0.34
   },
   "clip": "style/clips/sfx/mk_3114.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_3057",
   "name": "Apocalyptic stomp impact",
   "tags": [
    "Sci-fi",
    "Mixkit",
    "stomp",
    "transition"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Glitch · Mixkit",
   "params": {
    "file": "mk_3057.mp3",
    "len": 2.9,
    "role": "glitch",
    "peak": 0.4
   },
   "clip": "style/clips/sfx/mk_3057.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_1467",
   "name": "Cinematic laser swoosh",
   "tags": [
    "Laser",
    "Mixkit",
    "swoosh",
    "cinematic"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Glitch · Mixkit",
   "params": {
    "file": "mk_1467.mp3",
    "len": 1.38,
    "role": "glitch",
    "peak": 0.32
   },
   "clip": "style/clips/sfx/mk_1467.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_1670",
   "name": "Short laser gun shot",
   "tags": [
    "Laser",
    "Mixkit",
    "gun",
    "space shooter"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Glitch · Mixkit",
   "params": {
    "file": "mk_1670.mp3",
    "len": 0.97,
    "role": "glitch",
    "peak": 0.04
   },
   "clip": "style/clips/sfx/mk_1670.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_782",
   "name": "Laser gun impact destruction",
   "tags": [
    "Laser",
    "Mixkit",
    "sparkle",
    "impact"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Glitch · Mixkit",
   "params": {
    "file": "mk_782.mp3",
    "len": 4.55,
    "role": "glitch",
    "peak": 0.72
   },
   "clip": "style/clips/sfx/mk_782.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_1681",
   "name": "Laser weapon shot",
   "tags": [
    "Laser",
    "Mixkit",
    "gun",
    "sci-fi"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Glitch · Mixkit",
   "params": {
    "file": "mk_1681.mp3",
    "len": 2.64,
    "role": "glitch",
    "peak": 0.06
   },
   "clip": "style/clips/sfx/mk_1681.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_277",
   "name": "Retro video game bubble laser",
   "tags": [
    "Laser",
    "Mixkit",
    "bubbles",
    "sci-fi"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Glitch · Mixkit",
   "params": {
    "file": "mk_277.mp3",
    "len": 4.31,
    "role": "glitch",
    "peak": 3.5
   },
   "clip": "style/clips/sfx/mk_277.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_2059",
   "name": "Game level completed",
   "tags": [
    "Game",
    "Mixkit",
    "game",
    "video game"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Âm giao diện · Mixkit",
   "params": {
    "file": "mk_2059.mp3",
    "len": 3.58,
    "role": "ui",
    "peak": 1.64
   },
   "clip": "style/clips/sfx/mk_2059.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_2069",
   "name": "Winning a coin, video game",
   "tags": [
    "Game",
    "Mixkit",
    "video game",
    "game"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Âm giao diện · Mixkit",
   "params": {
    "file": "mk_2069.mp3",
    "len": 1.07,
    "role": "ui",
    "peak": 0.04
   },
   "clip": "style/clips/sfx/mk_2069.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_211",
   "name": "Retro arcade casino notification",
   "tags": [
    "Game",
    "Mixkit",
    "game",
    "video game"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Âm giao diện · Mixkit",
   "params": {
    "file": "mk_211.mp3",
    "len": 4.28,
    "role": "ui",
    "peak": 0.2
   },
   "clip": "style/clips/sfx/mk_211.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_2060",
   "name": "Winning an extra bonus",
   "tags": [
    "Game",
    "Mixkit",
    "video game",
    "game"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Âm giao diện · Mixkit",
   "params": {
    "file": "mk_2060.mp3",
    "len": 1.59,
    "role": "ui",
    "peak": 0.7
   },
   "clip": "style/clips/sfx/mk_2060.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_253",
   "name": "Unlock game notification",
   "tags": [
    "Game",
    "Mixkit",
    "game",
    "video game"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Âm giao diện · Mixkit",
   "params": {
    "file": "mk_253.mp3",
    "len": 1.44,
    "role": "ui",
    "peak": 0.16
   },
   "clip": "style/clips/sfx/mk_253.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_2042",
   "name": "Player losing or failing",
   "tags": [
    "Game",
    "Mixkit",
    "lose",
    "player"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Âm giao diện · Mixkit",
   "params": {
    "file": "mk_2042.mp3",
    "len": 3.06,
    "role": "ui",
    "peak": 0.1
   },
   "clip": "style/clips/sfx/mk_2042.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_213",
   "name": "Arcade retro game over",
   "tags": [
    "Arcade",
    "Mixkit",
    "game over",
    "video game"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Bật · Mixkit",
   "params": {
    "file": "mk_213.mp3",
    "len": 1.7,
    "role": "pop",
    "peak": 0.1
   },
   "clip": "style/clips/sfx/mk_213.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_212",
   "name": "Retro game notification",
   "tags": [
    "Arcade",
    "Mixkit",
    "arcade",
    "video game"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Bật · Mixkit",
   "params": {
    "file": "mk_212.mp3",
    "len": 1.52,
    "role": "pop",
    "peak": 0.22
   },
   "clip": "style/clips/sfx/mk_212.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_866",
   "name": "Fairy arcade sparkle",
   "tags": [
    "Arcade",
    "Mixkit",
    "arcade",
    "video game"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Bật · Mixkit",
   "params": {
    "file": "mk_866.mp3",
    "len": 1.54,
    "role": "pop",
    "peak": 0.14
   },
   "clip": "style/clips/sfx/mk_866.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_216",
   "name": "Arcade game jump coin",
   "tags": [
    "Arcade",
    "Mixkit",
    "win",
    "coin"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Bật · Mixkit",
   "params": {
    "file": "mk_216.mp3",
    "len": 0.16,
    "role": "pop",
    "peak": 0.04
   },
   "clip": "style/clips/sfx/mk_216.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_221",
   "name": "Positive interface beep",
   "tags": [
    "Arcade",
    "Mixkit",
    "beep",
    "click"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Bật · Mixkit",
   "params": {
    "file": "mk_221.mp3",
    "len": 0.6,
    "role": "pop",
    "peak": 0.2
   },
   "clip": "style/clips/sfx/mk_221.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_616",
   "name": "Cartoon toy whistle",
   "tags": [
    "Hoạt hình",
    "Mixkit",
    "funny",
    "whistle"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Bật · Mixkit",
   "params": {
    "file": "mk_616.mp3",
    "len": 1.25,
    "role": "pop",
    "peak": 0.26
   },
   "clip": "style/clips/sfx/mk_616.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_2882",
   "name": "Cartoon laugh voice",
   "tags": [
    "Hoạt hình",
    "Mixkit",
    "funny",
    "laugh"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Bật · Mixkit",
   "params": {
    "file": "mk_2882.mp3",
    "len": 2.12,
    "role": "pop",
    "peak": 0.42
   },
   "clip": "style/clips/sfx/mk_2882.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_414",
   "name": "Laughing cartoon creature",
   "tags": [
    "Hoạt hình",
    "Mixkit",
    "cartoon",
    "laugh"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Bật · Mixkit",
   "params": {
    "file": "mk_414.mp3",
    "len": 3.58,
    "role": "pop",
    "peak": 1.02
   },
   "clip": "style/clips/sfx/mk_414.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_473",
   "name": "Cartoon failure piano",
   "tags": [
    "Hoạt hình",
    "Mixkit",
    "sad",
    "cartoon"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Bật · Mixkit",
   "params": {
    "file": "mk_473.mp3",
    "len": 2.35,
    "role": "pop",
    "peak": 0.1
   },
   "clip": "style/clips/sfx/mk_473.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_2894",
   "name": "Boing hit sound",
   "tags": [
    "Hoạt hình",
    "Mixkit",
    "funny",
    "cartoon"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Bật · Mixkit",
   "params": {
    "file": "mk_2894.mp3",
    "len": 1.28,
    "role": "pop",
    "peak": 0.12
   },
   "clip": "style/clips/sfx/mk_2894.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_2925",
   "name": "Soap bubble sound",
   "tags": [
    "Bong bóng",
    "Mixkit",
    "pop",
    "bubbles"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Bật · Mixkit",
   "params": {
    "file": "mk_2925.mp3",
    "len": 1.18,
    "role": "pop",
    "peak": 0.18
   },
   "clip": "style/clips/sfx/mk_2925.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_1317",
   "name": "Water bubble",
   "tags": [
    "Bong bóng",
    "Mixkit",
    "water",
    "bubbles"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Bật · Mixkit",
   "params": {
    "file": "mk_1317.mp3",
    "len": 0.47,
    "role": "pop",
    "peak": 0.1
   },
   "clip": "style/clips/sfx/mk_1317.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_3000",
   "name": "Liquid bubble",
   "tags": [
    "Bong bóng",
    "Mixkit",
    "bubbles",
    "water"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Bật · Mixkit",
   "params": {
    "file": "mk_3000.mp3",
    "len": 1.1,
    "role": "pop",
    "peak": 0.04
   },
   "clip": "style/clips/sfx/mk_3000.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_1321",
   "name": "Deep water bubbles",
   "tags": [
    "Bong bóng",
    "Mixkit",
    "bubbles",
    "water"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Bật · Mixkit",
   "params": {
    "file": "mk_1321.mp3",
    "len": 4.55,
    "role": "pop",
    "peak": 0.1
   },
   "clip": "style/clips/sfx/mk_1321.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_1993",
   "name": "Clinking coins",
   "tags": [
    "Đồng xu",
    "Mixkit",
    "coin",
    "casino"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Lấp lánh · Mixkit",
   "params": {
    "file": "mk_1993.mp3",
    "len": 1.07,
    "role": "shimmer",
    "peak": 0.34
   },
   "clip": "style/clips/sfx/mk_1993.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_1999",
   "name": "Gold coin prize",
   "tags": [
    "Đồng xu",
    "Mixkit",
    "coin",
    "casino"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Lấp lánh · Mixkit",
   "params": {
    "file": "mk_1999.mp3",
    "len": 2.01,
    "role": "shimmer",
    "peak": 0.18
   },
   "clip": "style/clips/sfx/mk_1999.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_1939",
   "name": "Coins handling",
   "tags": [
    "Đồng xu",
    "Mixkit",
    "slot machine",
    "coin"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Lấp lánh · Mixkit",
   "params": {
    "file": "mk_1939.mp3",
    "len": 1.18,
    "role": "shimmer",
    "peak": 0.26
   },
   "clip": "style/clips/sfx/mk_1939.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_2039",
   "name": "Game success alert",
   "tags": [
    "Đồng xu",
    "Mixkit",
    "video game",
    "alerts"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Lấp lánh · Mixkit",
   "params": {
    "file": "mk_2039.mp3",
    "len": 1.99,
    "role": "shimmer",
    "peak": 0
   },
   "clip": "style/clips/sfx/mk_2039.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_1989",
   "name": "Money bag drop",
   "tags": [
    "Đồng xu",
    "Mixkit",
    "coin",
    "casino"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Lấp lánh · Mixkit",
   "params": {
    "file": "mk_1989.mp3",
    "len": 1.25,
    "role": "shimmer",
    "peak": 0.1
   },
   "clip": "style/clips/sfx/mk_1989.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_3062",
   "name": "Magic wand sparkle",
   "tags": [
    "Lấp lánh",
    "Mixkit",
    "sparkle",
    "magic"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Lấp lánh · Mixkit",
   "params": {
    "file": "mk_3062.mp3",
    "len": 2.53,
    "role": "shimmer",
    "peak": 0.2
   },
   "clip": "style/clips/sfx/mk_3062.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_3083",
   "name": "Magic sparkle touch",
   "tags": [
    "Lấp lánh",
    "Mixkit",
    "sparkle",
    "magic"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Lấp lánh · Mixkit",
   "params": {
    "file": "mk_3083.mp3",
    "len": 2.38,
    "role": "shimmer",
    "peak": 0.52
   },
   "clip": "style/clips/sfx/mk_3083.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_3060",
   "name": "Sparkle hybrid transition",
   "tags": [
    "Lấp lánh",
    "Mixkit",
    "sparkle",
    "ding"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Lấp lánh · Mixkit",
   "params": {
    "file": "mk_3060.mp3",
    "len": 1.28,
    "role": "shimmer",
    "peak": 0.26
   },
   "clip": "style/clips/sfx/mk_3060.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_2988",
   "name": "Christmas reveal tones",
   "tags": [
    "Lấp lánh",
    "Mixkit",
    "festive",
    "music"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Lấp lánh · Mixkit",
   "params": {
    "file": "mk_2988.mp3",
    "len": 3.06,
    "role": "shimmer",
    "peak": 0.64
   },
   "clip": "style/clips/sfx/mk_2988.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_3082",
   "name": "Magic sparkle poof hit",
   "tags": [
    "Lấp lánh",
    "Mixkit",
    "sparkle",
    "magic"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Lấp lánh · Mixkit",
   "params": {
    "file": "mk_3082.mp3",
    "len": 3.24,
    "role": "shimmer",
    "peak": 0.04
   },
   "clip": "style/clips/sfx/mk_3082.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_2986",
   "name": "Magic festive melody",
   "tags": [
    "Lấp lánh",
    "Mixkit",
    "festive",
    "music"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Lấp lánh · Mixkit",
   "params": {
    "file": "mk_2986.mp3",
    "len": 4.05,
    "role": "shimmer",
    "peak": 0.7
   },
   "clip": "style/clips/sfx/mk_2986.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_2864",
   "name": "Doorbell tone",
   "tags": [
    "Ding",
    "Mixkit",
    "tones",
    "notification"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Lấp lánh · Mixkit",
   "params": {
    "file": "mk_2864.mp3",
    "len": 4.41,
    "role": "shimmer",
    "peak": 0.02
   },
   "clip": "style/clips/sfx/mk_2864.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_938",
   "name": "Uplifting bells notification",
   "tags": [
    "Ding",
    "Mixkit",
    "doorbell",
    "bell"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Lấp lánh · Mixkit",
   "params": {
    "file": "mk_938.mp3",
    "len": 2.98,
    "role": "shimmer",
    "peak": 0.4
   },
   "clip": "style/clips/sfx/mk_938.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_3116",
   "name": "Cybernetic technology affirmation",
   "tags": [
    "Ding",
    "Mixkit",
    "technology",
    "high tech"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Lấp lánh · Mixkit",
   "params": {
    "file": "mk_3116.mp3",
    "len": 2.17,
    "role": "shimmer",
    "peak": 0.08
   },
   "clip": "style/clips/sfx/mk_3116.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_1743",
   "name": "Cowbell sharp hit",
   "tags": [
    "Ding",
    "Mixkit",
    "cow",
    "bell"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Lấp lánh · Mixkit",
   "params": {
    "file": "mk_1743.mp3",
    "len": 1.44,
    "role": "shimmer",
    "peak": 0.06
   },
   "clip": "style/clips/sfx/mk_1743.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_560",
   "name": "Toy drums and bell ding",
   "tags": [
    "Ding",
    "Mixkit",
    "toy",
    "drum"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Lấp lánh · Mixkit",
   "params": {
    "file": "mk_560.mp3",
    "len": 1.49,
    "role": "shimmer",
    "peak": 0.44
   },
   "clip": "style/clips/sfx/mk_560.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_269",
   "name": "Quick win video game notification",
   "tags": [
    "Chiến thắng",
    "Mixkit",
    "video game",
    "click"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Lấp lánh · Mixkit",
   "params": {
    "file": "mk_269.mp3",
    "len": 1.99,
    "role": "shimmer",
    "peak": 0.14
   },
   "clip": "style/clips/sfx/mk_269.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_270",
   "name": "Fantasy game success notification",
   "tags": [
    "Chiến thắng",
    "Mixkit",
    "win",
    "video game"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Lấp lánh · Mixkit",
   "params": {
    "file": "mk_270.mp3",
    "len": 3.03,
    "role": "shimmer",
    "peak": 0.04
   },
   "clip": "style/clips/sfx/mk_270.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_265",
   "name": "Quick positive video game notification interface",
   "tags": [
    "Chiến thắng",
    "Mixkit",
    "click",
    "win"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Lấp lánh · Mixkit",
   "params": {
    "file": "mk_265.mp3",
    "len": 4.55,
    "role": "shimmer",
    "peak": 0.2
   },
   "clip": "style/clips/sfx/mk_265.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_767",
   "name": "Arcade bonus alert",
   "tags": [
    "Chiến thắng",
    "Mixkit",
    "alerts",
    "arcade"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Lấp lánh · Mixkit",
   "params": {
    "file": "mk_767.mp3",
    "len": 2.06,
    "role": "shimmer",
    "peak": 0.16
   },
   "clip": "style/clips/sfx/mk_767.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_995",
   "name": "Classic alarm",
   "tags": [
    "Báo động",
    "Mixkit",
    "alarm",
    "technology"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Âm giao diện · Mixkit",
   "params": {
    "file": "mk_995.mp3",
    "len": 4.55,
    "role": "ui",
    "peak": 2.58
   },
   "clip": "style/clips/sfx/mk_995.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_2462",
   "name": "Rooster crowing in the morning",
   "tags": [
    "Báo động",
    "Mixkit",
    "morning",
    "alarm"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Âm giao diện · Mixkit",
   "params": {
    "file": "mk_2462.mp3",
    "len": 4.15,
    "role": "ui",
    "peak": 0.74
   },
   "clip": "style/clips/sfx/mk_2462.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_1005",
   "name": "Alert alarm",
   "tags": [
    "Báo động",
    "Mixkit",
    "alarm"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Âm giao diện · Mixkit",
   "params": {
    "file": "mk_1005.mp3",
    "len": 4.55,
    "role": "ui",
    "peak": 2.6
   },
   "clip": "style/clips/sfx/mk_1005.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_987",
   "name": "Game notification wave alarm",
   "tags": [
    "Báo động",
    "Mixkit",
    "alarm",
    "notification"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Âm giao diện · Mixkit",
   "params": {
    "file": "mk_987.mp3",
    "len": 1.65,
    "role": "ui",
    "peak": 0
   },
   "clip": "style/clips/sfx/mk_987.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_1083",
   "name": "Censorship beep long",
   "tags": [
    "Bíp",
    "Mixkit",
    "beep",
    "movie"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Âm giao diện · Mixkit",
   "params": {
    "file": "mk_1083.mp3",
    "len": 4.55,
    "role": "ui",
    "peak": 3.5
   },
   "clip": "style/clips/sfx/mk_1083.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_1082",
   "name": "Censorship beep",
   "tags": [
    "Bíp",
    "Mixkit",
    "beep",
    "movie"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Âm giao diện · Mixkit",
   "params": {
    "file": "mk_1082.mp3",
    "len": 1.54,
    "role": "ui",
    "peak": 0.02
   },
   "clip": "style/clips/sfx/mk_1082.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_918",
   "name": "Sport start bleeps",
   "tags": [
    "Bíp",
    "Mixkit",
    "bleep",
    "beep"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Âm giao diện · Mixkit",
   "params": {
    "file": "mk_918.mp3",
    "len": 3.81,
    "role": "ui",
    "peak": 1.2
   },
   "clip": "style/clips/sfx/mk_918.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_2964",
   "name": "System beep buzzer fail",
   "tags": [
    "Bíp",
    "Mixkit",
    "buzzer",
    "beep"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Âm giao diện · Mixkit",
   "params": {
    "file": "mk_2964.mp3",
    "len": 1.28,
    "role": "ui",
    "peak": 0.18
   },
   "clip": "style/clips/sfx/mk_2964.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_948",
   "name": "Wrong answer bass buzzer",
   "tags": [
    "Lỗi",
    "Mixkit",
    "bass",
    "buzzer"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Âm giao diện · Mixkit",
   "params": {
    "file": "mk_948.mp3",
    "len": 2.59,
    "role": "ui",
    "peak": 0
   },
   "clip": "style/clips/sfx/mk_948.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_954",
   "name": "Wrong long buzzer",
   "tags": [
    "Lỗi",
    "Mixkit",
    "buzzer",
    "game show"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Âm giao diện · Mixkit",
   "params": {
    "file": "mk_954.mp3",
    "len": 1.25,
    "role": "ui",
    "peak": 0.02
   },
   "clip": "style/clips/sfx/mk_954.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_950",
   "name": "Game show wrong answer buzz",
   "tags": [
    "Lỗi",
    "Mixkit",
    "game show",
    "buzzer"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Âm giao diện · Mixkit",
   "params": {
    "file": "mk_950.mp3",
    "len": 1.78,
    "role": "ui",
    "peak": 0.22
   },
   "clip": "style/clips/sfx/mk_950.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_1063",
   "name": "Fast wall clock ticking",
   "tags": [
    "Đồng hồ",
    "Mixkit",
    "clock"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Click · Mixkit",
   "params": {
    "file": "mk_1063.mp3",
    "len": 2.51,
    "role": "click",
    "peak": 2.18
   },
   "clip": "style/clips/sfx/mk_1063.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_1061",
   "name": "Clock ticker single",
   "tags": [
    "Đồng hồ",
    "Mixkit",
    "clock"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Click · Mixkit",
   "params": {
    "file": "mk_1061.mp3",
    "len": 0.89,
    "role": "click",
    "peak": 0.6
   },
   "clip": "style/clips/sfx/mk_1061.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_1064",
   "name": "Watch clock knob spin",
   "tags": [
    "Đồng hồ",
    "Mixkit",
    "clock"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Click · Mixkit",
   "params": {
    "file": "mk_1064.mp3",
    "len": 2.04,
    "role": "click",
    "peak": 0.22
   },
   "clip": "style/clips/sfx/mk_1064.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_1053",
   "name": "Ticking counter",
   "tags": [
    "Đồng hồ",
    "Mixkit",
    "clock"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Click · Mixkit",
   "params": {
    "file": "mk_1053.mp3",
    "len": 4.55,
    "role": "click",
    "peak": 2.74
   },
   "clip": "style/clips/sfx/mk_1053.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_497",
   "name": "Cinematic heartbeat ambience",
   "tags": [
    "Nhịp tim",
    "Mixkit",
    "heartbeat",
    "cinematic"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Đập/nện · Mixkit",
   "params": {
    "file": "mk_497.mp3",
    "len": 4.55,
    "role": "impact",
    "peak": 2.9
   },
   "clip": "style/clips/sfx/mk_497.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_422",
   "name": "Small crowd laugh and applause",
   "tags": [
    "Vỗ tay",
    "Mixkit",
    "applause",
    "laugh"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Lấp lánh · Mixkit",
   "params": {
    "file": "mk_422.mp3",
    "len": 4.55,
    "role": "shimmer",
    "peak": 3.2
   },
   "clip": "style/clips/sfx/mk_422.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_482",
   "name": "One man clapping",
   "tags": [
    "Vỗ tay",
    "Mixkit",
    "clapping",
    "applause"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Lấp lánh · Mixkit",
   "params": {
    "file": "mk_482.mp3",
    "len": 3.03,
    "role": "shimmer",
    "peak": 1.56
   },
   "clip": "style/clips/sfx/mk_482.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_437",
   "name": "Small crowd ovation",
   "tags": [
    "Vỗ tay",
    "Mixkit",
    "crowd",
    "voices"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Lấp lánh · Mixkit",
   "params": {
    "file": "mk_437.mp3",
    "len": 4.55,
    "role": "shimmer",
    "peak": 1.92
   },
   "clip": "style/clips/sfx/mk_437.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_1311",
   "name": "Water splash",
   "tags": [
    "Nước",
    "Mixkit",
    "water",
    "splash"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Vút chuyển cảnh · Mixkit",
   "params": {
    "file": "mk_1311.mp3",
    "len": 1.52,
    "role": "whoosh",
    "peak": 0.38
   },
   "clip": "style/clips/sfx/mk_1311.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_2180",
   "name": "Exciting fast hit",
   "tags": [
    "Nước",
    "Mixkit",
    "hit",
    "impact"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Vút chuyển cảnh · Mixkit",
   "params": {
    "file": "mk_2180.mp3",
    "len": 2.04,
    "role": "whoosh",
    "peak": 0.22
   },
   "clip": "style/clips/sfx/mk_2180.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_1180",
   "name": "Jump into the water",
   "tags": [
    "Nước",
    "Mixkit",
    "sea",
    "water"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Vút chuyển cảnh · Mixkit",
   "params": {
    "file": "mk_1180.mp3",
    "len": 2.32,
    "role": "whoosh",
    "peak": 0.38
   },
   "clip": "style/clips/sfx/mk_1180.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_2359",
   "name": "Silly pop cluster",
   "tags": [
    "Nước",
    "Mixkit",
    "pop",
    "cartoon"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Vút chuyển cảnh · Mixkit",
   "params": {
    "file": "mk_2359.mp3",
    "len": 1.52,
    "role": "whoosh",
    "peak": 0.8
   },
   "clip": "style/clips/sfx/mk_2359.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_2836",
   "name": "Glasses clinking",
   "tags": [
    "Nước",
    "Mixkit",
    "drink",
    "water"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Vút chuyển cảnh · Mixkit",
   "params": {
    "file": "mk_2836.mp3",
    "len": 1.25,
    "role": "whoosh",
    "peak": 0.22
   },
   "clip": "style/clips/sfx/mk_2836.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_2792",
   "name": "Fast sword whoosh",
   "tags": [
    "Gió",
    "Mixkit",
    "sword",
    "fight"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Vút chuyển cảnh · Mixkit",
   "params": {
    "file": "mk_2792.mp3",
    "len": 1.15,
    "role": "whoosh",
    "peak": 0.02
   },
   "clip": "style/clips/sfx/mk_2792.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_1482",
   "name": "Ending wind swoosh",
   "tags": [
    "Gió",
    "Mixkit",
    "swoosh",
    "wind"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Vút chuyển cảnh · Mixkit",
   "params": {
    "file": "mk_1482.mp3",
    "len": 2.43,
    "role": "whoosh",
    "peak": 0.92
   },
   "clip": "style/clips/sfx/mk_1482.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_2919",
   "name": "Movie trailer whoosh hit",
   "tags": [
    "Gió",
    "Mixkit",
    "movie",
    "terror"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Vút chuyển cảnh · Mixkit",
   "params": {
    "file": "mk_2919.mp3",
    "len": 4.55,
    "role": "whoosh",
    "peak": 3.16
   },
   "clip": "style/clips/sfx/mk_2919.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_1286",
   "name": "Cinematic impact thunder",
   "tags": [
    "Sấm",
    "Mixkit",
    "thunder",
    "cinematic"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Đập/nện · Mixkit",
   "params": {
    "file": "mk_1286.mp3",
    "len": 4.55,
    "role": "impact",
    "peak": 0.58
   },
   "clip": "style/clips/sfx/mk_1286.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_1293",
   "name": "Fast thunder whoosh",
   "tags": [
    "Sấm",
    "Mixkit",
    "woosh",
    "thunder"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Đập/nện · Mixkit",
   "params": {
    "file": "mk_1293.mp3",
    "len": 4.31,
    "role": "impact",
    "peak": 0.62
   },
   "clip": "style/clips/sfx/mk_1293.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_1283",
   "name": "Cinematic thunder",
   "tags": [
    "Sấm",
    "Mixkit",
    "thunder",
    "storm"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Đập/nện · Mixkit",
   "params": {
    "file": "mk_1283.mp3",
    "len": 4.55,
    "role": "impact",
    "peak": 0.44
   },
   "clip": "style/clips/sfx/mk_1283.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_1345",
   "name": "Short fire whoosh",
   "tags": [
    "Lửa",
    "Mixkit",
    "swoosh",
    "fire"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Vút chuyển cảnh · Mixkit",
   "params": {
    "file": "mk_1345.mp3",
    "len": 3.21,
    "role": "whoosh",
    "peak": 0.64
   },
   "clip": "style/clips/sfx/mk_1345.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_1328",
   "name": "Fire swoosh burning",
   "tags": [
    "Lửa",
    "Mixkit",
    "fire",
    "swoosh"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Vút chuyển cảnh · Mixkit",
   "params": {
    "file": "mk_1328.mp3",
    "len": 3.68,
    "role": "whoosh",
    "peak": 0.92
   },
   "clip": "style/clips/sfx/mk_1328.mp4"
  },
  {
   "section": "sfx",
   "id": "mk_2653",
   "name": "Papers blowing in the windstorm",
   "tags": [
    "Lửa",
    "Mixkit",
    "blow",
    "paper"
   ],
   "fit": 0.7,
   "dur": 10,
   "desc": "Vút chuyển cảnh · Mixkit",
   "params": {
    "file": "mk_2653.mp3",
    "len": 4.55,
    "role": "whoosh",
    "peak": 1.28
   },
   "clip": "style/clips/sfx/mk_2653.mp4"
  },
  {
   "section": "music",
   "id": "7089350919879395330",
   "name": "Innovation Technology",
   "tags": [
    "tech",
    "corporate",
    "calm"
   ],
   "fit": 0.85,
   "dur": 15,
   "desc": "80 BPM · dài 132s",
   "params": {
    "file": "m_7089350919879395330.mp3",
    "from": 12,
    "bpm": 80,
    "dropAt": null
   },
   "clip": "style/clips/music/7089350919879395330.mp4"
  },
  {
   "section": "music",
   "id": "7303789494348056577",
   "name": "Cinematic Inspiring",
   "tags": [
    "cinematic"
   ],
   "fit": 0.8,
   "dur": 15,
   "desc": "118 BPM · dài 157s",
   "params": {
    "file": "m_7303789494348056577.mp3",
    "from": 12,
    "bpm": 117.5,
    "dropAt": null
   },
   "clip": "style/clips/music/7303789494348056577.mp4"
  },
  {
   "section": "music",
   "id": "7568408142108395558",
   "name": "Elegant Chamber Showcase for Luxury Display",
   "tags": [
    "luxury"
   ],
   "fit": 0.8,
   "dur": 15,
   "desc": "81 BPM · dài 134s",
   "params": {
    "file": "m_7568408142108395558.mp3",
    "from": 12,
    "bpm": 81,
    "dropAt": null
   },
   "clip": "style/clips/music/7568408142108395558.mp4"
  },
  {
   "section": "music",
   "id": "7691818113675282438",
   "name": "Future Innovation",
   "tags": [
    "tech"
   ],
   "fit": 0.8,
   "dur": 15,
   "desc": "116 BPM · dài 122s",
   "params": {
    "file": "m_7691818113675282438.mp3",
    "from": 12,
    "bpm": 115.5,
    "dropAt": null
   },
   "clip": "style/clips/music/7691818113675282438.mp4"
  },
  {
   "section": "music",
   "id": "7449260791260792858",
   "name": "Innovation Progress",
   "tags": [
    "tech"
   ],
   "fit": 0.8,
   "dur": 15,
   "desc": "75 BPM · dài 121s",
   "params": {
    "file": "m_7449260791260792858.mp3",
    "from": 12,
    "bpm": 75,
    "dropAt": null
   },
   "clip": "style/clips/music/7449260791260792858.mp4"
  },
  {
   "section": "music",
   "id": "7376313266098096155",
   "name": "Technological Innovation",
   "tags": [
    "tech"
   ],
   "fit": 0.8,
   "dur": 15,
   "desc": "86 BPM · dài 130s",
   "params": {
    "file": "m_7376313266098096155.mp3",
    "from": 12,
    "bpm": 85.8,
    "dropAt": null
   },
   "clip": "style/clips/music/7376313266098096155.mp4"
  },
  {
   "section": "music",
   "id": "7378290765544671295",
   "name": "Technology  Innovation",
   "tags": [
    "tech"
   ],
   "fit": 0.8,
   "dur": 15,
   "desc": "116 BPM · dài 244s",
   "params": {
    "file": "m_7378290765544671295.mp3",
    "from": 12,
    "bpm": 115.5,
    "dropAt": null
   },
   "clip": "style/clips/music/7378290765544671295.mp4"
  },
  {
   "section": "music",
   "id": "7653898630949324841",
   "name": "Cinematic Build-Up Beat",
   "tags": [
    "cinematic",
    "drop@10"
   ],
   "fit": 0.7,
   "dur": 15,
   "desc": "88 BPM · dài 200s · drop ở 10s",
   "params": {
    "file": "m_7653898630949324841.mp3",
    "from": 5,
    "bpm": 88.2,
    "dropAt": 5
   },
   "clip": "style/clips/music/7653898630949324841.mp4"
  },
  {
   "section": "music",
   "id": "7452618711750281226",
   "name": "Cinematic Corporate Inspiring",
   "tags": [
    "cinematic",
    "corporate"
   ],
   "fit": 0.7,
   "dur": 15,
   "desc": "122 BPM · dài 197s",
   "params": {
    "file": "m_7452618711750281226.mp3",
    "from": 12,
    "bpm": 122.5,
    "dropAt": null
   },
   "clip": "style/clips/music/7452618711750281226.mp4"
  },
  {
   "section": "music",
   "id": "7274085708133845055",
   "name": "Cinematic Technology Pop Full",
   "tags": [
    "tech",
    "cinematic",
    "build-up",
    "drop@98"
   ],
   "fit": 0.7,
   "dur": 15,
   "desc": "120 BPM · dài 166s",
   "params": {
    "file": "m_7274085708133845055.mp3",
    "from": 12,
    "bpm": 120,
    "dropAt": null
   },
   "clip": "style/clips/music/7274085708133845055.mp4"
  },
  {
   "section": "music",
   "id": "7112411739844528129",
   "name": "Corporate Minimal Inspiring",
   "tags": [
    "corporate",
    "minimal"
   ],
   "fit": 0.7,
   "dur": 15,
   "desc": "120 BPM · dài 148s",
   "params": {
    "file": "m_7112411739844528129.mp3",
    "from": 12,
    "bpm": 120,
    "dropAt": null
   },
   "clip": "style/clips/music/7112411739844528129.mp4"
  },
  {
   "section": "music",
   "id": "7179670289448437761",
   "name": "Epic Cinematic Emotional(1302956)",
   "tags": [
    "cinematic",
    "not-engaging"
   ],
   "fit": 0.3,
   "dur": 15,
   "desc": "100 BPM · dài 146s",
   "params": {
    "file": "m_7179670289448437761.mp3",
    "from": 12,
    "bpm": 100,
    "dropAt": null
   },
   "clip": "style/clips/music/7179670289448437761.mp4"
  },
  {
   "section": "music",
   "id": "7376313130388310053",
   "name": "Epic Tech",
   "tags": [
    "tech"
   ],
   "fit": 0.7,
   "dur": 15,
   "desc": "73 BPM · dài 74s",
   "params": {
    "file": "m_7376313130388310053.mp3",
    "from": 8.84,
    "bpm": 73.2,
    "dropAt": null
   },
   "clip": "style/clips/music/7376313130388310053.mp4"
  },
  {
   "section": "music",
   "id": "7618791603289557033",
   "name": "Innovation Horizon",
   "tags": [
    "tech"
   ],
   "fit": 0.7,
   "dur": 15,
   "desc": "120 BPM · dài 152s",
   "params": {
    "file": "m_7618791603289557033.mp3",
    "from": 12,
    "bpm": 120,
    "dropAt": null
   },
   "clip": "style/clips/music/7618791603289557033.mp4"
  },
  {
   "section": "music",
   "id": "7448380430992607286",
   "name": "Inspiring High Tech Corporate",
   "tags": [
    "tech",
    "corporate"
   ],
   "fit": 0.7,
   "dur": 15,
   "desc": "120 BPM · dài 141s",
   "params": {
    "file": "m_7448380430992607286.mp3",
    "from": 12,
    "bpm": 120,
    "dropAt": null
   },
   "clip": "style/clips/music/7448380430992607286.mp4"
  },
  {
   "section": "music",
   "id": "7418142216009304065",
   "name": "Luxury Vibes",
   "tags": [
    "luxury"
   ],
   "fit": 0.7,
   "dur": 15,
   "desc": "111 BPM · dài 167s",
   "params": {
    "file": "m_7418142216009304065.mp3",
    "from": 12,
    "bpm": 111,
    "dropAt": null
   },
   "clip": "style/clips/music/7418142216009304065.mp4"
  },
  {
   "section": "music",
   "id": "7579631264467240961",
   "name": "Luxury, Elegance, Refined",
   "tags": [
    "luxury"
   ],
   "fit": 0.7,
   "dur": 15,
   "desc": "86 BPM · dài 183s",
   "params": {
    "file": "m_7579631264467240961.mp3",
    "from": 12,
    "bpm": 86,
    "dropAt": null
   },
   "clip": "style/clips/music/7579631264467240961.mp4"
  },
  {
   "section": "music",
   "id": "7452621871180417050",
   "name": "Science Elegant Minimal",
   "tags": [
    "tech",
    "luxury",
    "minimal"
   ],
   "fit": 0.7,
   "dur": 15,
   "desc": "111 BPM · dài 169s",
   "params": {
    "file": "m_7452621871180417050.mp3",
    "from": 12,
    "bpm": 111,
    "dropAt": null
   },
   "clip": "style/clips/music/7452621871180417050.mp4"
  },
  {
   "section": "music",
   "id": "7697204420652271636",
   "name": "Future Groove Momentum",
   "tags": [
    "tech",
    "groove"
   ],
   "fit": 0.6,
   "dur": 15,
   "desc": "106 BPM · dài 221s",
   "params": {
    "file": "m_7697204420652271636.mp3",
    "from": 12,
    "bpm": 105.5,
    "dropAt": null
   },
   "clip": "style/clips/music/7697204420652271636.mp4"
  },
  {
   "section": "music",
   "id": "7377864061227485195",
   "name": "企业形象科技展示  Cinematic Epicness Trailer",
   "tags": [
    "cinematic",
    "drop@53"
   ],
   "fit": 0.6,
   "dur": 15,
   "desc": "120 BPM · dài 105s · drop ở 53s",
   "params": {
    "file": "m_7377864061227485195.mp3",
    "from": 48,
    "bpm": 120,
    "dropAt": 5
   },
   "clip": "style/clips/music/7377864061227485195.mp4"
  },
  {
   "section": "music",
   "id": "7377882741091944484",
   "name": "Cinematic Epic Power",
   "tags": [
    "cinematic"
   ],
   "fit": 0.55,
   "dur": 15,
   "desc": "79 BPM · dài 65s",
   "params": {
    "file": "m_7377882741091944484.mp3",
    "from": 7.83,
    "bpm": 79,
    "dropAt": null
   },
   "clip": "style/clips/music/7377882741091944484.mp4"
  },
  {
   "section": "music",
   "id": "7698975080801765412",
   "name": "Corporate Tech Drive",
   "tags": [
    "tech",
    "corporate"
   ],
   "fit": 0.55,
   "dur": 15,
   "desc": "81 BPM · dài 174s",
   "params": {
    "file": "m_7698975080801765412.mp3",
    "from": 12,
    "bpm": 81,
    "dropAt": null
   },
   "clip": "style/clips/music/7698975080801765412.mp4"
  },
  {
   "section": "music",
   "id": "7649709185462634523",
   "name": "Elegant Lounge Drift",
   "tags": [
    "luxury",
    "calm"
   ],
   "fit": 0.55,
   "dur": 15,
   "desc": "98 BPM · dài 92s",
   "params": {
    "file": "m_7649709185462634523.mp3",
    "from": 10.99,
    "bpm": 98.5,
    "dropAt": null
   },
   "clip": "style/clips/music/7649709185462634523.mp4"
  },
  {
   "section": "music",
   "id": "7618365896118372398",
   "name": "Elegant Lounge Groove",
   "tags": [
    "luxury",
    "calm"
   ],
   "fit": 0.55,
   "dur": 15,
   "desc": "113 BPM · dài 87s",
   "params": {
    "file": "m_7618365896118372398.mp3",
    "from": 10.44,
    "bpm": 113,
    "dropAt": null
   },
   "clip": "style/clips/music/7618365896118372398.mp4"
  },
  {
   "section": "music",
   "id": "7697336731586316330",
   "name": "Epic Cinematic Trailer",
   "tags": [
    "cinematic"
   ],
   "fit": 0.55,
   "dur": 15,
   "desc": "136 BPM · dài 176s",
   "params": {
    "file": "m_7697336731586316330.mp3",
    "from": 12,
    "bpm": 136.5,
    "dropAt": null
   },
   "clip": "style/clips/music/7697336731586316330.mp4"
  },
  {
   "section": "music",
   "id": "7618218675740837904",
   "name": "Future Tech",
   "tags": [
    "tech"
   ],
   "fit": 0.55,
   "dur": 15,
   "desc": "122 BPM · dài 168s",
   "params": {
    "file": "m_7618218675740837904.mp3",
    "from": 12,
    "bpm": 122,
    "dropAt": null
   },
   "clip": "style/clips/music/7618218675740837904.mp4"
  },
  {
   "section": "music",
   "id": "7200465440013813762",
   "name": "Futuristic and cinematic BGM(950861)",
   "tags": [
    "cinematic"
   ],
   "fit": 0.55,
   "dur": 15,
   "desc": "120 BPM · dài 149s · drop ở 4s",
   "params": {
    "file": "m_7200465440013813762.mp3",
    "from": 0,
    "bpm": 120,
    "dropAt": 4
   },
   "clip": "style/clips/music/7200465440013813762.mp4"
  },
  {
   "section": "music",
   "id": "7378248909276252196",
   "name": "Innovation Future Tech  创新未来科技",
   "tags": [
    "tech"
   ],
   "fit": 0.55,
   "dur": 15,
   "desc": "73 BPM · dài 121s",
   "params": {
    "file": "m_7378248909276252196.mp3",
    "from": 12,
    "bpm": 73.2,
    "dropAt": null
   },
   "clip": "style/clips/music/7378248909276252196.mp4"
  },
  {
   "section": "music",
   "id": "7449277039726446629",
   "name": "Inspiration Build Up (Embracing The Future)",
   "tags": [
    "tech",
    "drop@16"
   ],
   "fit": 0.55,
   "dur": 15,
   "desc": "125 BPM · dài 88s · drop ở 16s",
   "params": {
    "file": "m_7449277039726446629.mp3",
    "from": 11,
    "bpm": 125,
    "dropAt": 5
   },
   "clip": "style/clips/music/7449277039726446629.mp4"
  },
  {
   "section": "music",
   "id": "7599762692177528849",
   "name": "Luxury Moves Slowly",
   "tags": [
    "luxury",
    "calm"
   ],
   "fit": 0.55,
   "dur": 15,
   "desc": "122 BPM · dài 176s",
   "params": {
    "file": "m_7599762692177528849.mp3",
    "from": 12,
    "bpm": 122.5,
    "dropAt": null
   },
   "clip": "style/clips/music/7599762692177528849.mp4"
  },
  {
   "section": "music",
   "id": "7627149019736197137",
   "name": "Luxury Place",
   "tags": [
    "luxury"
   ],
   "fit": 0.55,
   "dur": 15,
   "desc": "86 BPM · dài 168s",
   "params": {
    "file": "m_7627149019736197137.mp3",
    "from": 12,
    "bpm": 86,
    "dropAt": null
   },
   "clip": "style/clips/music/7627149019736197137.mp4"
  },
  {
   "section": "music",
   "id": "7580040892204943377",
   "name": "Luxury in Motion",
   "tags": [
    "luxury"
   ],
   "fit": 0.55,
   "dur": 15,
   "desc": "122 BPM · dài 143s",
   "params": {
    "file": "m_7580040892204943377.mp3",
    "from": 12,
    "bpm": 122.5,
    "dropAt": null
   },
   "clip": "style/clips/music/7580040892204943377.mp4"
  },
  {
   "section": "music",
   "id": "7682090283571578889",
   "name": "Tech House Drop",
   "tags": [
    "tech"
   ],
   "fit": 0.55,
   "dur": 15,
   "desc": "127 BPM · dài 64s",
   "params": {
    "file": "m_7682090283571578889.mp3",
    "from": 7.73,
    "bpm": 127,
    "dropAt": null
   },
   "clip": "style/clips/music/7682090283571578889.mp4"
  },
  {
   "section": "music",
   "id": "7452921682930124837",
   "name": "Technology",
   "tags": [
    "tech"
   ],
   "fit": 0.55,
   "dur": 15,
   "desc": "120 BPM · dài 118s",
   "params": {
    "file": "m_7452921682930124837.mp3",
    "from": 12,
    "bpm": 120,
    "dropAt": null
   },
   "clip": "style/clips/music/7452921682930124837.mp4"
  },
  {
   "section": "music",
   "id": "7274032752411461689",
   "name": "Uplifting Futuristic Cinematic",
   "tags": [
    "cinematic"
   ],
   "fit": 0.55,
   "dur": 15,
   "desc": "100 BPM · dài 122s · drop ở 12s",
   "params": {
    "file": "m_7274032752411461689.mp3",
    "from": 7,
    "bpm": 100,
    "dropAt": 5
   },
   "clip": "style/clips/music/7274032752411461689.mp4"
  },
  {
   "section": "music",
   "id": "7377929757865756735",
   "name": "新世纪未来科技  Emotional Cinematic Trailer",
   "tags": [
    "cinematic",
    "drop@58"
   ],
   "fit": 0.55,
   "dur": 15,
   "desc": "75 BPM · dài 88s · drop ở 58s",
   "params": {
    "file": "m_7377929757865756735.mp3",
    "from": 53,
    "bpm": 75,
    "dropAt": 5
   },
   "clip": "style/clips/music/7377929757865756735.mp4"
  },
  {
   "section": "music",
   "id": "7595612735530878992",
   "name": "Luxury Experience",
   "tags": [
    "luxury"
   ],
   "fit": 0.5,
   "dur": 15,
   "desc": "84 BPM · dài 51s",
   "params": {
    "file": "m_7595612735530878992.mp3",
    "from": 6.13,
    "bpm": 83.5,
    "dropAt": null
   },
   "clip": "style/clips/music/7595612735530878992.mp4"
  },
  {
   "section": "music",
   "id": "7332804758158690305",
   "name": "Technology",
   "tags": [
    "tech",
    "energetic",
    "not-engaging"
   ],
   "fit": 0.5,
   "dur": 15,
   "desc": "122 BPM · dài 165s",
   "params": {
    "file": "m_7332804758158690305.mp3",
    "from": 12,
    "bpm": 122.5,
    "dropAt": null
   },
   "clip": "style/clips/music/7332804758158690305.mp4"
  },
  {
   "section": "music",
   "id": "7377894671883143180",
   "name": "Technology Innovation04",
   "tags": [
    "tech",
    "drop@4"
   ],
   "fit": 0.45,
   "dur": 15,
   "desc": "111 BPM · dài 136s · drop ở 4s",
   "params": {
    "file": "m_7377894671883143180.mp3",
    "from": 0,
    "bpm": 111,
    "dropAt": 4
   },
   "clip": "style/clips/music/7377894671883143180.mp4"
  },
  {
   "section": "music",
   "id": "7324950197410072577",
   "name": "Build Technology",
   "tags": [
    "tech"
   ],
   "fit": 0.4,
   "dur": 15,
   "desc": "80 BPM · dài 50s · drop ở 11s",
   "params": {
    "file": "m_7324950197410072577.mp3",
    "from": 6,
    "bpm": 80,
    "dropAt": 5
   },
   "clip": "style/clips/music/7324950197410072577.mp4"
  },
  {
   "section": "music",
   "id": "7376292328255096882",
   "name": "Cinematic Technology Corporate",
   "tags": [
    "tech",
    "cinematic",
    "corporate"
   ],
   "fit": 0.4,
   "dur": 15,
   "desc": "140 BPM · dài 133s",
   "params": {
    "file": "m_7376292328255096882.mp3",
    "from": 12,
    "bpm": 139.5,
    "dropAt": null
   },
   "clip": "style/clips/music/7376292328255096882.mp4"
  },
  {
   "section": "music",
   "id": "7410664630773598225",
   "name": "Future Technology",
   "tags": [
    "tech"
   ],
   "fit": 0.4,
   "dur": 15,
   "desc": "130 BPM · dài 250s",
   "params": {
    "file": "m_7410664630773598225.mp3",
    "from": 12,
    "bpm": 130.5,
    "dropAt": null
   },
   "clip": "style/clips/music/7410664630773598225.mp4"
  },
  {
   "section": "music",
   "id": "7452277727128553522",
   "name": "Tech Intro",
   "tags": [
    "tech",
    "drop@4"
   ],
   "fit": 0.4,
   "dur": 15,
   "desc": "72 BPM · dài 44s · drop ở 4s",
   "params": {
    "file": "m_7452277727128553522.mp3",
    "from": 0,
    "bpm": 71.5,
    "dropAt": 4
   },
   "clip": "style/clips/music/7452277727128553522.mp4"
  },
  {
   "section": "music",
   "id": "7324950185607677954",
   "name": "Technology Upbeat",
   "tags": [
    "tech"
   ],
   "fit": 0.4,
   "dur": 15,
   "desc": "120 BPM · dài 60s",
   "params": {
    "file": "m_7324950185607677954.mp3",
    "from": 7.15,
    "bpm": 120,
    "dropAt": null
   },
   "clip": "style/clips/music/7324950185607677954.mp4"
  },
  {
   "section": "music",
   "id": "7472778192572942353",
   "name": "Aesthetic",
   "tags": [],
   "fit": 0.3,
   "dur": 15,
   "desc": "dài 70s",
   "params": {
    "file": "m_7472778192572942353.mp3",
    "from": 8.36,
    "bpm": null,
    "dropAt": null
   },
   "clip": "style/clips/music/7472778192572942353.mp4"
  },
  {
   "section": "music",
   "id": "7428671323341113345",
   "name": "Aesthetics of Walls",
   "tags": [],
   "fit": 0.3,
   "dur": 15,
   "desc": "dài 127s",
   "params": {
    "file": "m_7428671323341113345.mp3",
    "from": 12,
    "bpm": null,
    "dropAt": null
   },
   "clip": "style/clips/music/7428671323341113345.mp4"
  },
  {
   "section": "music",
   "id": "7377935100452177956",
   "name": "Cinematic Technology Long",
   "tags": [
    "tech",
    "cinematic"
   ],
   "fit": 0.3,
   "dur": 15,
   "desc": "130 BPM · dài 220s",
   "params": {
    "file": "m_7377935100452177956.mp3",
    "from": 12,
    "bpm": 130.5,
    "dropAt": null
   },
   "clip": "style/clips/music/7377935100452177956.mp4"
  },
  {
   "section": "music",
   "id": "7529524301487523875",
   "name": "Golden Hour Rush",
   "tags": [],
   "fit": 0.3,
   "dur": 15,
   "desc": "dài 203s",
   "params": {
    "file": "m_7529524301487523875.mp3",
    "from": 12,
    "bpm": null,
    "dropAt": null
   },
   "clip": "style/clips/music/7529524301487523875.mp4"
  },
  {
   "section": "music",
   "id": "7190433881336580097",
   "name": "Happy Tropical House(1389267)",
   "tags": [],
   "fit": 0.3,
   "dur": 15,
   "desc": "dài 167s",
   "params": {
    "file": "m_7190433881336580097.mp3",
    "from": 12,
    "bpm": null,
    "dropAt": null
   },
   "clip": "style/clips/music/7190433881336580097.mp4"
  },
  {
   "section": "music",
   "id": "7514207784042678323",
   "name": "In the End（梦之诗 Remix）",
   "tags": [],
   "fit": 0.3,
   "dur": 15,
   "desc": "dài 170s",
   "params": {
    "file": "m_7514207784042678323.mp3",
    "from": 12,
    "bpm": null,
    "dropAt": null
   },
   "clip": "style/clips/music/7514207784042678323.mp4"
  },
  {
   "section": "music",
   "id": "7554743644029356048",
   "name": "Matcha latte",
   "tags": [],
   "fit": 0.3,
   "dur": 15,
   "desc": "dài 229s",
   "params": {
    "file": "m_7554743644029356048.mp3",
    "from": 12,
    "bpm": null,
    "dropAt": null
   },
   "clip": "style/clips/music/7554743644029356048.mp4"
  },
  {
   "section": "music",
   "id": "7377889064818591756",
   "name": "Positive Education",
   "tags": [],
   "fit": 0.3,
   "dur": 15,
   "desc": "dài 78s",
   "params": {
    "file": "m_7377889064818591756.mp3",
    "from": 9.33,
    "bpm": null,
    "dropAt": null
   },
   "clip": "style/clips/music/7377889064818591756.mp4"
  },
  {
   "section": "music",
   "id": "7242259135420008449",
   "name": "Sky Aesthetic",
   "tags": [],
   "fit": 0.3,
   "dur": 15,
   "desc": "dài 135s",
   "params": {
    "file": "m_7242259135420008449.mp3",
    "from": 12,
    "bpm": null,
    "dropAt": null
   },
   "clip": "style/clips/music/7242259135420008449.mp4"
  },
  {
   "section": "music",
   "id": "7576384523874977809",
   "name": "Soft Piano",
   "tags": [],
   "fit": 0.3,
   "dur": 15,
   "desc": "dài 195s",
   "params": {
    "file": "m_7576384523874977809.mp3",
    "from": 12,
    "bpm": null,
    "dropAt": null
   },
   "clip": "style/clips/music/7576384523874977809.mp4"
  },
  {
   "section": "music",
   "id": "7243639648799279105",
   "name": "Summer Time",
   "tags": [],
   "fit": 0.3,
   "dur": 15,
   "desc": "dài 134s",
   "params": {
    "file": "m_7243639648799279105.mp3",
    "from": 12,
    "bpm": null,
    "dropAt": null
   },
   "clip": "style/clips/music/7243639648799279105.mp4"
  },
  {
   "section": "music",
   "id": "7527868073207515178",
   "name": "Summertime Sadness（氛围版）",
   "tags": [],
   "fit": 0.3,
   "dur": 15,
   "desc": "dài 186s",
   "params": {
    "file": "m_7527868073207515178.mp3",
    "from": 12,
    "bpm": null,
    "dropAt": null
   },
   "clip": "style/clips/music/7527868073207515178.mp4"
  },
  {
   "section": "music",
   "id": "7448353279652300819",
   "name": "Travel Memories",
   "tags": [],
   "fit": 0.3,
   "dur": 15,
   "desc": "dài 130s",
   "params": {
    "file": "m_7448353279652300819.mp3",
    "from": 12,
    "bpm": null,
    "dropAt": null
   },
   "clip": "style/clips/music/7448353279652300819.mp4"
  },
  {
   "section": "music",
   "id": "6817431195425441793",
   "name": "chill / lofi / R & B.",
   "tags": [],
   "fit": 0.3,
   "dur": 15,
   "desc": "dài 150s",
   "params": {
    "file": "m_6817431195425441793.mp3",
    "from": 12,
    "bpm": null,
    "dropAt": null
   },
   "clip": "style/clips/music/6817431195425441793.mp4"
  },
  {
   "section": "music",
   "id": "7579700688919087120",
   "name": "ready to Go",
   "tags": [],
   "fit": 0.3,
   "dur": 15,
   "desc": "dài 185s",
   "params": {
    "file": "m_7579700688919087120.mp3",
    "from": 12,
    "bpm": null,
    "dropAt": null
   },
   "clip": "style/clips/music/7579700688919087120.mp4"
  },
  {
   "section": "music",
   "id": "7620066849955104784",
   "name": "Quantum Drift Field",
   "tags": [
    "tech",
    "ambient",
    "rejected"
   ],
   "fit": 0.2,
   "dur": 15,
   "desc": "dài 206s",
   "params": {
    "file": "m_7620066849955104784.mp3",
    "from": 12,
    "bpm": null,
    "dropAt": null
   },
   "clip": "style/clips/music/7620066849955104784.mp4"
  },
  {
   "section": "music",
   "id": "7546204308918716467",
   "name": "Dark Tech Vibe",
   "tags": [
    "tech",
    "dark",
    "heavy-bass"
   ],
   "fit": 0.15,
   "dur": 15,
   "desc": "96 BPM · dài 60s",
   "params": {
    "file": "m_7546204308918716467.mp3",
    "from": 7.19,
    "bpm": 95.5,
    "dropAt": null
   },
   "clip": "style/clips/music/7546204308918716467.mp4"
  },
  {
   "section": "music",
   "id": "mk_623",
   "name": "Deep Urban",
   "tags": [
    "Mixkit",
    "công nghệ",
    "house",
    "tech house"
   ],
   "fit": 0.7,
   "dur": 15,
   "desc": "124 BPM · dài 289s · Mixkit (công nghệ)",
   "params": {
    "file": "mk_623.mp3",
    "from": 10,
    "bpm": 124,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_623.mp4"
  },
  {
   "section": "music",
   "id": "mk_371",
   "name": "Cat Walk",
   "tags": [
    "Mixkit",
    "công nghệ",
    "edm",
    "house"
   ],
   "fit": 0.55,
   "dur": 15,
   "desc": "87 BPM · dài 124s · Mixkit (công nghệ)",
   "params": {
    "file": "mk_371.mp3",
    "from": 10,
    "bpm": 87,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_371.mp4"
  },
  {
   "section": "music",
   "id": "mk_1167",
   "name": "Close Up",
   "tags": [
    "Mixkit",
    "corporate music",
    "công nghệ",
    "rhythmic underscore"
   ],
   "fit": 0.55,
   "dur": 15,
   "desc": "105 BPM · dài 95s · Mixkit (công nghệ)",
   "params": {
    "file": "mk_1167.mp3",
    "from": 59,
    "bpm": 105,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_1167.mp4"
  },
  {
   "section": "music",
   "id": "mk_132",
   "name": "Hazy After Hours",
   "tags": [
    "Mixkit",
    "công nghệ",
    "electronica",
    "sexy"
   ],
   "fit": 0.55,
   "dur": 15,
   "desc": "120 BPM · dài 127s · Mixkit (công nghệ)",
   "params": {
    "file": "mk_132.mp3",
    "from": 70,
    "bpm": 120,
    "dropAt": null
   },
   "clip": "style/clips/music/mk_132.mp4"
  },
  {
   "section": "music",
   "id": "mk_744",
   "name": "House 02",
   "tags": [
    "Mixkit",
    "công nghệ",
    "deep house",
    "house"
   ],
   "fit": 0.55,
   "dur": 15,
   "desc": "122 BPM · dài 113s · Mixkit (công nghệ)",
   "params": {
    "file": "mk_744.mp3",
    "from": 15,
    "bpm": 122.5,
    "dropAt": null
   },
   "clip": "style/clips/music/mk_744.mp4"
  },
  {
   "section": "music",
   "id": "mk_729",
   "name": "Pop Track 03",
   "tags": [
    "Mixkit",
    "corporate music",
    "công nghệ",
    "electronic"
   ],
   "fit": 0.55,
   "dur": 15,
   "desc": "109 BPM · dài 97s · Mixkit (công nghệ)",
   "params": {
    "file": "mk_729.mp3",
    "from": 24,
    "bpm": 109,
    "dropAt": null
   },
   "clip": "style/clips/music/mk_729.mp4"
  },
  {
   "section": "music",
   "id": "mk_759",
   "name": "Romantic 05",
   "tags": [
    "Mixkit",
    "corporate music",
    "công nghệ",
    "underscore"
   ],
   "fit": 0.7,
   "dur": 15,
   "desc": "120 BPM · dài 112s · Mixkit (công nghệ)",
   "params": {
    "file": "mk_759.mp3",
    "from": 4,
    "bpm": 120,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_759.mp4"
  },
  {
   "section": "music",
   "id": "mk_134",
   "name": "Deep Techno Ambience",
   "tags": [
    "Mixkit",
    "công nghệ",
    "relaxed",
    "tech",
    "techno"
   ],
   "fit": 0.55,
   "dur": 15,
   "desc": "125 BPM · dài 123s · Mixkit (công nghệ)",
   "params": {
    "file": "mk_134.mp3",
    "from": 62,
    "bpm": 125,
    "dropAt": null
   },
   "clip": "style/clips/music/mk_134.mp4"
  },
  {
   "section": "music",
   "id": "mk_441",
   "name": "Meditation",
   "tags": [
    "Mixkit",
    "ambient",
    "atmospheric",
    "công nghệ"
   ],
   "fit": 0.8,
   "dur": 15,
   "desc": "120 BPM · dài 118s · Mixkit (công nghệ)",
   "params": {
    "file": "mk_441.mp3",
    "from": 33,
    "bpm": 120,
    "dropAt": null
   },
   "clip": "style/clips/music/mk_441.mp4"
  },
  {
   "section": "music",
   "id": "mk_471",
   "name": "Rising Forest",
   "tags": [
    "Mixkit",
    "doanh nghiệp",
    "edm",
    "house"
   ],
   "fit": 0.55,
   "dur": 15,
   "desc": "125 BPM · dài 99s · Mixkit (doanh nghiệp)",
   "params": {
    "file": "mk_471.mp3",
    "from": 41,
    "bpm": 125,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_471.mp4"
  },
  {
   "section": "music",
   "id": "mk_474",
   "name": "What About Action?",
   "tags": [
    "Mixkit",
    "dance-pop",
    "doanh nghiệp",
    "house"
   ],
   "fit": 0.7,
   "dur": 15,
   "desc": "121 BPM · dài 117s · Mixkit (doanh nghiệp)",
   "params": {
    "file": "mk_474.mp3",
    "from": 58,
    "bpm": 121,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_474.mp4"
  },
  {
   "section": "music",
   "id": "mk_480",
   "name": "Curiosity",
   "tags": [
    "Mixkit",
    "chillout",
    "corporate music",
    "doanh nghiệp"
   ],
   "fit": 0.55,
   "dur": 15,
   "desc": "80 BPM · dài 100s · Mixkit (doanh nghiệp)",
   "params": {
    "file": "mk_480.mp3",
    "from": 7,
    "bpm": 80,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_480.mp4"
  },
  {
   "section": "music",
   "id": "mk_33",
   "name": "Motivating Mornings",
   "tags": [
    "Mixkit",
    "corporate music",
    "doanh nghiệp",
    "propulsive"
   ],
   "fit": 0.7,
   "dur": 15,
   "desc": "122 BPM · dài 96s · Mixkit (doanh nghiệp)",
   "params": {
    "file": "mk_33.mp3",
    "from": 7,
    "bpm": 122,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_33.mp4"
  },
  {
   "section": "music",
   "id": "mk_834",
   "name": "It's Love",
   "tags": [
    "Mixkit",
    "corporate music",
    "doanh nghiệp",
    "electronica"
   ],
   "fit": 0.6,
   "dur": 15,
   "desc": "110 BPM · dài 97s · Mixkit (doanh nghiệp)",
   "params": {
    "file": "mk_834.mp3",
    "from": 1,
    "bpm": 109.5,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_834.mp4"
  },
  {
   "section": "music",
   "id": "mk_571",
   "name": "Voxscape",
   "tags": [
    "Mixkit",
    "ambient",
    "atmospheric",
    "doanh nghiệp"
   ],
   "fit": 0.6,
   "dur": 15,
   "desc": "109 BPM · dài 299s · Mixkit (doanh nghiệp)",
   "params": {
    "file": "mk_571.mp3",
    "from": 1,
    "bpm": 109,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_571.mp4"
  },
  {
   "section": "music",
   "id": "mk_440",
   "name": "Infinity",
   "tags": [
    "Mixkit",
    "corporate music",
    "doanh nghiệp",
    "electronic"
   ],
   "fit": 0.8,
   "dur": 15,
   "desc": "112 BPM · dài 103s · Mixkit (doanh nghiệp)",
   "params": {
    "file": "mk_440.mp3",
    "from": 55,
    "bpm": 111.5,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_440.mp4"
  },
  {
   "section": "music",
   "id": "mk_614",
   "name": "Silent Descent",
   "tags": [
    "Mixkit",
    "film score",
    "reflective",
    "Điện ảnh"
   ],
   "fit": 0.8,
   "dur": 15,
   "desc": "72 BPM · dài 160s · Mixkit (Điện ảnh)",
   "params": {
    "file": "mk_614.mp3",
    "from": 66,
    "bpm": 71.5,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_614.mp4"
  },
  {
   "section": "music",
   "id": "mk_671",
   "name": "Piano Horror",
   "tags": [
    "Mixkit",
    "drone music",
    "film score",
    "Điện ảnh"
   ],
   "fit": 0.4,
   "dur": 15,
   "desc": "140 BPM · dài 113s · Mixkit (Điện ảnh)",
   "params": {
    "file": "mk_671.mp3",
    "from": 62,
    "bpm": 139.5,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_671.mp4"
  },
  {
   "section": "music",
   "id": "mk_676",
   "name": "Epical Drums 01",
   "tags": [
    "Mixkit",
    "percussion trailer",
    "sound elements",
    "Điện ảnh"
   ],
   "fit": 0.55,
   "dur": 15,
   "desc": "73 BPM · dài 106s · Mixkit (Điện ảnh)",
   "params": {
    "file": "mk_676.mp3",
    "from": 46,
    "bpm": 73,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_676.mp4"
  },
  {
   "section": "music",
   "id": "mk_184",
   "name": "Vastness",
   "tags": [
    "Mixkit",
    "ambient",
    "electronica",
    "Điện ảnh"
   ],
   "fit": 0.55,
   "dur": 15,
   "desc": "79 BPM · dài 230s · Mixkit (Điện ảnh)",
   "params": {
    "file": "mk_184.mp3",
    "from": 133,
    "bpm": 79,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_184.mp4"
  },
  {
   "section": "music",
   "id": "mk_188",
   "name": "Echoes",
   "tags": [
    "Mixkit",
    "atmospheres",
    "drone music",
    "Điện ảnh"
   ],
   "fit": 0.6,
   "dur": 15,
   "desc": "88 BPM · dài 226s · Mixkit (Điện ảnh)",
   "params": {
    "file": "mk_188.mp3",
    "from": 89,
    "bpm": 88.2,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_188.mp4"
  },
  {
   "section": "music",
   "id": "mk_680",
   "name": "Epical Drums 05",
   "tags": [
    "Mixkit",
    "film score",
    "orchestral hybrid",
    "Điện ảnh"
   ],
   "fit": 0.7,
   "dur": 15,
   "desc": "75 BPM · dài 102s · Mixkit (Điện ảnh)",
   "params": {
    "file": "mk_680.mp3",
    "from": 60,
    "bpm": 75,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_680.mp4"
  },
  {
   "section": "music",
   "id": "mk_466",
   "name": "Games Worldbeat",
   "tags": [
    "Mixkit",
    "medieval",
    "world",
    "Điện ảnh"
   ],
   "fit": 0.8,
   "dur": 15,
   "desc": "116 BPM · dài 107s · Mixkit (Điện ảnh)",
   "params": {
    "file": "mk_466.mp3",
    "from": 84,
    "bpm": 115.5,
    "dropAt": null
   },
   "clip": "style/clips/music/mk_466.mp4"
  },
  {
   "section": "music",
   "id": "mk_127",
   "name": "Valley Sunset",
   "tags": [
    "Mixkit",
    "ambient",
    "atmospheric",
    "mysterious"
   ],
   "fit": 0.55,
   "dur": 15,
   "desc": "136 BPM · dài 134s · Mixkit (ambient)",
   "params": {
    "file": "mk_127.mp3",
    "from": 1,
    "bpm": 136.5,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_127.mp4"
  },
  {
   "section": "music",
   "id": "mk_292",
   "name": "Relax Beat",
   "tags": [
    "Mixkit",
    "ambient",
    "atmospheric",
    "meditative"
   ],
   "fit": 0.8,
   "dur": 15,
   "desc": "75 BPM · dài 108s · Mixkit (ambient)",
   "params": {
    "file": "mk_292.mp3",
    "from": 83,
    "bpm": 75,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_292.mp4"
  },
  {
   "section": "music",
   "id": "mk_588",
   "name": "Feedback Dreams",
   "tags": [
    "Mixkit",
    "ambient",
    "atmospheres",
    "mysterious"
   ],
   "fit": 0.7,
   "dur": 15,
   "desc": "90 BPM · dài 149s · Mixkit (ambient)",
   "params": {
    "file": "mk_588.mp3",
    "from": 55,
    "bpm": 89.5,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_588.mp4"
  },
  {
   "section": "music",
   "id": "mk_148",
   "name": "Forest Mist Whispers",
   "tags": [
    "Mixkit",
    "ambient",
    "atmospheric",
    "hopeful"
   ],
   "fit": 0.7,
   "dur": 15,
   "desc": "100 BPM · dài 151s · Mixkit (ambient)",
   "params": {
    "file": "mk_148.mp3",
    "from": 1,
    "bpm": 100,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_148.mp4"
  },
  {
   "section": "music",
   "id": "mk_749",
   "name": "Relaxation 05",
   "tags": [
    "Mixkit",
    "ambient",
    "atmospheric",
    "corporate music"
   ],
   "fit": 0.65,
   "dur": 15,
   "desc": "130 BPM · dài 118s · Mixkit (ambient)",
   "params": {
    "file": "mk_749.mp3",
    "from": 94,
    "bpm": 130.5,
    "dropAt": null
   },
   "clip": "style/clips/music/mk_749.mp4"
  },
  {
   "section": "music",
   "id": "mk_126",
   "name": "Trap Electro Vibes",
   "tags": [
    "Mixkit",
    "aggressive",
    "drum & bass",
    "điện tử"
   ],
   "fit": 0.7,
   "dur": 15,
   "desc": "111 BPM · dài 116s · Mixkit (điện tử)",
   "params": {
    "file": "mk_126.mp3",
    "from": 65,
    "bpm": 111,
    "dropAt": null
   },
   "clip": "style/clips/music/mk_126.mp4"
  },
  {
   "section": "music",
   "id": "mk_464",
   "name": "Sci-Fi Score",
   "tags": [
    "Mixkit",
    "corporate music",
    "mysterious",
    "điện tử"
   ],
   "fit": 0.7,
   "dur": 15,
   "desc": "73 BPM · dài 97s · Mixkit (điện tử)",
   "params": {
    "file": "mk_464.mp3",
    "from": 75,
    "bpm": 73.2,
    "dropAt": null
   },
   "clip": "style/clips/music/mk_464.mp4"
  },
  {
   "section": "music",
   "id": "mk_726",
   "name": "Uplifting Bass",
   "tags": [
    "Mixkit",
    "ambient",
    "atmospheric",
    "điện tử"
   ],
   "fit": 0.55,
   "dur": 15,
   "desc": "90 BPM · dài 96s · Mixkit (điện tử)",
   "params": {
    "file": "mk_726.mp3",
    "from": 10,
    "bpm": 89.5,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_726.mp4"
  },
  {
   "section": "music",
   "id": "mk_102",
   "name": "Stylz",
   "tags": [
    "Mixkit",
    "atmospheric",
    "corporate music",
    "điện tử"
   ],
   "fit": 0.7,
   "dur": 15,
   "desc": "81 BPM · dài 100s · Mixkit (điện tử)",
   "params": {
    "file": "mk_102.mp3",
    "from": 39,
    "bpm": 81,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_102.mp4"
  },
  {
   "section": "music",
   "id": "mk_570",
   "name": "Sonor #2",
   "tags": [
    "Mixkit",
    "ambient",
    "atmospheric",
    "điện tử"
   ],
   "fit": 0.8,
   "dur": 15,
   "desc": "122 BPM · dài 262s · Mixkit (điện tử)",
   "params": {
    "file": "mk_570.mp3",
    "from": 111,
    "bpm": 122.5,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_570.mp4"
  },
  {
   "section": "music",
   "id": "mk_136",
   "name": "Infected Mushroom Vibes",
   "tags": [
    "Mixkit",
    "dramatic",
    "edm",
    "điện tử"
   ],
   "fit": 0.55,
   "dur": 15,
   "desc": "73 BPM · dài 90s · Mixkit (điện tử)",
   "params": {
    "file": "mk_136.mp3",
    "from": 28,
    "bpm": 73,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_136.mp4"
  },
  {
   "section": "music",
   "id": "mk_443",
   "name": "Serene View",
   "tags": [
    "Mixkit",
    "atmospheric",
    "chill",
    "relaxed"
   ],
   "fit": 0.7,
   "dur": 15,
   "desc": "74 BPM · dài 114s · Mixkit (chill)",
   "params": {
    "file": "mk_443.mp3",
    "from": 17,
    "bpm": 74,
    "dropAt": null
   },
   "clip": "style/clips/music/mk_443.mp4"
  },
  {
   "section": "music",
   "id": "mk_695",
   "name": "Pop 05",
   "tags": [
    "Mixkit",
    "chill",
    "lounge",
    "sensual"
   ],
   "fit": 0.8,
   "dur": 15,
   "desc": "95 BPM · dài 154s · Mixkit (chill)",
   "params": {
    "file": "mk_695.mp3",
    "from": 106,
    "bpm": 95,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_695.mp4"
  },
  {
   "section": "music",
   "id": "mk_282",
   "name": "Sweet September",
   "tags": [
    "Mixkit",
    "chill",
    "hip hop",
    "relaxed"
   ],
   "fit": 0.55,
   "dur": 15,
   "desc": "102 BPM · dài 99s · Mixkit (chill)",
   "params": {
    "file": "mk_282.mp3",
    "from": 70,
    "bpm": 101.5,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_282.mp4"
  },
  {
   "section": "music",
   "id": "mk_135",
   "name": "Sleepy Cat",
   "tags": [
    "Mixkit",
    "atmospheric",
    "chill",
    "downtempo"
   ],
   "fit": 0.4,
   "dur": 15,
   "desc": "135 BPM · dài 119s · Mixkit (chill)",
   "params": {
    "file": "mk_135.mp3",
    "from": 83,
    "bpm": 135,
    "dropAt": null
   },
   "clip": "style/clips/music/mk_135.mp4"
  },
  {
   "section": "music",
   "id": "mk_475",
   "name": "Majestic",
   "tags": [
    "Mixkit",
    "chill",
    "lounge",
    "sensual"
   ],
   "fit": 0.55,
   "dur": 15,
   "desc": "84 BPM · dài 109s · Mixkit (chill)",
   "params": {
    "file": "mk_475.mp3",
    "from": 75,
    "bpm": 84.5,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_475.mp4"
  },
  {
   "section": "music",
   "id": "mk_105",
   "name": "See Line Funk",
   "tags": [
    "Mixkit",
    "chill",
    "lounge",
    "sensual"
   ],
   "fit": 0.55,
   "dur": 15,
   "desc": "100 BPM · dài 133s · Mixkit (chill)",
   "params": {
    "file": "mk_105.mp3",
    "from": 96,
    "bpm": 100,
    "dropAt": null
   },
   "clip": "style/clips/music/mk_105.mp4"
  },
  {
   "section": "music",
   "id": "mk_130",
   "name": "Tech House vibes",
   "tags": [
    "Mixkit",
    "electronica",
    "sexy",
    "tech",
    "thời trang"
   ],
   "fit": 0.55,
   "dur": 15,
   "desc": "122 BPM · dài 102s · Mixkit (thời trang)",
   "params": {
    "file": "mk_130.mp3",
    "from": 62,
    "bpm": 122.5,
    "dropAt": null
   },
   "clip": "style/clips/music/mk_130.mp4"
  },
  {
   "section": "music",
   "id": "mk_872",
   "name": "Gimme that Groove!",
   "tags": [
    "Mixkit",
    "funk",
    "insistent",
    "thời trang"
   ],
   "fit": 0.55,
   "dur": 15,
   "desc": "75 BPM · dài 88s · Mixkit (thời trang)",
   "params": {
    "file": "mk_872.mp3",
    "from": 48,
    "bpm": 75,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_872.mp4"
  },
  {
   "section": "music",
   "id": "mk_288",
   "name": "One More Dance",
   "tags": [
    "Mixkit",
    "dance-pop",
    "pop",
    "thời trang"
   ],
   "fit": 0.8,
   "dur": 15,
   "desc": "73 BPM · dài 100s · Mixkit (thời trang)",
   "params": {
    "file": "mk_288.mp3",
    "from": 47,
    "bpm": 73.2,
    "dropAt": null
   },
   "clip": "style/clips/music/mk_288.mp4"
  },
  {
   "section": "music",
   "id": "mk_1210",
   "name": "Can't Get You Off My Mind",
   "tags": [
    "Mixkit",
    "edm",
    "future bass",
    "thời trang"
   ],
   "fit": 0.55,
   "dur": 15,
   "desc": "75 BPM · dài 91s · Mixkit (thời trang)",
   "params": {
    "file": "mk_1210.mp3",
    "from": 20,
    "bpm": 75,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_1210.mp4"
  },
  {
   "section": "music",
   "id": "mk_1001",
   "name": "I Do!",
   "tags": [
    "Mixkit",
    "edm",
    "house",
    "thời trang"
   ],
   "fit": 0.55,
   "dur": 15,
   "desc": "128 BPM · dài 128s · Mixkit (thời trang)",
   "params": {
    "file": "mk_1001.mp3",
    "from": 96,
    "bpm": 127.5,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_1001.mp4"
  },
  {
   "section": "music",
   "id": "mk_250",
   "name": "Island Beat",
   "tags": [
    "Mixkit",
    "contemporary r&b",
    "pop",
    "thời trang"
   ],
   "fit": 0.3,
   "dur": 15,
   "desc": "140 BPM · dài 102s · Mixkit (thời trang)",
   "params": {
    "file": "mk_250.mp3",
    "from": 4,
    "bpm": 139.5,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_250.mp4"
  },
  {
   "section": "music",
   "id": "mk_1140",
   "name": "Funkee Monkeee",
   "tags": [
    "Mixkit",
    "disco",
    "funk",
    "thời trang"
   ],
   "fit": 0.7,
   "dur": 15,
   "desc": "120 BPM · dài 98s · Mixkit (thời trang)",
   "params": {
    "file": "mk_1140.mp3",
    "from": 3,
    "bpm": 120,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_1140.mp4"
  },
  {
   "section": "music",
   "id": "mk_1183",
   "name": "Karma",
   "tags": [
    "Mixkit",
    "dance-pop",
    "edm",
    "thời trang"
   ],
   "fit": 0.4,
   "dur": 15,
   "desc": "128 BPM · dài 135s · Mixkit (thời trang)",
   "params": {
    "file": "mk_1183.mp3",
    "from": 105,
    "bpm": 127.5,
    "dropAt": null
   },
   "clip": "style/clips/music/mk_1183.mp4"
  },
  {
   "section": "music",
   "id": "mk_124",
   "name": "Techno Fest Vibes",
   "tags": [
    "Mixkit",
    "edm",
    "house",
    "tech",
    "thời trang"
   ],
   "fit": 0.55,
   "dur": 15,
   "desc": "125 BPM · dài 134s · Mixkit (thời trang)",
   "params": {
    "file": "mk_124.mp3",
    "from": 93,
    "bpm": 125,
    "dropAt": null
   },
   "clip": "style/clips/music/mk_124.mp4"
  },
  {
   "section": "music",
   "id": "mk_1000",
   "name": "I Can Hear Your Heartbeat",
   "tags": [
    "Mixkit",
    "indie pop",
    "pop",
    "thời trang"
   ],
   "fit": 0.7,
   "dur": 15,
   "desc": "125 BPM · dài 110s · Mixkit (thời trang)",
   "params": {
    "file": "mk_1000.mp3",
    "from": 37,
    "bpm": 125,
    "dropAt": null
   },
   "clip": "style/clips/music/mk_1000.mp4"
  },
  {
   "section": "music",
   "id": "mk_51",
   "name": "Sports Highlights",
   "tags": [
    "Mixkit",
    "hard rock",
    "rock",
    "thể thao"
   ],
   "fit": 0.8,
   "dur": 15,
   "desc": "125 BPM · dài 96s · Mixkit (thể thao)",
   "params": {
    "file": "mk_51.mp3",
    "from": 73,
    "bpm": 125,
    "dropAt": null
   },
   "clip": "style/clips/music/mk_51.mp4"
  },
  {
   "section": "music",
   "id": "mk_989",
   "name": "Dirty Thinkin'",
   "tags": [
    "Mixkit",
    "funk",
    "jazz funk",
    "thể thao"
   ],
   "fit": 0.7,
   "dur": 15,
   "desc": "80 BPM · dài 89s · Mixkit (thể thao)",
   "params": {
    "file": "mk_989.mp3",
    "from": 21,
    "bpm": 80,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_989.mp4"
  },
  {
   "section": "music",
   "id": "mk_1091",
   "name": "Carry On",
   "tags": [
    "Mixkit",
    "classic rock",
    "rock",
    "thể thao"
   ],
   "fit": 0.8,
   "dur": 15,
   "desc": "96 BPM · dài 95s · Mixkit (thể thao)",
   "params": {
    "file": "mk_1091.mp3",
    "from": 53,
    "bpm": 96.5,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_1091.mp4"
  },
  {
   "section": "music",
   "id": "mk_1068",
   "name": "K.O.",
   "tags": [
    "Mixkit",
    "driving",
    "rock",
    "thể thao"
   ],
   "fit": 0.7,
   "dur": 15,
   "desc": "120 BPM · dài 101s · Mixkit (thể thao)",
   "params": {
    "file": "mk_1068.mp3",
    "from": 53,
    "bpm": 120,
    "dropAt": null
   },
   "clip": "style/clips/music/mk_1068.mp4"
  },
  {
   "section": "music",
   "id": "mk_706",
   "name": "Games Music",
   "tags": [
    "Mixkit",
    "breakbeat",
    "thể thao",
    "trailer music"
   ],
   "fit": 0.55,
   "dur": 15,
   "desc": "70 BPM · dài 118s · Mixkit (thể thao)",
   "params": {
    "file": "mk_706.mp3",
    "from": 82,
    "bpm": 70,
    "dropAt": null
   },
   "clip": "style/clips/music/mk_706.mp4"
  },
  {
   "section": "music",
   "id": "mk_162",
   "name": "Minimal Techno 01",
   "tags": [
    "Mixkit",
    "minimal",
    "tech",
    "tech house",
    "techno",
    "thể thao"
   ],
   "fit": 0.4,
   "dur": 15,
   "desc": "128 BPM · dài 124s · Mixkit (thể thao)",
   "params": {
    "file": "mk_162.mp3",
    "from": 22,
    "bpm": 127.5,
    "dropAt": null
   },
   "clip": "style/clips/music/mk_162.mp4"
  },
  {
   "section": "music",
   "id": "mk_158",
   "name": "Happy Times",
   "tags": [
    "Mixkit",
    "indie pop",
    "pop",
    "thể thao"
   ],
   "fit": 0.7,
   "dur": 15,
   "desc": "120 BPM · dài 100s · Mixkit (thể thao)",
   "params": {
    "file": "mk_158.mp3",
    "from": 50,
    "bpm": 120,
    "dropAt": null
   },
   "clip": "style/clips/music/mk_158.mp4"
  },
  {
   "section": "music",
   "id": "mk_1077",
   "name": "Sounds Good",
   "tags": [
    "Mixkit",
    "funk",
    "funk rock",
    "thể thao"
   ],
   "fit": 0.7,
   "dur": 15,
   "desc": "120 BPM · dài 96s · Mixkit (thể thao)",
   "params": {
    "file": "mk_1077.mp3",
    "from": 19,
    "bpm": 120,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_1077.mp4"
  },
  {
   "section": "music",
   "id": "mk_32",
   "name": "Driving Ambition",
   "tags": [
    "Mixkit",
    "film score",
    "truyền cảm hứng",
    "uplifting"
   ],
   "fit": 0.8,
   "dur": 15,
   "desc": "100 BPM · dài 102s · Mixkit (truyền cảm hứng)",
   "params": {
    "file": "mk_32.mp3",
    "from": 33,
    "bpm": 100,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_32.mp4"
  },
  {
   "section": "music",
   "id": "mk_738",
   "name": "Hip Hop 02",
   "tags": [
    "Mixkit",
    "contemporary r&b",
    "hip hop",
    "truyền cảm hứng"
   ],
   "fit": 0.8,
   "dur": 15,
   "desc": "97 BPM · dài 115s · Mixkit (truyền cảm hứng)",
   "params": {
    "file": "mk_738.mp3",
    "from": 79,
    "bpm": 97,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_738.mp4"
  },
  {
   "section": "music",
   "id": "mk_34",
   "name": "Raising Me Higher",
   "tags": [
    "Mixkit",
    "corporate music",
    "relaxed",
    "truyền cảm hứng"
   ],
   "fit": 0.7,
   "dur": 15,
   "desc": "109 BPM · dài 98s · Mixkit (truyền cảm hứng)",
   "params": {
    "file": "mk_34.mp3",
    "from": 76,
    "bpm": 109,
    "dropAt": null
   },
   "clip": "style/clips/music/mk_34.mp4"
  },
  {
   "section": "music",
   "id": "mk_897",
   "name": "A Very Happy Christmas",
   "tags": [
    "Mixkit",
    "children",
    "folk pop",
    "truyền cảm hứng"
   ],
   "fit": 0.7,
   "dur": 15,
   "desc": "76 BPM · dài 130s · Mixkit (truyền cảm hứng)",
   "params": {
    "file": "mk_897.mp3",
    "from": 78,
    "bpm": 75.5,
    "dropAt": null
   },
   "clip": "style/clips/music/mk_897.mp4"
  },
  {
   "section": "music",
   "id": "mk_5",
   "name": "Feeling Happy",
   "tags": [
    "Mixkit",
    "children",
    "pop",
    "truyền cảm hứng"
   ],
   "fit": 0.8,
   "dur": 15,
   "desc": "80 BPM · dài 148s · Mixkit (truyền cảm hứng)",
   "params": {
    "file": "mk_5.mp3",
    "from": 117,
    "bpm": 80,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_5.mp4"
  },
  {
   "section": "music",
   "id": "mk_31",
   "name": "Dreaming Big",
   "tags": [
    "Mixkit",
    "film score",
    "truyền cảm hứng",
    "uplifting"
   ],
   "fit": 0.55,
   "dur": 15,
   "desc": "135 BPM · dài 110s · Mixkit (truyền cảm hứng)",
   "params": {
    "file": "mk_31.mp3",
    "from": 73,
    "bpm": 135,
    "dropAt": null
   },
   "clip": "style/clips/music/mk_31.mp4"
  },
  {
   "section": "music",
   "id": "mk_801",
   "name": "Happy Home",
   "tags": [
    "Mixkit",
    "happy",
    "pop",
    "truyền cảm hứng"
   ],
   "fit": 0.45,
   "dur": 15,
   "desc": "140 BPM · dài 110s · Mixkit (truyền cảm hứng)",
   "params": {
    "file": "mk_801.mp3",
    "from": 90,
    "bpm": 139.5,
    "dropAt": null
   },
   "clip": "style/clips/music/mk_801.mp4"
  },
  {
   "section": "music",
   "id": "mk_2",
   "name": "Comical",
   "tags": [
    "Mixkit",
    "children",
    "humorous",
    "truyền cảm hứng"
   ],
   "fit": 0.65,
   "dur": 15,
   "desc": "140 BPM · dài 114s · Mixkit (truyền cảm hứng)",
   "params": {
    "file": "mk_2.mp3",
    "from": 91,
    "bpm": 139.5,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_2.mp4"
  },
  {
   "section": "music",
   "id": "mk_839",
   "name": "Tears of Joy",
   "tags": [
    "Mixkit",
    "du lịch",
    "folk pop",
    "happy"
   ],
   "fit": 0.7,
   "dur": 15,
   "desc": "125 BPM · dài 140s · Mixkit (du lịch)",
   "params": {
    "file": "mk_839.mp3",
    "from": 115,
    "bpm": 125,
    "dropAt": null
   },
   "clip": "style/clips/music/mk_839.mp4"
  },
  {
   "section": "music",
   "id": "mk_400",
   "name": "C.B.P.D",
   "tags": [
    "Mixkit",
    "du lịch",
    "hip hop",
    "trap"
   ],
   "fit": 0.55,
   "dur": 15,
   "desc": "97 BPM · dài 99s · Mixkit (du lịch)",
   "params": {
    "file": "mk_400.mp3",
    "from": 8,
    "bpm": 97,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_400.mp4"
  },
  {
   "section": "music",
   "id": "mk_963",
   "name": "Just Keep Walking",
   "tags": [
    "Mixkit",
    "carefree",
    "du lịch",
    "indie pop"
   ],
   "fit": 0.65,
   "dur": 15,
   "desc": "128 BPM · dài 125s · Mixkit (du lịch)",
   "params": {
    "file": "mk_963.mp3",
    "from": 101,
    "bpm": 127.5,
    "dropAt": null
   },
   "clip": "style/clips/music/mk_963.mp4"
  },
  {
   "section": "music",
   "id": "mk_970",
   "name": "Night Sky Hip Hop",
   "tags": [
    "Mixkit",
    "du lịch",
    "pop",
    "relaxed"
   ],
   "fit": 0.7,
   "dur": 15,
   "desc": "120 BPM · dài 257s · Mixkit (du lịch)",
   "params": {
    "file": "mk_970.mp3",
    "from": 196,
    "bpm": 120,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_970.mp4"
  },
  {
   "section": "music",
   "id": "mk_339",
   "name": "Villa Penthouse",
   "tags": [
    "Mixkit",
    "du lịch",
    "hypnotic",
    "reggaeton"
   ],
   "fit": 0.55,
   "dur": 15,
   "desc": "140 BPM · dài 103s · Mixkit (du lịch)",
   "params": {
    "file": "mk_339.mp3",
    "from": 13,
    "bpm": 139.5,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_339.mp4"
  },
  {
   "section": "music",
   "id": "mk_13",
   "name": "Summer Fun",
   "tags": [
    "Mixkit",
    "du lịch",
    "folk pop",
    "relaxed"
   ],
   "fit": 0.7,
   "dur": 15,
   "desc": "114 BPM · dài 139s · Mixkit (du lịch)",
   "params": {
    "file": "mk_13.mp3",
    "from": 115,
    "bpm": 113.5,
    "dropAt": null
   },
   "clip": "style/clips/music/mk_13.mp4"
  },
  {
   "section": "music",
   "id": "mk_607",
   "name": "Forest Walk",
   "tags": [
    "Mixkit",
    "ambient",
    "du lịch",
    "electronica"
   ],
   "fit": 0.45,
   "dur": 15,
   "desc": "130 BPM · dài 174s · Mixkit (du lịch)",
   "params": {
    "file": "mk_607.mp3",
    "from": 11,
    "bpm": 130.5,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_607.mp4"
  },
  {
   "section": "music",
   "id": "mk_3",
   "name": "Dance with Me",
   "tags": [
    "Mixkit",
    "children",
    "du lịch",
    "folk pop"
   ],
   "fit": 0.8,
   "dur": 15,
   "desc": "86 BPM · dài 142s · Mixkit (du lịch)",
   "params": {
    "file": "mk_3.mp3",
    "from": 11,
    "bpm": 85.8,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_3.mp4"
  },
  {
   "section": "music",
   "id": "mk_1072",
   "name": "Owies Ukulele",
   "tags": [
    "Mixkit",
    "children",
    "folk pop",
    "mùa hè"
   ],
   "fit": 0.8,
   "dur": 15,
   "desc": "75 BPM · dài 159s · Mixkit (mùa hè)",
   "params": {
    "file": "mk_1072.mp3",
    "from": 63,
    "bpm": 75,
    "dropAt": null
   },
   "clip": "style/clips/music/mk_1072.mp4"
  },
  {
   "section": "music",
   "id": "mk_621",
   "name": "BRIDGE N° 98",
   "tags": [
    "Mixkit",
    "children",
    "folk pop",
    "mùa hè"
   ],
   "fit": 0.7,
   "dur": 15,
   "desc": "98 BPM · dài 146s · Mixkit (mùa hè)",
   "params": {
    "file": "mk_621.mp3",
    "from": 5,
    "bpm": 98.5,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_621.mp4"
  },
  {
   "section": "music",
   "id": "mk_200",
   "name": "Oh Lord",
   "tags": [
    "Mixkit",
    "dance-pop",
    "mùa hè",
    "pop"
   ],
   "fit": 0.7,
   "dur": 15,
   "desc": "114 BPM · dài 143s · Mixkit (mùa hè)",
   "params": {
    "file": "mk_200.mp3",
    "from": 53,
    "bpm": 113.5,
    "dropAt": null
   },
   "clip": "style/clips/music/mk_200.mp4"
  },
  {
   "section": "music",
   "id": "mk_12",
   "name": "Playground Fun",
   "tags": [
    "Mixkit",
    "children",
    "contemporary folk",
    "mùa hè"
   ],
   "fit": 0.65,
   "dur": 15,
   "desc": "130 BPM · dài 182s · Mixkit (mùa hè)",
   "params": {
    "file": "mk_12.mp3",
    "from": 91,
    "bpm": 130.5,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_12.mp4"
  },
  {
   "section": "music",
   "id": "mk_181",
   "name": "Pop",
   "tags": [
    "Mixkit",
    "edm",
    "house",
    "mùa hè"
   ],
   "fit": 0.8,
   "dur": 15,
   "desc": "81 BPM · dài 265s · Mixkit (mùa hè)",
   "params": {
    "file": "mk_181.mp3",
    "from": 127,
    "bpm": 81.2,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_181.mp4"
  },
  {
   "section": "music",
   "id": "mk_529",
   "name": "Walking in the Park",
   "tags": [
    "Mixkit",
    "carefree",
    "folk pop",
    "mùa hè"
   ],
   "fit": 0.8,
   "dur": 15,
   "desc": "86 BPM · dài 95s · Mixkit (mùa hè)",
   "params": {
    "file": "mk_529.mp3",
    "from": 56,
    "bpm": 85.8,
    "dropAt": null
   },
   "clip": "style/clips/music/mk_529.mp4"
  },
  {
   "section": "music",
   "id": "mk_281",
   "name": "Complicated",
   "tags": [
    "Mixkit",
    "hip-hop",
    "serious",
    "trap"
   ],
   "fit": 0.55,
   "dur": 15,
   "desc": "105 BPM · dài 109s · Mixkit (hip-hop)",
   "params": {
    "file": "mk_281.mp3",
    "from": 19,
    "bpm": 105,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_281.mp4"
  },
  {
   "section": "music",
   "id": "mk_262",
   "name": "Praise the Lord",
   "tags": [
    "Mixkit",
    "disturbing",
    "hip-hop",
    "trap"
   ],
   "fit": 0.55,
   "dur": 15,
   "desc": "140 BPM · dài 99s · Mixkit (hip-hop)",
   "params": {
    "file": "mk_262.mp3",
    "from": 49,
    "bpm": 139.5,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_262.mp4"
  },
  {
   "section": "music",
   "id": "mk_369",
   "name": "Need for speed",
   "tags": [
    "Mixkit",
    "hip-hop",
    "serious",
    "trap"
   ],
   "fit": 0.7,
   "dur": 15,
   "desc": "94 BPM · dài 98s · Mixkit (hip-hop)",
   "params": {
    "file": "mk_369.mp3",
    "from": 8,
    "bpm": 93.5,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_369.mp4"
  },
  {
   "section": "music",
   "id": "mk_267",
   "name": "Trap Hamza",
   "tags": [
    "Mixkit",
    "hip-hop",
    "relaxed",
    "trap"
   ],
   "fit": 0.55,
   "dur": 15,
   "desc": "110 BPM · dài 105s · Mixkit (hip-hop)",
   "params": {
    "file": "mk_267.mp3",
    "from": 47,
    "bpm": 109.5,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_267.mp4"
  },
  {
   "section": "music",
   "id": "mk_349",
   "name": "Basketball Training",
   "tags": [
    "Mixkit",
    "confident",
    "hip-hop",
    "pop"
   ],
   "fit": 0.8,
   "dur": 15,
   "desc": "120 BPM · dài 112s · Mixkit (hip-hop)",
   "params": {
    "file": "mk_349.mp3",
    "from": 53,
    "bpm": 120,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_349.mp4"
  },
  {
   "section": "music",
   "id": "mk_403",
   "name": "G Eazy NBA type",
   "tags": [
    "Mixkit",
    "disturbing",
    "hip-hop",
    "trap"
   ],
   "fit": 0.55,
   "dur": 15,
   "desc": "87 BPM · dài 104s · Mixkit (hip-hop)",
   "params": {
    "file": "mk_403.mp3",
    "from": 10,
    "bpm": 87,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_403.mp4"
  },
  {
   "section": "music",
   "id": "mk_364",
   "name": "Waka Floka Type",
   "tags": [
    "Mixkit",
    "hip-hop",
    "mysterious",
    "trap"
   ],
   "fit": 0.55,
   "dur": 15,
   "desc": "87 BPM · dài 103s · Mixkit (hip-hop)",
   "params": {
    "file": "mk_364.mp3",
    "from": 9,
    "bpm": 87,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_364.mp4"
  },
  {
   "section": "music",
   "id": "mk_318",
   "name": "Thunder",
   "tags": [
    "Mixkit",
    "disturbing",
    "hip-hop",
    "trap"
   ],
   "fit": 0.55,
   "dur": 15,
   "desc": "95 BPM · dài 101s · Mixkit (hip-hop)",
   "params": {
    "file": "mk_318.mp3",
    "from": 15,
    "bpm": 95,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_318.mp4"
  },
  {
   "section": "music",
   "id": "mk_1147",
   "name": "Midnight Funk",
   "tags": [
    "Mixkit",
    "Pop",
    "funk",
    "motivating"
   ],
   "fit": 0.7,
   "dur": 15,
   "desc": "79 BPM · dài 107s · Mixkit (Pop)",
   "params": {
    "file": "mk_1147.mp3",
    "from": 12,
    "bpm": 79,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_1147.mp4"
  },
  {
   "section": "music",
   "id": "mk_837",
   "name": "Life is a Dream",
   "tags": [
    "Mixkit",
    "Pop",
    "disco",
    "relaxed"
   ],
   "fit": 0.7,
   "dur": 15,
   "desc": "120 BPM · dài 99s · Mixkit (Pop)",
   "params": {
    "file": "mk_837.mp3",
    "from": 3,
    "bpm": 120,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_837.mp4"
  },
  {
   "section": "music",
   "id": "mk_935",
   "name": "Disco Ain't Old School",
   "tags": [
    "Mixkit",
    "Pop",
    "confident",
    "disco"
   ],
   "fit": 0.8,
   "dur": 15,
   "desc": "125 BPM · dài 98s · Mixkit (Pop)",
   "params": {
    "file": "mk_935.mp3",
    "from": 14,
    "bpm": 125,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_935.mp4"
  },
  {
   "section": "music",
   "id": "mk_350",
   "name": "Follow Me Home",
   "tags": [
    "Mixkit",
    "Pop",
    "confident",
    "uplifting"
   ],
   "fit": 0.7,
   "dur": 15,
   "desc": "122 BPM · dài 74s · Mixkit (Pop)",
   "params": {
    "file": "mk_350.mp3",
    "from": 43,
    "bpm": 122.5,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_350.mp4"
  },
  {
   "section": "music",
   "id": "mk_821",
   "name": "At the Playhouse",
   "tags": [
    "Mixkit",
    "Pop",
    "carefree",
    "happy"
   ],
   "fit": 0.55,
   "dur": 15,
   "desc": "74 BPM · dài 91s · Mixkit (Pop)",
   "params": {
    "file": "mk_821.mp3",
    "from": 8,
    "bpm": 74,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_821.mp4"
  },
  {
   "section": "music",
   "id": "mk_851",
   "name": "Me and You",
   "tags": [
    "Mixkit",
    "Pop",
    "driving",
    "rock"
   ],
   "fit": 0.55,
   "dur": 15,
   "desc": "128 BPM · dài 158s · Mixkit (Pop)",
   "params": {
    "file": "mk_851.mp3",
    "from": 135,
    "bpm": 127.5,
    "dropAt": null
   },
   "clip": "style/clips/music/mk_851.mp4"
  },
  {
   "section": "music",
   "id": "mk_1131",
   "name": "Bopper from Memphis",
   "tags": [
    "Mixkit",
    "Pop",
    "corporate music",
    "powerful"
   ],
   "fit": 0.55,
   "dur": 15,
   "desc": "110 BPM · dài 111s · Mixkit (Pop)",
   "params": {
    "file": "mk_1131.mp3",
    "from": 69,
    "bpm": 109.5,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_1131.mp4"
  },
  {
   "section": "music",
   "id": "mk_1087",
   "name": "A Special Feeling",
   "tags": [
    "Mixkit",
    "Pop",
    "indie pop",
    "relaxed"
   ],
   "fit": 0.8,
   "dur": 15,
   "desc": "100 BPM · dài 100s · Mixkit (Pop)",
   "params": {
    "file": "mk_1087.mp3",
    "from": 81,
    "bpm": 100,
    "dropAt": null
   },
   "clip": "style/clips/music/mk_1087.mp4"
  },
  {
   "section": "music",
   "id": "mk_1141",
   "name": "Funky Triplets",
   "tags": [
    "Mixkit",
    "contemporary r&b",
    "funk",
    "relaxed"
   ],
   "fit": 0.7,
   "dur": 15,
   "desc": "100 BPM · dài 108s · Mixkit (funk)",
   "params": {
    "file": "mk_1141.mp3",
    "from": 77,
    "bpm": 100,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_1141.mp4"
  },
  {
   "section": "music",
   "id": "mk_849",
   "name": "Light it Up Boy",
   "tags": [
    "Mixkit",
    "funk",
    "jazz funk",
    "lively"
   ],
   "fit": 0.7,
   "dur": 15,
   "desc": "79 BPM · dài 94s · Mixkit (funk)",
   "params": {
    "file": "mk_849.mp3",
    "from": 56,
    "bpm": 79,
    "dropAt": null
   },
   "clip": "style/clips/music/mk_849.mp4"
  },
  {
   "section": "music",
   "id": "mk_868",
   "name": "Dry Gin",
   "tags": [
    "Mixkit",
    "acid jazz",
    "funk",
    "relaxed"
   ],
   "fit": 0.7,
   "dur": 15,
   "desc": "120 BPM · dài 108s · Mixkit (funk)",
   "params": {
    "file": "mk_868.mp3",
    "from": 10,
    "bpm": 120,
    "dropAt": null
   },
   "clip": "style/clips/music/mk_868.mp4"
  },
  {
   "section": "music",
   "id": "mk_635",
   "name": "Adone",
   "tags": [
    "Mixkit",
    "funk",
    "lighthearted",
    "positive"
   ],
   "fit": 0.55,
   "dur": 15,
   "desc": "116 BPM · dài 182s · Mixkit (funk)",
   "params": {
    "file": "mk_635.mp3",
    "from": 49,
    "bpm": 115.5,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_635.mp4"
  },
  {
   "section": "music",
   "id": "mk_860",
   "name": "Year 2001",
   "tags": [
    "Mixkit",
    "energetic",
    "funk",
    "funk rock"
   ],
   "fit": 0.8,
   "dur": 15,
   "desc": "120 BPM · dài 111s · Mixkit (funk)",
   "params": {
    "file": "mk_860.mp3",
    "from": 56,
    "bpm": 120,
    "dropAt": null
   },
   "clip": "style/clips/music/mk_860.mp4"
  },
  {
   "section": "music",
   "id": "mk_787",
   "name": "Love",
   "tags": [
    "Mixkit",
    "funk",
    "jazz funk",
    "positive"
   ],
   "fit": 0.7,
   "dur": 15,
   "desc": "100 BPM · dài 80s · Mixkit (funk)",
   "params": {
    "file": "mk_787.mp3",
    "from": 4,
    "bpm": 100,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_787.mp4"
  },
  {
   "section": "music",
   "id": "mk_113",
   "name": "House Fest",
   "tags": [
    "Mixkit",
    "edm",
    "house",
    "powerful"
   ],
   "fit": 0.55,
   "dur": 15,
   "desc": "124 BPM · dài 136s · Mixkit (house)",
   "params": {
    "file": "mk_113.mp3",
    "from": 47,
    "bpm": 124,
    "dropAt": null
   },
   "clip": "style/clips/music/mk_113.mp4"
  },
  {
   "section": "music",
   "id": "mk_180",
   "name": "Gear",
   "tags": [
    "Mixkit",
    "driving",
    "edm",
    "house"
   ],
   "fit": 0.4,
   "dur": 15,
   "desc": "128 BPM · dài 246s · Mixkit (house)",
   "params": {
    "file": "mk_180.mp3",
    "from": 161,
    "bpm": 127.5,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_180.mp4"
  },
  {
   "section": "music",
   "id": "mk_199",
   "name": "Loner",
   "tags": [
    "Mixkit",
    "edm",
    "house",
    "powerful"
   ],
   "fit": 0.55,
   "dur": 15,
   "desc": "94 BPM · dài 105s · Mixkit (house)",
   "params": {
    "file": "mk_199.mp3",
    "from": 50,
    "bpm": 94,
    "dropAt": null
   },
   "clip": "style/clips/music/mk_199.mp4"
  },
  {
   "section": "music",
   "id": "mk_628",
   "name": "Summer Dream",
   "tags": [
    "Mixkit",
    "edm",
    "house",
    "propulsive"
   ],
   "fit": 0.55,
   "dur": 15,
   "desc": "77 BPM · dài 176s · Mixkit (house)",
   "params": {
    "file": "mk_628.mp3",
    "from": 134,
    "bpm": 77,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_628.mp4"
  },
  {
   "section": "music",
   "id": "mk_836",
   "name": "Let's Move",
   "tags": [
    "Mixkit",
    "driving",
    "edm",
    "house"
   ],
   "fit": 0.55,
   "dur": 15,
   "desc": "120 BPM · dài 101s · Mixkit (house)",
   "params": {
    "file": "mk_836.mp3",
    "from": 11,
    "bpm": 120,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_836.mp4"
  },
  {
   "section": "music",
   "id": "mk_129",
   "name": "House Vibes",
   "tags": [
    "Mixkit",
    "edm",
    "house",
    "sexy"
   ],
   "fit": 0.55,
   "dur": 15,
   "desc": "120 BPM · dài 114s · Mixkit (house)",
   "params": {
    "file": "mk_129.mp3",
    "from": 11,
    "bpm": 120,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_129.mp4"
  },
  {
   "section": "music",
   "id": "mk_745",
   "name": "House Vibez",
   "tags": [
    "Mixkit",
    "edm",
    "house",
    "relaxed"
   ],
   "fit": 0.55,
   "dur": 15,
   "desc": "122 BPM · dài 111s · Mixkit (house)",
   "params": {
    "file": "mk_745.mp3",
    "from": 79,
    "bpm": 122.5,
    "dropAt": null
   },
   "clip": "style/clips/music/mk_745.mp4"
  },
  {
   "section": "music",
   "id": "mk_123",
   "name": "Slow Trance Morning",
   "tags": [
    "Mixkit",
    "driving",
    "house",
    "tech house"
   ],
   "fit": 0.55,
   "dur": 15,
   "desc": "124 BPM · dài 116s · Mixkit (house)",
   "params": {
    "file": "mk_123.mp3",
    "from": 28,
    "bpm": 124,
    "dropAt": null
   },
   "clip": "style/clips/music/mk_123.mp4"
  },
  {
   "section": "music",
   "id": "mk_493",
   "name": "Beautiful Dream",
   "tags": [
    "Mixkit",
    "jazz",
    "melancholic",
    "romantic"
   ],
   "fit": 0.8,
   "dur": 15,
   "desc": "81 BPM · dài 97s · Mixkit (jazz)",
   "params": {
    "file": "mk_493.mp3",
    "from": 26,
    "bpm": 81,
    "dropAt": null
   },
   "clip": "style/clips/music/mk_493.mp4"
  },
  {
   "section": "music",
   "id": "mk_39",
   "name": "Latin Lovers",
   "tags": [
    "Mixkit",
    "bossa nova",
    "jazz",
    "romantic"
   ],
   "fit": 0.55,
   "dur": 15,
   "desc": "133 BPM · dài 95s · Mixkit (jazz)",
   "params": {
    "file": "mk_39.mp3",
    "from": 58,
    "bpm": 133,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_39.mp4"
  },
  {
   "section": "music",
   "id": "mk_644",
   "name": "Upbeat Jazz",
   "tags": [
    "Mixkit",
    "humorous",
    "jazz",
    "lively"
   ],
   "fit": 0.45,
   "dur": 15,
   "desc": "110 BPM · dài 110s · Mixkit (jazz)",
   "params": {
    "file": "mk_644.mp3",
    "from": 16,
    "bpm": 109.5,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_644.mp4"
  },
  {
   "section": "music",
   "id": "mk_752",
   "name": "Romantic 01",
   "tags": [
    "Mixkit",
    "jazz",
    "lounge",
    "sensual"
   ],
   "fit": 0.7,
   "dur": 15,
   "desc": "107 BPM · dài 99s · Mixkit (jazz)",
   "params": {
    "file": "mk_752.mp3",
    "from": 4,
    "bpm": 107,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_752.mp4"
  },
  {
   "section": "music",
   "id": "mk_528",
   "name": "You Got Jazz",
   "tags": [
    "Mixkit",
    "jazz",
    "jazz funk",
    "relaxed"
   ],
   "fit": 0.55,
   "dur": 15,
   "desc": "86 BPM · dài 100s · Mixkit (jazz)",
   "params": {
    "file": "mk_528.mp3",
    "from": 32,
    "bpm": 85.8,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_528.mp4"
  },
  {
   "section": "music",
   "id": "mk_416",
   "name": "Young Trizzy",
   "tags": [
    "Mixkit",
    "contemporary r&b",
    "relaxed",
    "trap"
   ],
   "fit": 0.55,
   "dur": 15,
   "desc": "130 BPM · dài 99s · Mixkit (trap)",
   "params": {
    "file": "mk_416.mp3",
    "from": 59,
    "bpm": 130.5,
    "dropAt": null
   },
   "clip": "style/clips/music/mk_416.mp4"
  },
  {
   "section": "music",
   "id": "mk_404",
   "name": "Greed",
   "tags": [
    "Mixkit",
    "disturbing",
    "mysterious",
    "trap"
   ],
   "fit": 0.55,
   "dur": 15,
   "desc": "100 BPM · dài 96s · Mixkit (trap)",
   "params": {
    "file": "mk_404.mp3",
    "from": 33,
    "bpm": 100,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_404.mp4"
  },
  {
   "section": "music",
   "id": "mk_305",
   "name": "Trap",
   "tags": [
    "Mixkit",
    "disturbing",
    "hip hop",
    "trap"
   ],
   "fit": 0.55,
   "dur": 15,
   "desc": "76 BPM · dài 107s · Mixkit (trap)",
   "params": {
    "file": "mk_305.mp3",
    "from": 45,
    "bpm": 76,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_305.mp4"
  },
  {
   "section": "music",
   "id": "mk_431",
   "name": "Young Trizzy 02",
   "tags": [
    "Mixkit",
    "hip hop",
    "relaxed",
    "trap"
   ],
   "fit": 0.55,
   "dur": 15,
   "desc": "94 BPM · dài 97s · Mixkit (trap)",
   "params": {
    "file": "mk_431.mp3",
    "from": 10,
    "bpm": 93.5,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_431.mp4"
  },
  {
   "section": "music",
   "id": "mk_357",
   "name": "Head Bang",
   "tags": [
    "Mixkit",
    "disturbing",
    "hip hop",
    "trap"
   ],
   "fit": 0.55,
   "dur": 15,
   "desc": "74 BPM · dài 97s · Mixkit (trap)",
   "params": {
    "file": "mk_357.mp3",
    "from": 21,
    "bpm": 74,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_357.mp4"
  },
  {
   "section": "music",
   "id": "mk_460",
   "name": "Arab Nights",
   "tags": [
    "Mixkit",
    "disturbing",
    "hip hop",
    "trap"
   ],
   "fit": 0.55,
   "dur": 15,
   "desc": "80 BPM · dài 105s · Mixkit (trap)",
   "params": {
    "file": "mk_460.mp3",
    "from": 11,
    "bpm": 80,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_460.mp4"
  },
  {
   "section": "music",
   "id": "mk_52",
   "name": "The Long Road",
   "tags": [
    "Mixkit",
    "melancholic",
    "reflective",
    "rock"
   ],
   "fit": 0.8,
   "dur": 15,
   "desc": "116 BPM · dài 97s · Mixkit (rock)",
   "params": {
    "file": "mk_52.mp3",
    "from": 8,
    "bpm": 115.5,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_52.mp4"
  },
  {
   "section": "music",
   "id": "mk_817",
   "name": "The Duel",
   "tags": [
    "Mixkit",
    "country rock",
    "relaxed",
    "rock"
   ],
   "fit": 0.7,
   "dur": 15,
   "desc": "88 BPM · dài 103s · Mixkit (rock)",
   "params": {
    "file": "mk_817.mp3",
    "from": 6,
    "bpm": 88.2,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_817.mp4"
  },
  {
   "section": "music",
   "id": "mk_1117",
   "name": "Proud of You",
   "tags": [
    "Mixkit",
    "confident",
    "rock",
    "uplifting"
   ],
   "fit": 0.55,
   "dur": 15,
   "desc": "140 BPM · dài 104s · Mixkit (rock)",
   "params": {
    "file": "mk_1117.mp3",
    "from": 10,
    "bpm": 139.5,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_1117.mp4"
  },
  {
   "section": "music",
   "id": "mk_47",
   "name": "Punked Up Fun",
   "tags": [
    "Mixkit",
    "aggressive",
    "propulsive",
    "rock"
   ],
   "fit": 0.55,
   "dur": 15,
   "desc": "130 BPM · dài 100s · Mixkit (rock)",
   "params": {
    "file": "mk_47.mp3",
    "from": 73,
    "bpm": 130,
    "dropAt": null
   },
   "clip": "style/clips/music/mk_47.mp4"
  },
  {
   "section": "music",
   "id": "mk_78",
   "name": "Sports Rock",
   "tags": [
    "Mixkit",
    "blues rock",
    "driving",
    "rock"
   ],
   "fit": 0.65,
   "dur": 15,
   "desc": "130 BPM · dài 102s · Mixkit (rock)",
   "params": {
    "file": "mk_78.mp3",
    "from": 69,
    "bpm": 130.5,
    "dropAt": null
   },
   "clip": "style/clips/music/mk_78.mp4"
  },
  {
   "section": "music",
   "id": "mk_50",
   "name": "Rought and Ready",
   "tags": [
    "Mixkit",
    "aggressive",
    "metal",
    "rock"
   ],
   "fit": 0.8,
   "dur": 15,
   "desc": "75 BPM · dài 110s · Mixkit (rock)",
   "params": {
    "file": "mk_50.mp3",
    "from": 57,
    "bpm": 75,
    "dropAt": null
   },
   "clip": "style/clips/music/mk_50.mp4"
  },
  {
   "section": "music",
   "id": "mk_777",
   "name": "A Game",
   "tags": [
    "EDM",
    "Mixkit",
    "electro house",
    "propulsive"
   ],
   "fit": 0.4,
   "dur": 15,
   "desc": "128 BPM · dài 113s · Mixkit (EDM)",
   "params": {
    "file": "mk_777.mp3",
    "from": 78,
    "bpm": 128,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_777.mp4"
  },
  {
   "section": "music",
   "id": "mk_470",
   "name": "Golden Storm",
   "tags": [
    "EDM",
    "Mixkit",
    "elegant",
    "positive"
   ],
   "fit": 0.4,
   "dur": 15,
   "desc": "128 BPM · dài 95s · Mixkit (EDM)",
   "params": {
    "file": "mk_470.mp3",
    "from": 10,
    "bpm": 127.5,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_470.mp4"
  },
  {
   "section": "music",
   "id": "mk_157",
   "name": "Infected Vibes",
   "tags": [
    "EDM",
    "Mixkit",
    "propulsive",
    "trance"
   ],
   "fit": 0.4,
   "dur": 15,
   "desc": "140 BPM · dài 91s · Mixkit (EDM)",
   "params": {
    "file": "mk_157.mp3",
    "from": 67,
    "bpm": 139.5,
    "dropAt": null
   },
   "clip": "style/clips/music/mk_157.mp4"
  },
  {
   "section": "music",
   "id": "mk_160",
   "name": "Minimal Emotion",
   "tags": [
    "EDM",
    "Mixkit",
    "disturbing",
    "minimal",
    "techno"
   ],
   "fit": 0.55,
   "dur": 15,
   "desc": "128 BPM · dài 120s · Mixkit (EDM)",
   "params": {
    "file": "mk_160.mp3",
    "from": 59,
    "bpm": 127.5,
    "dropAt": null
   },
   "clip": "style/clips/music/mk_160.mp4"
  },
  {
   "section": "music",
   "id": "mk_1012",
   "name": "Take this Higher",
   "tags": [
    "EDM",
    "Mixkit",
    "confident",
    "pop"
   ],
   "fit": 0.7,
   "dur": 15,
   "desc": "124 BPM · dài 99s · Mixkit (EDM)",
   "params": {
    "file": "mk_1012.mp3",
    "from": 47,
    "bpm": 124,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_1012.mp4"
  },
  {
   "section": "music",
   "id": "mk_468",
   "name": "Expressive Courage",
   "tags": [
    "EDM",
    "Mixkit",
    "driving",
    "house"
   ],
   "fit": 0.55,
   "dur": 15,
   "desc": "84 BPM · dài 96s · Mixkit (EDM)",
   "params": {
    "file": "mk_468.mp3",
    "from": 10,
    "bpm": 84.5,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_468.mp4"
  },
  {
   "section": "music",
   "id": "mk_137",
   "name": "Goa Trance Mantra",
   "tags": [
    "EDM",
    "Mixkit",
    "propulsive",
    "trance"
   ],
   "fit": 0.4,
   "dur": 15,
   "desc": "138 BPM · dài 104s · Mixkit (EDM)",
   "params": {
    "file": "mk_137.mp3",
    "from": 67,
    "bpm": 138,
    "dropAt": null
   },
   "clip": "style/clips/music/mk_137.mp4"
  },
  {
   "section": "music",
   "id": "mk_620",
   "name": "B.O.R.N",
   "tags": [
    "EDM",
    "Mixkit",
    "propulsive",
    "trance"
   ],
   "fit": 0.55,
   "dur": 15,
   "desc": "132 BPM · dài 218s · Mixkit (EDM)",
   "params": {
    "file": "mk_620.mp3",
    "from": 69,
    "bpm": 132,
    "dropAt": null
   },
   "clip": "style/clips/music/mk_620.mp4"
  },
  {
   "section": "music",
   "id": "mk_502",
   "name": "Winter Wind",
   "tags": [
    "Mixkit",
    "jazz",
    "lounge",
    "relaxed"
   ],
   "fit": 0.7,
   "dur": 15,
   "desc": "83 BPM · dài 92s · Mixkit (lounge)",
   "params": {
    "file": "mk_502.mp3",
    "from": 31,
    "bpm": 83.2,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_502.mp4"
  },
  {
   "section": "music",
   "id": "mk_234",
   "name": "Thinking About You",
   "tags": [
    "Mixkit",
    "chillout",
    "lounge",
    "sensual"
   ],
   "fit": 0.6,
   "dur": 15,
   "desc": "73 BPM · dài 118s · Mixkit (lounge)",
   "params": {
    "file": "mk_234.mp3",
    "from": 5,
    "bpm": 73.2,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_234.mp4"
  },
  {
   "section": "music",
   "id": "mk_639",
   "name": "Jazz 1",
   "tags": [
    "Mixkit",
    "humorous",
    "jazz",
    "lounge"
   ],
   "fit": 0.6,
   "dur": 15,
   "desc": "111 BPM · dài 134s · Mixkit (lounge)",
   "params": {
    "file": "mk_639.mp3",
    "from": 1,
    "bpm": 111,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_639.mp4"
  },
  {
   "section": "music",
   "id": "mk_526",
   "name": "Swing is the Answer",
   "tags": [
    "Mixkit",
    "humorous",
    "jazz",
    "lounge"
   ],
   "fit": 0.55,
   "dur": 15,
   "desc": "90 BPM · dài 109s · Mixkit (lounge)",
   "params": {
    "file": "mk_526.mp3",
    "from": 47,
    "bpm": 89.5,
    "dropAt": null
   },
   "clip": "style/clips/music/mk_526.mp4"
  },
  {
   "section": "music",
   "id": "mk_647",
   "name": "Fun Jazz",
   "tags": [
    "Mixkit",
    "humorous",
    "lounge",
    "stealth"
   ],
   "fit": 0.45,
   "dur": 15,
   "desc": "136 BPM · dài 141s · Mixkit (lounge)",
   "params": {
    "file": "mk_647.mp3",
    "from": 11,
    "bpm": 136.5,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_647.mp4"
  },
  {
   "section": "music",
   "id": "mk_518",
   "name": "Lonely in the Bar",
   "tags": [
    "Mixkit",
    "jazz",
    "lounge",
    "sensual"
   ],
   "fit": 0.7,
   "dur": 15,
   "desc": "80 BPM · dài 92s · Mixkit (lounge)",
   "params": {
    "file": "mk_518.mp3",
    "from": 47,
    "bpm": 80,
    "dropAt": null
   },
   "clip": "style/clips/music/mk_518.mp4"
  },
  {
   "section": "music",
   "id": "mk_427",
   "name": "New York",
   "tags": [
    "Mixkit",
    "chillout",
    "lounge",
    "relaxed"
   ],
   "fit": 0.4,
   "dur": 15,
   "desc": "130 BPM · dài 96s · Mixkit (lounge)",
   "params": {
    "file": "mk_427.mp3",
    "from": 2,
    "bpm": 130.5,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_427.mp4"
  },
  {
   "section": "music",
   "id": "mk_139",
   "name": "Spirit in the Woods",
   "tags": [
    "Mixkit",
    "ambient",
    "atmospheric",
    "mysterious"
   ],
   "fit": 0.65,
   "dur": 15,
   "desc": "134 BPM · dài 113s · Mixkit (ambient)",
   "params": {
    "file": "mk_139.mp3",
    "from": 69,
    "bpm": 133.5,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_139.mp4"
  },
  {
   "section": "music",
   "id": "mk_138",
   "name": "Forest Treasure",
   "tags": [
    "Mixkit",
    "ambient",
    "atmospheric",
    "mysterious"
   ],
   "fit": 0.8,
   "dur": 15,
   "desc": "94 BPM · dài 104s · Mixkit (ambient)",
   "params": {
    "file": "mk_138.mp3",
    "from": 85,
    "bpm": 94,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_138.mp4"
  },
  {
   "section": "music",
   "id": "mk_140",
   "name": "Cyberpunk City",
   "tags": [
    "Mixkit",
    "ambient",
    "electronica",
    "mysterious"
   ],
   "fit": 0.8,
   "dur": 15,
   "desc": "100 BPM · dài 100s · Mixkit (ambient)",
   "params": {
    "file": "mk_140.mp3",
    "from": 52,
    "bpm": 100,
    "dropAt": null
   },
   "clip": "style/clips/music/mk_140.mp4"
  },
  {
   "section": "music",
   "id": "mk_584",
   "name": "Rest Now",
   "tags": [
    "Mixkit",
    "ambient",
    "atmospheric",
    "meditative"
   ],
   "fit": 0.7,
   "dur": 15,
   "desc": "122 BPM · dài 300s · Mixkit (ambient)",
   "params": {
    "file": "mk_584.mp3",
    "from": 5,
    "bpm": 122,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_584.mp4"
  },
  {
   "section": "music",
   "id": "mk_324",
   "name": "Smooth Meditation",
   "tags": [
    "Mixkit",
    "ambient",
    "atmospheric",
    "new age"
   ],
   "fit": 0.8,
   "dur": 15,
   "desc": "75 BPM · dài 154s · Mixkit (ambient)",
   "params": {
    "file": "mk_324.mp3",
    "from": 74,
    "bpm": 75,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_324.mp4"
  },
  {
   "section": "music",
   "id": "mk_593",
   "name": "Opalescent",
   "tags": [
    "Mixkit",
    "ambient",
    "atmospheric",
    "electronica"
   ],
   "fit": 0.65,
   "dur": 15,
   "desc": "140 BPM · dài 284s · Mixkit (ambient)",
   "params": {
    "file": "mk_593.mp3",
    "from": 200,
    "bpm": 139.5,
    "dropAt": 5
   },
   "clip": "style/clips/music/mk_593.mp4"
  }
 ]
};
