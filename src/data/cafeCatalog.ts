import type { MascotId } from '../types/curriculum';

export interface CafeTier {
  tier: 1 | 2 | 3 | 4 | 5;
  minLevel: number;
  maxLevel: number;
  koName: string;
  viName: string;
  desc: string;
  badge: string;
  skyTop: string;
  skyBottom: string;
  wallColor: string;
  accentColor: string;
}

export interface CafeShopItem {
  id: string;
  category: 'decor' | 'outfit' | 'powerup';
  nameVi: string;
  nameKo: string;
  emoji: string;
  price: number;
  desc: string;
  slot?: string;
  minLevel?: number;
}

export interface CafeRecipe {
  id: string;
  koName: string;
  viName: string;
  emoji: string;
  bonusPct: number;
  unlockByBossId?: string;
  desc: string;
  ingredientsKo: string[];
}

export interface VipBossDefinition {
  id: string;
  chapterId: string;
  book: 1 | 2;
  nameVi: string;
  nameKo: string;
  titleVi: string;
  emoji: string;
  mascot: MascotId;
  maxHp: number;
  rewardCoins: number;
  rewardXp: number;
  unlockRecipeId: string;
  introKo: string;
  introVi: string;
  defeatKo: string;
  defeatVi: string;
}

export const CAFE_TIERS: CafeTier[] = [
  {
    tier: 1,
    minLevel: 1,
    maxLevel: 5,
    koName: '작은 딸기 포장마차',
    viName: 'Xe Đẩy Dâu Tây Nhỏ',
    desc: 'Khởi đầu ấm cúng bên góc phố Hongdae với mùi cà phê rang mới.',
    badge: '⛺ Cấp 1–5',
    skyTop: '#FFE9F0',
    skyBottom: '#FFF8F0',
    wallColor: '#FFF3E4',
    accentColor: '#FF9BB8',
  },
  {
    tier: 2,
    minLevel: 6,
    maxLevel: 11,
    koName: '아늑한 골목 카페',
    viName: 'Tiệm Cà Phê Hẻm Nhỏ',
    desc: 'Quán gỗ pastel có khung cửa sổ nắng mai và kệ sách tiếng Hàn.',
    badge: '🏡 Cấp 6–11',
    skyTop: '#DFF3FF',
    skyBottom: '#FFF9F2',
    wallColor: '#FFF6EB',
    accentColor: '#7FC2FF',
  },
  {
    tier: 3,
    minLevel: 12,
    maxLevel: 17,
    koName: '성수동 베이커리 카페',
    viName: 'Tiệm Bánh Seongsu-dong',
    desc: 'Quán bánh 2 tầng cực hot với tủ bánh dâu và góc nghe nhạc vinyl.',
    badge: '🥐 Cấp 12–17',
    skyTop: '#EDE6FF',
    skyBottom: '#FFF7F2',
    wallColor: '#FFF2E8',
    accentColor: '#B59BFF',
  },
  {
    tier: 4,
    minLevel: 18,
    maxLevel: 23,
    koName: '북촌 한옥 티하우스',
    viName: 'Trà Thất Hanok Bukchon',
    desc: 'Mái ngói cong truyền thống, sân vườn hoa anh đào và trà gốm Hàn Quốc.',
    badge: '🏯 Cấp 18–23',
    skyTop: '#D9F6EA',
    skyBottom: '#FFF9EE',
    wallColor: '#FDF3E1',
    accentColor: '#69C9A0',
  },
  {
    tier: 5,
    minLevel: 24,
    maxLevel: 30,
    koName: '남산 뷰 플래그십 카페',
    viName: 'Flagship View Tháp Namsan',
    desc: 'Đỉnh cao chủ quán Seoul — tầng thượng ngắm toàn cảnh Seoul lấp lánh!',
    badge: '👑 Cấp 24–30',
    skyTop: '#FFE9C6',
    skyBottom: '#FFD7E8',
    wallColor: '#FFF5EB',
    accentColor: '#F3B443',
  },
];

export const CAFE_SHOP_ITEMS: CafeShopItem[] = [
  // 8 Decor items
  {
    id: 'decor-neon-sign',
    category: 'decor',
    nameVi: 'Biển đèn Neon "서울 카페"',
    nameKo: '네온사인',
    emoji: '✨',
    price: 60,
    desc: 'Treo biển đèn hồng dịu lung linh trên tường quán.',
    slot: 'wall',
  },
  {
    id: 'decor-sakura-tree',
    category: 'decor',
    nameVi: 'Chậu Hoa Anh Đào',
    nameKo: '벚꽃 화분',
    emoji: '🌸',
    price: 80,
    desc: 'Cây hoa anh đào nở rộ bên cửa sổ quán.',
    slot: 'left',
  },
  {
    id: 'decor-espresso',
    category: 'decor',
    nameVi: 'Máy Pha Espresso Pastel',
    nameKo: '에스프레소 머신',
    emoji: '☕',
    price: 110,
    desc: 'Máy pha cà phê xịn sò đặt ngay trên quầy bar.',
    slot: 'counter',
  },
  {
    id: 'decor-hangul-lantern',
    category: 'decor',
    nameVi: 'Đèn Lồng Chữ Hangul',
    nameKo: '한글 청사초롱',
    emoji: '🏮',
    price: 95,
    desc: 'Đèn lồng truyền thống Cheongsachorong treo trần.',
    slot: 'ceiling',
  },
  {
    id: 'decor-cat-cushion',
    category: 'decor',
    nameVi: 'Gối Mèo Hachiware',
    nameKo: '고양이 쿠션',
    emoji: '🐱',
    price: 70,
    desc: 'Chiếc gối êm ái cho khách ngồi học tiếng Hàn.',
    slot: 'seat',
  },
  {
    id: 'decor-vinyl-player',
    category: 'decor',
    nameVi: 'Đĩa Than K-Indie',
    nameKo: 'LP 턴테이블',
    emoji: '🎵',
    price: 130,
    desc: 'Phát giai điệu lo-fi Seoul ấm áp trong quán.',
    slot: 'shelf',
  },
  {
    id: 'decor-hanok-screen',
    category: 'decor',
    nameVi: 'Bình Phong Tranh Hanok',
    nameKo: '한옥 병풍',
    emoji: '🖼️',
    price: 150,
    desc: 'Bình phong nghệ thuật mang hơi thở Bukchon.',
    slot: 'back',
  },
  {
    id: 'decor-strawberry-case',
    category: 'decor',
    nameVi: 'Tủ Bánh Dâu Lấp Lánh',
    nameKo: '딸기 쇼케이스',
    emoji: '🍓',
    price: 180,
    desc: 'Tủ kính trưng bày bánh kem dâu tây đặc sản.',
    slot: 'display',
  },

  // 8 Mascot Outfits
  {
    id: 'outfit-chef-hat',
    category: 'outfit',
    nameVi: 'Mũ Đầu Bếp Barista',
    nameKo: '바리스타 모자',
    emoji: '👨‍🍳',
    price: 70,
    desc: 'Chiếc mũ đầu bếp trắng tinh cho nhân vật chính.',
  },
  {
    id: 'outfit-sakura-bow',
    category: 'outfit',
    nameVi: 'Nơ Hoa Anh Đào',
    nameKo: '벚꽃 리본',
    emoji: '🎀',
    price: 65,
    desc: 'Chiếc nơ hồng ngọt ngào xinh xắn trên tai.',
  },
  {
    id: 'outfit-hanbok-gat',
    category: 'outfit',
    nameVi: 'Mũ Gat Cổ Trang Hàn',
    nameKo: '전통 갓',
    emoji: '🎩',
    price: 120,
    desc: 'Mũ Gat truyền thống phong cách cung điện Joseon.',
  },
  {
    id: 'outfit-sunglasses',
    category: 'outfit',
    nameVi: 'Kính Râm Idol Hongdae',
    nameKo: '선글라스',
    emoji: '🕶️',
    price: 90,
    desc: 'Đeo vào là thành ngôi sao sành điệu ngay lập tức.',
  },
  {
    id: 'outfit-headphones',
    category: 'outfit',
    nameVi: 'Tai Nghe Shadowing',
    nameKo: '헤드폰',
    emoji: '🎧',
    price: 100,
    desc: 'Tai nghe pastel chuyên luyện nghe tiếng Hàn.',
  },
  {
    id: 'outfit-winter-scarf',
    category: 'outfit',
    nameVi: 'Khăn Choàng Đông Seoul',
    nameKo: '겨울 목도리',
    emoji: '🧣',
    price: 85,
    desc: 'Khăn len ấm áp cho những ngày tuyết rơi.',
  },
  {
    id: 'outfit-topik-flag',
    category: 'outfit',
    nameVi: 'Băng Đô Chiến Thần TOPIK',
    nameKo: '합격 머리띠',
    emoji: '🚩',
    price: 140,
    desc: 'Băng đô quyết tâm đỗ TOPIK I điểm tối đa!',
  },
  {
    id: 'outfit-seoul-crown',
    category: 'outfit',
    nameVi: 'Vương Miện Chủ Quán Vàng',
    nameKo: '황금 왕관',
    emoji: '👑',
    price: 220,
    desc: 'Biểu tượng vinh quang của bậc thầy tiếng Hàn Seoul.',
  },

  // 4 Consumable Power-ups
  {
    id: 'powerup-heart',
    category: 'powerup',
    nameVi: 'Bình Hồi Tim Dâu Tây',
    nameKo: '딸기 하트 물약',
    emoji: '💖',
    price: 40,
    desc: 'Dùng trong trận Boss hoặc hồi đầy 5/5 tim ngay lập tức.',
  },
  {
    id: 'powerup-hint5050',
    category: 'powerup',
    nameVi: 'Gợi Ý 50/50',
    nameKo: '50/50 힌트권',
    emoji: '💡',
    price: 35,
    desc: 'Loại bỏ 2 đáp án sai trong trận Đấu Thực Khách VIP.',
  },
  {
    id: 'powerup-double-coin',
    category: 'powerup',
    nameVi: 'Bùa x2 Xu Dâu (15 phút)',
    nameKo: '2배 베리 부적',
    emoji: '🍀',
    price: 75,
    desc: 'Nhân đôi toàn bộ 🍓 Xu Dâu kiếm được trong 15 phút.',
  },
  {
    id: 'powerup-streak-freeze',
    category: 'powerup',
    nameVi: 'Đóng Băng Chuỗi Ngày',
    nameKo: '스트릭 보호권',
    emoji: '🧊',
    price: 100,
    desc: 'Cộng +1 Khiên bảo vệ Streak (tối đa 2 khiên).',
  },
];

export const CAFE_RECIPES: CafeRecipe[] = [
  {
    id: 'recipe-americano',
    koName: '아이스 아메리카노',
    viName: 'Iced Americano (얼죽아)',
    emoji: '🧊',
    bonusPct: 2,
    desc: 'Thức uống quốc dân Hàn Quốc — lạnh cỡ nào cũng uống đá!',
    ingredientsKo: ['에스프레소', '얼음', '물'],
  },
  {
    id: 'recipe-strawberry-cake',
    koName: '딸기 생크림 케이크',
    viName: 'Bánh Kem Dâu Tây Chiikawa',
    emoji: '🍰',
    bonusPct: 3,
    desc: 'Món bánh tủ của quán với kem tươi mềm mịn và dâu chín mọng.',
    ingredientsKo: ['딸기', '생크림', '빵'],
  },
  {
    id: 'recipe-bungeoppang',
    koName: '팥 붕어빵',
    viName: 'Bánh Cá Đậu Đỏ',
    emoji: '🐟',
    bonusPct: 4,
    unlockByBossId: 'boss-1-1',
    desc: 'Mở khóa khi thắng Boss Chương 1-1 (Hangul).',
    ingredientsKo: ['밀가루', '팥', '설탕'],
  },
  {
    id: 'recipe-dalgona-latte',
    koName: '달고나 라떼',
    viName: 'Latte Kẹo Đường Dalgona',
    emoji: '🍮',
    bonusPct: 4,
    unlockByBossId: 'boss-1-2',
    desc: 'Mở khóa khi thắng Boss Chương 1-2 (Giới thiệu).',
    ingredientsKo: ['우유', '달고나', '커피'],
  },
  {
    id: 'recipe-kimbap',
    koName: '참치 김밥',
    viName: 'Cơm Cuộn Kimbap Cá Ngừ',
    emoji: '🍙',
    bonusPct: 4,
    unlockByBossId: 'boss-1-3',
    desc: 'Mở khóa khi thắng Boss Chương 1-3 (Thời gian).',
    ingredientsKo: ['김', '밥', '참치'],
  },
  {
    id: 'recipe-tteokbokki',
    koName: '치즈 떡볶이',
    viName: 'Tteokbokki Phô Mai Kéo Sợi',
    emoji: '🍲',
    bonusPct: 5,
    unlockByBossId: 'boss-1-4',
    desc: 'Mở khóa khi thắng Boss Chương 1-4 (Địa điểm).',
    ingredientsKo: ['떡', '고추장', '치즈'],
  },
  {
    id: 'recipe-hallabong-ade',
    koName: '제주 한라봉 에이드',
    viName: 'Soda Quýt Hallabong Jeju',
    emoji: '🍊',
    bonusPct: 5,
    unlockByBossId: 'boss-1-5',
    desc: 'Mở khóa khi thắng Boss Chương 1-5 (Du lịch).',
    ingredientsKo: ['한라봉', '탄산수', '얼음'],
  },
  {
    id: 'recipe-hotteok',
    koName: '꿀 호떡',
    viName: 'Bánh Rán Mật Ong Hotteok',
    emoji: '🥞',
    bonusPct: 5,
    unlockByBossId: 'boss-2-1',
    desc: 'Mở khóa khi thắng Boss Chương 2-1 (Giao thông).',
    ingredientsKo: ['반죽', '꿀', '견과류'],
  },
  {
    id: 'recipe-kimchi-jjigae',
    koName: '돼지고기 김치찌개',
    viName: 'Canh Kimchi Hầm Thịt',
    emoji: '🥘',
    bonusPct: 5,
    unlockByBossId: 'boss-2-2',
    desc: 'Mở khóa khi thắng Boss Chương 2-2 (Đời sống).',
    ingredientsKo: ['김치', '두부', '돼지고기'],
  },
  {
    id: 'recipe-strawberry-bingsu',
    koName: '눈꽃 딸기 빙수',
    viName: 'Đá Bào Tuyết Dâu Tây Bingsu',
    emoji: '🍧',
    bonusPct: 6,
    unlockByBossId: 'boss-2-3',
    desc: 'Mở khóa khi thắng Boss Chương 2-3 (Mua sắm).',
    ingredientsKo: ['우유 얼음', '딸기', '연유'],
  },
  {
    id: 'recipe-yuja-tea',
    koName: '따뜻한 유자차',
    viName: 'Trà Thanh Yên Mật Ong',
    emoji: '🍵',
    bonusPct: 6,
    unlockByBossId: 'boss-2-4',
    desc: 'Mở khóa khi thắng Boss Chương 2-4 (Sức khỏe).',
    ingredientsKo: ['유자청', '뜨거운 물', '꿀'],
  },
  {
    id: 'recipe-royal-yakgwa',
    koName: '궁중 꿀 약과 세트',
    viName: 'Set Bánh Mật Cung Đình Yakgwa',
    emoji: '👑',
    bonusPct: 8,
    unlockByBossId: 'boss-2-5',
    desc: 'Công thức huyền thoại khi chinh phục Boss cuối Chương 2-5!',
    ingredientsKo: ['약과', '식혜', '대추'],
  },
];

export const VIP_BOSSES: VipBossDefinition[] = [
  {
    id: 'boss-1-1',
    chapterId: '1-1',
    book: 1,
    nameVi: 'Thầy Sejong Nhí',
    nameKo: '꼬마 세종 선생님',
    titleVi: 'Giám khảo Phát âm & Patchim',
    emoji: '📜',
    mascot: 'hachiware',
    maxHp: 5,
    rewardCoins: 60,
    rewardXp: 40,
    unlockRecipeId: 'recipe-bungeoppang',
    introKo: '받침과 연음을 정확하게 읽으면 붕어빵 비법을 줄게!',
    introVi: 'Đọc chuẩn patchim và nối âm sẽ nhận bí kíp Bánh Cá!',
    defeatKo: '와! 발음이 정말 정확해요! 붕어빵 레시피를 드릴게요!',
    defeatVi: 'Wow! Phát âm chuẩn quá! Tặng bạn công thức Bánh Cá nè!',
  },
  {
    id: 'boss-1-2',
    chapterId: '1-2',
    book: 1,
    nameVi: 'Thực Khách Blogger Seoul',
    nameKo: '서울 맛집 블로거',
    titleVi: 'Khách VIP Chào hỏi & Giới thiệu',
    emoji: '📸',
    mascot: 'chiikawa',
    maxHp: 5,
    rewardCoins: 65,
    rewardXp: 45,
    unlockRecipeId: 'recipe-dalgona-latte',
    introKo: '자기소개를 자연스럽게 해 주면 내 블로그에 카페를 홍보해 줄게!',
    introVi: 'Giới thiệu bản thân thật tự nhiên, tôi sẽ review quán lên blog!',
    defeatKo: '최고의 사장님이네요! 달고나 라떼 레시피 선물이에요!',
    defeatVi: 'Chủ quán đỉnh quá! Tặng bạn công thức Latte Dalgona nhé!',
  },
  {
    id: 'boss-1-3',
    chapterId: '1-3',
    book: 1,
    nameVi: 'Thỏ Usagi Đúng Giờ',
    nameKo: '시간 박사 우사기',
    titleVi: 'Khách VIP Thời gian & Lịch hẹn',
    emoji: '⏰',
    mascot: 'usagi',
    maxHp: 5,
    rewardCoins: 70,
    rewardXp: 50,
    unlockRecipeId: 'recipe-kimbap',
    introKo: '우라야하! 시간과 날짜 퀴즈를 다 맞추면 김밥을 만들어 줄게!',
    introVi: 'Urayaha! Trả lời chuẩn giờ giấc & ngày tháng sẽ mở khóa Kimbap!',
    defeatKo: '대단해! 약속 시간을 완벽하게 아는구나!',
    defeatVi: 'Đỉnh ghê! Bạn rành rọt giờ hẹn tiếng Hàn quá rồi!',
  },
  {
    id: 'boss-1-4',
    chapterId: '1-4',
    book: 1,
    nameVi: 'Shipper Tốc Độ Hongdae',
    nameKo: '홍대 배달의 달인',
    titleVi: 'Khách VIP Vị trí & Chỉ đường',
    emoji: '🛵',
    mascot: 'hachiware',
    maxHp: 5,
    rewardCoins: 75,
    rewardXp: 50,
    unlockRecipeId: 'recipe-tteokbokki',
    introKo: '홍대 골목길을 정확히 안내해 주면 치즈 떡볶이 비법을 공개할게!',
    introVi: 'Chỉ đường chuẩn quanh hẻm Hongdae sẽ nhận công thức Tteokbokki!',
    defeatKo: '길 안내가 내비게이션보다 정확해요!',
    defeatVi: 'Chỉ đường còn chuẩn hơn cả Google Maps luôn!',
  },
  {
    id: 'boss-1-5',
    chapterId: '1-5',
    book: 1,
    nameVi: 'Cô Gái Quýt Đảo Jeju',
    nameKo: '제주 감귤 여행가',
    titleVi: 'Khách VIP Thời tiết & Du lịch',
    emoji: '🍊',
    mascot: 'chiikawa',
    maxHp: 6,
    rewardCoins: 85,
    rewardXp: 60,
    unlockRecipeId: 'recipe-hallabong-ade',
    introKo: '제주도 날씨와 여행 계획을 멋지게 말해 볼까요?',
    introVi: 'Cùng nói thật hay về thời tiết và kế hoạch đi Jeju nhé?',
    defeatKo: '제주 한라봉 에이드로 카페가 더 상큼해질 거예요!',
    defeatVi: 'Soda quýt Hallabong sẽ làm quán cà phê tươi mát hơn hẳn!',
  },
  {
    id: 'boss-2-1',
    chapterId: '2-1',
    book: 2,
    nameVi: 'Bác Tài Taxi Seoul',
    nameKo: '베테랑 택시 기사님',
    titleVi: 'Khách VIP Giao thông & BQT ㄹ',
    emoji: '🚕',
    mascot: 'usagi',
    maxHp: 6,
    rewardCoins: 90,
    rewardXp: 65,
    unlockRecipeId: 'recipe-hotteok',
    introKo: '지하철 환승과 택시 표현을 완벽하게 통과해 보자고!',
    introVi: 'Vượt qua thử thách chuyển tuyến tàu điện & gọi taxi nhé!',
    defeatKo: '이제 서울 어디든 혼자 갈 수 있겠어요! 꿀 호떡 받으세요!',
    defeatVi: 'Giờ bạn tự đi khắp Seoul được rồi! Nhận bánh Hotteok mật ong nhé!',
  },
  {
    id: 'boss-2-2',
    chapterId: '2-2',
    book: 2,
    nameVi: 'Bếp Trưởng Khu Phố Ẩm Thực',
    nameKo: '한식 마스터 셰프',
    titleVi: 'Khách VIP Ẩm thực & Quy định',
    emoji: '👨‍🍳',
    mascot: 'hachiware',
    maxHp: 6,
    rewardCoins: 95,
    rewardXp: 70,
    unlockRecipeId: 'recipe-kimchi-jjigae',
    introKo: '음식 맛 표현과 생활 규칙을 맞추면 특급 김치찌개 비법을 줄게!',
    introVi: 'Chinh phục từ vựng hương vị và nội quy để nhận bí kíp Canh Kimchi!',
    defeatKo: '완벽한 미식가예요! 김치찌개 레시피를 전수할게요!',
    defeatVi: 'Đúng chuẩn người sành ăn! Truyền lại bí kíp Canh Kimchi cho bạn!',
  },
  {
    id: 'boss-2-3',
    chapterId: '2-3',
    book: 2,
    nameVi: 'Fashionista Myeongdong',
    nameKo: '명동 패션왕',
    titleVi: 'Khách VIP Mua sắm & So sánh',
    emoji: '🛍️',
    mascot: 'usagi',
    maxHp: 6,
    rewardCoins: 100,
    rewardXp: 75,
    unlockRecipeId: 'recipe-strawberry-bingsu',
    introKo: '사이즈 문의부터 가격 비교까지 통과하면 딸기 빙수를 줄게!',
    introVi: 'Vượt qua thử thách hỏi size và so sánh giá để mở khóa Bingsu Dâu!',
    defeatKo: '쇼핑 고수 인정! 시원한 눈꽃 빙수 레시피 획득!',
    defeatVi: 'Công nhận cao thủ săn sale! Mở khóa công thức Bingsu Tuyết!',
  },
  {
    id: 'boss-2-4',
    chapterId: '2-4',
    book: 2,
    nameVi: 'Bác Sĩ Dịu Dàng Gangnam',
    nameKo: '친절한 의사 선생님',
    titleVi: 'Khách VIP Sức khỏe & Ngân hàng',
    emoji: '🩺',
    mascot: 'chiikawa',
    maxHp: 6,
    rewardCoins: 110,
    rewardXp: 80,
    unlockRecipeId: 'recipe-yuja-tea',
    introKo: '병원 증상과 은행 표현을 정확히 말하면 따뜻한 유자차를 줄게!',
    introVi: 'Nói chuẩn triệu chứng khám bệnh & giao dịch ngân hàng nhé!',
    defeatKo: '한국 생활 만렙이에요! 감기 예방 유자차 레시피 드릴게요!',
    defeatVi: 'Sinh tồn ở Hàn cấp max rồi! Tặng bạn công thức Trà Thanh Yên!',
  },
  {
    id: 'boss-2-5',
    chapterId: '2-5',
    book: 2,
    nameVi: 'Nhà Phê Bình Ẩm Thực Hoàng Gia',
    nameKo: '서울 미슐랭 심사위원',
    titleVi: 'BOSS CUỐI — Chinh phục TOPIK I',
    emoji: '👑',
    mascot: 'hachiware',
    maxHp: 7,
    rewardCoins: 150,
    rewardXp: 120,
    unlockRecipeId: 'recipe-royal-yakgwa',
    introKo: '마지막 관문! Vitamin Korean 1+2 실력을 모두 보여 주세요!',
    introVi: 'Cửa ải cuối cùng! Hãy thể hiện toàn bộ thực lực Vitamin Korean 1+2!',
    defeatKo: '축하합니다! 당신의 카페는 서울 최고의 명소가 되었어요!',
    defeatVi: 'Chúc mừng! Quán cà phê của bạn đã trở thành biểu tượng số 1 Seoul!',
  },
];

export function getShopItem(id: string): CafeShopItem | undefined {
  return CAFE_SHOP_ITEMS.find((i) => i.id === id);
}

export function getRecipe(id: string): CafeRecipe | undefined {
  return CAFE_RECIPES.find((r) => r.id === id);
}

export function getBossForChapter(chapterId: string): VipBossDefinition | undefined {
  return VIP_BOSSES.find((b) => b.chapterId === chapterId);
}
