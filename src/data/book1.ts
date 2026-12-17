import type { Unit } from "../types/curriculum";

export const BOOK1_UNITS: Unit[] = [
  {
    "id": "1-1-1",
    "book": 1,
    "chapterId": "1-1",
    "code": "1-1",
    "koTitle": "한글을 배워요 ①",
    "viTitle": "Đọc chuẩn Nguyên âm & Phụ âm đơn",
    "tag": "Ôn nhanh",
    "output": {
      "scene": "Tại quán cà phê Seoul, Hachiware chỉ vào biển hiệu và đồ vật quanh bàn để bạn luyện đọc to cho chuẩn khẩu hình.",
      "partner": "Hachiware",
      "partnerKo": "이거 읽어 볼래요? 가, 나, 다, 가수, 모자!",
      "partnerVi": "Cậu thử đọc mấy từ này xem? Ca sĩ, cái mũ!",
      "taskVi": "Đọc to câu: 'Ca sĩ, cái cây, cái mũ, bản đồ'",
      "targetKo": "가수, 나무, 모자, 지도",
      "writePrompt": "Viết tay từ '가수' (ca sĩ) hoặc '모자' (cái mũ) lên bảng Canvas."
    },
    "vocab": [
      {
        "ko": "아이",
        "pron": "[아이]",
        "vi": "em bé",
        "cat": "Nguyên âm"
      },
      {
        "ko": "오이",
        "pron": "[오이]",
        "vi": "dưa chuột",
        "cat": "Nguyên âm"
      },
      {
        "ko": "가수",
        "pron": "[가수]",
        "vi": "ca sĩ",
        "cat": "Cơ bản"
      },
      {
        "ko": "나무",
        "pron": "[나무]",
        "vi": "cái cây",
        "cat": "Cơ bản"
      },
      {
        "ko": "구두",
        "pron": "[구두]",
        "vi": "giày da",
        "cat": "Cơ bản"
      },
      {
        "ko": "모자",
        "pron": "[모자]",
        "vi": "cái mũ",
        "cat": "Cơ bản"
      },
      {
        "ko": "지도",
        "pron": "[지도]",
        "vi": "bản đồ",
        "cat": "Cơ bản"
      },
      {
        "ko": "버스",
        "pron": "[버스]",
        "vi": "xe buýt",
        "cat": "Cơ bản"
      }
    ],
    "grammar": [
      {
        "title": "Cấu trúc âm tiết C + V",
        "meaning": "Mỗi âm tiết gồm phụ âm đầu + nguyên âm.",
        "form": "Nguyên âm đứng (ㅏ,ㅓ,ㅣ): bên phải (가, 나)\nNguyên âm nằm (ㅗ,ㅜ,ㅡ): bên dưới (고, 누)",
        "examples": [
          {
            "ko": "가수 / 나무",
            "vi": "Ca sĩ / Cái cây"
          }
        ]
      },
      {
        "title": "Phụ âm câm ㅇ ở đầu",
        "meaning": "Âm tiết bắt đầu bằng nguyên âm phải có ㅇ phía trước.",
        "form": "ㅇ + ㅏ = 아 | ㅇ + ㅗ = 오",
        "examples": [
          {
            "ko": "오이 / 아이",
            "vi": "Dưa chuột / Em bé"
          }
        ]
      }
    ],
    "dialogue": [
      {
        "speaker": "Hachiware",
        "ko": "같이 읽어 봅시다. 가수, 나무, 모자!",
        "vi": "Mình cùng đọc nhé. Ca sĩ, cái cây, cái mũ!"
      },
      {
        "speaker": "Bạn",
        "ko": "가수, 나무, 모자, 지도!",
        "vi": "Ca sĩ, cái cây, cái mũ, bản đồ!"
      }
    ],
    "builder": {
      "vi": "Em bé và dưa chuột",
      "tokens": [
        "아이",
        "하고",
        "오이"
      ],
      "distractors": [
        "버스"
      ]
    },
    "quiz": [
      {
        "q": "Từ nào nghĩa là 'dưa chuột'?",
        "options": [
          "아이",
          "오이",
          "우애",
          "나이"
        ],
        "ans": 1,
        "exp": "오이 = dưa chuột."
      },
      {
        "q": "Ghép ㄴ với ㅜ viết thế nào?",
        "options": [
          "Viết bên phải",
          "Viết bên dưới (누)",
          "Viết bên trên",
          "Không cần phụ âm"
        ],
        "ans": 1,
        "exp": "Nguyên âm nằm (ㅗ, ㅜ, ㅡ) viết dưới phụ âm."
      }
    ]
  },
  {
    "id": "1-1-2",
    "book": 1,
    "chapterId": "1-1",
    "code": "1-2",
    "koTitle": "한글을 배워요 ②",
    "viTitle": "Phân biệt Âm căng, Bật hơi & Nguyên âm đôi",
    "tag": "Ôn nhanh",
    "output": {
      "scene": "Usagi gọi đồ uống ở quán cà phê và đố bạn bật hơi thật rõ để nhân viên nghe không bị nhầm!",
      "partner": "Usagi",
      "partnerKo": "커피 마실래요? 우유 마실래요?",
      "partnerVi": "Cậu uống cà phê hay uống sữa nào?",
      "taskVi": "Đọc to câu: 'Cà phê và sữa và táo' (chú ý bật hơi ㅋ, ㅍ)",
      "targetKo": "커피하고 우유하고 사과",
      "writePrompt": "Viết tay từ '커피' (cà phê) và '사과' (táo) lên bảng Canvas."
    },
    "vocab": [
      {
        "ko": "오빠",
        "pron": "[오빠]",
        "vi": "anh trai (nữ gọi)",
        "cat": "Âm căng"
      },
      {
        "ko": "아빠",
        "pron": "[아빠]",
        "vi": "bố / ba",
        "cat": "Âm căng"
      },
      {
        "ko": "커피",
        "pron": "[커피]",
        "vi": "cà phê",
        "cat": "Bật hơi"
      },
      {
        "ko": "토끼",
        "pron": "[토끼]",
        "vi": "con thỏ",
        "cat": "Bật hơi"
      },
      {
        "ko": "기차",
        "pron": "[기차]",
        "vi": "tàu hỏa",
        "cat": "Bật hơi"
      },
      {
        "ko": "우유",
        "pron": "[우유]",
        "vi": "sữa tươi",
        "cat": "Nguyên âm đôi"
      },
      {
        "ko": "사과",
        "pron": "[사과]",
        "vi": "quả táo",
        "cat": "Nguyên âm đôi"
      },
      {
        "ko": "의사",
        "pron": "[의사]",
        "vi": "bác sĩ",
        "cat": "Nguyên âm đôi"
      }
    ],
    "grammar": [
      {
        "title": "Thường – Căng – Bật hơi",
        "meaning": "Phân biệt rõ luồng hơi khi phát âm.",
        "form": "Thường: ㄱ,ㄷ,ㅂ,ㅅ,ㅈ | Căng: ㄲ,ㄸ,ㅃ,ㅆ,ㅉ | Bật hơi: ㅋ,ㅌ,ㅍ,ㅊ",
        "tip": "Đọc ㅋ/ㅌ/ㅍ/ㅊ phải bật gió mạnh như có chữ h.",
        "examples": [
          {
            "ko": "도끼 (rìu) vs 토끼 (thỏ)",
            "vi": "Phân biệt ㄷ và ㅌ"
          }
        ]
      },
      {
        "title": "Nguyên âm đôi",
        "meaning": "Âm lướt y- và w-.",
        "form": "ㅑ,ㅕ,ㅛ,ㅠ,ㅒ,ㅖ | ㅘ,ㅝ,ㅟ,ㅙ,ㅞ,ㅚ,ㅢ",
        "examples": [
          {
            "ko": "사과 / 우유 / 의자",
            "vi": "Táo / Sữa / Ghế"
          }
        ]
      }
    ],
    "dialogue": [
      {
        "speaker": "Usagi",
        "ko": "토끼하고 도끼를 구분할 수 있어요?",
        "vi": "Cậu phân biệt được con thỏ với cái rìu không?"
      },
      {
        "speaker": "Bạn",
        "ko": "네! 토끼는 바람이 나와요!",
        "vi": "Có chứ! '토끼' bật hơi gió ra ngoài!"
      }
    ],
    "builder": {
      "vi": "Cà phê và sữa tươi",
      "tokens": [
        "커피",
        "하고",
        "우유"
      ],
      "distractors": [
        "기차"
      ]
    },
    "quiz": [
      {
        "q": "Nhóm nào toàn phụ âm bật hơi?",
        "options": [
          "ㄲ, ㄸ, ㅃ, ㅆ",
          "ㅋ, ㅌ, ㅍ, ㅊ",
          "ㄱ, ㄴ, ㄷ, ㄹ",
          "ㅏ, ㅓ, ㅗ, ㅜ"
        ],
        "ans": 1,
        "exp": "ㅋ, ㅌ, ㅍ, ㅊ là 4 phụ âm bật hơi."
      },
      {
        "q": "Cặp từ phân biệt ㅅ và ㅆ:",
        "options": [
          "사다 - 싸다",
          "가수 - 나무",
          "커피 - 피자",
          "우유 - 여우"
        ],
        "ans": 0,
        "exp": "사다 (mua) vs 싸다 (rẻ)."
      }
    ]
  },
  {
    "id": "1-1-3",
    "book": 1,
    "chapterId": "1-1",
    "code": "1-3",
    "koTitle": "한글을 배워요 ③",
    "viTitle": "Patchim (받침) & Quy tắc Nối âm (연음)",
    "tag": "Rất quan trọng",
    "output": {
      "scene": "Chiikawa thắc mắc sao người Hàn đọc '한국어' nghe như '한구거'. Bạn hãy nói to câu sau theo đúng quy tắc nối âm!",
      "partner": "Chiikawa",
      "partnerKo": "한국어 발음이 어때요?",
      "partnerVi": "Phát âm tiếng Hàn thấy thế nào?",
      "taskVi": "Nói to câu: 'Tôi thích tiếng Hàn' (nhớ nối âm [한구거가 조아요]!)",
      "targetKo": "한국어가 좋아요",
      "writePrompt": "Viết tay cụm '한국어가 좋아요' (để nhớ cách viết gốc dù đọc nối âm)."
    },
    "vocab": [
      {
        "ko": "한국어",
        "pron": "[한구거]",
        "vi": "tiếng Hàn Quốc",
        "cat": "Nối âm"
      },
      {
        "ko": "얼음",
        "pron": "[어름]",
        "vi": "nước đá",
        "cat": "Nối âm"
      },
      {
        "ko": "월요일",
        "pron": "[워료일]",
        "vi": "thứ Hai",
        "cat": "Nối âm"
      },
      {
        "ko": "생일",
        "pron": "[생일]",
        "vi": "sinh nhật (ㅇ không nối)",
        "cat": "Ngoại lệ"
      },
      {
        "ko": "좋아요",
        "pron": "[조아요]",
        "vi": "tốt / thích (ㅎ câm)",
        "cat": "Ngoại lệ"
      },
      {
        "ko": "먹어요",
        "pron": "[머거요]",
        "vi": "ăn",
        "cat": "Nối âm"
      },
      {
        "ko": "있어요",
        "pron": "[이써요]",
        "vi": "có / ở",
        "cat": "Nối âm"
      },
      {
        "ko": "읽다",
        "pron": "[익따]",
        "vi": "đọc (patchim kép)",
        "cat": "겹받침"
      }
    ],
    "grammar": [
      {
        "title": "7 âm đại diện của Patchim",
        "meaning": "Mọi phụ âm cuối quy về 7 âm đại diện.",
        "form": "ㄱ,ㄲ,ㅋ→[k] | ㄴ→[n] | ㄷ,ㅅ,ㅆ,ㅈ,ㅊ,ㅌ,ㅎ→[t] | ㄹ→[l] | ㅁ→[m] | ㅂ,ㅍ→[p] | ㅇ→[ng]",
        "examples": [
          {
            "ko": "책 [책], 옷 [옫], 꽃 [꼳]",
            "vi": "Sách, quần áo, hoa"
          }
        ]
      },
      {
        "title": "Nối âm (연음) & 2 Ngoại lệ",
        "meaning": "Patchim gặp ㅇ thì nối sang. Riêng ㅇ không nối, ㅎ câm.",
        "form": "한국어→[한구거] | 생일→[생일] | 좋아요→[조아요]",
        "examples": [
          {
            "ko": "한국어가 좋아요.",
            "vi": "Tôi thích tiếng Hàn."
          }
        ]
      }
    ],
    "dialogue": [
      {
        "speaker": "Chiikawa",
        "ko": "한국어는 어떻게 읽어요?",
        "vi": "Từ 한국어 đọc thế nào nhỉ?"
      },
      {
        "speaker": "Bạn",
        "ko": "[한구거]라고 읽어요. 그리고 한국어가 좋아요!",
        "vi": "Đọc là [한구거] đó. Và mình thích tiếng Hàn lắm!"
      }
    ],
    "builder": {
      "vi": "Tôi thích tiếng Hàn",
      "tokens": [
        "한국어가",
        "좋아요"
      ],
      "distractors": [
        "얼음"
      ]
    },
    "quiz": [
      {
        "q": "Phát âm chuẩn của '한국어':",
        "options": [
          "[한국어]",
          "[한구거]",
          "[한구어]",
          "[항구거]"
        ],
        "ans": 1,
        "exp": "Patchim ㄱ nối sang ㅇ → [한구거]."
      },
      {
        "q": "Phát âm chuẩn của '좋아요':",
        "options": [
          "[조하요]",
          "[졷아요]",
          "[조아요]",
          "[좋아요]"
        ],
        "ans": 2,
        "exp": "ㅎ gặp nguyên âm bị câm → [조아요]."
      }
    ]
  },
  {
    "id": "1-2-1",
    "book": 1,
    "chapterId": "1-2",
    "code": "2-1",
    "koTitle": "만나서 반갑습니다",
    "viTitle": "Lần đầu gặp bạn Hàn Quốc",
    "tag": "Bắt đầu tại đây",
    "output": {
      "scene": "Ngày đầu tiên nhập học tại Đại học Hanguk, bạn Minho chủ động bắt chuyện làm quen với bạn.",
      "partner": "Minho",
      "partnerKo": "안녕하세요. 김민호입니다. 만나서 반갑습니다!",
      "partnerVi": "Xin chào. Mình là Kim Minho. Rất vui được gặp bạn!",
      "taskVi": "Đáp lại lịch sự: 'Xin chào. Rất vui được gặp bạn.'",
      "targetKo": "안녕하세요 만나서 반갑습니다",
      "writePrompt": "Viết tay lời chào '안녕하세요' lên bảng Canvas (thử ẩn chữ mờ để tự nhớ!)."
    },
    "vocab": [
      {
        "ko": "안녕하세요",
        "pron": "[안뇽하세요]",
        "vi": "Xin chào",
        "cat": "Chào hỏi"
      },
      {
        "ko": "만나서 반갑습니다",
        "pron": "[만나서 반갑씀니다]",
        "vi": "Rất vui được gặp bạn",
        "cat": "Chào hỏi"
      },
      {
        "ko": "고맙습니다",
        "pron": "[고맙씀니다]",
        "vi": "Cảm ơn",
        "cat": "Chào hỏi"
      },
      {
        "ko": "미안합니다",
        "pron": "[미안함니다]",
        "vi": "Xin lỗi",
        "cat": "Chào hỏi"
      },
      {
        "ko": "괜찮습니다",
        "pron": "[괜찬씀니다]",
        "vi": "Không sao đâu",
        "cat": "Chào hỏi"
      },
      {
        "ko": "공부하다",
        "pron": "[공부하다]",
        "vi": "học bài",
        "cat": "Động từ"
      },
      {
        "ko": "재미있다",
        "pron": "[재미읻따]",
        "vi": "thú vị",
        "cat": "Tính từ"
      }
    ],
    "grammar": [
      {
        "title": "-ㅂ니다/습니다 & -ㅂ니까/습니까?",
        "meaning": "Đuôi câu trang trọng lịch sự dùng với Động/Tính từ.",
        "form": "Không patchim + -ㅂ니다/-ㅂ니까? | Có patchim + -습니다/-습니까?",
        "examples": [
          {
            "ko": "공부합니다. / 먹습니까?",
            "vi": "Tôi học bài. / Bạn có ăn không?"
          }
        ]
      },
      {
        "title": "이/가 & 입니다/입니까?",
        "meaning": "Tiểu từ chủ ngữ và đuôi câu giới thiệu danh tính.",
        "form": "Có patchim + 이 | Không patchim + 가 | N + 입니다",
        "examples": [
          {
            "ko": "한국어가 재미있습니다.",
            "vi": "Tiếng Hàn rất thú vị."
          }
        ]
      }
    ],
    "dialogue": [
      {
        "speaker": "민호",
        "ko": "안녕하세요. 김민호입니다. 만나서 반갑습니다.",
        "vi": "Xin chào. Mình là Kim Minho. Rất vui được gặp bạn."
      },
      {
        "speaker": "제인",
        "ko": "안녕하세요. 제인입니다. 한국 생활이 아주 좋습니다.",
        "vi": "Xin chào. Mình là Jane. Cuộc sống ở Hàn rất tốt ạ."
      }
    ],
    "builder": {
      "vi": "Tiếng Hàn rất thú vị",
      "tokens": [
        "한국어가",
        "재미있습니다"
      ],
      "distractors": [
        "미안합니다"
      ]
    },
    "quiz": [
      {
        "q": "Chia '읽다' sang đuôi trang trọng:",
        "options": [
          "읽ㅂ니다",
          "읽습니다",
          "읽입니다",
          "읽습니까"
        ],
        "ans": 1,
        "exp": "읽 có patchim → 읽습니다."
      },
      {
        "q": "Đáp lại '미안합니다' lịch sự:",
        "options": [
          "안녕히 가세요",
          "괜찮습니다",
          "만나서 반갑습니다",
          "안녕하세요"
        ],
        "ans": 1,
        "exp": "괜찮습니다 = Không sao đâu."
      }
    ]
  },
  {
    "id": "1-2-2",
    "book": 1,
    "chapterId": "1-2",
    "code": "2-2",
    "koTitle": "저는 제인입니다",
    "viTitle": "Giới thiệu quốc tịch & nghề nghiệp",
    "output": {
      "scene": "Trong buổi giao lưu câu lạc bộ sinh viên ở Seoul, Hachiware hỏi bạn đến từ nước nào.",
      "partner": "Hachiware",
      "partnerKo": "어느 나라 사람입니까? 학생입니까?",
      "partnerVi": "Bạn là người nước nào vậy? Bạn là sinh viên à?",
      "taskVi": "Tự giới thiệu: 'Tôi là người Việt Nam. Tôi là sinh viên.'",
      "targetKo": "저는 베트남 사람입니다 학생입니다",
      "writePrompt": "Viết tay cụm '베트남 사람' (người Việt Nam) lên bảng Canvas."
    },
    "vocab": [
      {
        "ko": "한국 사람",
        "pron": "[한국 싸람]",
        "vi": "người Hàn Quốc",
        "cat": "Quốc tịch"
      },
      {
        "ko": "베트남 사람",
        "pron": "[베트남 싸람]",
        "vi": "người Việt Nam",
        "cat": "Quốc tịch"
      },
      {
        "ko": "미국",
        "pron": "[미국]",
        "vi": "Mỹ",
        "cat": "Quốc gia"
      },
      {
        "ko": "일본",
        "pron": "[일본]",
        "vi": "Nhật Bản",
        "cat": "Quốc gia"
      },
      {
        "ko": "회사원",
        "pron": "[회사원]",
        "vi": "nhân viên công ty",
        "cat": "Nghề nghiệp"
      },
      {
        "ko": "학생",
        "pron": "[학쌩]",
        "vi": "học sinh / sinh viên",
        "cat": "Nghề nghiệp"
      }
    ],
    "grammar": [
      {
        "title": "어느 (Nào) & 은/는 (Chủ đề)",
        "meaning": "Hỏi lựa chọn và đánh dấu chủ đề câu.",
        "form": "어느 나라 | Có patchim + 은 / Không patchim + 는",
        "examples": [
          {
            "ko": "저는 베트남 사람입니다.",
            "vi": "Tôi là người Việt Nam."
          }
        ]
      },
      {
        "title": "이/가 아닙니다 (Không phải là)",
        "meaning": "Phủ định của 입니다.",
        "form": "N + 이/가 아닙니다",
        "examples": [
          {
            "ko": "저는 회사원이 아닙니다.",
            "vi": "Tôi không phải nhân viên công ty."
          }
        ]
      }
    ],
    "dialogue": [
      {
        "speaker": "민호",
        "ko": "민 씨는 어느 나라 사람입니까?",
        "vi": "Min là người nước nào?"
      },
      {
        "speaker": "민",
        "ko": "저는 베트남 사람입니다. 학생입니다.",
        "vi": "Tôi là người Việt Nam. Tôi là sinh viên."
      }
    ],
    "builder": {
      "vi": "Tôi là người Việt Nam",
      "tokens": [
        "저는",
        "베트남",
        "사람입니다"
      ],
      "distractors": [
        "아닙니다"
      ]
    },
    "quiz": [
      {
        "q": "'제인은 ___ 나라 사람입니까?'",
        "options": [
          "무엇",
          "어느",
          "누구",
          "어디"
        ],
        "ans": 1,
        "exp": "어느 나라 사람 = người nước nào."
      },
      {
        "q": "Phủ định '학생입니다':",
        "options": [
          "학생는 아닙니다",
          "학생이 아닙니다",
          "학생가 아닙니다",
          "학생 아닙니다"
        ],
        "ans": 1,
        "exp": "학생이 아닙니다."
      }
    ]
  },
  {
    "id": "1-2-3",
    "book": 1,
    "chapterId": "1-2",
    "code": "2-3",
    "koTitle": "이 사람은 누구예요?",
    "viTitle": "Khoe ảnh gia đình cùng bạn mới",
    "output": {
      "scene": "Bạn đang mở ảnh gia đình trong điện thoại cho bạn cùng phòng Jiyoung xem.",
      "partner": "지영",
      "partnerKo": "이 사진의 사람은 누구예요? 회사원이세요?",
      "partnerVi": "Người trong ảnh này là ai thế? Có phải nhân viên công ty không?",
      "taskVi": "Trả lời bằng kính ngữ: 'Là bố mình. Bố là giáo viên.'",
      "targetKo": "우리 아버지세요 선생님이세요",
      "writePrompt": "Viết tay từ '아버지' (bố) hoặc '선생님' (giáo viên)."
    },
    "vocab": [
      {
        "ko": "가족",
        "pron": "[가족]",
        "vi": "gia đình",
        "cat": "Gia đình"
      },
      {
        "ko": "아버지",
        "pron": "[아버지]",
        "vi": "bố",
        "cat": "Gia đình"
      },
      {
        "ko": "어머니",
        "pron": "[어머니]",
        "vi": "mẹ",
        "cat": "Gia đình"
      },
      {
        "ko": "언니",
        "pron": "[언니]",
        "vi": "chị gái (nữ gọi)",
        "cat": "Gia đình"
      },
      {
        "ko": "동생",
        "pron": "[동생]",
        "vi": "em",
        "cat": "Gia đình"
      },
      {
        "ko": "선생님",
        "pron": "[선생님]",
        "vi": "giáo viên",
        "cat": "Nghề nghiệp"
      }
    ],
    "grammar": [
      {
        "title": "이에요/예요 & 이/가 아니에요",
        "meaning": "Đuôi câu thân mật lịch sự.",
        "form": "Patchim + 이에요 | Không patchim + 예요",
        "examples": [
          {
            "ko": "이 사람은 누구예요?",
            "vi": "Người này là ai?"
          }
        ]
      },
      {
        "title": "Kính ngữ -(으)세요 ①",
        "meaning": "Tôn kính người lớn tuổi.",
        "form": "아버지는 선생님이세요.",
        "examples": [
          {
            "ko": "어머니는 요리사세요.",
            "vi": "Mẹ tôi là đầu bếp."
          }
        ]
      }
    ],
    "dialogue": [
      {
        "speaker": "지영",
        "ko": "이 사람은 누구예요?",
        "vi": "Người này là ai thế?"
      },
      {
        "speaker": "제인",
        "ko": "우리 아버지세요. 의사세요.",
        "vi": "Là bố mình đấy. Bố là bác sĩ."
      }
    ],
    "builder": {
      "vi": "Người này là ai vậy?",
      "tokens": [
        "이",
        "사람은",
        "누구예요?"
      ],
      "distractors": [
        "가족"
      ]
    },
    "quiz": [
      {
        "q": "Chọn đuôi đúng cho '요리사':",
        "options": [
          "요리사이에요",
          "요리사예요",
          "요리사가 예요",
          "요리사세요요"
        ],
        "ans": 1,
        "exp": "요리사 không patchim → 요리사예요."
      },
      {
        "q": "Kính ngữ đúng: 'Mẹ là giáo viên'",
        "options": [
          "어머니는 선생님이에요",
          "어머니는 선생님이세요",
          "어머니는 선생님세요",
          "어머니는 선생님으세요"
        ],
        "ans": 1,
        "exp": "선생님이세요."
      }
    ]
  },
  {
    "id": "1-3-1",
    "book": 1,
    "chapterId": "1-3",
    "code": "3-1",
    "koTitle": "몇 시에 일어나요?",
    "viTitle": "Kể lịch sinh hoạt hằng ngày",
    "output": {
      "scene": "Chiikawa buồn ngủ ngáp ngắn ngáp dài vì thức dậy muộn, hỏi xem bạn thường dậy lúc mấy giờ.",
      "partner": "Chiikawa",
      "partnerKo": "보통 몇 시에 일어나요? 아침에 뭐 해요?",
      "partnerVi": "Cậu thường thức dậy lúc mấy giờ? Buổi sáng làm gì thế?",
      "taskVi": "Trả lời: 'Tôi thức dậy lúc 7 giờ. Tôi uống cà phê.'",
      "targetKo": "7시에 일어나요 커피를 마셔요",
      "writePrompt": "Viết tay động từ '일어나요' (thức dậy) lên bảng Canvas."
    },
    "vocab": [
      {
        "ko": "일어나다",
        "pron": "[이러나다]",
        "vi": "thức dậy",
        "cat": "Sinh hoạt"
      },
      {
        "ko": "운동하다",
        "pron": "[운동하다]",
        "vi": "tập thể dục",
        "cat": "Sinh hoạt"
      },
      {
        "ko": "오전",
        "pron": "[오전]",
        "vi": "buổi sáng (AM)",
        "cat": "Thời gian"
      },
      {
        "ko": "오후",
        "pron": "[오후]",
        "vi": "buổi chiều (PM)",
        "cat": "Thời gian"
      },
      {
        "ko": "보통",
        "pron": "[보통]",
        "vi": "thường ngày",
        "cat": "Phó từ"
      },
      {
        "ko": "지금",
        "pron": "[지금]",
        "vi": "bây giờ",
        "cat": "Thời gian"
      }
    ],
    "grammar": [
      {
        "title": "을/를 & 에 ① (Thời gian)",
        "meaning": "Tiểu từ tân ngữ và thời điểm (không dùng 에 với 오늘/내일/어제/지금).",
        "form": "7시에 일어나요 / 커피를 마셔요",
        "examples": [
          {
            "ko": "아침에 밥을 먹어요.",
            "vi": "Buổi sáng tôi ăn cơm."
          }
        ]
      },
      {
        "title": "Chia đuôi -아요/어요",
        "meaning": "Đuôi câu giao tiếp tự nhiên.",
        "form": "ㅏ,ㅗ→아요 | Khác→어요 | 하다→해요",
        "examples": [
          {
            "ko": "9시에 공부해요.",
            "vi": "9 giờ tôi học bài."
          }
        ]
      }
    ],
    "dialogue": [
      {
        "speaker": "민호",
        "ko": "보통 몇 시에 일어나요?",
        "vi": "Bạn thường dậy mấy giờ?"
      },
      {
        "speaker": "제인",
        "ko": "7시에 일어나요. 9시에 수업을 해요.",
        "vi": "Mình dậy lúc 7 giờ. 9 giờ có tiết học."
      }
    ],
    "builder": {
      "vi": "Tôi thức dậy lúc 7 giờ",
      "tokens": [
        "저는",
        "7시에",
        "일어나요"
      ],
      "distractors": [
        "오후"
      ]
    },
    "quiz": [
      {
        "q": "Chia '마시다' sang -아요/어요:",
        "options": [
          "마시아요",
          "마셔요",
          "마시해요",
          "마시요"
        ],
        "ans": 1,
        "exp": "마셔요."
      },
      {
        "q": "Từ nào KHÔNG đi với '에'?",
        "options": [
          "7시",
          "아침",
          "오늘",
          "주말"
        ],
        "ans": 2,
        "exp": "오늘 không đi với 에."
      }
    ]
  },
  {
    "id": "1-3-2",
    "book": 1,
    "chapterId": "1-3",
    "code": "3-2",
    "koTitle": "오늘은 몇 월 며칠이에요?",
    "viTitle": "Hẹn lịch học & Hỏi ngày tháng",
    "output": {
      "scene": "Usagi muốn hẹn bạn đi ăn tokbokki nhưng sợ trùng lịch học của bạn.",
      "partner": "Usagi",
      "partnerKo": "몇 시부터 몇 시까지 수업이 있어요?",
      "partnerVi": "Cậu có tiết học từ mấy giờ đến mấy giờ?",
      "taskVi": "Trả lời: 'Từ 9 giờ đến 1 giờ có tiết học. Hôm nay tôi không đi trường.'",
      "targetKo": "9시부터 1시까지 수업이 있어요",
      "writePrompt": "Viết tay từ '월요일' (thứ Hai) hoặc '약속' (cuộc hẹn)."
    },
    "vocab": [
      {
        "ko": "월요일",
        "pron": "[워료일]",
        "vi": "thứ Hai",
        "cat": "Thứ"
      },
      {
        "ko": "금요일",
        "pron": "[그묘일]",
        "vi": "thứ Sáu",
        "cat": "Thứ"
      },
      {
        "ko": "오늘",
        "pron": "[오늘]",
        "vi": "hôm nay",
        "cat": "Ngày"
      },
      {
        "ko": "내일",
        "pron": "[내일]",
        "vi": "ngày mai",
        "cat": "Ngày"
      },
      {
        "ko": "생일",
        "pron": "[생일]",
        "vi": "sinh nhật",
        "cat": "Ngày lễ"
      },
      {
        "ko": "약속",
        "pron": "[약쏙]",
        "vi": "cuộc hẹn",
        "cat": "Sinh hoạt"
      }
    ],
    "grammar": [
      {
        "title": "부터 ~까지 & 무슨",
        "meaning": "Khoảng thời gian và hỏi loại/thứ.",
        "form": "9시부터 1시까지 | 무슨 요일이에요?",
        "examples": [
          {
            "ko": "오늘은 무슨 요일이에요?",
            "vi": "Hôm nay thứ mấy?"
          }
        ]
      },
      {
        "title": "-지 않다 (Không...)",
        "meaning": "Phủ định động/tính từ.",
        "form": "V/A + -지 않아요",
        "examples": [
          {
            "ko": "일요일에는 학교에 가지 않아요.",
            "vi": "Chủ nhật tôi không đi học."
          }
        ]
      }
    ],
    "dialogue": [
      {
        "speaker": "유키",
        "ko": "오늘은 몇 월 며칠이에요?",
        "vi": "Hôm nay ngày mấy tháng mấy?"
      },
      {
        "speaker": "민",
        "ko": "10월 9일 한글날이에요! 학교에 가지 않아요.",
        "vi": "Ngày 9/10 ngày Hangeul! Không đến trường."
      }
    ],
    "builder": {
      "vi": "Hôm nay là thứ mấy?",
      "tokens": [
        "오늘은",
        "무슨",
        "요일이에요?"
      ],
      "distractors": [
        "시험"
      ]
    },
    "quiz": [
      {
        "q": "Hỏi 'Hôm nay thứ mấy?':",
        "options": [
          "몇 요일이에요?",
          "무슨 요일이에요?",
          "어느 요일이에요?",
          "누구 요일이에요?"
        ],
        "ans": 1,
        "exp": "무슨 요일이에요?"
      },
      {
        "q": "Phủ định '먹어요' với -지 않다:",
        "options": [
          "먹지 않아요",
          "먹어지 않아요",
          "않 먹어요",
          "먹지 아니에요"
        ],
        "ans": 0,
        "exp": "먹지 않아요."
      }
    ]
  },
  {
    "id": "1-3-3",
    "book": 1,
    "chapterId": "1-3",
    "code": "3-3",
    "koTitle": "주말에 무엇을 했어요?",
    "viTitle": "Kể chuyện cuối tuần đã qua",
    "output": {
      "scene": "Sáng thứ Hai gặp lại ở lớp tiếng Hàn, Minho hỏi thăm xem cuối tuần bạn đã đi đâu làm gì.",
      "partner": "민호",
      "partnerKo": "주말에 무엇을 했어요? 재미있었어요?",
      "partnerVi": "Cuối tuần cậu đã làm gì thế? Có vui không?",
      "taskVi": "Kể lại: 'Tôi đã gặp bạn và xem phim.'",
      "targetKo": "친구를 만나고 영화를 봤어요",
      "writePrompt": "Viết tay cụm '영화를 봤어요' (đã xem phim) lên Canvas."
    },
    "vocab": [
      {
        "ko": "주말",
        "pron": "[주말]",
        "vi": "cuối tuần",
        "cat": "Thời gian"
      },
      {
        "ko": "영화",
        "pron": "[영화]",
        "vi": "bộ phim",
        "cat": "Sở thích"
      },
      {
        "ko": "쇼핑하다",
        "pron": "[쇼핑하다]",
        "vi": "mua sắm",
        "cat": "Sở thích"
      },
      {
        "ko": "음악",
        "pron": "[으막]",
        "vi": "âm nhạc",
        "cat": "Sở thích"
      },
      {
        "ko": "친구",
        "pron": "[친구]",
        "vi": "bạn bè",
        "cat": "Người"
      },
      {
        "ko": "쉬다",
        "pron": "[쉬다]",
        "vi": "nghỉ ngơi",
        "cat": "Sinh hoạt"
      }
    ],
    "grammar": [
      {
        "title": "-고 & -(으)ㄴ 후에",
        "meaning": "Và/Rồi & Sau khi làm gì.",
        "form": "밥을 먹은 후에 커피를 마셔요.",
        "examples": [
          {
            "ko": "친구를 만나고 밥을 먹었어요.",
            "vi": "Gặp bạn rồi ăn cơm."
          }
        ]
      },
      {
        "title": "Quá khứ -았어요/었어요",
        "meaning": "Hành động đã xảy ra.",
        "form": "보다→봤어요 | 먹다→먹었어요 | 하다→했어요",
        "examples": [
          {
            "ko": "주말에 영화를 봤어요.",
            "vi": "Cuối tuần tôi đã xem phim."
          }
        ]
      }
    ],
    "dialogue": [
      {
        "speaker": "민호",
        "ko": "주말에 무엇을 했어요?",
        "vi": "Cuối tuần làm gì thế?"
      },
      {
        "speaker": "제인",
        "ko": "지영 씨를 만나고 쇼핑을 했어요!",
        "vi": "Mình gặp Jiyoung rồi đi mua sắm!"
      }
    ],
    "builder": {
      "vi": "Cuối tuần tôi đã xem phim",
      "tokens": [
        "주말에",
        "영화를",
        "봤어요"
      ],
      "distractors": [
        "쉬다"
      ]
    },
    "quiz": [
      {
        "q": "Quá khứ của '보다':",
        "options": [
          "보었어요",
          "봤어요",
          "봐어요",
          "보았어요요"
        ],
        "ans": 1,
        "exp": "봤어요."
      },
      {
        "q": "'점심을 ___ 후에 산책을 했어요.' (먹다)",
        "options": [
          "먹ㄴ",
          "먹은",
          "먹는",
          "먹고"
        ],
        "ans": 1,
        "exp": "먹은 후에."
      }
    ]
  },
  {
    "id": "1-4-1",
    "book": 1,
    "chapterId": "1-4",
    "code": "4-1",
    "koTitle": "가방 안에 책과 공책이 있어요",
    "viTitle": "Tìm đồ bị thất lạc trong phòng",
    "output": {
      "scene": "Chiikawa đang cuống cuồng tìm quyển vở và hộp bút trước giờ lên lớp!",
      "partner": "Chiikawa",
      "partnerKo": "어? 제 공책이 어디에 있어요?",
      "partnerVi": "Ủa? Quyển vở của tớ đâu mất rồi?",
      "taskVi": "Chỉ giúp Chiikawa: 'Ở trên bàn học. Trong cặp có sách và vở.'",
      "targetKo": "책상 위에 있어요 가방 안에 책과 공책이 있어요",
      "writePrompt": "Viết tay cụm '책상 위에' (trên bàn học)."
    },
    "vocab": [
      {
        "ko": "앞 / 뒤",
        "pron": "[압 / 뒤]",
        "vi": "trước / sau",
        "cat": "Vị trí"
      },
      {
        "ko": "위 / 아래",
        "pron": "[위 / 아래]",
        "vi": "trên / dưới",
        "cat": "Vị trí"
      },
      {
        "ko": "안 / 밖",
        "pron": "[안 / 박]",
        "vi": "trong / ngoài",
        "cat": "Vị trí"
      },
      {
        "ko": "가방",
        "pron": "[가방]",
        "vi": "cặp sách",
        "cat": "Đồ vật"
      },
      {
        "ko": "책상",
        "pron": "[책쌍]",
        "vi": "bàn học",
        "cat": "Đồ vật"
      },
      {
        "ko": "공책",
        "pron": "[공책]",
        "vi": "quyển vở",
        "cat": "Đồ vật"
      }
    ],
    "grammar": [
      {
        "title": "이/가 있다/없다 & 에 ②",
        "meaning": "Nói sự tồn tại tại một vị trí.",
        "form": "책상 위에 시계가 있어요.",
        "examples": [
          {
            "ko": "가방 안에 지갑이 없어요.",
            "vi": "Trong cặp không có ví."
          }
        ]
      },
      {
        "title": "와/과 (Và)",
        "meaning": "Nối hai danh từ.",
        "form": "Patchim + 과 | Không patchim + 와",
        "examples": [
          {
            "ko": "책과 공책이 있어요.",
            "vi": "Có sách và vở."
          }
        ]
      }
    ],
    "dialogue": [
      {
        "speaker": "지영",
        "ko": "제 사전이 어디에 있어요?",
        "vi": "Từ điển của mình ở đâu rồi?"
      },
      {
        "speaker": "제인",
        "ko": "책상 위에 있어요. 필통 옆에 있어요.",
        "vi": "Ở trên bàn ấy, cạnh hộp bút."
      }
    ],
    "builder": {
      "vi": "Trong cặp có sách và vở",
      "tokens": [
        "가방",
        "안에",
        "책과",
        "공책이",
        "있어요"
      ],
      "distractors": [
        "없어요"
      ]
    },
    "quiz": [
      {
        "q": "'책상___ 의자가 있어요.'",
        "options": [
          "와",
          "과",
          "이",
          "에"
        ],
        "ans": 1,
        "exp": "책상과."
      },
      {
        "q": "Trái nghĩa với '안':",
        "options": [
          "위",
          "앞",
          "밖",
          "옆"
        ],
        "ans": 2,
        "exp": "밖 (ngoài)."
      }
    ]
  },
  {
    "id": "1-4-2",
    "book": 1,
    "chapterId": "1-4",
    "code": "4-2",
    "koTitle": "도서관에서 공부를 해요",
    "viTitle": "Rủ bạn học nhóm ở thư viện & cà phê",
    "output": {
      "scene": "Chiều nay trời nắng đẹp, Hachiware nhắn tin hỏi bạn đang học bài ở đâu để qua học chung.",
      "partner": "Hachiware",
      "partnerKo": "오후에 어디에서 공부해요?",
      "partnerVi": "Chiều nay cậu học bài ở đâu thế?",
      "taskVi": "Trả lời: 'Mình học bài ở thư viện.'",
      "targetKo": "도서관에서 공부를 해요",
      "writePrompt": "Viết tay từ '도서관' (thư viện) lên bảng Canvas."
    },
    "vocab": [
      {
        "ko": "도서관",
        "pron": "[도서관]",
        "vi": "thư viện",
        "cat": "Địa điểm"
      },
      {
        "ko": "식당",
        "pron": "[식땅]",
        "vi": "nhà hàng",
        "cat": "Địa điểm"
      },
      {
        "ko": "백화점",
        "pron": "[배콰점]",
        "vi": "TTTM",
        "cat": "Địa điểm"
      },
      {
        "ko": "영화관",
        "pron": "[영화관]",
        "vi": "rạp phim",
        "cat": "Địa điểm"
      },
      {
        "ko": "우체국",
        "pron": "[우체국]",
        "vi": "bưu điện",
        "cat": "Địa điểm"
      },
      {
        "ko": "은행",
        "pron": "[은행]",
        "vi": "ngân hàng",
        "cat": "Địa điểm"
      }
    ],
    "grammar": [
      {
        "title": "Địa điểm hành động 에서",
        "meaning": "Chỉ nơi thực hiện hành động.",
        "form": "도서관에서 공부를 해요.",
        "tip": "있다/가다 dùng 에; hành động dùng 에서.",
        "examples": [
          {
            "ko": "식당에서 밥을 먹어요.",
            "vi": "Ăn cơm ở nhà hàng."
          }
        ]
      },
      {
        "title": "-기 전에 (Trước khi)",
        "meaning": "Làm việc B trước khi làm việc A.",
        "form": "V + -기 전에",
        "examples": [
          {
            "ko": "자기 전에 음악을 들어요.",
            "vi": "Trước khi ngủ nghe nhạc."
          }
        ]
      }
    ],
    "dialogue": [
      {
        "speaker": "민호",
        "ko": "오후에 어디에서 공부해요?",
        "vi": "Chiều nay bạn học ở đâu?"
      },
      {
        "speaker": "민",
        "ko": "도서관에서 공부해요. 가기 전에 커피를 마셔요.",
        "vi": "Mình học ở thư viện. Trước khi đi uống cà phê."
      }
    ],
    "builder": {
      "vi": "Tôi học bài ở thư viện",
      "tokens": [
        "저는",
        "도서관에서",
        "공부를",
        "해요"
      ],
      "distractors": [
        "에"
      ]
    },
    "quiz": [
      {
        "q": "'저는 식당___ 불고기를 먹어요.'",
        "options": [
          "에",
          "에서",
          "을",
          "와"
        ],
        "ans": 1,
        "exp": "Hành động dùng 에서."
      },
      {
        "q": "'수업을 ___ 전에 커피를 샀어요.' (시작하다)",
        "options": [
          "시작한",
          "시작하기",
          "시작하고",
          "시작해서"
        ],
        "ans": 1,
        "exp": "시작하기 전에."
      }
    ]
  },
  {
    "id": "1-4-3",
    "book": 1,
    "chapterId": "1-4",
    "code": "4-3",
    "koTitle": "오른쪽으로 가세요",
    "viTitle": "Chỉ đường cho du khách trên phố Seoul",
    "output": {
      "scene": "Một du khách đi lạc gần khu Hongdae dừng lại hỏi bạn đường đến hiệu thuốc.",
      "partner": "Du khách",
      "partnerKo": "실례지만, 약국이 어디에 있어요?",
      "partnerVi": "Xin lỗi, hiệu thuốc ở đâu ạ?",
      "taskVi": "Chỉ đường: 'Hãy đi thẳng. Rồi hãy đi về phía bên phải.'",
      "targetKo": "똑바로 가세요 오른쪽으로 가세요",
      "writePrompt": "Viết tay cụm '오른쪽으로 가세요' (Hãy đi về bên phải)."
    },
    "vocab": [
      {
        "ko": "오른쪽",
        "pron": "[오른쪽]",
        "vi": "bên phải",
        "cat": "Hướng"
      },
      {
        "ko": "왼쪽",
        "pron": "[왼쪽]",
        "vi": "bên trái",
        "cat": "Hướng"
      },
      {
        "ko": "똑바로",
        "pron": "[똑빠로]",
        "vi": "đi thẳng",
        "cat": "Hướng"
      },
      {
        "ko": "맞은편",
        "pron": "[마즌편]",
        "vi": "đối diện",
        "cat": "Vị trí"
      },
      {
        "ko": "약국",
        "pron": "[약꾹]",
        "vi": "hiệu thuốc",
        "cat": "Địa điểm"
      },
      {
        "ko": "서점",
        "pron": "[서점]",
        "vi": "hiệu sách",
        "cat": "Địa điểm"
      }
    ],
    "grammar": [
      {
        "title": "에 가다/오다 & (으)로",
        "meaning": "Đích đến và phương hướng di chuyển.",
        "form": "오른쪽으로 가세요 | 서점에 가요",
        "examples": [
          {
            "ko": "왼쪽으로 가세요.",
            "vi": "Đi về bên trái."
          }
        ]
      },
      {
        "title": "Mệnh lệnh lịch sự -(으)세요 ②",
        "meaning": "Đề nghị/chỉ dẫn lịch sự.",
        "form": "Không patchim + -세요 | Có patchim + -으세요",
        "examples": [
          {
            "ko": "여기에서 똑바로 가세요.",
            "vi": "Từ đây cứ đi thẳng."
          }
        ]
      }
    ],
    "dialogue": [
      {
        "speaker": "제인",
        "ko": "실례지만, 약국이 어디에 있어요?",
        "vi": "Xin lỗi, hiệu thuốc ở đâu ạ?"
      },
      {
        "speaker": "민호",
        "ko": "똑바로 가세요. 그리고 오른쪽으로 가세요.",
        "vi": "Bạn đi thẳng rồi rẽ phải nhé."
      }
    ],
    "builder": {
      "vi": "Hãy đi về phía bên phải",
      "tokens": [
        "오른쪽으로",
        "가세요"
      ],
      "distractors": [
        "왼쪽"
      ]
    },
    "quiz": [
      {
        "q": "Gắn tiểu từ hướng cho '왼쪽':",
        "options": [
          "왼쪽로",
          "왼쪽으로",
          "왼쪽에",
          "왼쪽에서"
        ],
        "ans": 1,
        "exp": "왼쪽으로."
      },
      {
        "q": "Chia '앉다' sang -(으)세요:",
        "options": [
          "앉세요",
          "앉으세요",
          "앉아요",
          "앉이세요"
        ],
        "ans": 1,
        "exp": "앉으세요."
      }
    ]
  },
  {
    "id": "1-5-1",
    "book": 1,
    "chapterId": "1-5",
    "code": "5-1",
    "koTitle": "산책을 할 거예요",
    "viTitle": "Nói chuyện thời tiết & dự định hôm nay",
    "output": {
      "scene": "Ngoài cửa sổ hoa anh đào đang nở rộ, Chiikawa rủ bạn nghĩ xem chiều nay nên làm gì.",
      "partner": "Chiikawa",
      "partnerKo": "오늘 날씨가 아주 따뜻해요! 오후에 뭐 할 거예요?",
      "partnerVi": "Trời hôm nay ấm áp quá! Chiều nay cậu sẽ làm gì?",
      "taskVi": "Trả lời: 'Vì thời tiết đẹp nên tôi sẽ đi dạo.'",
      "targetKo": "날씨가 좋아서 산책을 할 거예요",
      "writePrompt": "Viết tay từ '더워요' (nóng) và '추워요' (lạnh) — BQT ㅂ."
    },
    "vocab": [
      {
        "ko": "봄 / 여름",
        "pron": "[봄 / 여름]",
        "vi": "xuân / hè",
        "cat": "Mùa"
      },
      {
        "ko": "가을 / 겨울",
        "pron": "[가을 / 겨울]",
        "vi": "thu / đông",
        "cat": "Mùa"
      },
      {
        "ko": "덥다",
        "pron": "[덥따]",
        "vi": "nóng (BQT ㅂ)",
        "cat": "Thời tiết"
      },
      {
        "ko": "춥다",
        "pron": "[춥따]",
        "vi": "lạnh (BQT ㅂ)",
        "cat": "Thời tiết"
      },
      {
        "ko": "따뜻하다",
        "pron": "[따뜨타다]",
        "vi": "ấm áp",
        "cat": "Thời tiết"
      },
      {
        "ko": "산책하다",
        "pron": "[산채카다]",
        "vi": "đi dạo",
        "cat": "Hoạt động"
      }
    ],
    "grammar": [
      {
        "title": "Bất quy tắc ㅂ (ㅂ 불규칙)",
        "meaning": "Gặp nguyên âm: ㅂ → 우 (돕다→도와요).",
        "form": "덥다→더워요 | 춥다→추워요 | 어렵다→어려워요",
        "examples": [
          {
            "ko": "오늘 날씨가 더워요.",
            "vi": "Hôm nay trời nóng."
          }
        ]
      },
      {
        "title": "-아서/어서 & -(으)ㄹ 거예요",
        "meaning": "Vì... nên... và Thì tương lai Sẽ...",
        "form": "날씨가 좋아서 산책을 할 거예요.",
        "examples": [
          {
            "ko": "주말에 친구를 만날 거예요.",
            "vi": "Cuối tuần tôi sẽ gặp bạn."
          }
        ]
      }
    ],
    "dialogue": [
      {
        "speaker": "민호",
        "ko": "수업이 끝나면 뭐 할 거예요?",
        "vi": "Tan học xong bạn sẽ làm gì?"
      },
      {
        "speaker": "제인",
        "ko": "날씨가 좋아서 산책을 할 거예요.",
        "vi": "Vì trời đẹp nên mình sẽ đi dạo."
      }
    ],
    "builder": {
      "vi": "Vì trời đẹp nên tôi sẽ đi dạo",
      "tokens": [
        "날씨가",
        "좋아서",
        "산책을",
        "할",
        "거예요"
      ],
      "distractors": [
        "추워요"
      ]
    },
    "quiz": [
      {
        "q": "Chia '춥다' sang -아요/어요:",
        "options": [
          "춥어요",
          "추워요",
          "추와요",
          "춥아요"
        ],
        "ans": 1,
        "exp": "추워요."
      },
      {
        "q": "Chia '읽다' sang tương lai:",
        "options": [
          "읽ㄹ 거예요",
          "읽을 거예요",
          "읽는 거예요",
          "읽했어요"
        ],
        "ans": 1,
        "exp": "읽을 거예요."
      }
    ]
  },
  {
    "id": "1-5-2",
    "book": 1,
    "chapterId": "1-5",
    "code": "5-2",
    "koTitle": "영화를 보려고 해요",
    "viTitle": "Lên kế hoạch cuối tuần cùng hội bạn",
    "output": {
      "scene": "Cuối tuần này Usagi rủ đi leo núi, còn bạn lại đang định đi xem bộ phim Hàn mới ra rạp.",
      "partner": "Usagi",
      "partnerKo": "이번 주말에 무슨 계획이 있어요?",
      "partnerVi": "Cuối tuần này cậu có kế hoạch gì chưa?",
      "taskVi": "Trả lời: 'Cuối tuần tôi định đi xem phim.'",
      "targetKo": "주말에 영화를 보려고 해요",
      "writePrompt": "Viết tay từ '들어요' (nghe) và '걸어요' (đi bộ) — BQT ㄷ."
    },
    "vocab": [
      {
        "ko": "등산하다",
        "pron": "[등산하다]",
        "vi": "leo núi",
        "cat": "Sở thích"
      },
      {
        "ko": "자전거",
        "pron": "[자전거]",
        "vi": "xe đạp",
        "cat": "Sở thích"
      },
      {
        "ko": "듣다",
        "pron": "[듣따]",
        "vi": "nghe (BQT ㄷ)",
        "cat": "BQT ㄷ"
      },
      {
        "ko": "걷다",
        "pron": "[걷따]",
        "vi": "đi bộ (BQT ㄷ)",
        "cat": "BQT ㄷ"
      },
      {
        "ko": "묻다",
        "pron": "[묻따]",
        "vi": "hỏi (BQT ㄷ)",
        "cat": "BQT ㄷ"
      },
      {
        "ko": "계획",
        "pron": "[계홱]",
        "vi": "kế hoạch",
        "cat": "Cơ bản"
      }
    ],
    "grammar": [
      {
        "title": "-(으)려고 해요 & -지만",
        "meaning": "Định làm gì & Nhưng (tương phản).",
        "form": "영화를 보려고 해요 | 어렵지만 재미있어요",
        "examples": [
          {
            "ko": "한국어는 어렵지만 재미있어요.",
            "vi": "Tiếng Hàn khó nhưng thú vị."
          }
        ]
      },
      {
        "title": "Bất quy tắc ㄷ",
        "meaning": "Gặp nguyên âm: ㄷ → ㄹ.",
        "form": "듣다→들어요 | 걷다→걸어요 (닫다 giữ ㄷ)",
        "examples": [
          {
            "ko": "음악을 들어요.",
            "vi": "Tôi nghe nhạc."
          }
        ]
      }
    ],
    "dialogue": [
      {
        "speaker": "유키",
        "ko": "주말에 무슨 계획이 있어요?",
        "vi": "Cuối tuần có kế hoạch gì không?"
      },
      {
        "speaker": "민",
        "ko": "영화를 보려고 해요.",
        "vi": "Mình định đi xem phim."
      }
    ],
    "builder": {
      "vi": "Cuối tuần tôi định xem phim",
      "tokens": [
        "주말에",
        "영화를",
        "보려고",
        "해요"
      ],
      "distractors": [
        "들어요"
      ]
    },
    "quiz": [
      {
        "q": "Chia '듣다' sang -아요/어요:",
        "options": [
          "듣어요",
          "들어요",
          "드러요",
          "듣아요"
        ],
        "ans": 1,
        "exp": "들어요."
      },
      {
        "q": "Từ KHÔNG phải BQT ㄷ:",
        "options": [
          "걷다",
          "듣다",
          "닫다",
          "묻다"
        ],
        "ans": 2,
        "exp": "닫다 → 닫아요."
      }
    ]
  },
  {
    "id": "1-5-3",
    "book": 1,
    "chapterId": "1-5",
    "code": "5-3",
    "koTitle": "여행을 가고 싶어요",
    "viTitle": "Chia sẻ ước mơ du lịch đảo Jeju",
    "output": {
      "scene": "Sắp đến kỳ nghỉ hè rồi! Hachiware đang cầm bản đồ Hàn Quốc hỏi bạn muốn đi đâu chơi nhất.",
      "partner": "Hachiware",
      "partnerKo": "방학이 되면 어디에 가고 싶어요?",
      "partnerVi": "Đến kỳ nghỉ hè cậu muốn đi đâu nhất?",
      "taskVi": "Trả lời: 'Tôi muốn đi du lịch đảo Jeju.'",
      "targetKo": "제주도에 여행을 가고 싶어요",
      "writePrompt": "Viết tay cụm '여행을 가고 싶어요' (muốn đi du lịch)."
    },
    "vocab": [
      {
        "ko": "여행",
        "pron": "[여행]",
        "vi": "du lịch",
        "cat": "Du lịch"
      },
      {
        "ko": "제주도",
        "pron": "[제주도]",
        "vi": "đảo Jeju",
        "cat": "Địa danh"
      },
      {
        "ko": "부산",
        "pron": "[부산]",
        "vi": "Busan",
        "cat": "Địa danh"
      },
      {
        "ko": "바다",
        "pron": "[바다]",
        "vi": "biển",
        "cat": "Thiên nhiên"
      },
      {
        "ko": "아르바이트",
        "pron": "[아르바이트]",
        "vi": "làm thêm",
        "cat": "Kỳ nghỉ"
      },
      {
        "ko": "고향",
        "pron": "[고향]",
        "vi": "quê hương",
        "cat": "Cơ bản"
      }
    ],
    "grammar": [
      {
        "title": "동안/-는 동안 & -(으)면",
        "meaning": "Trong suốt... & Nếu/Khi...",
        "form": "방학 동안 | 시간이 있으면",
        "examples": [
          {
            "ko": "시간이 있으면 같이 가요.",
            "vi": "Nếu có thời gian đi cùng nhé."
          }
        ]
      },
      {
        "title": "-고 싶다 (Muốn...)",
        "meaning": "Diễn tả mong muốn của bản thân.",
        "form": "V + -고 싶어요",
        "examples": [
          {
            "ko": "제주도에 여행을 가고 싶어요.",
            "vi": "Tôi muốn đi du lịch đảo Jeju."
          }
        ]
      }
    ],
    "dialogue": [
      {
        "speaker": "민호",
        "ko": "방학이 되면 뭐 하고 싶어요?",
        "vi": "Đến kỳ nghỉ bạn muốn làm gì?"
      },
      {
        "speaker": "제인",
        "ko": "제주도에 여행을 가고 싶어요!",
        "vi": "Mình muốn đi du lịch đảo Jeju!"
      }
    ],
    "builder": {
      "vi": "Tôi muốn đi du lịch đảo Jeju",
      "tokens": [
        "제주도에",
        "여행을",
        "가고",
        "싶어요"
      ],
      "distractors": [
        "고향"
      ]
    },
    "quiz": [
      {
        "q": "'시간이 ___ 공부해요.' (있다)",
        "options": [
          "있면",
          "있으면",
          "있고",
          "있어서"
        ],
        "ans": 1,
        "exp": "있으면."
      },
      {
        "q": "'2시간 ___ 영화를 봤어요.'",
        "options": [
          "부터",
          "동안",
          "전에",
          "후에"
        ],
        "ans": 1,
        "exp": "동안."
      }
    ]
  }
];
