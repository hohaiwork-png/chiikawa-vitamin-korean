import type { Unit } from "../types/curriculum";

export const BOOK2_UNITS: Unit[] = [
  {
    "id": "2-1-1",
    "book": 2,
    "chapterId": "2-1",
    "code": "1-1",
    "koTitle": "학교에서 명동까지 지하철로 얼마나 걸려요?",
    "viTitle": "Hỏi thời gian đi tàu điện ngầm đến Myeongdong",
    "tag": "Mở đầu Sơ cấp 2",
    "output": {
      "scene": "Bạn đang đứng ở cổng trường muốn đi Myeongdong mua sắm. Hãy hỏi Minho đi tàu điện mất bao lâu!",
      "partner": "민호",
      "partnerKo": "명동에 가려고 해요? 지하철로 가면 빨라요.",
      "partnerVi": "Cậu định đi Myeongdong à? Đi tàu điện nhanh lắm.",
      "taskVi": "Hỏi lại: 'Từ trường đến Myeongdong đi tàu điện ngầm mất bao lâu?'",
      "targetKo": "학교에서 명동까지 지하철로 얼마나 걸려요",
      "writePrompt": "Viết tay từ '지하철' (tàu điện ngầm) và '걸려요' (mất thời gian)."
    },
    "vocab": [
      {
        "ko": "지하철",
        "pron": "[지하철]",
        "vi": "tàu điện ngầm",
        "cat": "Phương tiện"
      },
      {
        "ko": "정류장",
        "pron": "[정뉴장]",
        "vi": "trạm xe buýt",
        "cat": "Phương tiện"
      },
      {
        "ko": "공항",
        "pron": "[공항]",
        "vi": "sân bay",
        "cat": "Phương tiện"
      },
      {
        "ko": "타다 / 내리다",
        "pron": "[타다 / 내리다]",
        "vi": "lên xe / xuống xe",
        "cat": "Di chuyển"
      },
      {
        "ko": "갈아타다",
        "pron": "[가라타다]",
        "vi": "chuyển tuyến (=환승)",
        "cat": "Di chuyển"
      },
      {
        "ko": "출발하다",
        "pron": "[출발하다]",
        "vi": "xuất phát",
        "cat": "Di chuyển"
      }
    ],
    "grammar": [
      {
        "title": "(으)로 & 에서 ~까지",
        "meaning": "Bằng phương tiện gì & Từ địa điểm A đến B.",
        "form": "지하철로 | 학교에서 명동까지",
        "examples": [
          {
            "ko": "부산에 기차로 가요.",
            "vi": "Đi Busan bằng tàu hỏa."
          }
        ]
      },
      {
        "title": "이/가 걸리다",
        "meaning": "Mất bao lâu.",
        "form": "30분 정도 걸려요.",
        "examples": [
          {
            "ko": "지하철로 30분 걸려요.",
            "vi": "Đi tàu điện mất 30 phút."
          }
        ]
      }
    ],
    "dialogue": [
      {
        "speaker": "제인",
        "ko": "학교에서 명동까지 얼마나 걸려요?",
        "vi": "Từ trường đến Myeongdong mất bao lâu?"
      },
      {
        "speaker": "민호",
        "ko": "지하철로 갈아타면 30분 정도 걸려요.",
        "vi": "Chuyển sang tàu điện thì mất tầm 30 phút."
      }
    ],
    "builder": {
      "vi": "Đi tàu điện ngầm mất khoảng 30 phút",
      "tokens": [
        "지하철로",
        "30분",
        "정도",
        "걸려요"
      ],
      "distractors": [
        "공항"
      ]
    },
    "quiz": [
      {
        "q": "Gắn tiểu từ cho '지하철':",
        "options": [
          "지하철으로",
          "지하철로",
          "지하철에",
          "지하철에서"
        ],
        "ans": 1,
        "exp": "Patchim ㄹ → 로 (지하철로)."
      },
      {
        "q": "Đồng nghĩa '환승하다':",
        "options": [
          "출발하다",
          "도착하다",
          "갈아타다",
          "내리다"
        ],
        "ans": 2,
        "exp": "갈아타다."
      }
    ]
  },
  {
    "id": "2-1-2",
    "book": 2,
    "chapterId": "2-1",
    "code": "1-2",
    "koTitle": "인사동에 가려면 몇 번 버스를 타야 해요?",
    "viTitle": "Hỏi số xe buýt & xử lý khi tắc đường",
    "output": {
      "scene": "Cuối tuần đường Seoul tắc cứng! Chiikawa đang cầm thẻ T-money băn khoăn không biết nên đi xe buýt hay tàu điện.",
      "partner": "Chiikawa",
      "partnerKo": "오늘 주말이라서 길이 많이 막혀요. 어떡해요?",
      "partnerVi": "Hôm nay cuối tuần tắc đường quá. Làm sao giờ?",
      "taskVi": "Khuyên Chiikawa: 'Vì tắc đường nên hãy đi tàu điện ngầm nhé.'",
      "targetKo": "길이 막히니까 지하철을 타세요",
      "writePrompt": "Viết tay từ '교통카드' (thẻ giao thông) hoặc '출구' (lối ra)."
    },
    "vocab": [
      {
        "ko": "교통카드",
        "pron": "[교통카드]",
        "vi": "thẻ giao thông",
        "cat": "Tàu/Xe"
      },
      {
        "ko": "요금",
        "pron": "[요금]",
        "vi": "giá vé",
        "cat": "Tàu/Xe"
      },
      {
        "ko": "입구 / 출구",
        "pron": "[입꾸 / 출구]",
        "vi": "lối vào / lối ra",
        "cat": "Tàu/Xe"
      },
      {
        "ko": "올라가다",
        "pron": "[올라가다]",
        "vi": "đi lên",
        "cat": "Di chuyển"
      },
      {
        "ko": "길이 막히다",
        "pron": "[기리 마키다]",
        "vi": "tắc đường",
        "cat": "Giao thông"
      }
    ],
    "grammar": [
      {
        "title": "-아/어야 하다 & -(으)려면",
        "meaning": "Phải làm gì & Nếu muốn... thì...",
        "form": "인사동에 가려면 103번 버스를 타야 해요.",
        "examples": [
          {
            "ko": "안국역에서 내려야 해요.",
            "vi": "Phải xuống ở ga Anguk."
          }
        ]
      },
      {
        "title": "-(으)니까 (Nguyên nhân dùng với mệnh lệnh)",
        "meaning": "Vì... nên... (vế sau dùng được -(으)세요 / -ㅂ시다).",
        "form": "길이 막히니까 지하철을 타세요.",
        "examples": [
          {
            "ko": "날씨가 좋으니까 산책합시다.",
            "vi": "Trời đẹp nên đi dạo thôi."
          }
        ]
      }
    ],
    "dialogue": [
      {
        "speaker": "제인",
        "ko": "인사동에 가려면 몇 번 버스를 타야 해요?",
        "vi": "Muốn đi Insadong phải bắt xe số mấy?"
      },
      {
        "speaker": "민호",
        "ko": "길이 막히니까 지하철을 타세요. 6번 출구로 나가세요.",
        "vi": "Tắc đường nên đi tàu điện nhé. Ra cửa số 6."
      }
    ],
    "builder": {
      "vi": "Vì tắc đường nên hãy đi tàu điện",
      "tokens": [
        "길이",
        "막히니까",
        "지하철을",
        "타세요"
      ],
      "distractors": [
        "요금"
      ]
    },
    "quiz": [
      {
        "q": "'한국어를 잘___ 열심히 공부해야 해요.'",
        "options": [
          "하면",
          "하려면",
          "하니까",
          "해서"
        ],
        "ans": 1,
        "exp": "잘하려면."
      },
      {
        "q": "Câu ĐÚNG với '갑시다':",
        "options": [
          "날씨가 좋아서 갑시다",
          "날씨가 좋으니까 갑시다",
          "날씨가 좋고 갑시다",
          "날씨가 좋지만 갑시다"
        ],
        "ans": 1,
        "exp": "좋으니까 갑시다."
      }
    ]
  },
  {
    "id": "2-1-3",
    "book": 2,
    "chapterId": "2-1",
    "code": "1-3",
    "koTitle": "육교를 지나서 우체국 앞에서 세워 주세요",
    "viTitle": "Đi taxi & Nhờ bác tài dừng đúng chỗ",
    "output": {
      "scene": "Bạn và Hachiware vừa xách nhiều hành lý lên taxi đi Sinchon. Bác tài hỏi bạn muốn xuống ở đâu.",
      "partner": "기사님",
      "partnerKo": "어서 오십시오. 어디에서 내려 드릴까요?",
      "partnerVi": "Mời lên xe. Cháu muốn xuống ở đâu?",
      "taskVi": "Nói với bác tài: 'Xin hãy dừng xe trước bưu điện giúp cháu.'",
      "targetKo": "우체국 앞에서 세워 주세요",
      "writePrompt": "Viết tay cụm '세워 주세요' (Xin hãy dừng xe giúp tôi)."
    },
    "vocab": [
      {
        "ko": "사거리",
        "pron": "[사거리]",
        "vi": "ngã tư",
        "cat": "Đường phố"
      },
      {
        "ko": "육교",
        "pron": "[육꾜]",
        "vi": "cầu vượt",
        "cat": "Đường phố"
      },
      {
        "ko": "횡단보도",
        "pron": "[횡단보도]",
        "vi": "vạch qua đường",
        "cat": "Đường phố"
      },
      {
        "ko": "직진하다",
        "pron": "[직찐하다]",
        "vi": "đi thẳng",
        "cat": "Chỉ đường"
      },
      {
        "ko": "우회전하다",
        "pron": "[우회전하다]",
        "vi": "rẽ phải",
        "cat": "Chỉ đường"
      },
      {
        "ko": "세우다",
        "pron": "[세우다]",
        "vi": "dừng xe",
        "cat": "Taxi"
      }
    ],
    "grammar": [
      {
        "title": "Bất quy tắc ㄹ",
        "meaning": "Gặp ㄴ, ㅂ, ㅅ thì rụng ㄹ.",
        "form": "살다→삽니다/사니까 | 멀다→머니까",
        "examples": [
          {
            "ko": "공항까지 머니까 택시를 탑시다.",
            "vi": "Sân bay xa nên đi taxi nhé."
          }
        ]
      },
      {
        "title": "-아/어 주세요 & -아서/어서 (Trình tự)",
        "meaning": "Nhờ vả lịch sự & Hành động nối tiếp chặt chẽ.",
        "form": "육교를 지나서 우체국 앞에서 세워 주세요.",
        "examples": [
          {
            "ko": "창문 좀 열어 주세요.",
            "vi": "Mở cửa sổ giúp mình với."
          }
        ]
      }
    ],
    "dialogue": [
      {
        "speaker": "기사님",
        "ko": "어디까지 가세요?",
        "vi": "Cháu đi đâu?"
      },
      {
        "speaker": "민호",
        "ko": "육교를 지나서 우체국 앞에서 세워 주세요.",
        "vi": "Qua cầu vượt rồi dừng trước bưu điện giúp cháu."
      }
    ],
    "builder": {
      "vi": "Xin dừng xe trước bưu điện",
      "tokens": [
        "우체국",
        "앞에서",
        "세워",
        "주세요"
      ],
      "distractors": [
        "육교"
      ]
    },
    "quiz": [
      {
        "q": "Chia '멀다' với -(으)니까:",
        "options": [
          "멀으니까",
          "머니까",
          "멀니까",
          "머으니까"
        ],
        "ans": 1,
        "exp": "머니까."
      },
      {
        "q": "Đồng nghĩa '오른쪽으로 가다':",
        "options": [
          "직진하다",
          "좌회전하다",
          "우회전하다",
          "유턴하다"
        ],
        "ans": 2,
        "exp": "우회전하다."
      }
    ]
  },
  {
    "id": "2-2-1",
    "book": 2,
    "chapterId": "2-2",
    "code": "2-1",
    "koTitle": "점심에 무엇을 먹을까요?",
    "viTitle": "Rủ bạn đi ăn trưa & Gọi món Hàn",
    "output": {
      "scene": "Đã 12 giờ trưa, bụng Usagi kêu ọt ọt đòi đi ăn! Hãy rủ cả nhóm ăn món gà hầm sâm nhé.",
      "partner": "Usagi",
      "partnerKo": "배고파요! 오늘 점심에 무엇을 먹을까요?",
      "partnerVi": "Đói quá! Trưa nay mình ăn gì nhỉ?",
      "taskVi": "Rủ cả nhóm: 'Chúng ta hãy ăn gà hầm sâm đi!'",
      "targetKo": "우리 삼계탕을 먹읍시다",
      "writePrompt": "Viết tay món ăn yêu thích: '비빔밥' (cơm trộn) hoặc '삼계탕' (gà hầm sâm)."
    },
    "vocab": [
      {
        "ko": "한식집",
        "pron": "[한식찝]",
        "vi": "quán ăn Hàn",
        "cat": "Nhà hàng"
      },
      {
        "ko": "비빔밥",
        "pron": "[비빔빱]",
        "vi": "cơm trộn",
        "cat": "Món ăn"
      },
      {
        "ko": "김치찌개",
        "pron": "[김치찌개]",
        "vi": "canh kim chi",
        "cat": "Món ăn"
      },
      {
        "ko": "삼계탕",
        "pron": "[삼계탕]",
        "vi": "gà hầm sâm",
        "cat": "Món ăn"
      },
      {
        "ko": "불고기",
        "pron": "[불고기]",
        "vi": "thịt bò nướng",
        "cat": "Món ăn"
      },
      {
        "ko": "전혀 안",
        "pron": "[전혀 안]",
        "vi": "hoàn toàn không",
        "cat": "Tần suất"
      }
    ],
    "grammar": [
      {
        "title": "-아/어 보다 (Thử / Đã từng)",
        "meaning": "Khuyên thử làm gì hoặc kể trải nghiệm.",
        "form": "떡볶이를 한번 먹어 보세요.",
        "examples": [
          {
            "ko": "한복을 입어 봤어요.",
            "vi": "Tôi từng mặc Hanbok rồi."
          }
        ]
      },
      {
        "title": "-ㅂ시다/읍시다 & -(으)ㄹ까요?",
        "meaning": "Đề nghị cùng làm & Hỏi ý kiến rủ rê.",
        "form": "무엇을 먹을까요? — 비빔밥을 먹읍시다.",
        "examples": [
          {
            "ko": "같이 사진을 찍을까요?",
            "vi": "Chụp ảnh chung nhé?"
          }
        ]
      }
    ],
    "dialogue": [
      {
        "speaker": "민호",
        "ko": "오늘 점심에 무엇을 먹을까요?",
        "vi": "Trưa nay ăn gì nhỉ?"
      },
      {
        "speaker": "제인",
        "ko": "삼계탕을 먹어 보고 싶어요! 우리 삼계탕을 먹읍시다.",
        "vi": "Mình muốn ăn thử gà hầm sâm! Cùng ăn gà hầm sâm đi."
      }
    ],
    "builder": {
      "vi": "Trưa nay chúng ta ăn gì nhỉ?",
      "tokens": [
        "점심에",
        "무엇을",
        "먹을까요?"
      ],
      "distractors": [
        "자주"
      ]
    },
    "quiz": [
      {
        "q": "Chia '먹다' sang 'Hãy cùng ăn':",
        "options": [
          "먹ㅂ시다",
          "먹읍시다",
          "먹습니까",
          "먹세요"
        ],
        "ans": 1,
        "exp": "먹읍시다."
      },
      {
        "q": "Phó từ 'hoàn toàn không':",
        "options": [
          "가끔",
          "보통",
          "전혀 안",
          "자주"
        ],
        "ans": 2,
        "exp": "전혀 안."
      }
    ]
  },
  {
    "id": "2-2-2",
    "book": 2,
    "chapterId": "2-2",
    "code": "2-2",
    "koTitle": "기숙사에서 요리해도 돼요?",
    "viTitle": "Xin phép & Hỏi nội quy ký túc xá",
    "output": {
      "scene": "Bạn mới dọn vào ký túc xá Đại học Hanguk và muốn hỏi bác quản lý xem có được nấu mì trong phòng không.",
      "partner": "Quản lý KTX",
      "partnerKo": "기숙사 생활에서 궁금한 것이 있어요?",
      "partnerVi": "Em có thắc mắc gì về sinh hoạt ở ký túc xá không?",
      "taskVi": "Hỏi xin phép: 'Có được nấu ăn trong ký túc xá không ạ?'",
      "targetKo": "기숙사에서 요리해도 돼요",
      "writePrompt": "Viết tay cụm '요리해도 돼요?' (Nấu ăn được không?)."
    },
    "vocab": [
      {
        "ko": "기숙사",
        "pron": "[기숙싸]",
        "vi": "ký túc xá",
        "cat": "Nhà ở"
      },
      {
        "ko": "아파트",
        "pron": "[아파트]",
        "vi": "chung cư",
        "cat": "Nhà ở"
      },
      {
        "ko": "담배를 피우다",
        "pron": "[담배를 피우다]",
        "vi": "hút thuốc",
        "cat": "Cấm đoán"
      },
      {
        "ko": "떠들다",
        "pron": "[떠들다]",
        "vi": "làm ồn",
        "cat": "Cấm đoán"
      },
      {
        "ko": "켜다 / 끄다",
        "pron": "[켜다 / 끄다]",
        "vi": "bật / tắt",
        "cat": "Trái nghĩa"
      }
    ],
    "grammar": [
      {
        "title": "-아/어도 되다 & -지 마세요",
        "meaning": "Xin phép / Cho phép & Cấm đoán.",
        "form": "사진을 찍어도 돼요? | 담배를 피우지 마세요.",
        "examples": [
          {
            "ko": "잠깐 쉬어도 됩니다.",
            "vi": "Nghỉ một lát cũng được."
          }
        ]
      },
      {
        "title": "-(으)ㄹ 때 (Khi / Lúc)",
        "meaning": "Chỉ thời điểm xảy ra sự việc.",
        "form": "시간이 있을 때 운동해요.",
        "examples": [
          {
            "ko": "기분이 안 좋을 때 음악을 들어요.",
            "vi": "Lúc buồn tôi nghe nhạc."
          }
        ]
      }
    ],
    "dialogue": [
      {
        "speaker": "제인",
        "ko": "기숙사 방에서 요리해도 돼요?",
        "vi": "Trong phòng có được nấu ăn không?"
      },
      {
        "speaker": "지영",
        "ko": "아니요, 방에서는 요리하지 마세요.",
        "vi": "Không, đừng nấu trong phòng nhé."
      }
    ],
    "builder": {
      "vi": "Xin đừng chụp ảnh ở đây",
      "tokens": [
        "여기에서",
        "사진을",
        "찍지",
        "마세요"
      ],
      "distractors": [
        "기숙사"
      ]
    },
    "quiz": [
      {
        "q": "Xin phép 'Chụp ảnh được không?':",
        "options": [
          "찍지 마세요?",
          "찍어도 돼요?",
          "찍을 때요?",
          "찍어야 해요?"
        ],
        "ans": 1,
        "exp": "찍어도 돼요?"
      },
      {
        "q": "Trái nghĩa '켜다':",
        "options": [
          "닫다",
          "끄다",
          "멀다",
          "열다"
        ],
        "ans": 1,
        "exp": "끄다."
      }
    ]
  },
  {
    "id": "2-2-3",
    "book": 2,
    "chapterId": "2-2",
    "code": "2-3",
    "koTitle": "저는 수영을 할 수 있어요",
    "viTitle": "Khoe tài lẻ & Nói khả năng cá nhân",
    "output": {
      "scene": "Trong buổi dã ngoại cùng hội bạn Chiikawa, mọi người đang kể xem ai có tài lẻ gì đặc biệt.",
      "partner": "Hachiware",
      "partnerKo": "무슨 운동이나 요리를 할 수 있어요?",
      "partnerVi": "Cậu biết chơi môn thể thao hay nấu món gì thế?",
      "taskVi": "Trả lời: 'Tôi có thể bơi và nấu canh kim chi.'",
      "targetKo": "저는 수영을 할 수 있어요",
      "writePrompt": "Viết tay cụm '할 수 있어요' (có thể làm)."
    },
    "vocab": [
      {
        "ko": "수영하다",
        "pron": "[수영하다]",
        "vi": "bơi lội",
        "cat": "Khả năng"
      },
      {
        "ko": "운전하다",
        "pron": "[운전하다]",
        "vi": "lái xe",
        "cat": "Khả năng"
      },
      {
        "ko": "전화를 걸다",
        "pron": "[전화를 걸다]",
        "vi": "gọi điện",
        "cat": "Điện thoại"
      },
      {
        "ko": "빨갛다",
        "pron": "[빨가타]",
        "vi": "đỏ (BQT ㅎ)",
        "cat": "Màu sắc"
      },
      {
        "ko": "어떻다",
        "pron": "[어떠타]",
        "vi": "thế nào (BQT ㅎ)",
        "cat": "Tính từ"
      }
    ],
    "grammar": [
      {
        "title": "-(으)ㄹ 수 있다/없다 & -기 때문에",
        "meaning": "Có thể/Không thể & Bởi vì...",
        "form": "수영을 할 수 있어요 | 비가 오기 때문에",
        "examples": [
          {
            "ko": "내일은 바빠서 갈 수 없어요.",
            "vi": "Ngày mai bận nên không đi được."
          }
        ]
      },
      {
        "title": "Bất quy tắc ㅎ",
        "meaning": "Rụng ㅎ; -아/어요 → -애요/얘요.",
        "form": "어떻다→어때요 | 빨갛다→빨개요 (좋다 giữ ㅎ)",
        "examples": [
          {
            "ko": "이 가방이 어때요?",
            "vi": "Túi này thế nào?"
          }
        ]
      }
    ],
    "dialogue": [
      {
        "speaker": "민호",
        "ko": "한국 음식을 만들 수 있어요?",
        "vi": "Bạn nấu được món Hàn không?"
      },
      {
        "speaker": "민",
        "ko": "네, 김치찌개를 만들 수 있어요!",
        "vi": "Có, mình nấu được canh kim chi!"
      }
    ],
    "builder": {
      "vi": "Tôi có thể bơi lội",
      "tokens": [
        "저는",
        "수영을",
        "할",
        "수",
        "있어요"
      ],
      "distractors": [
        "없어요"
      ]
    },
    "quiz": [
      {
        "q": "Chia '어떻다' sang -아요/어요:",
        "options": [
          "어떻어요",
          "어때요",
          "어떠요",
          "어떘어요"
        ],
        "ans": 1,
        "exp": "어때요."
      },
      {
        "q": "Tính từ KHÔNG phải BQT ㅎ:",
        "options": [
          "빨갛다",
          "그렇다",
          "좋다",
          "노랗다"
        ],
        "ans": 2,
        "exp": "좋다 giữ nguyên ㅎ."
      }
    ]
  },
  {
    "id": "2-3-1",
    "book": 2,
    "chapterId": "2-3",
    "code": "3-1",
    "koTitle": "옷을 사러 가요",
    "viTitle": "Đi shopping cuối tuần ở Myeongdong",
    "output": {
      "scene": "Trời Seoul bắt đầu chuyển lạnh, Chiikawa thấy bạn ra khỏi ký túc xá liền hỏi bạn đi đâu đấy.",
      "partner": "Chiikawa",
      "partnerKo": "지금 어디에 가요?",
      "partnerVi": "Bây giờ cậu đi đâu thế?",
      "taskVi": "Trả lời: 'Tôi đi trung tâm thương mại để mua quần áo.'",
      "targetKo": "백화점에 옷을 사러 가요",
      "writePrompt": "Viết tay cụm '옷을 사러 가요' (đi mua quần áo)."
    },
    "vocab": [
      {
        "ko": "입다 / 벗다",
        "pron": "[입따 / 벗따]",
        "vi": "mặc / cởi",
        "cat": "Mặc/Cởi"
      },
      {
        "ko": "신다",
        "pron": "[신따]",
        "vi": "mang (giày, tất)",
        "cat": "Mặc/Cởi"
      },
      {
        "ko": "쓰다",
        "pron": "[쓰다]",
        "vi": "đội (mũ), đeo (kính)",
        "cat": "Mặc/Cởi"
      },
      {
        "ko": "싸다 / 비싸다",
        "pron": "[싸다 / 비싸다]",
        "vi": "rẻ / đắt",
        "cat": "Mua sắm"
      },
      {
        "ko": "어울리다",
        "pron": "[어울리다]",
        "vi": "hợp với",
        "cat": "Mua sắm"
      }
    ],
    "grammar": [
      {
        "title": "Định ngữ tính từ -(으)ㄴ & -(으)러 가다",
        "meaning": "Tính từ bổ nghĩa danh từ & Đi để làm gì.",
        "form": "예쁜 옷 | 백화점에 옷을 사러 가요",
        "examples": [
          {
            "ko": "따뜻한 커피를 마셔요.",
            "vi": "Uống cà phê ấm."
          }
        ]
      }
    ],
    "dialogue": [
      {
        "speaker": "지영",
        "ko": "지금 어디에 가요?",
        "vi": "Giờ bạn đi đâu?"
      },
      {
        "speaker": "제인",
        "ko": "명동에 겨울 옷을 사러 가요.",
        "vi": "Mình đi Myeongdong mua đồ đông."
      }
    ],
    "builder": {
      "vi": "Tôi đi TTTM để mua quần áo",
      "tokens": [
        "백화점에",
        "옷을",
        "사러",
        "가요"
      ],
      "distractors": [
        "신다"
      ]
    },
    "quiz": [
      {
        "q": "Động từ đi với '신발' (giày):",
        "options": [
          "입다",
          "쓰다",
          "신다",
          "끼다"
        ],
        "ans": 2,
        "exp": "신다."
      },
      {
        "q": "'도서관에 책을 ___ 가요.' (읽다)",
        "options": [
          "읽러",
          "읽으러",
          "읽고",
          "읽으려고"
        ],
        "ans": 1,
        "exp": "읽으러 가요."
      }
    ]
  },
  {
    "id": "2-3-2",
    "book": 2,
    "chapterId": "2-3",
    "code": "3-2",
    "koTitle": "조금 작은 것 같아요",
    "viTitle": "Thử đồ tại shop & Hỏi đổi size",
    "output": {
      "scene": "Bạn vừa thử xong một chiếc quần ở cửa hàng thời trang Hongdae nhưng thấy hơi chật.",
      "partner": "직원",
      "partnerKo": "손님, 입어 보시니까 어때요?",
      "partnerVi": "Quý khách mặc thử thấy thế nào ạ?",
      "taskVi": "Phản hồi khéo léo: 'Hình như hơi nhỏ một chút.'",
      "targetKo": "조금 작은 것 같아요",
      "writePrompt": "Viết tay cụm '작은 것 같아요' (hình như hơi nhỏ)."
    },
    "vocab": [
      {
        "ko": "치마",
        "pron": "[치마]",
        "vi": "chân váy",
        "cat": "Quần áo"
      },
      {
        "ko": "바지",
        "pron": "[바지]",
        "vi": "cái quần",
        "cat": "Quần áo"
      },
      {
        "ko": "운동화",
        "pron": "[운동화]",
        "vi": "giày thể thao",
        "cat": "Giày dép"
      },
      {
        "ko": "드리다",
        "pron": "[드리다]",
        "vi": "biếu, tặng (kính ngữ)",
        "cat": "Cho/Nhận"
      },
      {
        "ko": "선물",
        "pron": "[선물]",
        "vi": "món quà",
        "cat": "Mua sắm"
      }
    ],
    "grammar": [
      {
        "title": "보다 (Hơn) & -(으)ㄴ/는 것 같다 (Hình như)",
        "meaning": "So sánh hơn và phỏng đoán nhẹ nhàng.",
        "form": "이 옷이 저 옷보다 싸요 | 조금 작은 것 같아요",
        "examples": [
          {
            "ko": "비가 오는 것 같아요.",
            "vi": "Hình như trời đang mưa."
          }
        ]
      },
      {
        "title": "에게 / 한테 / 께",
        "meaning": "Cho ai đó (께 là kính ngữ).",
        "form": "어머니께 선물을 드렸어요.",
        "examples": [
          {
            "ko": "친구에게 주었어요.",
            "vi": "Đã tặng cho bạn."
          }
        ]
      }
    ],
    "dialogue": [
      {
        "speaker": "직원",
        "ko": "손님, 이 치마 어때요?",
        "vi": "Chân váy này thế nào ạ?"
      },
      {
        "speaker": "제인",
        "ko": "예쁜데 저한테 조금 작은 것 같아요.",
        "vi": "Đẹp nhưng hình như hơi chật với tôi."
      }
    ],
    "builder": {
      "vi": "Chiếc quần này hình như hơi nhỏ",
      "tokens": [
        "이",
        "바지는",
        "조금",
        "작은",
        "것",
        "같아요"
      ],
      "distractors": [
        "선물"
      ]
    },
    "quiz": [
      {
        "q": "Kính ngữ đúng: '할아버지___ 선물을 ___.'",
        "options": [
          "에게 / 주었어요",
          "께 / 드렸어요",
          "한테 / 받았어요",
          "께 / 주었어요"
        ],
        "ans": 1,
        "exp": "께 / 드렸어요."
      },
      {
        "q": "Phỏng đoán với '비싸다':",
        "options": [
          "비싸는 것 같아요",
          "비싼 것 같아요",
          "비쌀 것 같아요",
          "비싸 것 같아요"
        ],
        "ans": 1,
        "exp": "비싼 것 같아요."
      }
    ]
  },
  {
    "id": "2-3-3",
    "book": 2,
    "chapterId": "2-3",
    "code": "3-3",
    "koTitle": "더 컸으면 좋겠어요",
    "viTitle": "Xin giảm giá ở chợ truyền thống & BQT ㅅ",
    "output": {
      "scene": "Ở chợ Dongdaemun, bạn rất thích một đôi giày nhưng giá hơi cao một chút.",
      "partner": "Chủ sạp",
      "partnerKo": "한 켤레에 5만 원이에요. 마음에 들어요?",
      "partnerVi": "50.000 won một đôi. Cháu ưng không?",
      "taskVi": "Bày tỏ mong muốn: 'Đẹp nhưng hơi đắt. Giá mà giảm giá chút thì tốt quá.'",
      "targetKo": "예쁜데 좀 비싸요 좀 깎아 주세요",
      "writePrompt": "Viết tay từ '나아요' (tốt hơn/khỏi bệnh — BQT ㅅ)."
    },
    "vocab": [
      {
        "ko": "만 원",
        "pron": "[만 원]",
        "vi": "10.000 won",
        "cat": "Tiền tệ"
      },
      {
        "ko": "벌 / 켤레",
        "pron": "[벌 / 켤레]",
        "vi": "bộ / đôi",
        "cat": "Đơn vị"
      },
      {
        "ko": "깎아 주다",
        "pron": "[까까 주다]",
        "vi": "giảm giá cho",
        "cat": "Mua sắm"
      },
      {
        "ko": "낫다",
        "pron": "[낟따]",
        "vi": "tốt hơn/khỏi (BQT ㅅ)",
        "cat": "BQT ㅅ"
      },
      {
        "ko": "짓다",
        "pron": "[짇따]",
        "vi": "xây, nấu cơm (BQT ㅅ)",
        "cat": "BQT ㅅ"
      }
    ],
    "grammar": [
      {
        "title": "-(으)ㄴ/는데 ① & -았/었으면 좋겠다",
        "meaning": "Tương phản nhẹ & Ước gì...",
        "form": "예쁜데 비싸요 | 방이 더 컸으면 좋겠어요",
        "examples": [
          {
            "ko": "시험에 합격했으면 좋겠어요.",
            "vi": "Ước gì đỗ kỳ thi."
          }
        ]
      },
      {
        "title": "Bất quy tắc ㅅ",
        "meaning": "Gặp nguyên âm rụng ㅅ (không gộp âm).",
        "form": "낫다→나아요 | 짓다→지어요 (웃다 giữ ㅅ)",
        "examples": [
          {
            "ko": "감기가 다 나았어요.",
            "vi": "Cảm khỏi hẳn rồi."
          }
        ]
      }
    ],
    "dialogue": [
      {
        "speaker": "제인",
        "ko": "이 운동화 얼마예요?",
        "vi": "Đôi giày này bao nhiêu ạ?"
      },
      {
        "speaker": "직원",
        "ko": "한 켤레에 5만 원이에요.",
        "vi": "50.000 won một đôi ạ."
      }
    ],
    "builder": {
      "vi": "Ước gì phòng to hơn một chút",
      "tokens": [
        "방이",
        "더",
        "컸으면",
        "좋겠어요"
      ],
      "distractors": [
        "켤레"
      ]
    },
    "quiz": [
      {
        "q": "Đơn vị đếm giày/tất:",
        "options": [
          "벌",
          "켤레",
          "병",
          "권"
        ],
        "ans": 1,
        "exp": "켤레."
      },
      {
        "q": "Chia '낫다' sang -아요/어요:",
        "options": [
          "낫아요",
          "나아요",
          "나요",
          "나서요"
        ],
        "ans": 1,
        "exp": "나아요."
      }
    ]
  },
  {
    "id": "2-4-1",
    "book": 2,
    "chapterId": "2-4",
    "code": "4-1",
    "koTitle": "감기가 더 심해졌어요",
    "viTitle": "Đi khám cảm cúm tại phòng khám Seoul",
    "output": {
      "scene": "Trở trời nên bạn bị cảm nặng hơn hôm qua, phải ghé phòng khám nội khoa gần nhà.",
      "partner": "의사 선생님",
      "partnerKo": "어디가 아파서 오셨어요?",
      "partnerVi": "Bạn bị đau ở đâu mà đến khám vậy?",
      "taskVi": "Kể triệu chứng: 'Bệnh cảm nặng hơn rồi. Đầu rất đau ạ.'",
      "targetKo": "감기가 더 심해졌어요 머리가 아파요",
      "writePrompt": "Viết tay từ '아파요' (đau) và '바빠요' (bận) — BQT ㅡ."
    },
    "vocab": [
      {
        "ko": "감기",
        "pron": "[감기]",
        "vi": "bệnh cảm cúm",
        "cat": "Bệnh"
      },
      {
        "ko": "열이 나다",
        "pron": "[여리 나다]",
        "vi": "bị sốt",
        "cat": "Triệu chứng"
      },
      {
        "ko": "기침하다",
        "pron": "[기침하다]",
        "vi": "bị ho",
        "cat": "Triệu chứng"
      },
      {
        "ko": "처방전",
        "pron": "[처방전]",
        "vi": "đơn thuốc",
        "cat": "Bệnh viện"
      },
      {
        "ko": "아프다",
        "pron": "[아프다]",
        "vi": "đau (BQT ㅡ)",
        "cat": "BQT ㅡ"
      }
    ],
    "grammar": [
      {
        "title": "Bất quy tắc ㅡ & -아/어지다",
        "meaning": "Rụng ㅡ khi chia -아/어요 & Trở nên... hơn.",
        "form": "아프다→아파요 | 바쁘다→바빠요 | 심해졌어요",
        "examples": [
          {
            "ko": "감기가 더 심해졌어요.",
            "vi": "Cảm nặng hơn rồi."
          }
        ]
      },
      {
        "title": "-(으)면 안 되다",
        "meaning": "Không được phép...",
        "form": "찬물을 마시면 안 돼요.",
        "examples": [
          {
            "ko": "병원에서 뛰면 안 돼요.",
            "vi": "Không được chạy trong bệnh viện."
          }
        ]
      }
    ],
    "dialogue": [
      {
        "speaker": "의사",
        "ko": "어디가 아파서 오셨어요?",
        "vi": "Bạn đau ở đâu?"
      },
      {
        "speaker": "민",
        "ko": "감기가 더 심해졌어요. 기침도 해요.",
        "vi": "Bệnh cảm nặng hơn rồi ạ. Cháu bị ho nữa."
      }
    ],
    "builder": {
      "vi": "Không được uống nước lạnh",
      "tokens": [
        "찬물을",
        "마시면",
        "안",
        "돼요"
      ],
      "distractors": [
        "처방전"
      ]
    },
    "quiz": [
      {
        "q": "Chia '바쁘다' sang -아요/어요:",
        "options": [
          "바쁘어요",
          "바빠요",
          "바뻐요",
          "바쁘아요"
        ],
        "ans": 1,
        "exp": "바빠요."
      },
      {
        "q": "'Trời đã trở nên lạnh hơn':",
        "options": [
          "날씨가 추워졌어요",
          "추워 봤어요",
          "추우면 안 돼요",
          "춥고 있어요"
        ],
        "ans": 0,
        "exp": "추워졌어요."
      }
    ]
  },
  {
    "id": "2-4-2",
    "book": 2,
    "chapterId": "2-4",
    "code": "4-2",
    "koTitle": "뉴욕으로 소포를 보내려고 하는데 얼마나 걸려요?",
    "viTitle": "Gửi quà về Việt Nam tại bưu điện Hàn Quốc",
    "output": {
      "scene": "Bạn đang đứng tại quầy bưu điện Seoul với thùng quà muốn gửi về Việt Nam cho gia đình.",
      "partner": "직원",
      "partnerKo": "어서 오세요. 어떻게 오셨어요?",
      "partnerVi": "Xin chào. Quý khách cần giao dịch gì ạ?",
      "taskVi": "Hỏi nhân viên: 'Tôi định gửi bưu kiện về Việt Nam, mất bao lâu ạ?'",
      "targetKo": "베트남으로 소포를 보내려고 하는데 얼마나 걸려요",
      "writePrompt": "Viết tay từ '빨라요' (nhanh) và '몰라요' (không biết) — BQT 르."
    },
    "vocab": [
      {
        "ko": "소포",
        "pron": "[소포]",
        "vi": "bưu kiện",
        "cat": "Bưu điện"
      },
      {
        "ko": "항공편",
        "pron": "[항공편]",
        "vi": "đường hàng không",
        "cat": "Bưu điện"
      },
      {
        "ko": "배편",
        "pron": "[배편]",
        "vi": "đường biển",
        "cat": "Bưu điện"
      },
      {
        "ko": "주소",
        "pron": "[주소]",
        "vi": "địa chỉ",
        "cat": "Bưu điện"
      },
      {
        "ko": "빠르다 / 모르다",
        "pron": "[빠르다 / 모르다]",
        "vi": "nhanh / không biết (BQT 르)",
        "cat": "BQT 르"
      }
    ],
    "grammar": [
      {
        "title": "-(으)ㄴ/는데 ② & Định ngữ động từ",
        "meaning": "Mở đầu tình huống & V-(으)ㄴ / -는 / -(으)ㄹ + N.",
        "form": "어제 본 영화 | 지금 읽는 책 | 내일 만날 친구",
        "examples": [
          {
            "ko": "어제 본 영화가 재미있었어요.",
            "vi": "Phim xem hôm qua rất hay."
          }
        ]
      },
      {
        "title": "Bất quy tắc 르",
        "meaning": "Rụng ㅡ, gấp đôi ㄹ.",
        "form": "빠르다→빨라요 | 모르다→몰라요 | 다르다→달라요",
        "examples": [
          {
            "ko": "항공편이 훨씬 빨라요.",
            "vi": "Đường hàng không nhanh hơn nhiều."
          }
        ]
      }
    ],
    "dialogue": [
      {
        "speaker": "제인",
        "ko": "뉴욕으로 소포를 보내려고 하는데 얼마나 걸려요?",
        "vi": "Gửi bưu kiện đi New York mất bao lâu ạ?"
      },
      {
        "speaker": "직원",
        "ko": "항공편은 5일쯤 걸려요.",
        "vi": "Đường hàng không tầm 5 ngày ạ."
      }
    ],
    "builder": {
      "vi": "Đường hàng không nhanh hơn đường biển",
      "tokens": [
        "항공편이",
        "배편보다",
        "빨라요"
      ],
      "distractors": [
        "몰라요"
      ]
    },
    "quiz": [
      {
        "q": "Chia '모르다' sang -아요/어요:",
        "options": [
          "모르어요",
          "몰라요",
          "몰러요",
          "모러요"
        ],
        "ans": 1,
        "exp": "몰라요."
      },
      {
        "q": "Định ngữ quá khứ: '어제 ___ 옷' (사다)",
        "options": [
          "사는",
          "산",
          "살",
          "사은"
        ],
        "ans": 1,
        "exp": "산 옷."
      }
    ]
  },
  {
    "id": "2-4-3",
    "book": 2,
    "chapterId": "2-4",
    "code": "4-3",
    "koTitle": "10만 원만 환전할게요",
    "viTitle": "Đổi tiền tại ngân hàng ở Myeongdong",
    "output": {
      "scene": "Bạn vào ngân hàng đổi tiền mặt đi ăn uống cùng Chiikawa và Usagi.",
      "partner": "직원",
      "partnerKo": "어서 오세요. 무엇을 도와 드릴까요?",
      "partnerVi": "Xin chào. Tôi có thể giúp gì cho quý khách?",
      "taskVi": "Nói với nhân viên: 'Tôi sẽ chỉ đổi 100.000 won thôi ạ.'",
      "targetKo": "10만 원만 환전할게요",
      "writePrompt": "Viết tay từ '환전' (đổi tiền) và '여권' (hộ chiếu)."
    },
    "vocab": [
      {
        "ko": "환전하다",
        "pron": "[환전하다]",
        "vi": "đổi ngoại tệ",
        "cat": "Ngân hàng"
      },
      {
        "ko": "통장",
        "pron": "[통장]",
        "vi": "sổ tài khoản",
        "cat": "Ngân hàng"
      },
      {
        "ko": "송금하다",
        "pron": "[송금하다]",
        "vi": "chuyển khoản",
        "cat": "Ngân hàng"
      },
      {
        "ko": "여권",
        "pron": "[여꿘]",
        "vi": "hộ chiếu",
        "cat": "Giấy tờ"
      },
      {
        "ko": "비밀번호",
        "pron": "[비밀번호]",
        "vi": "mật khẩu",
        "cat": "Ngân hàng"
      }
    ],
    "grammar": [
      {
        "title": "-아/어 드릴까요? & -(으)ㄹ게요",
        "meaning": "Đề nghị giúp đỡ & Quyết định/Lời hứa của mình.",
        "form": "무엇을 도와 드릴까요? — 10만 원만 환전할게요.",
        "examples": [
          {
            "ko": "도착하면 바로 전화할게요.",
            "vi": "Đến nơi tôi gọi ngay."
          }
        ]
      },
      {
        "title": "-거나 (Hoặc là)",
        "meaning": "Lựa chọn giữa các hành động.",
        "form": "책을 읽거나 영화를 봐요.",
        "examples": [
          {
            "ko": "산에 가거나 바다에 가요.",
            "vi": "Đi núi hoặc đi biển."
          }
        ]
      }
    ],
    "dialogue": [
      {
        "speaker": "직원",
        "ko": "무엇을 도와 드릴까요?",
        "vi": "Tôi giúp gì được cho quý khách?"
      },
      {
        "speaker": "민",
        "ko": "10만 원만 환전할게요. 여기 여권 있어요.",
        "vi": "Tôi chỉ đổi 100.000 won thôi. Hộ chiếu đây ạ."
      }
    ],
    "builder": {
      "vi": "Tôi chỉ đổi 100.000 won thôi",
      "tokens": [
        "10만",
        "원만",
        "환전할게요"
      ],
      "distractors": [
        "여권"
      ]
    },
    "quiz": [
      {
        "q": "Nhân viên đề nghị giúp đỡ:",
        "options": [
          "도와 주세요?",
          "도와 드릴까요?",
          "도와 줄게요?",
          "도와 보았어요?"
        ],
        "ans": 1,
        "exp": "도와 드릴까요?"
      },
      {
        "q": "Hứa 'Ngày mai mình gọi':",
        "options": [
          "내일 전화할게요",
          "내일 전화할까요",
          "전화하거나",
          "전화했어요"
        ],
        "ans": 0,
        "exp": "전화할게요."
      }
    ]
  },
  {
    "id": "2-5-1",
    "book": 2,
    "chapterId": "2-5",
    "code": "5-1",
    "koTitle": "경주에 간 적이 있어요?",
    "viTitle": "Kể trải nghiệm du lịch cố đô Gyeongju",
    "output": {
      "scene": "Ngồi nhâm nhi cà phê cùng Hachiware, bạn kể về thời gian học tiếng Hàn và chuyến đi đáng nhớ.",
      "partner": "Hachiware",
      "partnerKo": "한국어를 배운 지 얼마나 됐어요? 경주에 간 적이 있어요?",
      "partnerVi": "Cậu học tiếng Hàn được bao lâu rồi? Đã từng đi Gyeongju chưa?",
      "taskVi": "Trả lời: 'Tôi học tiếng Hàn đã được 1 năm rồi.'",
      "targetKo": "한국어를 배운 지 1년이 됐어요",
      "writePrompt": "Viết tay cụm '간 적이 있어요' (đã từng đi)."
    },
    "vocab": [
      {
        "ko": "경주",
        "pron": "[경주]",
        "vi": "cố đô Gyeongju",
        "cat": "Du lịch"
      },
      {
        "ko": "전통 마을",
        "pron": "[전통 마을]",
        "vi": "làng truyền thống",
        "cat": "Du lịch"
      },
      {
        "ko": "경험",
        "pron": "[경험]",
        "vi": "trải nghiệm",
        "cat": "Trải nghiệm"
      },
      {
        "ko": "기억에 남다",
        "pron": "[기어게 남따]",
        "vi": "đáng nhớ",
        "cat": "Cảm xúc"
      },
      {
        "ko": "벌써",
        "pron": "[벌써]",
        "vi": "đã ... rồi",
        "cat": "Phó từ"
      }
    ],
    "grammar": [
      {
        "title": "-(으)ㄴ 적이 있다/없다",
        "meaning": "Đã từng / Chưa từng.",
        "form": "경주에 간 적이 있어요?",
        "examples": [
          {
            "ko": "스키를 탄 적이 없어요.",
            "vi": "Tôi chưa từng trượt tuyết."
          }
        ]
      },
      {
        "title": "-(으)ㄴ 지 ~이/가 되다",
        "meaning": "Đã được bao lâu kể từ khi...",
        "form": "한국에 온 지 1년이 됐어요.",
        "examples": [
          {
            "ko": "배운 지 6개월이 됐어요.",
            "vi": "Học được 6 tháng rồi."
          }
        ]
      }
    ],
    "dialogue": [
      {
        "speaker": "민호",
        "ko": "한국에 온 지 얼마나 됐어요?",
        "vi": "Bạn sang Hàn được bao lâu rồi?"
      },
      {
        "speaker": "제인",
        "ko": "벌써 1년이 됐어요! 경주에도 간 적이 있어요.",
        "vi": "Đã 1 năm rồi! Mình cũng từng đi Gyeongju."
      }
    ],
    "builder": {
      "vi": "Bạn đã từng đến Gyeongju chưa?",
      "tokens": [
        "경주에",
        "간",
        "적이",
        "있어요?"
      ],
      "distractors": [
        "벌써"
      ]
    },
    "quiz": [
      {
        "q": "'Đã từng ăn món này chưa?':",
        "options": [
          "먹는 적이 있어요?",
          "먹은 적이 있어요?",
          "먹을 적이 있어요?",
          "먹기 적이 있어요?"
        ],
        "ans": 1,
        "exp": "먹은 적이 있어요?"
      },
      {
        "q": "'공부___ 지 3개월이 됐어요.'",
        "options": [
          "한",
          "하는",
          "할",
          "하고"
        ],
        "ans": 0,
        "exp": "공부한 지."
      }
    ]
  },
  {
    "id": "2-5-2",
    "book": 2,
    "chapterId": "2-5",
    "code": "5-2",
    "koTitle": "음악을 들으면서 운동을 하고 있어요",
    "viTitle": "Gọi điện cho bạn lúc đang chạy bộ công viên",
    "output": {
      "scene": "Bạn đang vừa đeo tai nghe vừa chạy bộ ở công viên sông Hàn thì Yuki gọi điện tới.",
      "partner": "유키",
      "partnerKo": "여보세요? 지금 뭐 하고 있어요?",
      "partnerVi": "Alo? Bây giờ cậu đang làm gì thế?",
      "taskVi": "Trả lời: 'Mình đang vừa nghe nhạc vừa tập thể dục.'",
      "targetKo": "음악을 들으면서 운동을 하고 있어요",
      "writePrompt": "Viết tay cụm '들으면서' (vừa nghe vừa...)."
    },
    "vocab": [
      {
        "ko": "조깅하다",
        "pron": "[조깅하다]",
        "vi": "chạy bộ",
        "cat": "Giải trí"
      },
      {
        "ko": "게임",
        "pron": "[게임]",
        "vi": "trò chơi",
        "cat": "Giải trí"
      },
      {
        "ko": "악기",
        "pron": "[악끼]",
        "vi": "nhạc cụ",
        "cat": "Giải trí"
      },
      {
        "ko": "요즘",
        "pron": "[요즘]",
        "vi": "dạo này",
        "cat": "Thời gian"
      },
      {
        "ko": "여가 시간",
        "pron": "[여가 시간]",
        "vi": "thời gian rảnh",
        "cat": "Giải trí"
      }
    ],
    "grammar": [
      {
        "title": "-고 있다 & -(으)면서",
        "meaning": "Đang làm gì & Vừa... vừa...",
        "form": "음악을 들으면서 운동하고 있어요.",
        "examples": [
          {
            "ko": "커피를 마시면서 이야기해요.",
            "vi": "Vừa uống cà phê vừa trò chuyện."
          }
        ]
      },
      {
        "title": "-(으)ㄹ래요?",
        "meaning": "Rủ rê thân mật.",
        "form": "같이 저녁 먹을래요?",
        "examples": [
          {
            "ko": "영화 볼래요?",
            "vi": "Xem phim không?"
          }
        ]
      }
    ],
    "dialogue": [
      {
        "speaker": "유키",
        "ko": "지금 뭐 하고 있어요?",
        "vi": "Giờ cậu đang làm gì thế?"
      },
      {
        "speaker": "민",
        "ko": "음악을 들으면서 조깅하고 있어요!",
        "vi": "Mình đang vừa nghe nhạc vừa chạy bộ!"
      }
    ],
    "builder": {
      "vi": "Tôi đang vừa nghe nhạc vừa tập thể dục",
      "tokens": [
        "음악을",
        "들으면서",
        "운동하고",
        "있어요"
      ],
      "distractors": [
        "요즘"
      ]
    },
    "quiz": [
      {
        "q": "Chia '듣다' với -(으)면서:",
        "options": [
          "듣으면서",
          "들으면서",
          "듣면서",
          "들면서"
        ],
        "ans": 1,
        "exp": "들으면서."
      },
      {
        "q": "'Đang đọc sách':",
        "options": [
          "책을 읽고 있어요",
          "읽은 적이 있어요",
          "읽을래요",
          "읽게"
        ],
        "ans": 0,
        "exp": "읽고 있어요."
      }
    ]
  },
  {
    "id": "2-5-3",
    "book": 2,
    "chapterId": "2-5",
    "code": "5-3",
    "koTitle": "모르는 것이 있으면 언제든지 물어 보세요",
    "viTitle": "Tốt nghiệp Sơ cấp 2 cùng thầy Jeong & Chiikawa!",
    "output": {
      "scene": "Buổi học cuối cùng của Sơ cấp 2! Thầy Jeong Hamin chúc mừng bạn và hội Chiikawa đã hoàn thành chặng đường.",
      "partner": "정하민 선생님",
      "partnerKo": "초급 2를 다 끝냈어요! 정말 기쁘겠어요!",
      "partnerVi": "Em đã hoàn thành hết Sơ cấp 2 rồi! Chắc vui lắm nhỉ!",
      "taskVi": "Nói lời cảm ơn: 'Cảm ơn thầy! Em đã học tiếng Hàn rất vui ạ.'",
      "targetKo": "감사합니다 한국어를 재미있게 배웠어요",
      "writePrompt": "Viết tay lời chúc mừng bản thân: '재미있게 배웠어요' (Đã học thật vui)."
    },
    "vocab": [
      {
        "ko": "언제든지",
        "pron": "[언제든지]",
        "vi": "bất cứ lúc nào",
        "cat": "Từ + 든지"
      },
      {
        "ko": "어디든지",
        "pron": "[어디든지]",
        "vi": "bất cứ đâu",
        "cat": "Từ + 든지"
      },
      {
        "ko": "기쁘다",
        "pron": "[기쁘다]",
        "vi": "vui mừng",
        "cat": "Cảm xúc"
      },
      {
        "ko": "편하다",
        "pron": "[편하다]",
        "vi": "thoải mái",
        "cat": "Cảm xúc"
      },
      {
        "ko": "물어보다",
        "pron": "[무러보다]",
        "vi": "hỏi thử",
        "cat": "Động từ"
      }
    ],
    "grammar": [
      {
        "title": "-고 나서 & -게",
        "meaning": "Sau khi làm xong hẳn & Phó từ hóa tính từ.",
        "form": "숙제를 하고 나서 | 맛있게 먹었어요",
        "examples": [
          {
            "ko": "편하게 물어 보세요.",
            "vi": "Hãy hỏi thoải mái nhé."
          }
        ]
      },
      {
        "title": "-겠어요 (Chắc hẳn là...)",
        "meaning": "Dự đoán, đồng cảm.",
        "form": "시험이 끝나서 정말 기쁘겠어요!",
        "examples": [
          {
            "ko": "정말 맛있겠어요.",
            "vi": "Trông ngon quá đi."
          }
        ]
      }
    ],
    "dialogue": [
      {
        "speaker": "정하민 선생님",
        "ko": "모르는 것이 있으면 언제든지 물어 보세요!",
        "vi": "Có gì không biết cứ hỏi bất cứ lúc nào nhé!"
      },
      {
        "speaker": "민",
        "ko": "감사합니다! 한국어를 재미있게 배웠어요!",
        "vi": "Em cảm ơn thầy! Em đã học tiếng Hàn rất vui ạ!"
      }
    ],
    "builder": {
      "vi": "Hãy hỏi thoải mái bất cứ lúc nào",
      "tokens": [
        "언제든지",
        "편하게",
        "물어",
        "보세요"
      ],
      "distractors": [
        "슬프다"
      ]
    },
    "quiz": [
      {
        "q": "'옷을 ___ 입으세요.' (따뜻하다)",
        "options": [
          "따뜻한",
          "따뜻하게",
          "따뜻해서",
          "따뜻하고"
        ],
        "ans": 1,
        "exp": "따뜻하게."
      },
      {
        "q": "Đồng cảm 'Chắc mệt lắm nhỉ':",
        "options": [
          "정말 힘들겠어요!",
          "힘들래요!",
          "힘들고 나서요!",
          "힘들면 안 돼요!"
        ],
        "ans": 0,
        "exp": "힘들겠어요!"
      }
    ]
  }
];
