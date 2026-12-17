export interface PronGuideRule {
  title: string;
  badge: string;
  pastel: string;
  desc: string;
  tip: string;
  examples: { ko: string; pron: string; vi: string }[];
}

export interface MouthGuideItem {
  group: string;
  cue: string;
  pairs: string[];
}

export interface PatchimGroup {
  rep: string;
  letters: string;
  examples: { ko: string; p: string }[];
}

export interface LiaisonExample {
  ko: string;
  pron: string;
  rule: string;
  vi: string;
}

export interface IrregularRule {
  name: string;
  book: string;
  rule: string;
  rows: { base: string; ayo: string; cond: string; ex: string }[];
  exceptions: string;
}

export interface SoundDrill {
  target: string;
  options: string[];
  hint: string;
}

export const PRON_GUIDE_RULES: PronGuideRule[] = [
  {
    title: '1. Nối âm (연음법칙)',
    badge: 'Gặp nhiều nhất',
    pastel: 'bg-[#DCF0FF] border-[#A8DAFF]',
    desc: 'Khi âm tiết trước có phụ âm cuối (patchim) và âm tiết sau bắt đầu bằng nguyên âm (ㅇ), âm cuối sẽ nối sang làm phụ âm đầu của âm tiết sau. (Ngoại lệ: patchim ㅇ KHÔNG nối).',
    tip: 'Đọc liền mạch một hơi, không ngắt giữa hai âm tiết.',
    examples: [
      { ko: '한국어', pron: '[한구거]', vi: 'tiếng Hàn' },
      { ko: '일어나요', pron: '[이러나요]', vi: 'thức dậy' },
      { ko: '먹어요', pron: '[머거요]', vi: 'ăn' },
      { ko: '도서관에서', pron: '[도서과네서]', vi: 'ở thư viện' },
    ],
  },
  {
    title: '2. Biến âm mũi (비음화)',
    badge: 'Chuẩn từ điển',
    pastel: 'bg-[#FFE0EB] border-[#FFB8D0]',
    desc: 'Patchim nhóm ㅂ/ㄱ/ㄷ đứng trước âm mũi ㄴ hoặc ㅁ sẽ biến thành âm mũi tương ứng: ㅂ→ㅁ, ㄱ→ㅇ, ㄷ→ㄴ. Ngoài ra ㄱ/ㅂ + ㄹ cũng mũi hóa thành ㅇ+ㄴ / ㅁ+ㄴ.',
    tip: 'Đuôi câu lịch sự -입니다 luôn đọc là [임니다], -습니다 đọc là [씀니다].',
    examples: [
      { ko: '입니다', pron: '[임니다]', vi: 'là...' },
      { ko: '감사합니다', pron: '[감사함니다]', vi: 'cảm ơn' },
      { ko: '학년', pron: '[항년]', vi: 'năm học' },
      { ko: '국립', pron: '[궁닙]', vi: 'quốc lập' },
    ],
  },
  {
    title: '3. Căng âm hóa (경음화)',
    badge: 'Tự nhiên như bản xứ',
    pastel: 'bg-[#FFF2CC] border-[#FFE08A]',
    desc: 'Patchim ㄱ/ㄷ/ㅂ gặp phụ âm ㄱ/ㄷ/ㅂ/ㅅ/ㅈ ở sau thì phụ âm sau đọc căng lên thành ㄲ/ㄸ/ㅃ/ㅆ/ㅉ. Đuôi định ngữ -(으)ㄹ trước 수/것/거예요 cũng làm căng âm sau.',
    tip: 'Giữ chặt hơi ở cổ họng 0.1 giây rồi bật dứt khoát, không thoát gió.',
    examples: [
      { ko: '학교', pron: '[학꾜]', vi: 'trường học' },
      { ko: '식당', pron: '[식땅]', vi: 'nhà hàng' },
      { ko: '국수', pron: '[국쑤]', vi: 'mì' },
      { ko: '할 수 있어요', pron: '[할 쑤 이써요]', vi: 'có thể làm' },
    ],
  },
  {
    title: '4. Bật hơi hóa & ㅎ câm (거센소리되기)',
    badge: 'Rất hay gặp',
    pastel: 'bg-[#EAE2FF] border-[#CBB8FF]',
    desc: 'Phụ âm ㅎ gặp ㄱ/ㄷ/ㅂ/ㅈ sẽ gộp thành âm bật hơi ㅋ/ㅌ/ㅍ/ㅊ. Còn khi patchim ㅎ (hoặc ㄶ, ㅀ) gặp nguyên âm (ㅇ) thì ㅎ bị câm.',
    tip: 'Đặt lòng bàn tay trước miệng: âm bật hơi ㅋ/ㅌ/ㅍ/ㅊ phải thấy luồng gió mạnh đập vào tay!',
    examples: [
      { ko: '좋겠어요', pron: '[조케써요]', vi: 'ước gì / tốt quá' },
      { ko: '축하해요', pron: '[추카해요]', vi: 'chúc mừng' },
      { ko: '어떻게', pron: '[어떠케]', vi: 'như thế nào' },
      { ko: '좋아요', pron: '[조아요]', vi: 'thích / tốt' },
    ],
  },
  {
    title: '5. Nhũ âm hóa (유음화)',
    badge: 'Đọc mượt lưỡi',
    pastel: 'bg-[#D6F5E7] border-[#A3E4C8]',
    desc: 'Khi ㄴ và ㄹ đứng cạnh nhau (ㄴ+ㄹ hoặc ㄹ+ㄴ), cả hai cùng biến thành âm ㄹ+ㄹ (âm L mềm).',
    tip: 'Chạm đầu lưỡi lên vòm miệng trên một lần thật mềm như chữ L.',
    examples: [
      { ko: '설날', pron: '[설랄]', vi: 'Tết Nguyên Đán' },
      { ko: '신라', pron: '[실라]', vi: 'Silla' },
      { ko: '연락', pron: '[열락]', vi: 'liên lạc' },
      { ko: '일년', pron: '[일련]', vi: 'một năm' },
    ],
  },
  {
    title: '6. Ngạc âm hóa (구개음화)',
    badge: 'Từ vựng thông dụng',
    pastel: 'bg-[#FFE5D4] border-[#FFC39E]',
    desc: 'Patchim ㄷ, ㅌ gặp hậu tố bắt đầu bằng 이 (hoặc 히) sẽ đọc thành 지, 치.',
    tip: 'Từ "같이" (cùng nhau) luôn đọc là [가치], không đọc [가티].',
    examples: [
      { ko: '같이', pron: '[가치]', vi: 'cùng nhau' },
      { ko: '해돋이', pron: '[해도지]', vi: 'bình minh' },
      { ko: '붙이다', pron: '[부치다]', vi: 'dán vào' },
      { ko: '굳이', pron: '[구지]', vi: 'cố tình' },
    ],
  },
  {
    title: '7. Rút gọn Patchim kép (자음군 단순화)',
    badge: 'Chuẩn v2 mới ✨',
    pastel: 'bg-[#FCE7F3] border-[#F9A8D4]',
    desc: 'Khi patchim kép (ㄺ, ㄻ, ㄼ, ㅄ, ㄳ...) đứng cuối từ hoặc trước phụ âm, chỉ 1 phụ âm được phát âm. Đặc biệt: ㄺ đọc là [ㄱ] (읽다 [익따]), nhưng trước ㄱ lại giữ [ㄹ] (읽고 [일꼬])!',
    tip: 'Khi gặp nguyên âm thì phụ âm thứ hai vẫn nối lên bình thường: 읽어요 [일거요].',
    examples: [
      { ko: '읽다', pron: '[익따]', vi: 'đọc' },
      { ko: '읽고', pron: '[일꼬]', vi: 'đọc rồi...' },
      { ko: '읽어요', pron: '[일거요]', vi: 'đang đọc' },
      { ko: '없어요', pron: '[업써요]', vi: 'không có' },
    ],
  },
  {
    title: '8. Thêm âm ㄴ (ㄴ 첨가) & Nguyên âm ㅢ',
    badge: 'Nâng cao Sơ cấp 2 ✨',
    pastel: 'bg-[#E0F2FE] border-[#7DD3FC]',
    desc: 'Trong từ ghép, nếu từ trước có patchim và từ sau bắt đầu bằng 이/야/여/요/유 thì thường chèn thêm âm ㄴ (sau đó có thể biến âm mũi hoặc nhũ âm). Nguyên âm ㅢ đọc [의] ở đầu từ, [이] ở giữa/cuối từ, và [에] khi là trợ từ sở hữu.',
    tip: 'Nhớ cụm siêu hay gặp ở Seoul: 서울역 [서울력] (ga Seoul), 한국 요리 [한궁뇨리] (món ăn Hàn).',
    examples: [
      { ko: '서울역', pron: '[서울력]', vi: 'ga Seoul' },
      { ko: '한국 요리', pron: '[한궁뇨리]', vi: 'món ăn Hàn Quốc' },
      { ko: '색연필', pron: '[생년필]', vi: 'bút chì màu' },
      { ko: '회의', pron: '[회이]', vi: 'cuộc họp' },
    ],
  },
];

export const MOUTH_GUIDE: MouthGuideItem[] = [
  {
    group: 'Bộ 3: ㄱ / ㅋ / ㄲ',
    cue: 'ㄱ nhẹ hơi (đầu câu hơi giống k nhẹ, giữa câu giống g) • ㅋ bật luồng gió mạnh • ㄲ nén chặt cổ họng, không có gió.',
    pairs: ['가다 (đi)', '카메라 (máy ảnh)', '까치 (chim ác là)'],
  },
  {
    group: 'Bộ 3: ㄷ / ㅌ / ㄸ',
    cue: 'ㄷ mềm (giữa câu gần giống d) • ㅌ bật gió mạnh giống "th" bật hơi • ㄸ căng chắc, đầu lưỡi ấn mạnh sau răng trên.',
    pairs: ['달 (mặt trăng)', '탈 (mặt nạ)', '딸 (con gái)'],
  },
  {
    group: 'Bộ 3: ㅂ / ㅍ / ㅃ',
    cue: 'ㅂ mím môi nhẹ • ㅍ bật gió mạnh làm rung tờ giấy trước miệng • ㅃ mím chặt hai môi rồi bật gọn không gió.',
    pairs: ['불 (lửa)', '풀 (cỏ)', '뿔 (sừng)'],
  },
  {
    group: 'Nguyên âm ㅓ vs ㅗ',
    cue: 'ㅓ mở hàm dọc tự nhiên, KHÔNG tròn môi (giữa "ơ" và "o") • ㅗ chu tròn môi về phía trước rõ ràng.',
    pairs: ['커피 (cà phê)', '코피 (chảy máu cam)'],
  },
  {
    group: 'Nguyên âm ㅡ vs ㅜ',
    cue: 'ㅡ kéo khóe miệng sang ngang như cười nhẹ, hai hàm gần khép • ㅜ chu môi tròn nhỏ ra trước.',
    pairs: ['그 (đó)', '구 (số 9)'],
  },
  {
    group: 'Nguyên âm ㅐ vs ㅔ',
    cue: 'Hiện đại phát âm gần như nhau (giống "ê" mở nhẹ), ㅐ mở hàm rộng hơn ㅔ một chút. Phân biệt chủ yếu qua chính tả & ngữ cảnh.',
    pairs: ['개 (chó)', '게 (con cua)'],
  },
];

export const PATCHIM_GROUPS: PatchimGroup[] = [
  { rep: 'ㄱ [k]', letters: 'ㄱ, ㄲ, ㅋ', examples: [{ ko: '책', p: '[책]' }, { ko: '밖', p: '[박]' }, { ko: '부엌', p: '[부억]' }] },
  { rep: 'ㄴ [n]', letters: 'ㄴ', examples: [{ ko: '눈', p: '[눈]' }, { ko: '산', p: '[산]' }, { ko: '문', p: '[문]' }] },
  { rep: 'ㄷ [t]', letters: 'ㄷ, ㅅ, ㅆ, ㅈ, ㅊ, ㅌ, ㅎ', examples: [{ ko: '옷', p: '[옫]' }, { ko: '꽃', p: '[꼳]' }, { ko: '낮', p: '[낟]' }] },
  { rep: 'ㄹ [l]', letters: 'ㄹ', examples: [{ ko: '물', p: '[물]' }, { ko: '발', p: '[발]' }, { ko: '말', p: '[말]' }] },
  { rep: 'ㅁ [m]', letters: 'ㅁ', examples: [{ ko: '곰', p: '[곰]' }, { ko: '밤', p: '[밤]' }, { ko: '엄마', p: '[엄마]' }] },
  { rep: 'ㅂ [p]', letters: 'ㅂ, ㅍ', examples: [{ ko: '집', p: '[집]' }, { ko: '입', p: '[입]' }, { ko: '앞', p: '[압]' }] },
  { rep: 'ㅇ [ng]', letters: 'ㅇ', examples: [{ ko: '공', p: '[공]' }, { ko: '방', p: '[방]' }, { ko: '빵', p: '[빵]' }] },
];

export const LIAISON_EXAMPLES: LiaisonExample[] = [
  { ko: '한국어', pron: '[한구거]', rule: 'Patchim ㄱ nối sang 어', vi: 'tiếng Hàn' },
  { ko: '얼음', pron: '[어름]', rule: 'Patchim ㄹ nối sang 음', vi: 'nước đá' },
  { ko: '월요일', pron: '[워료일]', rule: 'Patchim ㄹ nối sang 요', vi: 'thứ Hai' },
  { ko: '먹어요', pron: '[머거요]', rule: 'Patchim ㄱ nối sang 어', vi: 'ăn' },
  { ko: '있어요', pron: '[이써요]', rule: 'Patchim ㅆ nối sang 어', vi: 'có / ở' },
  { ko: '생일', pron: '[생일]', rule: 'Ngoại lệ: ㅇ KHÔNG nối', vi: 'sinh nhật' },
  { ko: '좋아요', pron: '[조아요]', rule: 'Ngoại lệ: ㅎ gặp ㅇ CÂM', vi: 'tốt / thích' },
  { ko: '읽어요', pron: '[일거요]', rule: 'Patchim kép ㄺ: ㄱ nối lên', vi: 'đọc' },
];

export const IRREGULARS: IrregularRule[] = [
  {
    name: 'ㅂ 불규칙',
    book: 'Q1 (5-1)',
    rule: 'Gặp nguyên âm: ㅂ → 우 (돕다→도와요)',
    rows: [
      { base: '덥다', ayo: '더워요', cond: '더우면', ex: '날씨가 더워요.' },
      { base: '춥다', ayo: '추워요', cond: '추우면', ex: '겨울은 추워요.' },
      { base: '어렵다', ayo: '어려워요', cond: '어려우면', ex: '문법이 어려워요.' },
    ],
    exceptions: 'Giữ ㅂ: 입다, 좁다, 잡다',
  },
  {
    name: 'ㄷ 불규칙',
    book: 'Q1 (5-2)',
    rule: 'Gặp nguyên âm: ㄷ → ㄹ',
    rows: [
      { base: '듣다', ayo: '들어요', cond: '들으면', ex: '음악을 들어요.' },
      { base: '걷다', ayo: '걸어요', cond: '걸으면', ex: '공원에서 걸어요.' },
    ],
    exceptions: 'Giữ ㄷ: 받다, 닫다, 믿다',
  },
  {
    name: 'ㄹ 불규칙',
    book: 'Q2 (1-3)',
    rule: 'Gặp ㄴ, ㅂ, ㅅ: rụng ㄹ',
    rows: [
      { base: '살다', ayo: '살아요', cond: '삽니다/사니까', ex: '서울에 삽니다.' },
      { base: '멀다', ayo: '멀어요', cond: '멉니다/머니까', ex: '학교가 머니까 일찍 가요.' },
    ],
    exceptions: 'Áp dụng cho mọi từ có patchim ㄹ',
  },
  {
    name: 'ㅎ 불규칙',
    book: 'Q2 (2-3)',
    rule: 'Rụng ㅎ; -아/어요 → -애요/얘요',
    rows: [
      { base: '어떻다', ayo: '어때요', cond: '어떤', ex: '이 옷이 어때요?' },
      { base: '빨갛다', ayo: '빨개요', cond: '빨간', ex: '사과가 빨개요.' },
    ],
    exceptions: 'Giữ ㅎ: 좋다 (좋아요), 많다',
  },
  {
    name: 'ㅅ 불규칙',
    book: 'Q2 (3-3)',
    rule: 'Gặp nguyên âm: rụng ㅅ (không gộp)',
    rows: [
      { base: '낫다', ayo: '나아요', cond: '나으면', ex: '감기가 나았어요.' },
      { base: '짓다', ayo: '지어요', cond: '지으면', ex: '집을 지어요.' },
    ],
    exceptions: 'Giữ ㅅ: 웃다, 씻다, 벗다',
  },
  {
    name: 'ㅡ 불규칙',
    book: 'Q2 (4-1)',
    rule: 'Rụng ㅡ, xét nguyên âm liền trước',
    rows: [
      { base: '아프다', ayo: '아파요', cond: '아프면', ex: '머리가 아파요.' },
      { base: '바쁘다', ayo: '바빠요', cond: '바쁘면', ex: '요즘 바빠요.' },
    ],
    exceptions: 'Áp dụng hầu hết từ kết thúc ㅡ',
  },
  {
    name: '르 불규칙',
    book: 'Q2 (4-2)',
    rule: 'Rụng ㅡ, gấp đôi ㄹ → 라요/러요',
    rows: [
      { base: '빠르다', ayo: '빨라요', cond: '빠르면', ex: '비행기가 빨라요.' },
      { base: '모르다', ayo: '몰라요', cond: '모르면', ex: '잘 몰라요.' },
    ],
    exceptions: 'Ngoại lệ: 따르다 → 따라요',
  },
];

export const SOUND_DRILLS: SoundDrill[] = [
  { target: '꼬리', options: ['고리', '꼬리', '코리'], hint: 'Phụ âm căng ㄲ (cái đuôi)' },
  { target: '토끼', options: ['도끼', '또끼', '토끼'], hint: 'Phụ âm bật hơi ㅌ (con thỏ)' },
  { target: '뿌리', options: ['부리', '뿌리', '푸리'], hint: 'Phụ âm căng ㅃ (rễ cây)' },
  { target: '싸다', options: ['사다', '싸다'], hint: 'Phụ âm căng ㅆ (rẻ)' },
  { target: '차다', options: ['자다', '짜다', '차다'], hint: 'Phụ âm bật hơi ㅊ (lạnh/đá)' },
  { target: '한국어', options: ['한국어', '외국어', '일본어'], hint: 'Nối âm [한구거]' },
  { target: '좋아요', options: ['좋아요', '찾아요', '같아요'], hint: 'ㅎ câm → [조아요]' },
  { target: '같이', options: ['가지', '같이', '가티'], hint: 'Ngạc âm hóa: 같이 → [가치]' },
  { target: '감사합니다', options: ['감사합니다', '죄송합니다', '반갑습니다'], hint: 'Biến âm mũi: ㅂ+ㄴ → [함니다]' },
  { target: '서울역', options: ['서울역', '시청역', '강남역'], hint: 'Thêm âm ㄴ + Nhũ âm hóa: [서울력]' },
  { target: '읽고', options: ['있고', '읽고', '입고'], hint: 'Patchim kép ㄺ + ㄱ → [일꼬]' },
  { target: '커피', options: ['커피', '코피', '카피'], hint: 'Phân biệt nguyên âm ㅓ (mở dọc) vs ㅗ (tròn môi)' },
];
