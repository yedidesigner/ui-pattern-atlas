/**
 * Hand-written situation cores for entries whose guide has no "when to use" line that
 * transforms into a natural question (no ~때 clause in Korean). The Korean core is a
 * clause ending in ~때 and the English core is a full sentence ending with a period;
 * `situationQuestion` appends the standard question suffix to either. Cores must not
 * contain the pattern's name or aliases, and must not reuse the catalog summary.
 */
export interface SituationOverride {
  readonly ko: string;
  readonly en: string;
}

export const SITUATION_OVERRIDES: Readonly<Record<string, SituationOverride>> = {
  "animated-highlight": {
    ko: "요금 안내 긴 문장 속에서 꼭 기억해야 할 조건 하나만 눈에 띄게 하고 싶을 때",
    en: "A pricing page has one key condition buried in a long sentence that readers must not miss.",
  },
  "art-deco": {
    ko: "호텔 바의 초대장에 1920년대풍의 고급스럽고 화려한 제목 분위기가 필요할 때",
    en: "An invitation for a hotel bar needs a headline with a glamorous, 1920s-era mood of luxury.",
  },
  bauhaus: {
    ko: "미술관 전시 포스터에 원색과 기본 도형이 어우러진 정돈된 제목 분위기가 필요할 때",
    en: "A museum exhibition poster needs a headline mood that pairs primary colors with basic shapes in an orderly way.",
  },
  bento: {
    ko: "업무 도구 상단에서 같은 회사의 여러 서비스로 건너갈 입구를 마련할 때",
    en: "A work tool needs an entry point in its header for jumping between the company's many services.",
  },
  blackletter: {
    ko: "전통 맥주 브랜드의 라틴 문구 로고에 중세 유럽 같은 고전적 분위기가 필요할 때",
    en: "A traditional beer brand's Latin-word logo needs a classical, medieval European mood.",
  },
  "blend-cursor": {
    ko: "흑백 패션 소개 화면에서 큰 글자 위를 지나는 포인터가 개성 있게 드러나야 할 때",
    en: "On a black-and-white fashion intro page, the pointer should stand out playfully as it passes over huge type.",
  },
  "blur-in": {
    ko: "사진 위 큰 제목이나 오늘의 인용구를 차분하고 고급스럽게 처음 선보일 때",
    en: "A large headline over a photo, or a quote of the day, should be introduced calmly and elegantly on first view.",
  },
  "brutalist-typography": {
    ko: "실험적인 음악 축제 표지에 규칙을 깨는 듯한 강한 한마디가 필요할 때",
    en: "An experimental music festival cover needs one forceful statement that feels like it breaks the rules.",
  },
  chevron: {
    ko: "설정 목록의 각 행이 눌러서 하위 화면으로 들어간다는 표시가 필요할 때",
    en: "Each row in a settings list needs a small mark showing that tapping it opens a deeper screen.",
  },
  "chrome-typography": {
    ko: "어두운 배경의 음악 이벤트 로고에 2000년 전후 디지털 낙관의 반짝임이 필요할 때",
    en: "A music event logo on a dark background needs the shiny optimism of turn-of-the-millennium digital design.",
  },
  chunky: {
    ko: "할인 배너의 짧은 문구가 멀리서도 한눈에 들어오는 묵직한 존재감이 필요할 때",
    en: "A short phrase on a discount banner needs a heavy, solid presence that reads at a glance from far away.",
  },
  "coach-mark": {
    ko: "업데이트로 자리가 바뀐 핵심 버튼 하나를 처음 한 번만 짚어 알려 주고 싶을 때",
    en: "After an update moves one key button, you want to point it out to users just once, the first time they see it.",
  },
  "comic-pop-art": {
    ko: "이벤트 배너의 짧은 감탄 문구에 장난스럽고 강렬한 효과음 같은 기세가 필요할 때",
    en: "A short exclamation on an event banner needs playful, punchy energy, like a sound effect bursting off the page.",
  },
  confetti: {
    ko: "30일 걷기 목표를 마침내 이룬 드문 순간을 기쁘게 기념해 주고 싶을 때",
    en: "A user has finally reached a rare milestone, like completing a 30-day walking goal, and the moment deserves a joyful send-off.",
  },
  "count-up": {
    ko: "소개 페이지 첫 화면에서 가입자 수 같은 핵심 성과 수치에 눈길을 모으고 싶을 때",
    en: "The hero section of an intro page should draw the eye to key results, like the number of subscribers.",
  },
  "cutout-collage": {
    ko: "독립 잡지 표지의 짧은 제목에 여러 종이 조각을 모은 듯한 수작업 질감이 필요할 때",
    en: "A short title on an independent magazine cover needs a handmade texture, as if assembled from scraps of different papers.",
  },
  "ease-in-out": {
    ko: "카드가 한 자리에서 다른 자리로 옮겨 갈 때 기계적이지 않고 자연스럽게 움직여야 할 때",
    en: "A card moving from one position to another should travel naturally rather than at a mechanical, constant speed.",
  },
  "editorial-typography": {
    ko: "뉴스레터 기사 화면에서 제목과 소제목, 본문의 읽는 순서를 여백으로 이끌고 싶을 때",
    en: "A newsletter article page should guide the reading order of its headline, subheadings, and body through spacing and hierarchy.",
  },
  elevation: {
    ko: "메뉴와 대화상자가 뒤 내용 위에 떠 있다는 높이감이 분명히 드러나야 할 때",
    en: "Menus and dialogs need a clear sense of height so they read as floating above the content behind them.",
  },
  emboss: {
    ko: "고급 패키지나 명함의 큰 제목이 배경과 같은 색으로 은은하게 질감만 드러나야 할 때",
    en: "A large title on premium packaging or a business card should blend into its background, showing only a subtle texture.",
  },
  "fade-up": {
    ko: "새 기능 소개 화면이 처음 열릴 때 제목과 본문, 버튼이 순서대로 차분히 등장해야 할 때",
    en: "When a new-feature intro screen first opens, its headline, body, and button should appear calmly, one after another.",
  },
  glitch: {
    ko: "해킹을 주제로 한 게임 제목에 디지털 화면이 깨진 듯한 불안한 분위기가 필요할 때",
    en: "A game title about hacking needs an uneasy mood, as if the digital screen itself were breaking apart.",
  },
  "gradient-typography": {
    ko: "밝고 현대적인 서비스의 랜딩 페이지 큰 제목 한두 단어를 색의 흐름으로 돋보이게 할 때",
    en: "One or two words in a bright, modern service's landing-page headline should stand out through a flowing blend of colors.",
  },
  graffiti: {
    ko: "힙합 공연 포스터의 짧은 제목에 벽에 자유롭게 휘갈긴 듯한 반항적 기세가 필요할 때",
    en: "A short title on a hip-hop concert poster needs rebellious energy, as if scrawled freely across a wall.",
  },
  "hand-lettering": {
    ko: "작은 카페의 초대 문구에 사람이 직접 쓴 듯한 따뜻하고 개인적인 정성이 필요할 때",
    en: "An invitation phrase for a small cafe should feel warm and personal, as if penned personally for each guest.",
  },
  "image-accordion": {
    ko: "장소 사진 다섯 장을 넓은 화면에서 하나씩 자세히 보여 주고 싶을 때",
    en: "Five place photos share a wide screen, and visitors should be able to examine one at a time in detail.",
  },
  "inflated-three-d": {
    ko: "어린이 간식 브랜드의 짧은 로고 제목을 귀엽고 친근하게 보여 줄 때",
    en: "A children's snack brand needs a short logo headline that feels cute and friendly.",
  },
  label: {
    ko: "체크박스를 눌러도 선택되고, 값을 쓴 뒤에도 칸의 용도가 남아야 할 때",
    en: "Tapping the words beside a checkbox should select it, and each field's purpose must stay visible after typing.",
  },
  "line-height": {
    ko: "긴 본문에서 다음 줄을 자주 놓치고, 큰 제목은 더 촘촘해야 할 때",
    en: "Readers keep losing their place in long paragraphs, while big headlines need tighter spacing.",
  },
  "magnetic-button": {
    ko: "포트폴리오 첫 화면에 주요 버튼이 하나뿐이고 주변 여백이 넉넉할 때",
    en: "A portfolio hero has a single main call to action surrounded by generous empty space.",
  },
  "mask-reveal": {
    ko: "어두운 캠페인 화면에서 공개 날짜를 담은 큰 제목을 무게감 있게 드러낼 때",
    en: "A dark campaign page introduces a large headline with launch dates, and the entrance should feel weighty and deliberate.",
  },
  "neo-brutalist-typography": {
    ko: "장난스러운 스타트업 랜딩에서 태그와 짧은 제목에 강한 개성을 주고 싶을 때",
    en: "A playful startup landing page needs tags and short headlines with a bold, irreverent personality.",
  },
  "neon-sign": {
    ko: "밤 공연을 알리는 어두운 배너에 짧은 문구로 바의 분위기를 낼 때",
    en: "A dark banner for a late-night gig needs a short phrase that captures the mood of a bar after dark.",
  },
  "number-stepper": {
    ko: "예약 인원을 한두 명씩만 바꾸고 최대 인원도 정해져 있을 때",
    en: "Guests adjust the party size by one or two, up to a fixed maximum.",
  },
  "page-transition": {
    ko: "목록에서 상세로 들어갔다가 돌아올 때 앞뒤 관계가 느껴져야 할 때",
    en: "Moving from a list into a detail view and back should make the forward-and-back relationship clear.",
  },
  "permission-priming": {
    ko: "배송 알림을 켜 달라고 기기가 묻기 전에 그 이유를 먼저 설명할 때",
    en: "Before the device asks about delivery notifications, the app should explain why they help.",
  },
  "pixel-typography": {
    ko: "오래된 오락실 분위기의 게임 이벤트에 짧은 제목을 얹을 때",
    en: "An old arcade-style game event needs a short headline with an old-school game feel.",
  },
  "retro-groovy": {
    ko: "1970년대 음악 페스티벌 분위기의 빈티지 포스터 제목을 만들 때",
    en: "A vintage music festival poster needs a headline with a warm 1970s feel.",
  },
  "scroll-progress": {
    ko: "모바일에서 긴 가이드를 읽는 사람이 남은 분량을 가늠할 수 있어야 할 때",
    en: "People reading a long guide on mobile should be able to gauge how much is left.",
  },
  "shiny-text": {
    ko: "할인 배지의 짧은 문구에 딱 한 번만 시선을 끌고 싶을 때",
    en: "A short discount badge should catch the eye once without distracting from the rest of the page.",
  },
  sliders: {
    ko: "검색 결과 머리글에서 가격대와 거리 조건을 좁히는 버튼의 아이콘을 고를 때",
    en: "The search results header needs an icon for the button that narrows results by price and distance.",
  },
  spinner: {
    ko: "새로고침 요청이 처리되는 동안 작은 영역에서 기다림을 알려야 할 때",
    en: "A refresh request is being processed, and a small area needs to show that waiting is underway.",
  },
  spotlight: {
    ko: "출시를 앞둔 컬렉션을 어두운 첫 화면에서 분위기 중심으로 예고할 때",
    en: "An upcoming collection is teased on a dark landing screen where atmosphere matters more than information.",
  },
  "staggered-text-reveal": {
    ko: "소개 페이지 첫 화면의 두세 줄 카피가 읽는 순서대로 리듬감 있게 나타날 때",
    en: "A two- or three-line headline on an intro page should arrive in reading order with a sense of rhythm.",
  },
  stencil: {
    ko: "아웃도어 브랜드에서 상자와 표지판 같은 거친 분위기의 짧은 제목이 필요할 때",
    en: "An outdoor brand needs a short headline with the rugged feel of crates and signage.",
  },
  "swiss-style": {
    ko: "정보가 많은 리포트 포스터를 객관적이고 질서 있는 위계로 정리할 때",
    en: "An information-heavy report poster needs an objective, orderly hierarchy.",
  },
  "text-alignment": {
    ko: "여러 줄 본문과 숫자 열, 짧은 제목을 각각 어디에 맞출지 정할 때",
    en: "A designer is deciding where multi-line body copy, columns of numbers, and a short headline should each sit.",
  },
  "text-scramble": {
    ko: "보안 서비스에서 인증이 성공해 결과가 확정되는 순간을 짧게 알릴 때",
    en: "A security service announces the moment authentication succeeds and the result is settled, in one short headline.",
  },
  "tilt-card": {
    ko: "멤버십 카드 한 장을 누르기 전에 관심을 끌도록 크게 보여 줄 때",
    en: "A single membership card is shown large to draw interest before anyone taps it.",
  },
  "whats-new": {
    ko: "앱 사용법이 달라진 업데이트 뒤 처음 한 번 바뀐 점을 알려야 할 때",
    en: "After an update changes how the app is used, returning users should see what changed, just once.",
  },
};
