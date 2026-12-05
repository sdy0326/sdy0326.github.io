// STEP 2 작품 데이터 (10개 작품 · 배열 순서 = 화면 노출 순서, 01이 대표작)
// images 각 항목은 문자열("URL") 또는 { src, caption, note, section, afterSection } 형식을 지원합니다.
// process 각 항목은 { before: "02-p1.jpg", after: "02-03.jpg", label: "와이어프레임 → 최종 UI" } 형식을 지원합니다.
const WORKS = [
  {
    no: "01",
    title: "전시 큐레이션 앱",
    titleEn: "FRAME",
    liveUrl: "https://smooth-feel-551462.framer.app/",
    subtitle: "흩어진 전시 정보와 관람 경험을, 나만의 취향으로",
    year: "2026",
    category: "Branding & UI/UX",
    role: "Personal 100% · Branding · UI/UX · Motion",
    tools: "Figma · Framer · After Effects · Supabase",
    duration: "",
    cursor: "frame",
    cardBg: "#C9181A",
    cardBgEdge: "#8F0F12",
    tint: [0.86, 0.12, 0.14],
    desc: "FRAME은 전시를 발견하고, 취향을 기록하며, 새로운 작가와 연결되는 경험을 만들기 위한 전시·문화 서비스입니다. 문제를 정의하는 것부터 사용자 흐름, 디자인 시스템, 인터랙션, 실제 로그인과 작품 공유까지 Figma에서 설계하고 Framer에서 직접 구현했습니다.",
    storySections: [
      {
        kicker: "BACKGROUND",
        title: "왜 만들었나",
        paragraphs: [
          "전시를 보고 싶어도 어디서 무엇을 찾아야 할지 막막한 순간이 있습니다. SNS에서 마음에 드는 전시를 발견해도 날짜·위치·가격을 다시 찾아야 하고, 저장한 게시물은 다른 콘텐츠 사이에 묻히기 쉽습니다.",
          "전시를 관람한 뒤에도 사진은 갤러리에, 감상은 기억 속에 흩어집니다. 한편 관람객에게 소개되는 전시는 유명 작가와 큰 전시장에 치우치기 쉽습니다. 따로 떨어져 있던 발견·저장·관람·기록과 작가의 작품 공유를 하나의 흐름으로 잇는 것을 목표로 삼았습니다.",
        ],
      },
      {
        kicker: "TARGET & PERSONA",
        title: "누구를 위한 서비스인가",
        paragraphs: [
          "관람객 · 전시에는 관심이 있지만 고르는 데 시간과 노력이 드는 사람, SNS에서 저장만 하고 놓치는 사람, 관람 경험을 기록으로 쌓고 싶은 사람.",
          "작가 · 전시 기회나 인지도가 적어 작품을 알리기 어려운 신진·무명 작가, 자신의 작품을 직접 소개하고 관람객과 접점을 만들고 싶은 사람.",
          "Figma에서는 관람객을 ‘취향 탐색형’과 ‘조건 중심형’ 두 가상 페르소나로 구체화해, 작품 중심 탐색과 날짜·지역·가격 필터를 모두 자연스럽게 연결했습니다.",
        ],
      },
    ],
    images: [
      {
        src: "images/01-01.jpg",
        caption: "FRAME 표지 · 전시 상세 화면 3종",
      },
      {
        src: "images/01-02.png",
        caption: "FRAME 페르소나 — PEOPLE BEHIND FRAME (Figma 원본)",
        note: "‘취향 탐색형’과 ‘조건 중심형’ 두 관람객의 선택 기준과 불편 지점을 정리했습니다. 인물 사진과 인용 문장은 기획 설명을 위한 가상 페르소나입니다.",
      },
      {
        src: "images/01-03.png",
        caption: "FRAME 페르소나 우선순위 — TWO WAYS TO FIND ART (Figma 원본)",
        note: "‘먼저 끌리는 사람’과 ‘먼저 좁히는 사람’ 어느 쪽에서 시작해도 저장과 예약으로 이어지도록 화면 우선순위를 정리했습니다.",
      },
      {
        src: "images/01-04.png",
        caption: "FRAME 페인포인트 — WHERE THE JOURNEY BREAKS (Figma 원본)",
        section: {
          kicker: "PAIN POINTS",
          title: "기획 가설 · 여정이 끊기는 여섯 지점",
          paragraphs: [
            "전시를 보러 가는 과정을 발견 → 비교 → 선택 → 저장 → 예약 → 기록의 여섯 단계로 나누고, 단계마다 정보가 어디서 끊기는지 가설을 세웠습니다.",
          ],
          bullets: [
            "‘어디서 찾아야 할지 모르겠다’ → 전시와 작가의 작품을 이미지 중심으로 탐색한다.",
            "‘저장했는데 잊어버렸다’ → 가고 싶은 전시를 모으고 일정과 연결한다.",
            "‘보고 나면 사진만 남는다’ → 관람 후 사진과 감상을 기록하고 취향의 아카이브로 쌓는다.",
            "‘늘 유명한 작가만 보인다’ → 작가가 직접 작품을 올릴 수 있는 피드를 마련한다.",
          ],
        },
        afterSection: {
          kicker: "DESIGN PRINCIPLES",
          title: "디자인 원칙 · 작품이 먼저 보이게",
          paragraphs: [
            "작품을 감상하는 서비스이기 때문에 썸네일이 가장 먼저 보여야 한다고 생각했습니다. 설명이나 효과가 이미지를 가리지 않도록 하고, 궁금한 사람만 추가 정보를 열어보게 했습니다.",
            "에디토리얼 구성과 강한 타이포그래피로 전시 포스터와 문화 잡지를 넘겨보는 듯한 인상을 주고, 빨간색은 꾸밈이 아니라 중요한 행동과 브랜드를 강조할 때만 사용했습니다.",
          ],
        },
      },
      {
        src: "images/01-05.png",
        caption: "FRAME 브랜드 마크 (Figma 원본)",
        section: {
          kicker: "BRAND & GUIDE",
          title: "브랜드 · Culture in Perspective",
          paragraphs: [
            "워드마크 ‘FRAME.’의 빨간 점을 ‘시선이 머무는 지점’으로 보고, F 심볼과 워드마크로 브랜드 마크를 정리했습니다. 슬로건은 ‘SEE WHAT MOVES YOU. 당신의 시선을 움직이는 전시를 발견하다’입니다.",
            "색은 레드 #FF0707, 블랙 #111111, 화이트 #FBFBFB 세 가지로 제한해 작품의 색이 화면에서 가장 돋보이게 했습니다.",
          ],
        },
      },
      {
        src: "images/01-06.png",
        caption: "FRAME 브랜드 기초·확장 가이드 (Figma 원본)",
        note: "포스터 제목에 Anton, 본문과 UI에 Pretendard, 번호와 라벨에 JetBrains Mono를 써서 정보의 위계를 나누고, 궤도처럼 겹친 선 그래픽으로 시선이 작품 주위를 맴도는 모습을 표현했습니다.",
        afterSection: {
          kicker: "COMPONENTS & USER FLOW",
          title: "컴포넌트와 전체 사용자 흐름",
          paragraphs: [
            "Figma에서 전시 카드, 배지, 칩, 버튼, 북마크, 검색 필드, 하단 내비게이션과 11종의 아이콘을 같은 선 굵기로 설계했습니다. 또한 빈 화면·오류·결제 대기·좌석 만료 같은 예외 상황까지 막히지 않도록 문구와 버튼을 함께 정의했습니다.",
          ],
          bullets: [
            "Core experience · 홈, 탐색, 전시 상세, 아카이브",
            "Complete journey · 취향 설정 → 상세 필터 → 저장 → 예약 일정·티켓 → 관람 기록 → 마이 프레임",
            "States · 빈 보관함, 오류, 좌석 확보 만료, 결제 대기·취소·환불 상태 대응",
          ],
        },
      },
      {
        src: "images/01-07.jpg",
        caption: "FRAME 전시 상세 화면 3종",
        section: {
          kicker: "APP UI",
          title: "Framer 구현 · 실제로 눌러보는 앱",
          paragraphs: [
            "설계한 화면을 Framer에서 390 × 844 모바일 웹앱으로 직접 구현했습니다. 홈·탐색·전시 상세·예약·저장·기록·작가 피드·마이·Supabase 이메일 인증 로그인까지 실제 작동하는 흐름으로 연결했습니다.",
          ],
          bullets: [
            "홈 · 이달의 전시 표지, 전시와 작가 피드 탭, 관심 지역 선택",
            "탐색 · 검색, 이번 주말·지역·유료/무료 필터, 마감 임박순·낮은 가격순 정렬",
            "전시 상세 & 예약 · 입장 시간·인원 선택 → 티켓 발급, 유료 결제·취소·환불 테스트 환경",
            "기록 & 작가 피드 · 사진·한 줄 감상 아카이브, 작가가 직접 작품을 올리는 피드",
          ],
        },
      },
      {
        src: "images/01-08.jpg",
        caption: "FRAME 데스크톱 스테이지 화면",
        link: "https://smooth-feel-551462.framer.app/",
        linkLabel: "프로토타입 직접 써보기",
        note: "전시 포스터는 이미지 파일 대신 코드로 그려 브랜드의 색과 서체를 그대로 따르게 했으며, PC 접속 시 휴대폰 프레임 안에서 앱을 바로 체험할 수 있는 스테이지 화면을 제공합니다.",
      },
    ],
    closingNotes: [
      {
        kicker: "MOTION",
        title: "모션 · 화면을 가리지 않는 움직임",
        paragraphs: [
          "앱을 열면 워드마크 안으로 들어갔다 빠져나오며 ‘SEE / WHAT / MOVES / YOU’가 한 단어씩 등장하는 인트로 컷씬을 Canvas로 구현했습니다. 탭 전환과 저장 알림은 짧은 전환으로만 처리해 작품 감상을 방해하지 않습니다.",
          "홍보 영상에서는 ‘흠…’ 하고 고민하는 캐릭터가 다섯 가지 불편을 겪고 FRAME으로 해결하는 과정을 33초 안에 담았고, 배경음악과 효과음도 화면 동작에 맞춰 직접 제작했습니다.",
        ],
      },
      {
        kicker: "CRITERIA & NEXT",
        title: "제품을 판단하는 기준과 마무리",
        paragraphs: [
          "예쁜 화면을 만드는 데서 멈추지 않고, 문제를 정의하고 사용자 흐름과 디자인 시스템을 세운 뒤 인터랙션과 실제 로그인, 작품 공유까지 하나의 제품으로 연결하는 과정을 보여주고 싶었습니다. 앞으로 사용자 테스트를 통해 탐색·저장·기록·업로드 흐름을 검증하며 다듬을 계획입니다.",
        ],
        bullets: [
          "원하는 전시나 작품을 더 쉽게 발견하게 하는가?",
          "발견한 관심이 저장과 실제 관람으로 이어지는가?",
          "관람 후 나만의 기록이 남고, 알려지지 않은 작가에게도 발견될 기회를 주는가?",
          "처음 사용하는 사람도 다음 행동을 이해할 수 있는가?",
        ],
      },
    ],
    process: [],
    video: [
      {
        src: "https://framerusercontent.com/assets/bANoWq1Dgad7EtptCslMd0n5cXw.mp4",
        kicker: "MOTION FILM",
        title: "FRAME 홍보 모션 영상 (33s)",
      },
    ],
    preview: "https://framerusercontent.com/assets/bANoWq1Dgad7EtptCslMd0n5cXw.mp4",
  },
  {
    no: "02",
    title: "삼성증권 다이렉트 IRP AI 광고",
    titleEn: "ZERO",
    subtitle: "0이어도, 삼성증권",
    year: "2026",
    category: "AI Video · Advertising",
    role: "Personal 100% · Planning · Copy · Storyboard · AI Video · Edit · Motion · Sound",
    tools: "Claude · Gemini · Higgsfield (Seedance) · ElevenLabs · After Effects",
    duration: "30s · 16:9",
    cursor: "zero",
    cardBg: "#2D5BFF",
    cardBgEdge: "#1533A8",
    tint: [0.2, 0.38, 1.0],
    desc: "매경 AI 공모전에 출품한 삼성증권 다이렉트 IRP 30초 광고로, 기획·카피·스토리보드부터 AI 영상 생성, 편집, 모션그래픽, 사운드 믹스까지 혼자 만들었습니다. 잔고도 경력도 0인 숫자 ‘0’ 캐릭터가 삼성증권 면접장에 들어서고, 마지막 질문인 수수료마저 ‘0입니다’라고 답하는 순간 ‘영입!’되는 이야기입니다. 약점처럼 보이던 0을 서비스의 가장 큰 장점으로 뒤집었습니다.",
    storySections: [
      {
        kicker: "CONCEPT",
        title: "0을 약점에서 장점으로",
        paragraphs: [
          "다이렉트 IRP의 핵심 혜택은 ‘운용·자산관리 수수료 0원’입니다. 이 숫자를 자막으로만 말하는 대신, 0 자체를 주인공으로 만들었습니다. 잔고 0, 경력 0으로 계속 작아지던 캐릭터가 ‘수수료 0’에서 단번에 환영받는 구조입니다.",
          "‘영(0)’과 ‘영입’의 말장난을 반전 지점에 두어, 30초 안에 웃음과 제품 메시지가 한 번에 기억되도록 했습니다. 마지막 카피 ‘0이어도, 삼성증권’은 가진 것이 없어도 시작할 수 있다는 브랜드의 태도로 이야기를 마무리합니다.",
        ],
      },
    ],
    images: [
      {
        src: "images/11-01.jpg",
        caption: "ZERO — 0이어도, 삼성증권 키비주얼",
      },
      {
        src: "images/11-02.jpg",
        caption: "ACT 1 — 면접장 · 잔고는요? 경력은요?",
        section: {
          kicker: "ACT 1 · 0~11s · TENSION",
          title: "차갑고 무거운 면접장",
          paragraphs: [
            "어두운 블루 톤의 면접실, 낮은 조명과 클로즈업으로 압박 면접의 긴장감을 먼저 만들었습니다. 질문이 하나씩 이어질 때마다 화면 왼쪽 아래에 ‘잔고 0 · 경력 0’ 카운터가 쌓이며, 캐릭터가 점점 더 작아지는 상황을 숫자로 보여줍니다.",
          ],
        },
      },
      {
        src: "images/11-03.jpg",
        caption: "ACT 2 — 수수료는요? · 0입니다 · 영입!",
        section: {
          kicker: "ACT 2 · 11~19s · TWIST",
          title: "‘0입니다’에서 ‘영입!’으로",
          paragraphs: [
            "마지막 질문 ‘수수료는요?’에 0이 눈물을 머금고 답하는 순간, 면접관 세 명의 클로즈업을 한 화면에 나란히 붙여 반응을 키웠습니다. 바로 다음 컷에서 조명이 밝아지고 꽃가루가 터지며 분위기가 완전히 뒤집힙니다. 어리둥절한 ‘왜요?’ 한마디로 다음 장의 설명을 자연스럽게 엽니다.",
          ],
        },
      },
      {
        src: "images/11-04.jpg",
        caption: "ACT 3 — 이유 1 · 2 · 3과 ‘누구나, 쉽고 편하게’",
        section: {
          kicker: "ACT 3 · 19~27s · REASONS",
          title: "영입한 이유 세 가지",
          paragraphs: [
            "면접관이 한 명씩 ‘이유 1 수수료 0원 · 이유 2 앱으로 쉽게 시작 · 이유 3 알아서 모으고’를 말하도록 해 제품 정보를 대사 안에 녹였습니다. 쌓이는 블록, 앱 화면 같은 소품으로 각 혜택을 눈으로 확인하게 하고, 사원증을 건 0을 가운데 두고 ‘누구나, 쉽고 편하게’로 묶었습니다.",
          ],
        },
      },
      {
        src: "images/11-05.jpg",
        caption: "엔딩 — 삼성증권 다이렉트 IRP · 0이어도, 삼성증권",
        section: {
          kicker: "VISUAL & DETAIL",
          title: "브랜드 블루와 광고로서의 신뢰",
          paragraphs: [
            "의자, 정장, 꽃가루, 펠트 질감의 0 캐릭터까지 화면 대부분을 삼성증권의 블루로 통일했습니다. 차가운 블루에서 시작해 따뜻한 햇살의 블루로 넘어가는 색의 변화로 감정의 전환을 표현했습니다.",
            "자막, 로고, 엔드 타이틀에는 삼성금융체를 적용해 브랜드 광고의 톤을 맞췄습니다. 실제로 방송될 광고처럼 ‘가상인물’과 ‘생성형 AI 제작’ 고지, 수수료 면제 조건 각주도 화면에 넣어 마무리했습니다.",
          ],
        },
      },
    ],
    closingNotes: [
      {
        kicker: "PRODUCTION PIPELINE",
        title: "제작 과정 · 브리프에서 30초 광고까지",
        paragraphs: [
          "기획부터 마감까지 전 과정을 혼자 진행했습니다. 단계마다 역할에 맞는 AI 툴을 나눠 쓰고, 마지막 완성도는 직접 편집과 모션으로 끌어올렸습니다.",
        ],
      },
      {
        columns: [
          {
            kicker: "01 · PLANNING",
            title: "브리프 분석 · 콘셉트 · 카피",
            body: "Claude와 Gemini로 브리프를 분석해 다이렉트 IRP의 핵심 혜택을 정리하고, ‘0’ 캐릭터와 ‘영입’ 반전 콘셉트, 카피와 스토리보드를 기획했습니다. 컷마다 들어갈 영상 생성 프롬프트도 이 단계에서 설계했습니다.",
          },
          {
            kicker: "02 · GENERATION",
            title: "AI 영상 생성 · 업스케일링",
            body: "설계한 프롬프트로 Higgsfield(Seedance)에서 컷별 영상을 생성했습니다. 최종 9컷은 업스케일링으로 화질을 끌어올려 1080p 광고 품질에 맞췄습니다.",
          },
          {
            kicker: "03 · POST",
            title: "내레이션 · 모션 · 사운드",
            body: "ElevenLabs로 한국어 내레이션 보이스를 만들고, After Effects로 자막 모션과 로고·엔드 타이틀을 제작했습니다. 컷 편집과 사운드 믹스로 30초 안에 긴장–반전–설명의 리듬을 완성했습니다.",
          },
        ],
      },
    ],
    process: [],
    video: [
      {
        src: "images/11-film.mp4",
        kicker: "MAIN FILM",
        title: "0이어도, 삼성증권 · 다이렉트 IRP (30s)",
      },
    ],
    preview: "images/11-preview.mp4",
  },
  {
    no: "03",
    title: "파주 지역 탐험 앱",
    titleEn: "PAJU404",
    subtitle: "찾을 수 없음에서, 발견의 시작으로",
    year: "2026",
    category: "Branding & UI/UX",
    role: "Personal 60% · Branding · UI/UX",
    tools: "Figma · Illustrator · Photoshop",
    duration: "",
    cursor: "pixel",
    cardBg: "#6BD91C",
    cardBgEdge: "#449E0F",
    tint: [0.46, 0.9, 0.14],
    desc: "PAJU404는 ‘404 Not Found’를 아직 발견하지 못한 파주에 대한 호기심으로 바꾼 지역 탐험 서비스입니다. 장소를 찾아 방문하고 미션과 인증을 통해 보상을 모으는 과정을 하나의 탐험 경험으로 제안했습니다.",
    storySections: [
      {
        kicker: "CONCEPT",
        title: "기획 의도 · 방문할 이유를 만들다",
        paragraphs: [
          "‘장소를 알게 된 뒤, 무엇이 실제 방문으로 이어지게 할까?’라는 질문에서 출발했습니다. 지도와 장소 정보에 미션·스탬프·보상을 연결하고, 발견한 장소와 탐험의 기록이 다음 참여로 이어지도록 서비스 흐름을 설계했습니다.",
        ],
      },
    ],
    images: [
      {
        src: "images/02-01.png",
        caption: "PAJU404 키비주얼",
      },
      {
        src: "images/02-02.png",
        caption: "PAJU404 메인 포스터",
        section: {
          kicker: "POSTER DESIGN",
          title: "디지털 오류창으로 표현한 파주 탐험 포스터",
        },
      },
      {
        src: "images/02-03.png",
        caption: "PAJU404 브랜드 포스터",
      },
      {
        src: "images/02-04.png",
        caption: "PAJU404 앱 화면",
        section: {
          kicker: "APP UI",
          title: "사용자 흐름 · 발견 → 방문 → 인증 → 보상",
          paragraphs: [
            "지도에서 장소와 미션을 확인하고, 현장에서 QR 인증을 거쳐 완료 결과와 포인트를 확인하는 순서로 화면을 설계했습니다. 탐험 전에는 장소 정보와 참여 조건을, 완료 후에는 성취와 보상을 보여주며 각 단계에서 필요한 정보를 구분했습니다.",
          ],
        },
      },
      {
        src: "images/02-05.jpg",
        caption: "PAJU404 아이덴티티 적용",
        section: {
          kicker: "IDENTITY DESIGN",
          title: "시각 언어 · 오류 코드를 탐험의 단서로",
          paragraphs: [
            "픽셀 로고와 갈무리11 서체, 오류창을 닮은 그래픽으로 서비스의 디지털 탐험 콘셉트를 표현했습니다. 블랙 바탕에 선명한 그린과 레드를 조합하고, 지도·버튼·미션 완료 화면까지 같은 시각 언어를 이어갔습니다.",
          ],
        },
      },
      {
        src: "images/02-06.png",
        caption: "PAJU404 티셔츠",
        section: {
          kicker: "GOODS",
          title: "브랜드 확장 · 화면 밖에서도 이어지는 탐험",
          paragraphs: [
            "앱 UI의 그래픽과 색상을 포스터, 뉴스레터, 명함, 의류·소품 목업에 적용했습니다. 뉴스레터에서는 장소 탐색·미션·커뮤니티를 소개하며 서비스의 이용 방식과 분위기를 함께 전달했습니다.",
          ],
        },
      },
      {
        src: "images/02-07.png",
        caption: "PAJU404 모자",
      },
      {
        src: "images/02-08.png",
        caption: "PAJU404 에코백",
      },
      {
        src: "images/02-09.png",
        caption: "PAJU404 뉴스레터 1",
        section: {
          kicker: "EMAIL NEWSLETTER",
          title: "장소 탐색 · 미션 · 커뮤니티를 소개하는 뉴스레터 시리즈",
        },
      },
      {
        src: "images/02-10.png",
        caption: "PAJU404 뉴스레터 2",
      },
      {
        src: "images/02-11.png",
        caption: "PAJU404 뉴스레터 3",
      },
      {
        src: "images/02-12.png",
        caption: "PAJU404 뉴스레터 4",
      },
    ],
    process: [],
    video: "",
    preview: "",
  },
  {
    no: "04",
    title: "스미다",
    titleEn: "SUMIDA",
    subtitle: "전통차를 오늘의 일상에 담다",
    year: "2026",
    category: "Package & Identity",
    role: "Personal 100% · Package · Identity",
    tools: "Illustrator · Photoshop",
    duration: "",
    cursor: "ink",
    cardBg: "#E9DFCE",
    cardBgEdge: "#CBBCA4",
    tint: [0.84, 0.74, 0.56],
    desc: "스미다(SUMIDA)는 한국의 전통차를 간편하게 즐기는 고체차 브랜드의 패키지 디자인입니다(대한민국디자인전람회 · 우수디자인공모전). 전통차의 정갈한 분위기를 유지하면서, 일상에서 손쉽게 차를 즐기는 방식을 제안하고자 했습니다.",
    storySections: [
      {
        kicker: "DESIGN CHALLENGE",
        title: "디자인 과제 · 간편함과 전통의 감각",
        paragraphs: [
          "새로운 제품 형태가 드러나면서도 한국 전통차의 인상이 남도록 용기·라벨·장식을 함께 설계했습니다. 투명한 유리 용기로 고체차의 형태와 색상을 보여주고, 전통 매듭 장식으로 브랜드의 문화적 배경을 표현했습니다.",
        ],
      },
    ],
    images: [
      {
        src: "images/06-01.png",
        caption: "스미다(SUMIDA) 고체차 패키지 키비주얼",
      },
      {
        src: "images/06-02.png",
        caption: "스미다 패키지 디자인 보드",
        section: {
          kicker: "PACKAGE DESIGN",
          title: "제품 구분과 패키지 전개",
          paragraphs: [
            "제품 구분 · 제품별로 핑크·옐로우·그린 계열의 색을 적용하고, 용기와 라벨, 패키지의 기본 구성을 통일해 함께 놓였을 때 하나의 브랜드로 읽히도록 했습니다.",
            "패키지 전개 · 차 개별 패키지와 유리병 홀더, 종이 쇼핑백, 손잡이형 패키지의 전개도를 구성하고, 여백과 부드러운 곡선, 절제된 색감을 각 포장 형식에 이어갔습니다.",
          ],
        },
      },
    ],
    process: [],
    video: "",
    preview: "",
  },
  {
    no: "05",
    title: "레이저 게이밍 페스타",
    titleEn: "RAZER GAMING FESTA",
    subtitle: "참여하는 페스타",
    year: "2026",
    category: "Event Page · Web",
    role: "Personal 100% · Event Page · Web Design",
    tools: "Figma",
    duration: "",
    cursor: "aim",
    cardBg: "#176B2A",
    cardBgEdge: "#0B3A15",
    tint: [0.22, 0.84, 0.24],
    desc: "레이저의 10일간 게이밍 페스타(4.4–4.13)를 알리는 이벤트 프로모션 페이지입니다. 할인 상품을 나열하는 대신, 방문자가 직접 고르고 도전하고 매일 다시 찾아오도록 페이지 전체를 하나의 ‘참여 동선’으로 설계했습니다.",
    images: [
      {
        src: "images/04-01.jpg",
        caption: "레이저 게이밍 페스타 키비주얼",
      },
      {
        src: "images/04-02.jpg",
        caption: "KEY VISUAL — 게이밍 페스타 상단 영역",
        section: {
          kicker: "CHAPTER 01 — KEY VISUAL",
          title: "레이저 게이밍 페스타",
          paragraphs: [
            "블랙 배경 위 네온 그린 그래픽과 기울어진 타이틀로 ‘게이밍 축제’의 속도감을 전달합니다. 기간과 핵심 메시지를 바로 아래 두고, 상단 메뉴로 다섯 개 섹션 어디로든 바로 이동할 수 있게 했습니다.",
          ],
        },
      },
      {
        src: "images/04-03.jpg",
        caption: "PICK YOUR GEAR — 기어 투표 섹션",
        section: {
          kicker: "CHAPTER 02 — PICK YOUR GEAR",
          title: "당신의 원픽은 무엇인가요?",
          paragraphs: [
            "마우스·키보드·헤드셋 중 하나에 투표하는 첫 참여 섹션입니다. 선택지를 세 개로 좁히고 큰 제품 이미지와 라디오 버튼만 남겨, 스크롤을 멈추고 바로 누르게 만드는 데 집중했습니다.",
          ],
        },
      },
      {
        src: "images/04-04.jpg",
        caption: "FESTA SELECTION — 게이밍 기어 12종 그리드",
        section: {
          kicker: "CHAPTER 03 — FESTA SELECTION",
          title: "지금 주목해야 할 게이밍 기어",
          paragraphs: [
            "페스타 대상 제품 12종을 3열 그리드로 정리했습니다. 카테고리 → 제품명 → ‘제품 자세히 보기’ 순서로 정보 위계를 통일해, 많은 제품도 한눈에 비교되도록 했습니다.",
          ],
        },
      },
      {
        src: "images/04-05.jpg",
        caption: "BRAND FILM — 브랜드 영상 구간",
        section: {
          kicker: "CHAPTER 04 — BRAND FILM",
          title: "플레이의 가능성을 넓히다",
          paragraphs: [
            "제품 나열 사이에 브랜드 영상 구간을 두어 쇼핑 흐름에 쉼표를 주고, ‘FOR GAMERS. BY GAMERS.’라는 레이저의 태도를 전달합니다.",
          ],
        },
      },
      {
        src: "images/04-06.jpg",
        caption: "PLAY YOUR STYLE — 스타일별 셋업 추천",
        section: {
          kicker: "CHAPTER 05 — PLAY YOUR STYLE",
          title: "당신의 플레이에 맞춘 셋업",
          paragraphs: [
            "FPS·몰입형·크리에이터, 플레이 스타일별로 어울리는 제품 조합을 추천합니다. 단품이 아니라 ‘셋업’ 단위로 보여줘 함께 살 이유를 만들고, 네온 그린 배경으로 페이지 중간의 분위기를 한 번 전환했습니다.",
          ],
        },
      },
      {
        src: "images/04-07.jpg",
        caption: "REACTION CHALLENGE — 반응속도 측정 미니 게임",
        section: {
          kicker: "CHAPTER 06 — REACTION CHALLENGE",
          title: "당신의 반응속도는 몇 ms?",
          paragraphs: [
            "신호가 초록으로 켜지는 순간 클릭해 반응속도를 재는 미니 게임입니다. 게이머가 가장 자신 있어 하는 ‘반응속도’를 소재로 골라, 기록을 확인하고 다시 도전하게 만드는 재방문 장치로 설계했습니다.",
          ],
        },
      },
      {
        src: "images/04-08.jpg",
        caption: "10 DAYS CHECK IN — 10일 출석 체크",
        section: {
          kicker: "CHAPTER 07 — 10 DAYS CHECK IN",
          title: "매일 만나는 페스타의 즐거움",
          paragraphs: [
            "10일 동안 하루 한 번 출석하고 혜택을 채워가는 출석 체크입니다. 완료한 날은 스탬프, 오늘은 그린 하이라이트, 남은 날은 숫자로 구분해 진행 상황이 바로 보이게 했습니다.",
          ],
        },
      },
      {
        src: "images/04-09.jpg",
        caption: "FOOTER — 브랜드 마무리 영역",
        section: {
          kicker: "CHAPTER 08 — FOOTER",
          title: "브랜드로 마무리",
          paragraphs: [
            "로고와 카테고리 메뉴, 이벤트 유의사항을 담아 페이지를 정리합니다. 긴 여정의 끝에서도 레이저 브랜드가 마지막으로 남도록 했습니다.",
          ],
        },
      },
      {
        src: "images/04-10.png",
        caption: "레이저 게이밍 페스타 이벤트 페이지 전체 시안",
        section: {
          kicker: "DESIGN SYSTEM & FULL PAGE",
          title: "컬러 · 타이포그래피 & 전체 페이지",
          paragraphs: [
            "블랙과 네온 그린을 기본으로 섹션마다 블랙·화이트·그린 배경을 번갈아 배치해 긴 세로 페이지에 리듬을 주었습니다. 제목은 각진 KBO 다이아고딕, 영문 라벨은 Rajdhani, 본문은 프리텐다드로 정리했습니다.",
          ],
        },
      },
    ],
    process: [],
    video: "",
    preview: "",
  },
  {
    no: "06",
    title: "띵디자인 홍보 영상",
    titleEn: "THINK DESIGN",
    subtitle: "“?”에서 “✓”까지, 36초",
    year: "2026",
    category: "Motion Graphics",
    role: "Client Work · Motion Graphics",
    tools: "After Effects · Illustrator · Premiere Pro",
    duration: "36s · 16:9 + 9:16",
    cursor: "play",
    cardBg: "#C9277D",
    cardBgEdge: "#7D144D",
    tint: [0.88, 0.2, 0.56],
    desc: "띵디자인은 현수막·배너·리플렛·인쇄물·공모전·발표 PPT·출력까지 학교에 필요한 홍보물과 교육 콘텐츠를 만드는 디자인 회사입니다. 서비스가 많아 한 번에 전달하기 어렵다는 점에서 출발해, ‘무엇을 맡겨야 할지 모르는 상태(?)’가 ‘전부 해결된 상태(✓)’로 바뀌는 흐름으로 영상을 설계했습니다.",
    storySections: [
      {
        columns: [
          {
            kicker: "01 · DIRECTION",
            title: "디자인 툴 화면을 무대로",
            body: "실제 디자이너가 작업하는 화면처럼 툴바·레이어 패널·커서·선택 박스를 그대로 연출했습니다. 01 현수막부터 07 출력까지 각 서비스가 레이어로 하나씩 쌓이고, 마지막에 레이어 목록이 모두 체크되며 ‘한 곳에서 다 된다’는 메시지로 마무리됩니다.",
          },
          {
            kicker: "02 · VISUAL & RHYTHM",
            title: "브랜드 컬러와 리듬",
            body: "짙은 자주 배경 위에 옐로·핑크 두 가지 포인트 컬러만 써서 화면이 복잡해도 시선이 흩어지지 않게 했습니다. 굵은 슬랩 세리프 로고타입과 장면 전환 템포를 맞추고, ‘여성기업 인증’ 같은 신뢰 요소는 컷 사이에 짧게 강조했습니다.",
          },
          {
            kicker: "03 · FORMATS",
            title: "가로 + 세로 두 가지 버전",
            body: "홈페이지·발표용 가로(1920×1080)와 SNS·쇼츠용 세로(1080×1920)를 따로 만들었습니다. 세로판은 단순히 잘라내지 않고 레이어 패널과 작업 화면의 배치를 위아래로 다시 짜서 모바일에서도 글자와 장면이 또렷하게 보이도록 했습니다.",
          },
        ],
      },
    ],
    images: [
      {
        src: "images/10-01.jpg",
        caption: "띵디자인(THINK DESIGN) 기업 홍보 영상 키비주얼",
      },
    ],
    process: [],
    video: [
      {
        src: "https://framerusercontent.com/assets/JwONcrmelvKwy7TYeYWmnoKPC3A.mp4",
        kicker: "MAIN FILM",
        title: "가로형 · 1920×1080 (홈페이지 · 발표용)",
      },
      {
        src: "https://framerusercontent.com/assets/bnIDgdS47lRdu2kh8bOSdKYQjIA.mp4",
        kicker: "PART 01",
        title: "세로형 · 1080×1920 (SNS · 쇼츠)",
      },
    ],
    preview: "https://framerusercontent.com/assets/JwONcrmelvKwy7TYeYWmnoKPC3A.mp4",
  },
  {
    no: "07",
    title: "천재교육 캡스톤 — 내 학과는 어디?",
    titleEn: "MY MAJOR",
    subtitle: "진로 탐색을 게임으로 시작하다",
    year: "2026",
    category: "Application & UI/UX",
    role: "Personal 33% · Planning · UI/UX · Web",
    tools: "Figma · AI Art · Web",
    duration: "",
    cursor: "bubble",
    cardBg: "#3AA4EC",
    cardBgEdge: "#1F74BC",
    tint: [0.24, 0.66, 0.96],
    desc: "「내 학과는 어디?」는 진로와 학과 선택을 고민하는 학생들이 세경고등학교의 학과를 알아보는 게임형 콘텐츠입니다. 천재교육 밀크T의 듬이프렌즈 캐릭터와 함께 질문에 답하고, 자신의 선택에 따른 학과 추천을 확인하는 흐름으로 구성했습니다.",
    images: [
      {
        src: "images/03-01.png",
        caption: "천재교육 × 세경고등학교 캡스톤 키비주얼",
      },
      {
        src: "images/03-02.jpg",
        caption: "「내 학과는 어디?」 앱 메인 화면",
        section: {
          kicker: "APP DESIGN",
          title: "경험 설계 · 질문에서 학과 추천까지",
          paragraphs: [
            "학생이 직접 선택하며 탐색을 이어가도록 질문과 결과 화면을 연결했습니다. 추천 결과는 학과를 알아보는 출발점으로 제시하고, 학과별 캐릭터와 설명을 함께 배치해 관심 있는 분야를 구체적으로 살펴볼 수 있게 했습니다.",
          ],
        },
      },
      {
        src: "images/03-03.png",
        caption: "「내 학과는 어디?」 앱 화면 설계",
        section: {
          kicker: "VISUAL DIRECTION",
          title: "시각 설계 · 캐릭터가 안내하는 학교",
          paragraphs: [
            "학교를 배경으로 한 일러스트와 듬이프렌즈 캐릭터를 게임의 안내 요소로 활용했습니다. 학과별 화면에는 서로 다른 색상과 직업을 연상시키는 캐릭터 표현을 적용해, 탐색 중에도 분야의 차이가 드러나도록 했습니다.",
          ],
        },
      },
      {
        src: "images/03-04.png",
        caption: "「내 학과는 어디?」 캐릭터 화면",
      },
      {
        src: "images/03-05.png",
        caption: "체험 부스 포스터 1",
        section: {
          kicker: "POSTER DESIGN",
          title: "콘텐츠 확장 · 앱에서 체험 부스로",
          paragraphs: [
            "앱에서 스스로 질문에 답하는 경험과, 캐릭터의 설명을 들으며 학과별 배움을 알아보는 부스 콘텐츠를 함께 기획했습니다. 홍보 포스터 2종에는 캐릭터와 QR을 배치해 체험을 시작할 수 있는 접점을 마련했습니다.",
          ],
        },
      },
      {
        src: "images/03-06.png",
        caption: "체험 부스 포스터 2",
      },
    ],
    closingNotes: [
      {
        kicker: "SCOPE",
        title: "제작 범위",
        paragraphs: [
          "프로젝트는 서비스 구조와 사용자 흐름 기획, Figma 화면 설계, AI를 활용한 게임 아트 제작, 웹 구현 및 QR 진입 구성으로 진행했습니다.",
        ],
      },
    ],
    process: [],
    video: [
      {
        src: "https://framerusercontent.com/assets/zKSW3kIw28VodewSnqmANz5BTA.mp4",
        kicker: "PART 01",
        title: "「내 학과는 어디?」 앱 시연 영상",
      },
      {
        src: "https://framerusercontent.com/assets/8oBVB85YwdaOMNrYjgnK6uxlTI.mp4",
        kicker: "PART 02",
        title: "체험 부스 · 학과 소개 영상",
      },
    ],
    preview: "https://framerusercontent.com/assets/zKSW3kIw28VodewSnqmANz5BTA.mp4",
  },
  {
    no: "08",
    title: "달콤 바나나",
    titleEn: "DALKOM BANANA",
    subtitle: "평범한 하루를 달콤하게",
    year: "2026",
    category: "Detail Page · E-Commerce",
    role: "Personal 100% · Detail Page · E-Commerce",
    tools: "Photoshop · Figma",
    duration: "",
    cursor: "tag",
    cardBg: "#F4CB27",
    cardBgEdge: "#CCA114",
    tint: [0.96, 0.8, 0.16],
    desc: "산지 직송 바나나를 판매하는 모바일 상세페이지입니다. 정보를 한 화면에 늘어놓는 대신, 사는 사람의 마음이 움직이는 순서대로 스크롤을 설계했습니다. 첫인상 → 신뢰 → 맛 → 구매 → 구매 후, 다섯 단계가 곧 페이지의 다섯 챕터입니다.",
    storySections: [
      {
        kicker: "PROBLEM → GOAL",
        title: "‘신선하다’는 말만으로는 사지 않는다",
        paragraphs: [
          "과일 상세페이지는 산지·당도·가격을 한꺼번에 나열하는 경우가 많습니다. 정보는 많은데 읽히지 않고, 결국 가격만 비교하고 떠나게 됩니다. 그래서 목표를 ‘정보를 더 넣기’가 아니라 ‘읽히는 순서 만들기’로 잡았습니다. 섹션마다 하나의 질문에만 답하고, 다음 질문으로 자연스럽게 넘어가게 했습니다.",
        ],
      },
    ],
    images: [
      {
        src: "images/07-01.jpg",
        caption: "달콤 바나나 상세페이지 키비주얼",
      },
      {
        src: "images/07-02.jpg",
        caption: "첫인상 — 키비주얼",
        section: {
          kicker: "CHAPTER 01 — 첫인상",
          title: "1초 안에 ‘달콤한 바나나’",
          paragraphs: [
            "첫 화면에서는 바나나 한 송이를 가장 크게 두고, 파란 하늘과 노란 물결이 만나는 곡선으로 밝은 첫인상을 만들었습니다. 손글씨 ‘Banana!’와 ‘Sweet’, 그리고 ‘100% BANANA MOOD’로 제품보다 기분을 먼저 전달하려 했습니다.",
          ],
        },
      },
      {
        src: "images/07-03.jpg",
        caption: "신뢰 — 산지 직송과 맛있는 이유",
        section: {
          kicker: "CHAPTER 02 — 신뢰",
          title: "왜 이 바나나를 믿어도 될까",
          paragraphs: [
            "신선함은 말보다 장면이 설득력 있다고 생각했습니다. 바나나 트럭 이미지로 산지 직송을 보여주고, ‘고산지 · 프리미엄 · 신선배송’을 버튼처럼 묶어 한눈에 읽히게 했습니다. 이어지는 ‘맛있는 이유’는 기후·선별·배송 세 근거를 같은 크기의 카드로 나란히 두고 색을 다르게 해 구분했습니다.",
          ],
        },
      },
      {
        src: "images/07-04.jpg",
        caption: "맛 — 후숙 단계와 식감",
        section: {
          kicker: "CHAPTER 03 — 맛",
          title: "먹어보지 않아도 맛이 상상되게",
          paragraphs: [
            "가장 많이 받는 질문, ‘언제 먹어야 맛있나요?’에 답하는 구간입니다. 초록 → 노랑 → 갈색 반점의 후숙 3단계를 왼쪽에서 오른쪽으로 놓아 정보 그래픽처럼 읽히게 했습니다. 식감은 껍질 벗긴 바나나 위에 손그림 화살표와 짧은 말을 얹어 친근함을 더했습니다.",
          ],
        },
      },
      {
        src: "images/07-05.jpg",
        caption: "구매 — 활용법과 상품 옵션",
        section: {
          kicker: "CHAPTER 04 — 구매",
          title: "망설임은 줄이고, 비교는 한눈에",
          paragraphs: [
            "요거트·스무디·디저트 활용법을 둥근 카드로 먼저 보여준 뒤, 바로 아래에 1kg·2kg·3kg 옵션을 배치했습니다. 옵션 카드는 모두 같은 구조로 맞추고 원가는 취소선, 할인율은 빨강, 최종가는 가장 크고 굵게 처리해 숫자만 훑어도 비교가 끝나게 했습니다.",
          ],
        },
      },
      {
        src: "images/07-06.jpg",
        caption: "구매 후 — 보관 안내와 고객센터",
        section: {
          kicker: "CHAPTER 05 — 구매 후",
          title: "받은 다음까지 책임지는 마무리",
          paragraphs: [
            "실온·서늘한 곳·냉장 보관법을 아이콘으로 정리하고, ‘껍질이 검게 변해도 괜찮다’는 안내를 따로 강조했습니다. 구매 후 가장 많이 생길 문의를 페이지 안에서 미리 해결해 마지막 인상까지 신뢰로 끝나도록 했습니다.",
          ],
        },
      },
      {
        src: "images/07-07.jpg",
        caption: "달콤 바나나 상세페이지 전체 (849 × 11,022px 3분할)",
        section: {
          kicker: "DESIGN SYSTEM & FULL PAGE",
          title: "블루 × 바나나 옐로우 · 전체 페이지 한눈에 보기",
          paragraphs: [
            "신뢰와 신선함의 블루, 달콤함의 바나나 옐로우를 메인으로 크림색을 쉼표처럼 끼워 리듬을 만들었습니다. 제목은 카페24 써라운드, 본문은 Pretendard, 숫자와 가격은 G마켓 산스로 역할을 나눴습니다. 849 × 11,022px 모바일 상세페이지를 세 구간으로 나눠 한눈에 볼 수 있게 정리했습니다.",
          ],
        },
      },
    ],
    process: [],
    video: "",
    preview: "",
  },
  {
    no: "09",
    title: "헌혈 포스터",
    titleEn: "BLOOD DONATION",
    subtitle: "삶을 잇는 세 가지 장면",
    year: "2026",
    category: "Poster & Campaign",
    role: "Personal 100% · Poster · Campaign",
    tools: "Photoshop · Illustrator",
    duration: "",
    cursor: "drop",
    cardBg: "#CE2226",
    cardBgEdge: "#961418",
    tint: [0.88, 0.16, 0.18],
    desc: "헌혈이 다른 사람의 삶으로 이어지는 의미를 바통, 배송, 문장부호에 빗대어 표현한 공익 포스터 시리즈입니다. 익숙한 사물과 행동에 헌혈의 의미를 연결하고, 각 작품의 카피와 그래픽이 하나의 메시지를 전하도록 맞췄습니다.",
    images: [
      {
        src: "images/08-01.png",
        caption: "헌혈 포스터 대표 키비주얼",
      },
      {
        src: "images/08-02.png",
        caption: "헌혈 포스터 3종 — 바통 · 생명 배달 · 마침표에서 쉼표로",
        section: {
          kicker: "POSTER DESIGN",
          title: "헌혈 공익 포스터 3종 시리즈",
        },
      },
    ],
    closingNotes: [
      {
        columns: [
          {
            kicker: "POSTER 01",
            title: "바통 · 다음 삶으로 이어지는 나눔",
            body: "바통을 주고받는 손과 수혈을 연상시키는 표현을 연결했습니다. ‘이어달리기’라는 익숙한 행동을 통해 한 사람의 나눔이 다른 사람의 삶으로 이어진다는 메시지를 전합니다.",
          },
          {
            kicker: "POSTER 02",
            title: "생명 배달 · 나눔이 필요한 곳에 도착하다",
            body: "배송 상자 안에 혈액 팩을 배치하고 배달 도착을 알리는 말투의 카피를 조합했습니다. 일상적인 배송 장면에 생명을 전하는 의미를 겹쳐 헌혈의 가치를 구체적인 이미지로 보여줍니다.",
          },
          {
            kicker: "POSTER 03",
            title: "마침표에서 쉼표로 · 삶이 계속될 수 있도록",
            body: "마침표와 쉼표를 대비하고, 끝과 이어짐의 차이를 헌혈의 의미에 연결했습니다. 최소한의 기호와 짧은 문장으로 메시지를 압축하고, 변화의 핵심인 쉼표와 단어를 붉은색으로 강조했습니다.",
          },
        ],
      },
      {
        kicker: "SERIES SYSTEM",
        title: "시리즈 구성",
        paragraphs: [
          "흰 바탕과 검은 글자, 붉은색 강조를 공통으로 사용했습니다. 작품마다 다른 비유를 적용하면서도 메시지의 중심과 시각적 인상은 이어지도록 했습니다.",
        ],
      },
    ],
    process: [],
    video: "",
    preview: "",
  },
  {
    no: "10",
    title: "세경고 지도",
    titleEn: "SEOKYUNG MAP",
    subtitle: "학교의 공간 정보를 읽기 쉬운 순서로",
    year: "2026",
    category: "Map & Information",
    role: "Personal 40% · Map · Information Design",
    tools: "Illustrator",
    duration: "",
    cursor: "pin",
    cardBg: "#1A438A",
    cardBgEdge: "#0E2757",
    tint: [0.16, 0.42, 0.88],
    desc: "세경고등학교의 건물 위치와 층별 시설을 정리한 접이식 안내 지도입니다. 학교 전체에서 목적지가 어느 건물에 있는지 확인하고, 해당 건물의 층별 정보를 이어서 찾을 수 있도록 정보를 정리했습니다.",
    storySections: [
      {
        columns: [
          {
            kicker: "01 · INFORMATION",
            title: "정보 구조 · 전체 위치에서 세부 시설로",
            body: "캠퍼스 지도와 건물별 안내를 나누고, 지도에 표시한 건물 기호를 시설 목록과 연결했습니다. 전체 배치에서 위치를 파악한 뒤 필요한 세부 정보를 찾아가는 순서로 읽히도록 했습니다.",
          },
          {
            kicker: "02 · VISUAL SYSTEM",
            title: "표현 방식 · 기호와 아이콘으로 연결하다",
            body: "건물 기호와 층 표기를 반복해 정보 간의 연결을 만들고, 현위치·계단·화장실·식당 등의 시설은 아이콘과 범례로 구분했습니다. 블루를 바탕으로 건물 윤곽과 주요 안내에 옐로우를 사용해 정보의 우선순위를 드러냈습니다.",
          },
          {
            kicker: "03 · FORMAT",
            title: "매체 구성 · 펼쳐 보고, 나누어 읽는 지도",
            body: "펼친 면에서는 캠퍼스 전체 배치를, 다른 면에서는 건물과 층별 시설을 살펴보는 접이식 구성을 적용했습니다. 학교의 대표 색상을 안내 체계에도 이어가며 공간 정보와 학교의 인상을 함께 전달했습니다.",
          },
        ],
      },
    ],
    images: [
      {
        src: "images/09-01.png",
        caption: "세경고등학교 접이식 안내 지도 전개",
      },
    ],
    process: [],
    video: "",
    preview: "",
  },
];

(() => {
  document.documentElement.classList.add("js");

  const reducedMotionQuery = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  );
  const prefersReducedMotion = () => reducedMotionQuery.matches;

  const workCountEl = document.getElementById("work-count");
  const stripCountEl = document.getElementById("strip-count");
  const workSectionCountEl = document.getElementById("work-section-count");
  const headerLogo = document.querySelector(".header-logo");
  const headerNavLinks = Array.from(document.querySelectorAll(".nav-link"));

  const menuToggle = document.getElementById("menu-toggle");
  const menuOverlay = document.getElementById("menu-overlay");
  const menuWorksList = document.getElementById("menu-works-list");

  const workPanel = document.getElementById("work");
  const aboutPanel = document.getElementById("about");
  const contactPanel = document.getElementById("contact");
  const pagePanels = {
    work: workPanel,
    about: aboutPanel,
    contact: contactPanel,
  };

  const workListEl = document.getElementById("work-list");
  const workPreviewEl = document.getElementById("work-preview");
  const workPreviewImg = document.getElementById("work-preview-img");

  const detailOverlay = document.getElementById("work-detail");
  const detailCloseBtn = document.getElementById("detail-close");
  const detailBarNo = document.getElementById("detail-bar-no");
  const detailBarTitle = document.getElementById("detail-bar-title");
  const detailProgressFill = document.getElementById("detail-progress-fill");
  const detailKickerNo = document.getElementById("detail-kicker-no");
  const detailKickerYear = document.getElementById("detail-kicker-year");
  const detailTitleEl = document.getElementById("detail-title");
  const detailTitleKoEl = document.getElementById("detail-title-ko");
  const detailStatementEl = document.getElementById("detail-statement");
  const detailHeroCoverEl = document.getElementById("detail-hero-cover");
  const detailHeroImgEl = document.getElementById("detail-hero-img");

  // 상세 상단 시네마틱 영상: 영상 작품은 대표 이미지 위로 무음 루프 영상이 서서히 깔림
  let detailHeroVideoTimer = 0;
  function setDetailHeroVideo(heroFrame, work, posterSrc) {
    window.clearTimeout(detailHeroVideoTimer);
    if (!heroFrame) return;
    const old = heroFrame.querySelector(".detail-hero-video");
    if (old) {
      try {
        old.pause();
      } catch {
        // Ignore
      }
      old.removeAttribute("src");
      old.load();
      old.remove();
    }
    heroFrame.classList.remove("has-video");
    const rawSrc =
      work && typeof work.preview === "string" ? work.preview.trim() : "";
    if (!rawSrc) return;
    if (
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const video = document.createElement("video");
    video.className = "detail-hero-video";
    video.muted = true;
    video.defaultMuted = true;
    video.loop = true;
    video.playsInline = true;
    video.setAttribute("playsinline", "");
    video.setAttribute("muted", "");
    video.setAttribute("aria-hidden", "true");
    video.preload = "auto";
    if (posterSrc) video.poster = posterSrc;
    video.addEventListener("playing", () => {
      video.classList.add("is-playing");
    });
    heroFrame.classList.add("has-video");
    heroFrame.appendChild(video);
    // 카드 → 상세 확대 전환이 끝난 뒤 재생 시작
    detailHeroVideoTimer = window.setTimeout(() => {
      if (!video.isConnected) return;
      video.src = resolveAssetSrc(rawSrc);
      video.play().catch(() => {});
    }, 700);
  }
  const detailHeroCaptionEl = document.getElementById("detail-hero-caption");
  const detailProjectNameEl = document.getElementById("detail-project-name");
  const detailYearEl = document.getElementById("detail-year");
  const detailCategoryEl = document.getElementById("detail-category");
  const detailRoleRowEl = document.getElementById("detail-role-row");
  const detailRoleEl = document.getElementById("detail-role");
  const detailToolsRowEl = document.getElementById("detail-tools-row");
  const detailToolsEl = document.getElementById("detail-tools");
  const detailDurationRowEl = document.getElementById("detail-duration-row");
  const detailDurationEl = document.getElementById("detail-duration");
  const detailDescEl = document.getElementById("detail-desc");
  const detailProcessEl = document.getElementById("detail-process");
  const detailStoryBlocksEl = document.getElementById("detail-story-blocks");
  const detailVideoEl = document.getElementById("detail-video");
  const detailImagesEl = document.getElementById("detail-images");
  const detailClosingNotesEl = document.getElementById("detail-closing-notes");
  const detailCursorEl = document.getElementById("detail-cursor");
  const detailPrevLink = document.getElementById("detail-prev");
  const detailPrevNo = document.getElementById("detail-prev-no");
  const detailPrevTitle = document.getElementById("detail-prev-title");
  const detailAllLink = document.getElementById("detail-all");
  const detailNextLink = document.getElementById("detail-next");
  const detailNextNo = document.getElementById("detail-next-no");
  const detailNextThumb = document.getElementById("detail-next-thumb");
  const detailNextImg = document.getElementById("detail-next-img");
  const detailNextImgDim = document.getElementById("detail-next-img-dim");
  const detailNextTitle = document.getElementById("detail-next-title");
  const detailNextCat = document.getElementById("detail-next-cat");
  const detailNextProgressFill = document.getElementById(
    "detail-next-progress-fill"
  );
  const detailNextPctEl = document.getElementById("detail-next-pct");
  const detailNextHintEl = document.getElementById("detail-next-hint");

  const sortedWorks = [...WORKS].sort((a, b) => Number(a.no) - Number(b.no));

  let activeMoodColor = "";
  function setMoodColor(color) {
    if (!color || color === activeMoodColor) return;
    activeMoodColor = color;
    document.documentElement.style.setProperty("--mood", color);
  }
  setMoodColor(sortedWorks[0]?.cardBg || "#C9181A");

  // 0.4s Left-to-Right Text Scramble (Uppercase + Digits + Symbols; Hangul fades cleanly; off on reduced motion)
  const SCRAMBLE_POOL = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%&*+-=/?[]";
  const SCRAMBLE_DURATION_MS = 400;
  const HANGUL_CHAR_RE = /[\uAC00-\uD7A3\u1100-\u11FF\u3130-\u318F]/;
  const scrambleStates = new WeakMap();

  function cancelScramble(el) {
    if (!el) return;
    const state = scrambleStates.get(el);
    if (!state) return;
    if (state.rafId) {
      window.cancelAnimationFrame(state.rafId);
      state.rafId = 0;
    }
    if (state.fadeAnim) {
      try {
        state.fadeAnim.cancel();
      } catch {
        // Ignore
      }
      state.fadeAnim = null;
    }
    if (state.nodes) {
      state.nodes.forEach((entry) => {
        if (entry.node.nodeValue !== entry.original) {
          entry.node.nodeValue = entry.original;
        }
      });
    }
    scrambleStates.delete(el);
  }

  function scrambleElement(el, forcedText) {
    if (!el) return;
    const hasForced = typeof forcedText === "string";

    if (scrambleStates.has(el)) {
      cancelScramble(el);
    }

    if (hasForced) {
      el.textContent = forcedText;
    }

    if (prefersReducedMotion()) {
      return;
    }

    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const nodes = [];
    let fullText = "";
    let node;
    while ((node = walker.nextNode())) {
      const val = node.nodeValue || "";
      if (!val) continue;
      nodes.push({ node, original: val, start: fullText.length });
      fullText += val;
    }

    if (!fullText.trim()) return;

    // Korean text: never scramble characters — apply subtle 0.4s fade only
    if (HANGUL_CHAR_RE.test(fullText)) {
      const state = { rafId: 0, nodes, fadeAnim: null };
      if (typeof el.animate === "function") {
        state.fadeAnim = el.animate([{ opacity: 0.28 }, { opacity: 1 }], {
          duration: SCRAMBLE_DURATION_MS,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        });
        state.fadeAnim.finished
          .then(() => {
            if (scrambleStates.get(el) === state) {
              scrambleStates.delete(el);
            }
          })
          .catch(() => {});
      }
      scrambleStates.set(el, state);
      return;
    }

    const totalLen = fullText.length;
    const startTime = performance.now();
    const state = { rafId: 0, nodes, fadeAnim: null };
    scrambleStates.set(el, state);

    const tick = (now) => {
      if (scrambleStates.get(el) !== state) return;
      const progress = Math.min(1, (now - startTime) / SCRAMBLE_DURATION_MS);

      if (progress >= 1) {
        nodes.forEach((entry) => {
          entry.node.nodeValue = entry.original;
        });
        scrambleStates.delete(el);
        return;
      }

      const lockedCount = Math.floor(progress * totalLen);
      nodes.forEach((entry) => {
        const src = entry.original;
        let out = "";
        for (let i = 0; i < src.length; i += 1) {
          const ch = src[i];
          const globalIdx = entry.start + i;
          if (/\s/.test(ch) || globalIdx < lockedCount) {
            out += ch;
          } else {
            out += SCRAMBLE_POOL[(Math.random() * SCRAMBLE_POOL.length) | 0];
          }
        }
        entry.node.nodeValue = out;
      });

      state.rafId = window.requestAnimationFrame(tick);
    };

    state.rafId = window.requestAnimationFrame(tick);
  }

  const imageCache = new Map();

  function loadCachedImage(src) {
    if (!src) return Promise.resolve(null);
    const existing = imageCache.get(src);
    if (existing) return existing.promise;

    const img = new Image();
    img.decoding = "async";
    if (/^https?:\/\//i.test(src)) {
      img.crossOrigin = "anonymous";
      img.referrerPolicy = "no-referrer";
    }

    let settled = false;
    const entry = { img, loaded: false, failed: false, promise: null };
    entry.promise = new Promise((resolve) => {
      const done = (ok) => {
        if (settled) return;
        settled = true;
        entry.loaded = ok;
        entry.failed = !ok;
        resolve(ok ? img : null);
      };
      const safetyTimer = window.setTimeout(() => done(false), 8000);
      img.onload = () => {
        window.clearTimeout(safetyTimer);
        done(true);
      };
      img.onerror = () => {
        window.clearTimeout(safetyTimer);
        done(false);
      };
      img.src = src;
      if (img.complete && img.naturalWidth > 0) {
        window.clearTimeout(safetyTimer);
        done(true);
      }
    });

    imageCache.set(src, entry);
    return entry.promise;
  }

  function formatWorkImageAlt(work, imageNumber = 1) {
    const title = (work && (work.title || work.titleEn)) || "작품";
    return `${title} — ${imageNumber}번째 이미지`;
  }

  function syncSocialLinks() {
    document
      .querySelectorAll(".header-mid, .menu-sns-links, .contact-sns")
      .forEach((group) => {
        const children = Array.from(group.children);
        children.forEach((child) => {
          if (child.tagName === "A") {
            const rawHref = (child.getAttribute("href") || "").trim();
            if (!rawHref || rawHref === "#") {
              child.hidden = true;
            }
          }
        });

        const visibleLinks = children.filter(
          (el) => el.tagName === "A" && !el.hidden
        );
        const visibleSet = new Set(visibleLinks);

        children.forEach((child, idx) => {
          if (child.tagName === "A") return;
          const hasVisibleBefore = children
            .slice(0, idx)
            .some((el) => visibleSet.has(el));
          const hasVisibleAfter = children
            .slice(idx + 1)
            .some((el) => visibleSet.has(el));
          const prevEl = children[idx - 1];
          const prevIsVisibleLink = prevEl && visibleSet.has(prevEl);
          child.hidden = !(
            hasVisibleBefore &&
            hasVisibleAfter &&
            prevIsVisibleLink
          );
        });
      });
  }

  const INTRO_SEEN_KEY = "sdy_intro_seen";

  function hasSeenIntro() {
    try {
      return window.sessionStorage.getItem(INTRO_SEEN_KEY) === "1";
    } catch {
      return false;
    }
  }

  function markIntroSeen() {
    try {
      window.sessionStorage.setItem(INTRO_SEEN_KEY, "1");
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }

  const shouldSkipIntro = () =>
    hasSeenIntro() ||
    prefersReducedMotion() ||
    !document.getElementById("intro-loader");

  const VIEW_MODE_KEY = "sdy_view_mode";

  function readSavedViewMode() {
    try {
      return window.localStorage.getItem(VIEW_MODE_KEY) === "index"
        ? "index"
        : "strip";
    } catch {
      return "strip";
    }
  }

  function saveViewMode(mode) {
    try {
      window.localStorage.setItem(VIEW_MODE_KEY, mode);
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }

  let isMenuOpen = false;
  let activePanelKey = null;
  let isDetailOpen = false;
  let isDetailTransitioning = false;
  let isIntroLoading = !shouldSkipIntro();
  let currentViewMode = readSavedViewMode();
  let isViewTransitioning = false;
  let activeDetailNo = null;
  let closeMenuOverlayRef = null;
  let refreshDetailParallaxRef = null;
  let openWorkByNoRef = null;
  let getStripCardRectRef = null;
  let getVisibleStripCardRectsRef = null;
  const workArtworkMeta = new Map();

  const isAnyOverlayOpen = () =>
    isIntroLoading ||
    isMenuOpen ||
    activePanelKey !== null ||
    isDetailOpen ||
    isDetailTransitioning ||
    currentViewMode === "index" ||
    isViewTransitioning;

  function createIntroController() {
    const loaderEl = document.getElementById("intro-loader");
    const countEl = document.getElementById("intro-loader-count");
    const skip = shouldSkipIntro();
    const MIN_INTRO_MS = 1200;
    const MAX_INTRO_MS = 2200;

    let realPct = 0;
    let displayPct = 0;
    let allLoaded = false;
    let hasExited = false;
    let exitCallback = null;
    let rafId = null;
    let maxTimerId = null;
    const startMs = performance.now();
    let lastTickMs = startMs;

    function renderCount(val) {
      if (!countEl) return;
      const clamped = Math.max(0, Math.min(100, Math.round(val)));
      countEl.textContent = String(clamped).padStart(3, "0");
    }

    function beginExit() {
      if (hasExited) return;
      hasExited = true;
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (maxTimerId !== null) {
        window.clearTimeout(maxTimerId);
        maxTimerId = null;
      }

      if (!loaderEl) {
        isIntroLoading = false;
        document.documentElement.classList.remove("intro-loading");
        if (exitCallback) exitCallback({ skipped: false });
        return;
      }

      renderCount(100);
      markIntroSeen();

      window.setTimeout(() => {
        loaderEl.classList.add("is-exiting");
        document.documentElement.classList.remove("intro-loading");

        // Launch 10-card curved strip entrance right as the name slides upward
        window.setTimeout(() => {
          isIntroLoading = false;
          if (exitCallback) exitCallback({ skipped: false });
        }, 160);

        window.setTimeout(() => {
          loaderEl.hidden = true;
          document.documentElement.classList.add("intro-skip");
        }, 760);
      }, 90);
    }

    function tick(now) {
      if (hasExited) return;
      const elapsed = now - startMs;
      const dt = Math.min(0.05, Math.max(0.004, (now - lastTickMs) / 1000));
      lastTickMs = now;

      // Hard deadline: enter immediately once 2.2s elapses even if still loading
      if (elapsed >= MAX_INTRO_MS) {
        beginExit();
        return;
      }

      // Pace within [1.2s, 2.2s] while tracking real lead-image load progress
      const timeCap = Math.min(100, (elapsed / MIN_INTRO_MS) * 100);
      const loadCap = allLoaded ? 100 : Math.min(99, realPct);
      const targetPct = Math.min(timeCap, loadCap);

      if (displayPct < targetPct) {
        const diff = targetPct - displayPct;
        const step = Math.min(diff, Math.max(68, diff * 10) * dt);
        displayPct = Math.min(targetPct, displayPct + step);
        renderCount(displayPct);
      }

      if (allLoaded && elapsed >= MIN_INTRO_MS && displayPct >= 99.5) {
        beginExit();
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    }

    if (skip) {
      hasExited = true;
      isIntroLoading = false;
      document.documentElement.classList.remove("intro-loading");
      document.documentElement.classList.add("intro-skip");
      if (loaderEl) loaderEl.hidden = true;
    } else {
      renderCount(0);
      lastTickMs = performance.now();
      rafId = window.requestAnimationFrame(tick);
      maxTimerId = window.setTimeout(() => beginExit(), MAX_INTRO_MS);
    }

    return {
      isSkipped: skip,
      onExit(cb) {
        exitCallback = typeof cb === "function" ? cb : null;
        if (skip && exitCallback) {
          markIntroSeen();
          exitCallback({ skipped: true });
        }
      },
      setProgress(loaded, total) {
        if (skip || hasExited) return;
        const safeTotal = Math.max(1, total);
        realPct = Math.max(realPct, Math.min(100, (loaded / safeTotal) * 100));
      },
      finish(onExitStart) {
        if (typeof onExitStart === "function") {
          exitCallback = onExitStart;
        }
        if (skip) {
          markIntroSeen();
          if (exitCallback) exitCallback({ skipped: true });
          return;
        }
        if (hasExited) return;
        allLoaded = true;
        realPct = 100;
        if (rafId === null) {
          lastTickMs = performance.now();
          rafId = window.requestAnimationFrame(tick);
        }
      },
    };
  }

  function formatNo(no) {
    return String(no ?? "").padStart(2, "0");
  }

  function resolveAssetSrc(fileName) {
    if (!fileName) return "";
    if (
      /^https?:\/\//i.test(fileName) ||
      fileName.startsWith("images/") ||
      fileName.startsWith("/") ||
      fileName.startsWith("./")
    ) {
      return fileName;
    }
    return `images/${fileName}`;
  }

  function normalizeImageEntry(entry) {
    if (!entry) {
      return { src: "", caption: "", note: "", section: null, afterSection: null };
    }
    if (typeof entry === "string") {
      return { src: entry, caption: "", note: "", section: null, afterSection: null };
    }
    if (typeof entry === "object") {
      return {
        src: typeof entry.src === "string" ? entry.src : "",
        caption: typeof entry.caption === "string" ? entry.caption.trim() : "",
        note: typeof entry.note === "string" ? entry.note.trim() : "",
        section: entry.section && typeof entry.section === "object" ? entry.section : null,
        afterSection:
          entry.afterSection && typeof entry.afterSection === "object"
            ? entry.afterSection
            : null,
      };
    }
    return { src: "", caption: "", note: "", section: null, afterSection: null };
  }

  function getLeadImageSrc(work) {
    if (!work || !Array.isArray(work.images) || work.images.length === 0) {
      return "";
    }
    const { src } = normalizeImageEntry(work.images[0]);
    return resolveAssetSrc(src);
  }

  function clearUrlHash() {
    if (window.location.hash) {
      history.replaceState(
        null,
        "",
        window.location.pathname + window.location.search
      );
    }
  }

  function extractYouTubeId(url) {
    if (!url || typeof url !== "string") return "";
    const trimmed = url.trim();
    if (!trimmed) return "";

    try {
      const parsed = new URL(trimmed);
      const host = parsed.hostname
        .toLowerCase()
        .replace(/^www\./, "")
        .replace(/^m\./, "");
      let id = "";

      if (host === "youtu.be") {
        id = parsed.pathname.split("/").filter(Boolean)[0] || "";
      } else if (host === "youtube.com" || host === "youtube-nocookie.com") {
        if (parsed.pathname === "/watch") {
          id = parsed.searchParams.get("v") || "";
        } else if (
          parsed.pathname.startsWith("/shorts/") ||
          parsed.pathname.startsWith("/embed/")
        ) {
          id = parsed.pathname.split("/")[2] || "";
        }
      }

      return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : "";
    } catch {
      return "";
    }
  }

  // 1. 작품 수 자동 표시 (헤더, 스트립, 인덱스)
  function renderWorkCount() {
    const countText = String(WORKS.length).padStart(2, "0");
    if (workCountEl) workCountEl.textContent = countText;
    if (stripCountEl) stripCountEl.textContent = countText;
    if (workSectionCountEl) workSectionCountEl.textContent = countText;
  }

  // 2. 메뉴 오버레이 작품 목록 렌더링
  function renderMenuWorks() {
    if (!menuWorksList) return;
    menuWorksList.innerHTML = "";
    const fragment = document.createDocumentFragment();

    sortedWorks.forEach((work) => {
      const noText = formatNo(work.no);
      const li = document.createElement("li");
      li.className = "menu-work-item";

      const link = document.createElement("a");
      link.href = `#work-${noText}`;
      link.className = "menu-work-link";
      link.dataset.workNo = noText;

      const noEl = document.createElement("span");
      noEl.className = "menu-work-no";
      noEl.textContent = `[${noText}]`;

      const titleEl = document.createElement("span");
      titleEl.className = "menu-work-title";
      titleEl.textContent = work.title || work.titleEn || "";

      const dotsEl = document.createElement("span");
      dotsEl.className = "menu-work-dots";
      dotsEl.setAttribute("aria-hidden", "true");

      const yearEl = document.createElement("span");
      yearEl.className = "menu-work-year";
      yearEl.textContent = work.year || "";

      link.append(noEl, titleEl, dotsEl, yearEl);
      li.appendChild(link);
      fragment.appendChild(li);
    });

    menuWorksList.appendChild(fragment);
  }

  // 3. #work 인덱스 패널 목록 렌더링 + 대표 이미지 프리로드
  function renderWorkList() {
    if (!workListEl) return;
    workListEl.innerHTML = "";
    const fragment = document.createDocumentFragment();

    sortedWorks.forEach((work, index) => {
      const noText = formatNo(work.no);
      const leadSrc = getLeadImageSrc(work);
      const leadAlt = formatWorkImageAlt(work, 1);

      if (leadSrc) {
        loadCachedImage(leadSrc);
      }

      const li = document.createElement("li");
      li.className = "work-item reveal";
      li.style.setProperty("--reveal-delay", `${(index * 0.045).toFixed(3)}s`);

      const link = document.createElement("a");
      link.href = `#work-${noText}`;
      link.className = "work-row";
      link.dataset.workNo = noText;
      if (leadSrc) {
        link.dataset.preview = leadSrc;
        link.dataset.previewAlt = leadAlt;
      }
      if (work.cardBg) {
        link.dataset.cardBg = work.cardBg;
      }

      const thumbEl = document.createElement("div");
      thumbEl.className = "work-thumb";
      if (work.cardBg) {
        thumbEl.style.setProperty("--card-bg", work.cardBg);
      }
      if (leadSrc) {
        const thumbImg = document.createElement("img");
        thumbImg.src = leadSrc;
        thumbImg.alt = leadAlt;
        thumbImg.loading = "lazy";
        thumbEl.appendChild(thumbImg);
      }

      const noEl = document.createElement("span");
      noEl.className = "work-no";
      noEl.textContent = `[${noText}]`;

      const titleGroupEl = document.createElement("div");
      titleGroupEl.className = "work-title-group";

      const titleEnEl = document.createElement("span");
      titleEnEl.className = "work-title-en";
      titleEnEl.textContent = work.titleEn || work.title || "";
      titleGroupEl.appendChild(titleEnEl);

      if (work.titleEn && work.title) {
        const titleKoEl = document.createElement("span");
        titleKoEl.className = "work-title-ko";
        titleKoEl.textContent = work.title;
        titleGroupEl.appendChild(titleKoEl);
      }

      const categoryEl = document.createElement("span");
      categoryEl.className = "work-category";
      categoryEl.textContent = work.category || "";

      const yearEl = document.createElement("span");
      yearEl.className = "work-year";
      yearEl.textContent = work.year || "";

      const viewEl = document.createElement("span");
      viewEl.className = "work-view";
      viewEl.textContent = "[ VIEW ]";

      link.append(thumbEl, noEl, titleGroupEl, categoryEl, yearEl, viewEl);
      li.appendChild(link);
      fragment.appendChild(li);
    });

    workListEl.appendChild(fragment);
  }

  // =========================================================
  // 4. GOBO-STYLE WEBGL INFINITE CURVED WORK STRIP
  // =========================================================
  function initGoboWorkStrip() {
    const stage = document.getElementById("hero");
    const canvas = document.getElementById("strip-canvas");
    const fallbackEl = document.getElementById("strip-fallback");
    const kickerEl = document.getElementById("strip-kicker");
    const activeTitleEl = document.getElementById("strip-active-title");
    const vscrubEl = document.getElementById("strip-vscrub");
    const vscrubThumb = document.getElementById("strip-vscrub-thumb");
    const vscrubHit = document.getElementById("strip-vscrub-hit");
    const cursorEl = document.getElementById("strip-cursor");
    const cursorThemeEl = document.getElementById("strip-cursor-theme");
    const cursorDotEl = document.getElementById("strip-cursor-dot");
    const cursorNoEl = document.getElementById("strip-cursor-no");
    const progressEl = document.getElementById("strip-progress");
    const progressFill = document.getElementById("strip-progress-fill");
    const progressThumb = document.getElementById("strip-progress-thumb");
    const srListEl = document.getElementById("strip-sr-list");
    const headerEl = document.getElementById("header");
    const heroIntroEl = document.getElementById("hero-intro");

    if (!stage || !canvas) return;

    // Populate screen-reader list for accessibility
    if (srListEl) {
      srListEl.innerHTML = "";
      sortedWorks.forEach((w) => {
        const li = document.createElement("li");
        const a = document.createElement("a");
        a.href = `#work-${formatNo(w.no)}`;
        a.textContent = `${w.titleEn || w.title}, ${w.category}, ${w.year}`;
        li.appendChild(a);
        srListEl.appendChild(li);
      });
    }

    const BEND_CFG = {
      desk: { e0: 0.6, mag: 0.45, lift: 0.42, vmag: 0.36 },
      col: { e0: 0.5, mag: 0.45, lift: 0.22, vmag: 0.3 },
    };

    const SCRAMBLE_CHARS = "ABCDEFGHJKLMNPRSTVWXYZ0123456789#%&*+=/<>";
    const MONO_FONT = '"Martian Mono", ui-monospace, Menlo, monospace';
    const DRIFT_SPEED = 28; // px/sec gentle idle drift

    const smoothstep = (e0, e1, x) => {
      const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
      return t * t * (3 - 2 * t);
    };

    const deskGeo = (w, h) => ({
      S: Math.round(Math.max(180, Math.min(296, w * 0.19, h * 0.32))),
      CY: Math.round(h * 0.49),
    });

    const VERT_SHADER = `
      attribute vec2 aPos;
      varying vec2 vUv;
      void main() {
        vUv = aPos * 0.5 + 0.5;
        gl_Position = vec4(aPos, 0.0, 1.0);
      }
    `;

    const FRAG_SHADER = `
      precision highp float;
      varying vec2 vUv;
      uniform vec2 uRes;
      uniform float uDpr;
      uniform sampler2D uAtlas;
      uniform vec2 uGrid;
      uniform float uN;
      uniform float uOffset;
      uniform float uS;
      uniform float uGap;
      uniform float uLabH;
      uniform float uRad;
      uniform float uVert;
      uniform float uA0;
      uniform float uC0;
      uniform float uLo;
      uniform float uHi;
      uniform float uStride;
      uniform vec4 uFade;
      uniform float uShrink;
      uniform float uTime;
      uniform float uIntro;
      uniform float uWob;
      uniform float uE0;
      uniform float uMag;
      uniform float uLift;
      uniform float uVMag;
      uniform float uBendAmt;
      uniform vec3 uCube;
      uniform vec3 uLabel;
      uniform vec3 uTint;
      uniform float uTintAmt;
      uniform float uHover;
      uniform float uHoverT;
      uniform float uSeed;
      uniform sampler2D uPreviewTex;
      uniform float uPreviewSlot;
      uniform float uPreviewMix;
      uniform float uPreviewAspect;
      uniform float uVel;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
      }

      float sdBox(vec2 p, vec2 b, float r) {
        vec2 q = abs(p) - b + r;
        return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
      }

      float eOut(float x) {
        return 1.0 - pow(1.0 - x, 3.0);
      }

      float eInOut(float x) {
        return x < 0.5
          ? 4.0 * x * x * x
          : 1.0 - pow(-2.0 * x + 2.0, 3.0) * 0.5;
      }

      float oval(vec2 uv, vec2 c, vec2 r, float fall) {
        return pow(clamp(1.0 - length((uv - c) / r), 0.0, 1.0), fall);
      }

      vec3 bg(vec2 p) {
        vec2 uv = p / uRes;
        float t = uTime;
        vec2 w = uv + 0.03 * vec2(sin(uv.y * 3.1 + t * 0.23), cos(uv.x * 2.6 - t * 0.19));
        vec3 col = mix(vec3(0.052, 0.048, 0.068), vec3(0.026, 0.025, 0.034), uv.y);
        vec3 ultra = vec3(0.16, 0.23, 1.0);
        vec3 violet = vec3(0.50, 0.22, 0.95);
        vec3 teal = vec3(0.0, 0.66, 0.60);
        vec3 plum = vec3(0.66, 0.13, 0.46);
        vec3 ember = vec3(0.90, 0.36, 0.10);
        vec3 top = mix(
          mix(ultra, violet, 0.5 + 0.5 * sin(t * 0.11)),
          teal,
          (0.5 + 0.5 * sin(t * 0.07 + 1.7)) * 0.55
        );
        top = mix(top, uTint, uTintAmt * 0.55);
        col += top * oval(w, vec2(0.5 + 0.1 * sin(t * 0.13), -0.06), vec2(1.0, 0.46), 1.6) * 0.46;
        col += mix(plum, ember, 0.5 + 0.5 * sin(t * 0.09 + 0.6)) * oval(w, vec2(0.12 + 0.07 * sin(t * 0.15), 1.1), vec2(0.62, 0.46), 1.8) * 0.30;
        col += mix(teal, ultra, 0.5 + 0.5 * sin(t * 0.12 + 2.4)) * oval(w, vec2(0.9 + 0.05 * cos(t * 0.11), 1.06), vec2(0.56, 0.44), 1.8) * 0.26;
        col += mix(uTint, top, 0.3) * oval(w, vec2(0.5, 0.5), vec2(0.42, 0.3), 2.2) * 0.08 * uTintAmt;
        return col;
      }

      vec2 cellUV(float ci, float ri, vec2 iuv) {
        return vec2(
          (ci + clamp(iuv.x, 0.002, 0.998)) / uGrid.x,
          (ri + (96.0 + clamp(iuv.y * 512.0, 1.0, 511.0)) / 608.0) / uGrid.y
        );
      }

      // 스크롤 속도에 따라 카드가 활처럼 휘는 양 (카드 중앙이 가장 많이)
      float velBow(float along, float sz) {
        float n = clamp(along / (sz * 0.5), -1.0, 1.0);
        return uVel * sz * 0.11 * (1.0 - n * n);
      }

      vec4 sampleCardBody(float k, vec2 c, float sz, float hT) {
        float inside = clamp(0.5 - sdBox(c, vec2(sz, sz) * 0.5, min(uRad, sz * 0.5)), 0.0, 1.0);
        if (inside <= 0.0) return vec4(0.0);
        float slot = mod(mod(k, uN) + uN, uN);
        float ci = mod(slot, uGrid.x);
        float ri = floor(slot / uGrid.x + 0.001);
        vec2 iuv = vec2(c.x / sz + 0.5, c.y / sz + 0.5);
        vec3 img;
        if (abs(uVel) > 0.02) {
          // RGB split: 빠르게 넘길 때 채널이 이동 방향으로 갈라짐
          vec2 dir = uVert > 0.5 ? vec2(0.0, 1.0) : vec2(1.0, 0.0);
          vec2 d = dir * uVel * 0.022;
          img = vec3(
            texture2D(uAtlas, cellUV(ci, ri, iuv + d)).r,
            texture2D(uAtlas, cellUV(ci, ri, iuv)).g,
            texture2D(uAtlas, cellUV(ci, ri, iuv - d)).b
          );
        } else {
          img = texture2D(uAtlas, cellUV(ci, ri, iuv)).rgb;
        }
        if (uPreviewMix > 0.001 && abs(k - uPreviewSlot) < 0.5) {
          vec2 vuv = iuv;
          if (uPreviewAspect > 1.0) {
            vuv.x = (iuv.x - 0.5) / uPreviewAspect + 0.5;
          } else if (uPreviewAspect > 0.001 && uPreviewAspect < 1.0) {
            vuv.y = (iuv.y - 0.5) * uPreviewAspect + 0.5;
          }
          vec3 vidImg = texture2D(uPreviewTex, clamp(vuv, 0.002, 0.998)).rgb;
          img = mix(img, vidImg, uPreviewMix);
        }
        if (hT > 0.001) {
          img = clamp((img - 0.5) * (1.0 + 0.07 * hT) + 0.5 + 0.025 * hT, 0.0, 1.0);
        }
        return vec4(img * inside, inside);
      }

      vec4 sampleCardLabel(float k, vec2 c, float sz, float vis) {
        if (vis <= 0.001) return vec4(0.0);
        float ly = c.y + sz * 0.5 + uLabH;
        if (ly >= 0.0 && ly < uLabH && abs(c.x) < sz * 0.485) {
          float slot = mod(mod(k, uN) + uN, uN);
          float ci = mod(slot, uGrid.x);
          float ri = floor(slot / uGrid.x + 0.001);
          vec2 luv = vec2(c.x / sz + 0.5, ly / uLabH);
          vec2 auv2 = vec2(
            (ci + clamp(luv.x, 0.004, 0.996)) / uGrid.x,
            (ri + clamp(luv.y * 96.0, 1.5, 93.0) / 608.0) / uGrid.y
          );
          vec4 labTex = texture2D(uAtlas, auv2);
          return vec4(labTex.rgb * vis, labTex.a * vis);
        }
        return vec4(0.0);
      }

      vec4 strip(vec2 p, float labelVis) {
        bool vert = uVert > 0.5;
        float A = vert ? p.y : p.x;
        float X = vert ? p.x : p.y;
        float s = A - uA0 + uOffset;

        // First-visit intro: 10 cards fly in from off-screen right along the curved strip (0.06s stagger)
        if (uIntro < 1.55) {
          if (uIntro <= 0.0) return vec4(0.0);
          float sz = uS * (1.0 - 0.07 * uShrink);
          float wob = sin(s * 0.0042 + uTime * 0.85) * uWob;
          float travel = uRes.x + uS * 1.45;
          vec4 col = vec4(0.0);
          for (int i = 0; i < 10; i++) {
            float fi = float(i);
            float prog = clamp((uIntro - fi * 0.06) / 0.88, 0.0, 1.0);
            if (prog <= 0.0) continue;
            float ease = 1.0 - pow(1.0 - prog, 4.0);
            float k = fi - 4.0;
            float targetS = k * uStride + (vert ? uLabH * 0.5 : 0.0);
            vec2 c;
            if (vert) {
              float curC = uC0 + wob + (1.0 - ease) * travel;
              c = vec2(X - curC, s - targetS);
            } else {
              float curS = targetS + (1.0 - ease) * travel;
              c = vec2(s - curS, X - (uC0 + wob));
            }
            if (abs(c.x) > sz * 0.55 || c.y > sz * 0.55 || c.y < -(sz * 0.55 + uLabH)) {
              continue;
            }
            vec4 body = sampleCardBody(k, c, sz, 0.0);
            if (body.a > 0.0) {
              col = body + col * (1.0 - body.a);
            }
            if (labelVis > 0.001) {
              float lVis = smoothstep(0.62, 1.0, prog) * labelVis;
              vec4 lab = sampleCardLabel(k, c, sz, lVis);
              if (lab.a > 0.0) {
                col = lab + col * (1.0 - lab.a);
              }
            }
          }
          return col;
        }

        float k = floor(s / uStride + 0.5);
        float local = s - k * uStride - (vert ? uLabH * 0.5 : 0.0);
        bool hov = abs(k - uHover) < 0.5;
        float hT = hov ? uHoverT : 0.0;
        float sz = uS * (1.0 - 0.07 * uShrink) * (1.0 + 0.025 * hT);
        float cc = uC0 + sin(s * 0.0042 + uTime * 0.85) * uWob;
        vec2 c = vert ? vec2(X - cc, local) : vec2(local, X - cc);
        if (vert) {
          c.x += velBow(c.y, sz);
        } else {
          c.y += velBow(c.x, sz);
        }
        vec4 col = sampleCardBody(k, c, sz, hT);
        if (labelVis > 0.001) {
          vec4 lab = sampleCardLabel(k, c, sz, labelVis);
          if (lab.a > 0.0) {
            col = lab + col * (1.0 - lab.a);
          }
        }
        return col;
      }

      vec4 stripLabelOnly(vec2 p, float labelVis) {
        if (labelVis <= 0.001) return vec4(0.0);
        bool vert = uVert > 0.5;
        float A = vert ? p.y : p.x;
        float X = vert ? p.x : p.y;
        float s = A - uA0 + uOffset;

        if (uIntro < 1.55) {
          if (uIntro <= 0.0) return vec4(0.0);
          float sz = uS * (1.0 - 0.07 * uShrink);
          float wob = sin(s * 0.0042 + uTime * 0.85) * uWob;
          float travel = uRes.x + uS * 1.45;
          vec4 col = vec4(0.0);
          for (int i = 0; i < 10; i++) {
            float fi = float(i);
            float prog = clamp((uIntro - fi * 0.06) / 0.88, 0.0, 1.0);
            if (prog <= 0.62) continue;
            float ease = 1.0 - pow(1.0 - prog, 4.0);
            float k = fi - 4.0;
            float targetS = k * uStride + (vert ? uLabH * 0.5 : 0.0);
            vec2 c;
            if (vert) {
              float curC = uC0 + wob + (1.0 - ease) * travel;
              c = vec2(X - curC, s - targetS);
            } else {
              float curS = targetS + (1.0 - ease) * travel;
              c = vec2(s - curS, X - (uC0 + wob));
            }
            if (abs(c.x) > sz * 0.52 || c.y > -sz * 0.45 || c.y < -(sz * 0.55 + uLabH)) {
              continue;
            }
            float lVis = smoothstep(0.62, 1.0, prog) * labelVis;
            vec4 lab = sampleCardLabel(k, c, sz, lVis);
            if (lab.a > 0.0) {
              col = lab + col * (1.0 - lab.a);
            }
          }
          return col;
        }

        float k = floor(s / uStride + 0.5);
        float local = s - k * uStride - (vert ? uLabH * 0.5 : 0.0);
        bool hov = abs(k - uHover) < 0.5;
        float hT = hov ? uHoverT : 0.0;
        float sz = uS * (1.0 - 0.07 * uShrink) * (1.0 + 0.025 * hT);
        float cc = uC0 + sin(s * 0.0042 + uTime * 0.85) * uWob;
        vec2 c = vert ? vec2(X - cc, local) : vec2(local, X - cc);
        if (vert) {
          c.x += velBow(c.y, sz);
        } else {
          c.y += velBow(c.x, sz);
        }
        return sampleCardLabel(k, c, sz, labelVis);
      }

      vec2 bendMap(vec2 p, out float t, out float sg) {
        bool vert = uVert > 0.5;
        vec2 q = vert ? p.yx : p;
        float hw = q.x < uA0 ? uA0 - uLo : uHi - uA0;
        float u = (q.x - uA0) / max(hw, 1.0);
        float a = abs(u);
        sg = u < 0.0 ? -1.0 : 1.0;
        float vy = (q.y - uC0) / max(uS, 1.0);
        float e0 = max(0.2, uE0 - 0.1 * vy * vy);
        t = smoothstep(e0, 1.0, a) * uBendAmt;
        float span = max(1.0 - e0, 0.001);
        float ex = max(a - e0, 0.0) * uBendAmt;
        float aq = a - uMag * ex * ex / (2.0 * span);
        float cl = uC0 - sg * uLift * t * t;
        vec2 r = vec2(uA0 + sg * aq * hw, uC0 + (q.y - cl) / (1.0 + uVMag * t));
        return vert ? r.yx : r;
      }

      void main() {
        vec2 p = vec2(vUv.x, 1.0 - vUv.y) * uRes;
        vec3 rgb;
        float al;
        vec4 s;
        float t, sg;
        vec2 q = bendMap(p, t, sg);
        if (t < 0.002) {
          s = strip(q, 1.0);
          rgb = s.rgb;
          al = s.a;
        } else {
          vec2 dd = vec2(sg * 18.0, -sg * 6.0) * t * t;
          if (uVert > 0.5) dd = dd.yx;
          vec3 acc = vec3(0.0);
          vec3 ws = vec3(0.0);
          vec3 aAcc = vec3(0.0);
          for (int i = 0; i < 7; i++) {
            float k = float(i) / 6.0;
            vec3 w = vec3(
              exp(-pow(k / 0.38, 2.0)),
              exp(-pow((k - 0.5) / 0.38, 2.0)),
              exp(-pow((k - 1.0) / 0.38, 2.0))
            );
            s = strip(q + dd * (k - 0.5), 0.0);
            acc += s.rgb * w;
            aAcc += vec3(s.a) * w;
            ws += w;
          }
          rgb = acc / ws;
          vec3 aChan = aAcc / ws;
          al = clamp(max(aChan.r, max(aChan.g, aChan.b)), 0.0, 1.0);
          float hl = smoothstep(0.03, 0.2, t) * (1.0 - smoothstep(0.2, 0.5, t));
          rgb = rgb * (1.0 - 0.3 * t * t) + vec3(0.08) * hl * al;
          float edgeLabelVis = 1.0 - smoothstep(0.42, 0.82, t);
          vec4 lab = stripLabelOnly(q, edgeLabelVis);
          rgb = lab.rgb + rgb * (1.0 - lab.a);
          al = lab.a + al * (1.0 - lab.a);
        }
        float vf = smoothstep(uFade.x, uFade.y, p.y) * (1.0 - smoothstep(uFade.z, uFade.w, p.y));
        rgb *= vf;
        al *= vf;
        gl_FragColor = vec4(rgb, al);
      }
    `;

    const UNIFORM_NAMES = [
      "uRes",
      "uDpr",
      "uAtlas",
      "uGrid",
      "uN",
      "uOffset",
      "uS",
      "uGap",
      "uLabH",
      "uVert",
      "uA0",
      "uC0",
      "uLo",
      "uHi",
      "uStride",
      "uFade",
      "uRad",
      "uShrink",
      "uTime",
      "uIntro",
      "uWob",
      "uE0",
      "uMag",
      "uLift",
      "uVMag",
      "uBendAmt",
      "uCube",
      "uLabel",
      "uTint",
      "uTintAmt",
      "uHover",
      "uHoverT",
      "uSeed",
      "uPreviewTex",
      "uPreviewSlot",
      "uPreviewMix",
      "uPreviewAspect",
      "uVel",
    ];

    const introCtrl = createIntroController();

    function activateFallback() {
      canvas.hidden = true;
      if (progressEl) progressEl.hidden = true;
      if (vscrubEl) vscrubEl.style.display = "none";
      if (!fallbackEl) {
        introCtrl.finish();
        return;
      }
      fallbackEl.hidden = false;
      fallbackEl.innerHTML = "";

      const cards = [];
      let loaded = 0;
      const total = Math.max(1, sortedWorks.length);

      const loadPromises = sortedWorks.map((work) => {
        const noText = formatNo(work.no);
        const a = document.createElement("a");
        a.href = `#work-${noText}`;
        a.className = introCtrl.isSkipped
          ? "strip-fallback-card"
          : "strip-fallback-card is-intro-hidden";

        const meta = document.createElement("div");
        meta.className = "strip-fallback-meta";
        const t = document.createElement("span");
        t.textContent = `[${noText}] ${work.titleEn || work.title}`;
        const c = document.createElement("span");
        c.className = "strip-fallback-cat";
        c.textContent = work.category;
        meta.append(t, c);

        const imgWrap = document.createElement("div");
        imgWrap.className = "strip-fallback-img-wrap";
        if (work.cardBg) {
          imgWrap.style.setProperty("--card-bg", work.cardBg);
        }

        const img = document.createElement("img");
        img.className = "strip-fallback-img";
        const src = getLeadImageSrc(work);
        img.alt = formatWorkImageAlt(work, 1);
        imgWrap.appendChild(img);

        a.append(meta, imgWrap);
        fallbackEl.appendChild(a);
        cards.push(a);

        return new Promise((resolve) => {
          const done = () => {
            loaded += 1;
            introCtrl.setProgress(loaded, total);
            resolve();
          };
          if (!src) {
            done();
            return;
          }
          loadCachedImage(src).then(() => {
            img.src = src;
            done();
          });
        });
      });

      const syncFallbackMood = () => {
        if (isDetailOpen || isDetailTransitioning || cards.length === 0) return;
        const midX = window.innerWidth * 0.5;
        let bestIdx = 0;
        let bestDist = Infinity;
        cards.forEach((card, i) => {
          const r = card.getBoundingClientRect();
          const dist = Math.abs(r.left + r.width * 0.5 - midX);
          if (dist < bestDist) {
            bestDist = dist;
            bestIdx = i;
          }
        });
        const centerWork = sortedWorks[bestIdx];
        if (centerWork?.cardBg) setMoodColor(centerWork.cardBg);
      };
      fallbackEl.addEventListener("scroll", syncFallbackMood, { passive: true });
      syncFallbackMood();

      getStripCardRectRef = (workNo) => {
        const noText = formatNo(workNo);
        const card = fallbackEl.querySelector(
          `.strip-fallback-card[href="#work-${noText}"]`
        );
        if (!card) return null;
        const target =
          card.querySelector(".strip-fallback-img-wrap") ||
          card.querySelector(".strip-fallback-img") ||
          card;
        const r = target.getBoundingClientRect();
        if (r.width < 8 || r.height < 8) return null;
        return {
          left: r.left,
          top: r.top,
          width: r.width,
          height: r.height,
          radius: 8,
          slot: null,
        };
      };

      getVisibleStripCardRectsRef = () => {
        const items = [];
        cards.forEach((card, idx) => {
          const work = sortedWorks[idx];
          if (!work) return;
          const wrap = card.querySelector(".strip-fallback-img-wrap") || card;
          const r = wrap.getBoundingClientRect();
          if (
            r.width < 8 ||
            r.height < 8 ||
            r.right < -40 ||
            r.left > window.innerWidth + 40
          ) {
            return;
          }
          items.push({
            work,
            workNo: formatNo(work.no),
            rect: { left: r.left, top: r.top, width: r.width, height: r.height },
            slot: null,
          });
        });
        return items;
      };

      fallbackEl.addEventListener(
        "wheel",
        (e) => {
          if (isAnyOverlayOpen()) return;
          e.preventDefault();
          const delta =
            Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
          fallbackEl.scrollLeft += delta;
        },
        { passive: false }
      );

      const fallbackPreviewMap = new Map();

      function stopFallbackPreview(card) {
        const video = fallbackPreviewMap.get(card);
        if (!video) return;
        video.classList.remove("is-playing");
        try {
          video.pause();
          video.currentTime = 0;
        } catch {
          // Ignore
        }
      }

      function startFallbackPreview(card, work) {
        if (prefersReducedMotion() || isAnyOverlayOpen()) return;
        const rawSrc =
          work && typeof work.preview === "string" ? work.preview.trim() : "";
        if (!rawSrc) return;
        let video = fallbackPreviewMap.get(card);
        if (!video) {
          const imgWrap = card.querySelector(".strip-fallback-img-wrap");
          if (!imgWrap) return;
          video = document.createElement("video");
          video.className = "strip-fallback-video";
          video.muted = true;
          video.defaultMuted = true;
          video.loop = true;
          video.playsInline = true;
          video.setAttribute("playsinline", "");
          video.setAttribute("muted", "");
          video.preload = "auto";
          video.src = resolveAssetSrc(rawSrc);
          video.addEventListener("playing", () => {
            video.classList.add("is-playing");
          });
          imgWrap.appendChild(video);
          fallbackPreviewMap.set(card, video);
        }
        video.play().catch(() => {});
      }

      const fallbackIsCoarse =
        window.matchMedia &&
        window.matchMedia("(hover: none) and (pointer: coarse)").matches;

      if (!fallbackIsCoarse) {
        // 화면에 보이는 영상 카드는 자동 재생 (마우스 호버 불필요)
        if ("IntersectionObserver" in window) {
          const fallbackIO = new IntersectionObserver(
            (entries) => {
              entries.forEach((en) => {
                const idx = cards.indexOf(en.target);
                const work = sortedWorks[idx];
                if (!work || !work.preview) return;
                if (en.isIntersecting) startFallbackPreview(en.target, work);
                else stopFallbackPreview(en.target);
              });
            },
            { root: fallbackEl, threshold: 0.25 }
          );
          cards.forEach((card) => fallbackIO.observe(card));
        }
      } else {
        let activeFallbackCard = null;
        const syncFallbackCenter = () => {
          if (prefersReducedMotion() || isAnyOverlayOpen()) {
            if (activeFallbackCard) {
              stopFallbackPreview(activeFallbackCard);
              activeFallbackCard = null;
            }
            return;
          }
          const midX = window.innerWidth * 0.5;
          let bestCard = null;
          let bestWork = null;
          let bestDist = Infinity;
          cards.forEach((card, idx) => {
            const r = card.getBoundingClientRect();
            const dist = Math.abs(r.left + r.width * 0.5 - midX);
            if (dist < bestDist) {
              bestDist = dist;
              bestCard = card;
              bestWork = sortedWorks[idx];
            }
          });
          if (bestCard !== activeFallbackCard) {
            if (activeFallbackCard) stopFallbackPreview(activeFallbackCard);
            activeFallbackCard = bestCard;
            if (bestCard && bestWork && bestWork.preview) {
              startFallbackPreview(bestCard, bestWork);
            }
          }
        };
        let scrollRaf = 0;
        fallbackEl.addEventListener(
          "scroll",
          () => {
            if (scrollRaf) return;
            scrollRaf = window.requestAnimationFrame(() => {
              scrollRaf = 0;
              syncFallbackCenter();
            });
          },
          { passive: true }
        );
        window.setTimeout(syncFallbackCenter, 400);
      }

      introCtrl.onExit(({ skipped }) => {
        if (skipped) return;
        cards.forEach((card, idx) => {
          card.style.transitionDelay = `${idx * 60}ms`;
          card.classList.remove("is-intro-hidden");
          card.classList.add("is-intro-enter");
        });
        window.setTimeout(() => {
          cards.forEach((card) => {
            card.classList.remove("is-intro-enter");
            card.style.transitionDelay = "";
          });
        }, cards.length * 60 + 950);
      });

      Promise.all(loadPromises).then(() => {
        introCtrl.finish();
      });
    }

    // Initialize WebGL
    let gl = null;
    try {
      gl = canvas.getContext("webgl", {
        antialias: false,
        alpha: true,
        premultipliedAlpha: true,
      });
    } catch {
      gl = null;
    }

    if (!gl) {
      activateFallback();
      return;
    }

    const compileShader = (type, src) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return gl.getShaderParameter(sh, gl.COMPILE_STATUS) ? sh : null;
    };

    const vs = compileShader(gl.VERTEX_SHADER, VERT_SHADER);
    const fs = compileShader(gl.FRAGMENT_SHADER, FRAG_SHADER);
    if (!vs || !fs) {
      activateFallback();
      return;
    }

    const program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      activateFallback();
      return;
    }

    gl.useProgram(program);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW
    );
    const aPos = gl.getAttribLocation(program, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const U = {};
    UNIFORM_NAMES.forEach((name) => {
      U[name] = gl.getUniformLocation(program, name);
    });

    const atlasTex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, atlasTex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      1,
      1,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      new Uint8Array([18, 18, 22, 255])
    );

    const previewTex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, previewTex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      1,
      1,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      new Uint8Array([18, 18, 22, 255])
    );
    gl.activeTexture(gl.TEXTURE0);

    canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      gl = null;
    });

    // Texture atlas for covers + per-card 2-line top labels (96px label + 512px card = 608px)
    const ATLAS_LABEL_H = 96;
    const ATLAS_CELL_H = 608;
    const itemCount = Math.max(1, sortedWorks.length);
    const gridCols = Math.ceil(Math.sqrt(itemCount));
    const gridRows = Math.ceil(itemCount / gridCols);
    const atlasCanvas = document.createElement("canvas");
    atlasCanvas.width = gridCols * 512;
    atlasCanvas.height = gridRows * ATLAS_CELL_H;
    const atlasCtx = atlasCanvas.getContext("2d", { willReadFrequently: true });

    // Viewport & layout state
    let W = 0;
    let H = 0;
    let dpr = 1;
    let cardSize = 240;
    let gap = 14;
    let cy = 320;
    let labH = 45;
    let pad = 24;
    let a0 = 0;
    let c0 = 0;
    let lo = 0;
    let hi = 0;
    let fade = [-2, -1, 1e6, 1e6 + 1];
    let isVert = false;
    let bend = { ...BEND_CFG.desk };
    let isCoarse =
      window.matchMedia &&
      window.matchMedia("(hover: none) and (pointer: coarse)").matches;

    let labelFontPx = 0;
    let atlasReady = false;

    const getStride = () => (isVert ? cardSize + labH + gap : cardSize + gap);
    const getLabelFontPx = () =>
      Math.round(Math.min(25, Math.max(19, 5400 / Math.max(1, cardSize))));

    function uploadAtlas() {
      if (!gl) return;
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, atlasTex);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        atlasCanvas
      );
      if (typeof previewVideoMap !== "undefined") {
        previewVideoMap.forEach((entry) => {
          entry.lastTime = -1;
        });
      }
    }

    // Card video cache (created when a video card first comes on screen)
    const previewVideoMap = new Map();
    let activePreviewSlot = null;
    let activePreviewWorkIdx = null;
    let previewTexSlot = -1e4;
    let previewTexAspect = 16 / 9;
    let previewTexHasFrame = false;
    let previewMix = 0;

    function getOrCreatePreviewVideo(workIdx) {
      if (previewVideoMap.has(workIdx)) {
        return previewVideoMap.get(workIdx);
      }
      const work = sortedWorks[workIdx];
      const rawSrc =
        work && typeof work.preview === "string" ? work.preview.trim() : "";
      if (!rawSrc) return null;

      const video = document.createElement("video");
      video.crossOrigin = "anonymous";
      video.muted = true;
      video.defaultMuted = true;
      video.loop = true;
      video.playsInline = true;
      video.setAttribute("playsinline", "");
      video.setAttribute("muted", "");
      video.preload = "auto";
      video.src = resolveAssetSrc(rawSrc);

      const entry = {
        video,
        ready: false,
        failed: false,
        aspect: 16 / 9,
        lastTime: -1,
      };

      const markReady = () => {
        if (video.videoWidth > 0 && video.videoHeight > 0) {
          entry.aspect = video.videoWidth / video.videoHeight;
          entry.ready = true;
        }
      };

      video.addEventListener("loadeddata", markReady);
      video.addEventListener("canplay", markReady);
      video.addEventListener("playing", markReady);
      video.addEventListener("error", () => {
        entry.failed = true;
      });

      previewVideoMap.set(workIdx, entry);
      return entry;
    }

    function workHasCardVideo(workIdx) {
      const work = sortedWorks[workIdx];
      return Boolean(work && typeof work.preview === "string" && work.preview.trim());
    }

    const cardVidCanvas = document.createElement("canvas");
    cardVidCanvas.width = 512;
    cardVidCanvas.height = 512;
    const cardVidCtx = cardVidCanvas.getContext("2d");

    function syncCardVideos(want) {
      previewVideoMap.forEach((entry, wi) => {
        if (!want.has(wi) && !entry.video.paused) {
          try {
            entry.video.pause();
          } catch {
            // Ignore
          }
        }
      });
      want.forEach((wi) => {
        const entry = getOrCreatePreviewVideo(wi);
        if (entry && !entry.failed && entry.video.paused) {
          entry.video.play().catch(() => {});
        }
      });
    }

    function uploadCardVideoFrames(want) {
      if (!gl || !want.size || !cardVidCtx) return;
      const now = performance.now();
      want.forEach((wi) => {
        const entry = previewVideoMap.get(wi);
        if (!entry || !entry.ready || entry.failed) return;
        const vid = entry.video;
        if (vid.readyState < 2 || vid.paused) return;
        if (vid.currentTime === entry.lastTime) return;
        if (now - (entry.lastUpload || 0) < 33) return; // ~30fps
        const vw = vid.videoWidth;
        const vh = vid.videoHeight;
        if (!vw || !vh) return;
        if (!entry.fadeStart) entry.fadeStart = now;
        const cellX = (wi % gridCols) * 512;
        const cellY = Math.floor(wi / gridCols) * ATLAS_CELL_H + ATLAS_LABEL_H;
        try {
          const side = Math.min(vw, vh);
          const alpha = Math.min(1, (now - entry.fadeStart) / 450);
          cardVidCtx.globalAlpha = 1;
          if (alpha < 1) {
            cardVidCtx.drawImage(atlasCanvas, cellX, cellY, 512, 512, 0, 0, 512, 512);
          }
          cardVidCtx.globalAlpha = alpha;
          cardVidCtx.drawImage(vid, (vw - side) / 2, (vh - side) / 2, side, side, 0, 0, 512, 512);
          cardVidCtx.globalAlpha = 1;
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, atlasTex);
          gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
          gl.texSubImage2D(gl.TEXTURE_2D, 0, cellX, cellY, gl.RGBA, gl.UNSIGNED_BYTE, cardVidCanvas);
          entry.lastTime = vid.currentTime;
          entry.lastUpload = now;
        } catch {
          entry.failed = true;
          try {
            vid.pause();
          } catch {
            // Ignore
          }
          uploadAtlas();
        }
      });
    }

    function pausePreviewEntry(workIdx) {
      if (workIdx === null || workIdx === undefined) return;
      const entry = previewVideoMap.get(workIdx);
      if (!entry) return;
      try {
        entry.video.pause();
        entry.video.currentTime = 0;
      } catch {
        // Ignore seek errors before metadata is loaded
      }
      entry.lastTime = -1;
    }

    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) return;
      previewVideoMap.forEach((entry) => {
        try {
          entry.video.pause();
        } catch {
          // Ignore
        }
      });
    });

    function drawFittedLabelLine(text, x, y, maxWidth, startPx, minPx, color) {
      let fontPx = startPx;
      atlasCtx.font = `400 ${fontPx}px ${MONO_FONT}`;
      while (atlasCtx.measureText(text).width > maxWidth && fontPx > minPx) {
        fontPx -= 1;
        atlasCtx.font = `400 ${fontPx}px ${MONO_FONT}`;
      }
      atlasCtx.fillStyle = color;
      atlasCtx.fillText(text, x, y);
    }

    function drawAtlasLabels() {
      labelFontPx = getLabelFontPx();
      const catBasePx = Math.max(14, Math.round(labelFontPx * 0.78));
      const padLeft = 8;
      const maxTextW = 470; // Keeps clean right margin so curved cards never collide

      atlasCtx.textBaseline = "alphabetic";
      atlasCtx.textAlign = "left";
      if ("letterSpacing" in atlasCtx) {
        atlasCtx.letterSpacing = "0.4px";
      }

      sortedWorks.forEach((work, idx) => {
        const cx = (idx % gridCols) * 512;
        const ry = Math.floor(idx / gridCols) * ATLAS_CELL_H;
        atlasCtx.clearRect(cx, ry, 512, ATLAS_LABEL_H);

        // Line 1: [번호] 제목 (full text, no ellipsis)
        const title = `[${formatNo(work.no)}] ${(work.titleEn || work.title || "").toUpperCase()}`;
        drawFittedLabelLine(
          title,
          cx + padLeft,
          ry + 38,
          maxTextW,
          labelFontPx,
          12,
          "#F3F3F1"
        );

        // Line 2: 분류 (secondary muted color)
        const cat = (work.category || "").toUpperCase();
        if (cat) {
          drawFittedLabelLine(
            cat,
            cx + padLeft,
            ry + 72,
            maxTextW,
            catBasePx,
            11,
            "#8E8D94"
          );
        }
      });
    }

    function drawRoundedRectPath(ctx, x, y, w, h, r) {
      const radius = Math.min(r, w * 0.5, h * 0.5);
      ctx.beginPath();
      ctx.moveTo(x + radius, y);
      ctx.lineTo(x + w - radius, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
      ctx.lineTo(x + w, y + h - radius);
      ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
      ctx.lineTo(x + radius, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
      ctx.lineTo(x, y + radius);
      ctx.quadraticCurveTo(x, y, x + radius, y);
      ctx.closePath();
    }

    function paintCardBackdrop(cx, ry, work) {
      const centerColor = work.cardBg || "#1c1b21";
      const edgeColor = work.cardBgEdge || centerColor;
      const bgGrad = atlasCtx.createRadialGradient(
        cx + 190,
        ry + 160,
        24,
        cx + 256,
        ry + 256,
        380
      );
      bgGrad.addColorStop(0, centerColor);
      bgGrad.addColorStop(1, edgeColor);
      atlasCtx.fillStyle = bgGrad;
      atlasCtx.fillRect(cx, ry, 512, 512);
    }

    function loadAtlasCovers(onProgress) {
      let loadedCount = 0;
      const total = Math.max(1, sortedWorks.length);

      return Promise.all(
        sortedWorks.map((work, idx) => {
          const cx = (idx % gridCols) * 512;
          const ry = Math.floor(idx / gridCols) * ATLAS_CELL_H + ATLAS_LABEL_H;
          paintCardBackdrop(cx, ry, work);

          const src = getLeadImageSrc(work);
          const markDone = () => {
            loadedCount += 1;
            if (typeof onProgress === "function") {
              onProgress(loadedCount, total);
            }
          };

          if (!src) {
            markDone();
            return Promise.resolve();
          }

          return loadCachedImage(src).then((img) => {
            if (!img) {
              markDone();
              return;
            }

            paintCardBackdrop(cx, ry, work);

            const nw = img.naturalWidth || 512;
            const nh = img.naturalHeight || 512;
            const maxW = 432;
            const maxH = 408;
            const scale = Math.min(maxW / nw, maxH / nh);
            const dw = nw * scale;
            const dh = nh * scale;
            const dx = cx + (512 - dw) / 2;
            const dy = ry + (512 - dh) / 2;

            workArtworkMeta.set(formatNo(work.no), {
              naturalWidth: nw,
              naturalHeight: nh,
              aspect: nw / nh,
              u0: (512 - dw) / 2 / 512,
              v0: (512 - dh) / 2 / 512,
              u1: (512 + dw) / 2 / 512,
              v1: (512 + dh) / 2 / 512,
            });

            // Soft grounded studio shadow behind real artwork
            atlasCtx.save();
            atlasCtx.shadowColor = "rgba(0, 0, 0, 0.36)";
            atlasCtx.shadowBlur = 28;
            atlasCtx.shadowOffsetX = 0;
            atlasCtx.shadowOffsetY = 14;
            atlasCtx.fillStyle = "#111111";
            drawRoundedRectPath(atlasCtx, dx, dy, dw, dh, 12);
            atlasCtx.fill();
            atlasCtx.restore();

            // Real cover artwork cleanly clipped with rounded corners (no cropping)
            atlasCtx.save();
            drawRoundedRectPath(atlasCtx, dx, dy, dw, dh, 12);
            atlasCtx.clip();
            atlasCtx.drawImage(img, dx, dy, dw, dh);
            atlasCtx.restore();

            // Crisp hairline frame accent
            atlasCtx.save();
            drawRoundedRectPath(atlasCtx, dx + 0.5, dy + 0.5, dw - 1, dh - 1, 12);
            atlasCtx.strokeStyle = "rgba(255, 255, 255, 0.16)";
            atlasCtx.lineWidth = 1;
            atlasCtx.stroke();
            atlasCtx.restore();

            // Subtle studio sheen gradient
            const grad = atlasCtx.createLinearGradient(
              cx,
              ry,
              cx + 512,
              ry + 512
            );
            grad.addColorStop(0, "rgba(255,255,255,0.08)");
            grad.addColorStop(0.55, "rgba(255,255,255,0)");
            grad.addColorStop(1, "rgba(0,0,0,0.14)");
            atlasCtx.fillStyle = grad;
            atlasCtx.fillRect(cx, ry, 512, 512);

            // Subtle analog grain
            try {
              const idata = atlasCtx.getImageData(cx, ry, 512, 512);
              const px = idata.data;
              for (let i = 0; i < px.length; i += 4) {
                const n = (Math.random() - 0.5) * 10;
                px[i] += n;
                px[i + 1] += n;
                px[i + 2] += n;
              }
              atlasCtx.putImageData(idata, cx, ry);
            } catch {
              // Ignore if canvas tainted
            }

            // Live-update texture if intro already entered at the 2.2s deadline
            if (atlasReady) {
              uploadAtlas();
            }
            markDone();
          });
        })
      );
    }

    function measureStage() {
      W = stage.clientWidth;
      H = stage.clientHeight;
      if (!W || !H) return;

      dpr = Math.min(2, window.devicePixelRatio || 1);
      isVert = W < 810;
      pad = isVert ? 16 : 24;
      Object.assign(bend, isVert ? BEND_CFG.col : BEND_CFG.desk);
      fade = [-2, -1, 1e6, 1e6 + 1];

      if (isVert) {
        gap = 18;
        const headBottom = headerEl ? headerEl.getBoundingClientRect().bottom : 56;
        const kickerTop = Math.round(headBottom + 12);
        if (kickerEl) {
          kickerEl.style.top = `${kickerTop}px`;
          kickerEl.style.left = `${pad}px`;
        }
        const kickerBottom =
          kickerTop + (kickerEl ? kickerEl.offsetHeight || 22 : 22);
        const topBound = kickerBottom + 18;
        const introTop = heroIntroEl
          ? heroIntroEl.getBoundingClientRect().top
          : H - 180;
        cardSize = Math.round(
          Math.max(148, Math.min(W * 0.62, 310, (introTop - topBound) * 0.52))
        );
        labH = (cardSize * ATLAS_LABEL_H) / 512;
        a0 = Math.round((topBound + introTop) / 2);
        c0 = Math.round(W / 2);
        lo = topBound - 18;
        hi = introTop + 24;
        fade = [topBound - 10, topBound + 46, introTop - 76, introTop - 4];
        cy = a0 + labH / 2;

        if (activeTitleEl) {
          Object.assign(activeTitleEl.style, {
            left: `${pad}px`,
            right: "auto",
            top: `${cy}px`,
            bottom: "auto",
            writingMode: "vertical-rl",
            transform: "translateY(-50%) rotate(180deg)",
            textAlign: "left",
          });
        }
        if (vscrubEl) {
          vscrubEl.style.display = "block";
          vscrubEl.style.top = `${cy - 80}px`;
          vscrubEl.style.right = `${pad + 4}px`;
        }
      } else {
        gap = 14;
        const headBottom = headerEl ? headerEl.getBoundingClientRect().bottom : 58;
        const kickerTop = Math.round(headBottom + 24);
        if (kickerEl) {
          kickerEl.style.top = `${kickerTop}px`;
          kickerEl.style.left = `${pad}px`;
        }
        const kickerBottom =
          kickerTop + (kickerEl ? kickerEl.offsetHeight || 24 : 24);
        const introTop = heroIntroEl
          ? heroIntroEl.getBoundingClientRect().top
          : H - 150;

        const g = deskGeo(W, H);
        cardSize = g.S;
        labH = (cardSize * ATLAS_LABEL_H) / 512;
        const liftPx = Math.round(bend.lift * cardSize);
        const minCy = Math.round(
          kickerBottom + 44 + liftPx + labH + cardSize / 2
        );
        const maxCy = Math.round(introTop - 32 - cardSize / 2);
        cy =
          maxCy >= minCy
            ? Math.min(maxCy, Math.max(g.CY, minCy))
            : Math.round((kickerBottom + 30 + labH + introTop - 24) / 2);
        a0 = W / 2;
        c0 = cy;
        lo = 0;
        hi = W;

        if (activeTitleEl) {
          Object.assign(activeTitleEl.style, {
            left: "auto",
            right: `${pad}px`,
            top: "auto",
            bottom: "56px",
            writingMode: "",
            transform: "",
            textAlign: "right",
          });
        }
        if (vscrubEl) {
          vscrubEl.style.display = "none";
        }
      }

      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);

      if (atlasReady && getLabelFontPx() !== labelFontPx) {
        drawAtlasLabels();
        uploadAtlas();
      }
    }

    // Match GLSL bendMap in JS for accurate pointer hit-testing
    function mapBendJS(px, py, bendAmt) {
      const aCoord = isVert ? py : px;
      const cCoord = isVert ? px : py;
      const hw = aCoord < a0 ? a0 - lo : hi - a0;
      const u = (aCoord - a0) / Math.max(hw, 1);
      const a = Math.abs(u);
      const sg = u < 0 ? -1 : 1;
      const vy = (cCoord - c0) / Math.max(cardSize, 1);
      const e0 = Math.max(0.2, bend.e0 - 0.1 * vy * vy);
      const t = smoothstep(e0, 1, a) * bendAmt;
      const span = Math.max(1 - e0, 0.001);
      const ex = Math.max(a - e0, 0) * bendAmt;
      const aq = a - (bend.mag * ex * ex) / (2 * span);
      const cl = c0 - sg * bend.lift * cardSize * t * t;
      const ra = a0 + sg * aq * hw;
      const rc = c0 + (cCoord - cl) / (1 + bend.vmag * t);
      return isVert ? [rc, ra] : [ra, rc];
    }

    function invertBendJS(targetBx, targetBy, bendAmt) {
      if (bendAmt <= 0.001) return [targetBx, targetBy];
      let px = targetBx;
      let py = targetBy;
      for (let i = 0; i < 14; i += 1) {
        const [bx, by] = mapBendJS(px, py, bendAmt);
        const dx = targetBx - bx;
        const dy = targetBy - by;
        px += dx;
        py += dy;
        if (Math.abs(dx) < 0.12 && Math.abs(dy) < 0.12) break;
      }
      return [px, py];
    }

    // Strip physics & interaction state
    const DRAG_THRESHOLD_PX = 12;
    let pos = 0;
    let targetPos = 0;
    let vel = 0;
    let dragVel = 0;
    let isPointerDown = false;
    let isDragging = false;
    let isSeeking = false;
    let activePointerId = null;
    let downX = 0;
    let downY = 0;
    let downSlot = null;
    let lastPtrX = 0;
    let lastPtrY = 0;
    let lastPtrTime = 0;
    let driftStopT = 0;
    let driftBlend = 1;
    let wobVel = 0;
    let shrinkAmt = 0;
    let velFx = 0;
    let prevPos = 0;
    let currentBendAmt = 1;
    let currentTimeSec = 0;
    let lastOpenedAt = 0;
    let lastDragEndAt = 0;

    let hoveredSlot = null;
    let hoverT = 0;
    let hoverSeed = 0;
    let introStarted = false;
    let introStartMs = 0;
    let pointer = null;

    let tint = [0.22, 0.35, 0.96];
    let tintAmt = 0;

    const wrapIdx = (k) => ((k % itemCount) + itemCount) % itemCount;

    function isInStripBand(px, py, bendAmt = currentBendAmt) {
      const [bx, by] = mapBendJS(px, py, bendAmt);
      return (
        Math.abs((isVert ? bx : by) - c0) <=
        cardSize / 2 + labH + 24
      );
    }

    function hitTestSlot(px, py, bendAmt = currentBendAmt) {
      if (!introStarted) return null;
      const [bx, by] = mapBendJS(px, py, bendAmt);
      const stride = getStride();
      const s = (isVert ? by : bx) - a0 + pos;
      const k = Math.round(s / stride);
      const local = s - k * stride - (isVert ? labH / 2 : 0);
      const isHov = hoveredSlot !== null && Math.abs(k - hoveredSlot) < 0.5;
      const hScale = isHov ? 1 + 0.025 * hoverT : 1;
      const sz = cardSize * (1 - 0.07 * shrinkAmt) * hScale;
      const wobAmp = prefersReducedMotion() ? 0 : 1.5 + 8.5 * wobVel;
      const wobOffset = Math.sin(s * 0.0042 + currentTimeSec * 0.85) * wobAmp;
      const cc = c0 + wobOffset;
      const hitPad = 6;

      if (isVert) {
        const cx = bx - cc;
        const cyLocal = local;
        if (
          Math.abs(cx) <= sz / 2 + hitPad &&
          cyLocal >= -(sz / 2 + labH + hitPad) &&
          cyLocal <= sz / 2 + hitPad
        ) {
          return k;
        }
        return null;
      }

      const cx = local;
      const cyLocal = by - cc;
      if (
        Math.abs(cx) <= sz / 2 + hitPad &&
        cyLocal >= -(sz / 2 + labH + hitPad) &&
        cyLocal <= sz / 2 + hitPad
      ) {
        return k;
      }
      return null;
    }

    function seekToFraction(frac) {
      if (frac === null) {
        isSeeking = false;
        return;
      }
      const cycle = getStride() * itemCount;
      const curMod = ((targetPos % cycle) + cycle) % cycle;
      isSeeking = true;
      vel = 0;
      dragVel = 0;
      targetPos += frac * cycle - curMod;
    }

    function getSlotScreenRect(slot, workNo) {
      if (slot === null || slot === undefined || W <= 0 || H <= 0) return null;
      const stride = getStride();
      const sCenter = slot * stride + (isVert ? labH / 2 : 0);
      const isHov = hoveredSlot !== null && Math.abs(slot - hoveredSlot) < 0.5;
      const hScale = isHov ? 1 + 0.025 * hoverT : 1;
      const sz = cardSize * (1 - 0.07 * shrinkAmt) * hScale;
      const wobAmp = prefersReducedMotion() ? 0 : 1.5 + 8.5 * wobVel;
      const wobOffset =
        Math.sin(sCenter * 0.0042 + currentTimeSec * 0.85) * wobAmp;
      const cc = c0 + wobOffset;
      const aStrip = a0 + sCenter - pos;

      const cardLeft = (isVert ? cc : aStrip) - sz * 0.5;
      const cardTop = (isVert ? aStrip : cc) - sz * 0.5;

      const meta = workArtworkMeta.get(formatNo(workNo));
      const u0 = meta ? meta.u0 : 0.08;
      const v0 = meta ? meta.v0 : 0.1;
      const u1 = meta ? meta.u1 : 0.92;
      const v1 = meta ? meta.v1 : 0.9;

      const artX0 = cardLeft + sz * u0;
      const artY0 = cardTop + sz * v0;
      const artX1 = cardLeft + sz * u1;
      const artY1 = cardTop + sz * v1;
      const artXc = (artX0 + artX1) * 0.5;
      const artYc = (artY0 + artY1) * 0.5;

      const [scx, scy] = invertBendJS(artXc, artYc, currentBendAmt);
      const [slx] = invertBendJS(artX0, artYc, currentBendAmt);
      const [srx] = invertBendJS(artX1, artYc, currentBendAmt);
      const [, sty] = invertBendJS(artXc, artY0, currentBendAmt);
      const [, sby] = invertBendJS(artXc, artY1, currentBendAmt);

      const width = Math.abs(srx - slx);
      const height = Math.abs(sby - sty);
      if (width < 8 || height < 8) return null;

      const stageRect = stage.getBoundingClientRect();
      return {
        left: stageRect.left + scx - width * 0.5,
        top: stageRect.top + scy - height * 0.5,
        width,
        height,
        radius: Math.max(4, Math.round((12 * sz) / 512)),
        slot,
      };
    }

    function getStripCardRect(
      workNo,
      preferredSlot = null,
      { ensureVisible = false } = {}
    ) {
      const noText = formatNo(workNo);
      const targetIdx = sortedWorks.findIndex(
        (w) => formatNo(w.no) === noText
      );
      if (targetIdx === -1) return null;

      const stride = getStride();
      let slot = null;

      if (
        preferredSlot !== null &&
        preferredSlot !== undefined &&
        wrapIdx(preferredSlot) === targetIdx
      ) {
        slot = preferredSlot;
      } else {
        const centerK = Math.round(pos / stride);
        let diff = (targetIdx - wrapIdx(centerK) + itemCount) % itemCount;
        if (diff > itemCount / 2) diff -= itemCount;
        slot = centerK + diff;
      }

      let rect = getSlotScreenRect(slot, noText);
      const isVisible =
        rect &&
        rect.left + rect.width > 16 &&
        rect.left < window.innerWidth - 16 &&
        rect.top + rect.height > 16 &&
        rect.top < window.innerHeight - 16;

      if (!isVisible && ensureVisible) {
        pos = slot * stride;
        targetPos = pos;
        vel = 0;
        dragVel = 0;
        rect = getSlotScreenRect(slot, noText);
      }

      return rect;
    }

    getStripCardRectRef = getStripCardRect;

    function getSlotCardFrameRect(slot) {
      if (slot === null || slot === undefined || W <= 0 || H <= 0) return null;
      const stride = getStride();
      const sCenter = slot * stride + (isVert ? labH / 2 : 0);
      const sz = cardSize * (1 - 0.07 * shrinkAmt);
      const wobAmp = prefersReducedMotion() ? 0 : 1.5 + 8.5 * wobVel;
      const wobOffset =
        Math.sin(sCenter * 0.0042 + currentTimeSec * 0.85) * wobAmp;
      const cc = c0 + wobOffset;
      const aStrip = a0 + sCenter - pos;

      // Reject off-screen slots before bend inversion so mapBendJS stays monotonic
      const hw = aStrip < a0 ? a0 - lo : hi - a0;
      if (Math.abs(aStrip - a0) > hw * 0.94) return null;

      const cx = isVert ? cc : aStrip;
      const cyVal = isVert ? aStrip : cc;
      const x0 = cx - sz * 0.5;
      const x1 = cx + sz * 0.5;
      const y0 = cyVal - sz * 0.5;
      const y1 = cyVal + sz * 0.5;

      const [scx, scy] = invertBendJS(cx, cyVal, currentBendAmt);
      const [checkX, checkY] = mapBendJS(scx, scy, currentBendAmt);
      if (Math.hypot(checkX - cx, checkY - cyVal) > 4) return null;

      const [slx] = invertBendJS(x0, cyVal, currentBendAmt);
      const [srx] = invertBendJS(x1, cyVal, currentBendAmt);
      const [, sty] = invertBendJS(cx, y0, currentBendAmt);
      const [, sby] = invertBendJS(cx, y1, currentBendAmt);

      const width = Math.abs(srx - slx);
      const height = Math.abs(sby - sty);
      if (
        width < sz * 0.34 ||
        height < sz * 0.34 ||
        width > sz * 1.18 ||
        height > sz * 1.18
      ) {
        return null;
      }

      const stageRect = stage.getBoundingClientRect();
      return {
        left: stageRect.left + scx - width * 0.5,
        top: stageRect.top + scy - height * 0.5,
        width,
        height,
      };
    }

    function getVisibleStripCardRects() {
      if (W <= 0 || H <= 0) return [];
      const stride = getStride();
      const centerK = Math.round(pos / stride);
      const byNo = new Map();
      const viewMidX = window.innerWidth * 0.5;
      const viewMidY = window.innerHeight * 0.5;

      for (let dk = -4; dk <= 4; dk += 1) {
        const k = centerK + dk;
        const work = sortedWorks[wrapIdx(k)];
        if (!work) continue;
        const rect = getSlotCardFrameRect(k);
        if (!rect) continue;
        if (
          rect.left + rect.width < 12 ||
          rect.left > window.innerWidth - 12 ||
          rect.top + rect.height < 12 ||
          rect.top > window.innerHeight - 12
        ) {
          continue;
        }
        const noText = formatNo(work.no);
        const dist = isVert
          ? Math.abs(rect.top + rect.height * 0.5 - viewMidY)
          : Math.abs(rect.left + rect.width * 0.5 - viewMidX);
        const existing = byNo.get(noText);
        if (!existing || dist < existing.dist) {
          byNo.set(noText, { work, workNo: noText, rect, slot: k, dist });
        }
      }

      return Array.from(byNo.values()).sort((a, b) =>
        isVert ? a.rect.top - b.rect.top : a.rect.left - b.rect.left
      );
    }

    getVisibleStripCardRectsRef = getVisibleStripCardRects;

    function openSlotWork(slot) {
      if (slot === null || slot === undefined) return;
      const now = performance.now();
      if (now - lastOpenedAt < 180) return;
      const work = sortedWorks[wrapIdx(slot)];
      if (!work) return;
      lastOpenedAt = now;
      const sourceRect = getSlotScreenRect(slot, work.no);
      if (openWorkByNoRef) {
        openWorkByNoRef(work.no, { sourceRect, sourceSlot: slot });
      } else {
        window.location.hash = `#work-${formatNo(work.no)}`;
      }
    }

    // Active title scramble decode effect (0.4s left-to-right; hover re-scrambles)
    let activeTitleKey = "none";
    let currentTitleText = "";

    function setDecodedTitle(nextText) {
      if (!activeTitleEl) return;
      currentTitleText = nextText;
      if (!nextText) {
        cancelScramble(activeTitleEl);
        activeTitleEl.textContent = "";
        return;
      }
      scrambleElement(activeTitleEl, nextText);
    }

    function updateActiveTitle(slot) {
      const key = slot === null ? "none" : String(wrapIdx(slot));
      if (key === activeTitleKey) return;
      activeTitleKey = key;
      if (slot === null) {
        setDecodedTitle("");
        if (activeTitleEl) {
          activeTitleEl.disabled = true;
          activeTitleEl.classList.remove("is-clickable");
          delete activeTitleEl.dataset.workNo;
          activeTitleEl.removeAttribute("aria-label");
        }
        return;
      }
      const work = sortedWorks[+key];
      const label = work ? (work.titleEn || work.title || "").toUpperCase() : "";
      setDecodedTitle(label);
      if (activeTitleEl && work) {
        activeTitleEl.disabled = false;
        activeTitleEl.classList.add("is-clickable");
        activeTitleEl.dataset.workNo = formatNo(work.no);
        activeTitleEl.setAttribute(
          "aria-label",
          `${work.title || work.titleEn} 작품 상세 보기`
        );
      }
    }

    if (activeTitleEl) {
      activeTitleEl.addEventListener("mouseenter", () => {
        if (!currentTitleText || activeTitleEl.disabled) return;
        scrambleElement(activeTitleEl, currentTitleText);
      });

      activeTitleEl.addEventListener("click", () => {
        const workNo = activeTitleEl.dataset.workNo;
        if (!workNo || isAnyOverlayOpen()) return;
        const sourceRect = getStripCardRect(workNo, hoveredSlot);
        if (openWorkByNoRef) {
          openWorkByNoRef(workNo, {
            sourceRect,
            sourceSlot: sourceRect ? sourceRect.slot : hoveredSlot,
          });
        } else {
          window.location.hash = `#work-${workNo}`;
        }
      });
    }

    // Per-work themed cursor templates (pure SVG + CSS, max 56px, exact center hotspot)
    const CURSOR_THEME_KEYS = [
      "play",
      "pin",
      "drop",
      "tag",
      "ink",
      "void",
      "aim",
      "bubble",
      "pixel",
      "frame",
      "zero",
    ];
    const CURSOR_THEMES = {
      zero: `
        <svg viewBox="0 0 56 56" aria-hidden="true">
          <g class="ct-zero-body">
            <ellipse cx="28" cy="28" rx="13.5" ry="16" fill="none" stroke="#3D6BFF" stroke-width="8"/>
            <circle cx="24" cy="17.5" r="2.1" fill="#FFFFFF"/>
            <circle cx="32" cy="17.5" r="2.1" fill="#FFFFFF"/>
            <circle cx="24.4" cy="17.9" r="1" fill="#0B0A0F"/>
            <circle cx="32.4" cy="17.9" r="1" fill="#0B0A0F"/>
          </g>
        </svg>
        <span class="ct-sub ct-sub-ko ct-zero-label">수수료 0</span>
        <span class="ct-sub ct-sub-ko ct-zero-pop">영입!</span>
      `,
      play: `
        <svg viewBox="0 0 56 56" aria-hidden="true">
          <g class="ct-play-wrap">
            <circle cx="28" cy="28" r="17" fill="#E03A94" stroke="rgba(255,255,255,0.28)" stroke-width="1"/>
            <polygon class="ct-play-tri" points="24,20.5 36.5,28 24,35.5" fill="#FFFFFF"/>
            <g class="ct-play-pause" fill="#FFFFFF">
              <rect x="22.5" y="20.5" width="4" height="15" rx="1"/>
              <rect x="29.5" y="20.5" width="4" height="15" rx="1"/>
            </g>
          </g>
        </svg>
        <span class="ct-sub ct-timecode">00:00</span>
      `,
      pin: `
        <svg viewBox="0 0 56 56" aria-hidden="true">
          <circle class="ct-pin-ripple" cx="28" cy="28" r="10" fill="none" stroke="#FFD633" stroke-width="1.6"/>
          <g class="ct-pin-body">
            <path d="M28 5C21.2 5 16 10.2 16 16.8C16 23.6 25.4 27.6 28 28.4C30.6 27.6 40 23.6 40 16.8C40 10.2 34.8 5 28 5Z" fill="#FFD633" stroke="#0B0A0F" stroke-width="1.2"/>
            <circle cx="28" cy="16.5" r="4.2" fill="#0B0A0F"/>
          </g>
        </svg>
        <span class="ct-sub ct-sub-ko ct-pin-label">현재 위치</span>
      `,
      drop: `
        <svg viewBox="0 0 56 56" aria-hidden="true">
          <g class="ct-drop-shape">
            <path d="M28 8C28 8 15 23.4 15 32.8C15 40 20.8 45.5 28 45.5C35.2 45.5 41 40 41 32.8C41 23.4 28 8 28 8Z" fill="#DF262B" stroke="rgba(255,255,255,0.22)" stroke-width="1"/>
            <path d="M22.5 29.5C21.3 33.4 22.8 37.5 25.8 39" fill="none" stroke="rgba(255,255,255,0.52)" stroke-width="1.8" stroke-linecap="round"/>
          </g>
        </svg>
      `,
      tag: `
        <span class="ct-tag-pill">
          <span class="ct-tag-hole"></span>
          <span>담기 +1</span>
        </span>
        <span class="ct-sub ct-tag-plus">+1</span>
      `,
      ink: `
        <svg viewBox="0 0 56 56" aria-hidden="true">
          <defs>
            <filter id="ct-ink-filter" x="-25%" y="-25%" width="150%" height="150%">
              <feTurbulence type="fractalNoise" baseFrequency="0.075" numOctaves="2" seed="7" result="noise"/>
              <feDisplacementMap in="SourceGraphic" in2="noise" scale="4.2" xChannelSelector="R" yChannelSelector="G"/>
            </filter>
          </defs>
          <g class="ct-ink-blot" filter="url(#ct-ink-filter)">
            <circle cx="28" cy="28" r="14.5" fill="#17161E" stroke="rgba(243,243,241,0.44)" stroke-width="1.2"/>
            <circle cx="25" cy="25" r="7" fill="#0B0A0F"/>
          </g>
          <ellipse class="ct-petal ct-petal-1" cx="28" cy="28" rx="4.6" ry="2.6" fill="#F4A7B9"/>
          <ellipse class="ct-petal ct-petal-2" cx="28" cy="28" rx="4.4" ry="2.5" fill="#F7C1CE"/>
          <ellipse class="ct-petal ct-petal-3" cx="28" cy="28" rx="4.2" ry="2.4" fill="#F4A7B9"/>
        </svg>
      `,
      void: `
        <span class="ct-void-wrap">
          <span class="ct-void-swirl"></span>
          <span class="ct-void-core"></span>
        </span>
      `,
      aim: `
        <svg viewBox="0 0 56 56" aria-hidden="true">
          <circle cx="28" cy="28" r="1.8" fill="#44D62C"/>
          <line class="ct-aim-top" x1="28" y1="6" x2="28" y2="19" stroke="#44D62C" stroke-width="1.6" stroke-linecap="square"/>
          <line class="ct-aim-bottom" x1="28" y1="37" x2="28" y2="50" stroke="#44D62C" stroke-width="1.6" stroke-linecap="square"/>
          <line class="ct-aim-left" x1="6" y1="28" x2="19" y2="28" stroke="#44D62C" stroke-width="1.6" stroke-linecap="square"/>
          <line class="ct-aim-right" x1="37" y1="28" x2="50" y2="28" stroke="#44D62C" stroke-width="1.6" stroke-linecap="square"/>
          <g class="ct-aim-x" stroke="#44D62C" stroke-width="2.2" stroke-linecap="square">
            <line x1="20" y1="20" x2="36" y2="36"/>
            <line x1="36" y1="20" x2="20" y2="36"/>
          </g>
        </svg>
        <span class="ct-sub ct-aim-label">PRESS ▶</span>
      `,
      bubble: `
        <svg viewBox="0 0 56 56" aria-hidden="true">
          <g class="ct-bubble-wrap">
            <path d="M28 9C17.2 9 9.5 16.1 9.5 25.2C9.5 30.2 12 34.7 16 37.6L13.5 45.5L21.9 41.3C23.8 41.8 25.9 42.1 28 42.1C38.8 42.1 46.5 35 46.5 25.2C46.5 16.1 38.8 9 28 9Z" fill="#3AA4EC" stroke="rgba(255,255,255,0.28)" stroke-width="1"/>
            <text class="ct-bubble-q" x="28" y="31.5" text-anchor="middle" fill="#FFFFFF" font-family="Inter, sans-serif" font-size="19" font-weight="700">?</text>
            <text class="ct-bubble-bang" x="28" y="31.5" text-anchor="middle" fill="#FFFFFF" font-family="Inter, sans-serif" font-size="19" font-weight="800">!</text>
          </g>
        </svg>
      `,
      pixel: `
        <svg class="ct-pixel-svg" viewBox="0 0 24 24" shape-rendering="crispEdges" aria-hidden="true">
          <path d="M9 5h1v1h1v1h1v1h1v1h1v1h1v1h1v1h-3v2h-1v2h-1v-2h-1v-2H8V5h1z" fill="#0B0A0F"/>
          <rect x="9" y="6" width="1" height="9" fill="#FFFFFF"/>
          <rect x="10" y="7" width="1" height="7" fill="#FFFFFF"/>
          <rect x="11" y="8" width="1" height="5" fill="#FFFFFF"/>
          <rect x="12" y="9" width="1" height="3" fill="#FFFFFF"/>
          <rect x="13" y="10" width="1" height="2" fill="#FFFFFF"/>
          <rect x="11" y="13" width="1" height="2" fill="#FFFFFF"/>
          <rect x="15" y="13" width="5" height="5" fill="#6BD91C"/>
          <rect x="16" y="12" width="3" height="1" fill="#6BD91C"/>
          <rect x="16" y="18" width="3" height="1" fill="#6BD91C"/>
          <rect x="17" y="19" width="1" height="2" fill="#6BD91C"/>
          <rect x="17" y="15" width="1" height="1" fill="#0B0A0F"/>
        </svg>
        <span class="ct-sub ct-pixel-points">+250P</span>
      `,
      frame: `
        <svg viewBox="0 0 56 56" aria-hidden="true">
          <path class="ct-f-tl" d="M12 22V12H22" fill="none" stroke="#F3F3F1" stroke-width="1.8" stroke-linecap="square"/>
          <path class="ct-f-tr" d="M34 12H44V22" fill="none" stroke="#F3F3F1" stroke-width="1.8" stroke-linecap="square"/>
          <path class="ct-f-bl" d="M12 34V44H22" fill="none" stroke="#F3F3F1" stroke-width="1.8" stroke-linecap="square"/>
          <path class="ct-f-br" d="M34 44H44V34" fill="none" stroke="#F3F3F1" stroke-width="1.8" stroke-linecap="square"/>
        </svg>
        <span class="ct-sub ct-sub-ko ct-frame-label">전시 보기</span>
      `,
    };

    const hoverNoneQuery = window.matchMedia("(hover: none)");
    const canUseThemedCursor = () =>
      !prefersReducedMotion() && !hoverNoneQuery.matches && !isCoarse;

    // Reusable per-work themed cursor + viewfinder tag state
    let cursorVisible = false;
    let cursorX = 0;
    let cursorY = 0;
    let cursorWorkKey = "";
    let cursorThemeKey = "";
    let currentCanvasCursor = "";
    let playTimecodeTimer = null;
    let cursorClickTimer = null;

    function stopPlayTimecode() {
      if (playTimecodeTimer) {
        window.clearInterval(playTimecodeTimer);
        playTimecodeTimer = null;
      }
    }

    function startPlayTimecode() {
      stopPlayTimecode();
      if (!cursorThemeEl) return;
      const tcEl = cursorThemeEl.querySelector(".ct-timecode");
      if (!tcEl) return;
      let sec = 0;
      tcEl.textContent = "00:00";
      playTimecodeTimer = window.setInterval(() => {
        sec += 1;
        tcEl.textContent = `00:0${sec}`;
        if (sec >= 4) {
          stopPlayTimecode();
        }
      }, 80);
    }

    function clearCursorClick() {
      if (cursorClickTimer) {
        window.clearTimeout(cursorClickTimer);
        cursorClickTimer = null;
      }
      if (cursorEl) {
        cursorEl.classList.remove("is-click");
      }
    }

    function triggerCursorClick() {
      if (!cursorEl || !cursorThemeKey || !canUseThemedCursor()) return;
      clearCursorClick();
      void cursorEl.offsetWidth;
      cursorEl.classList.add("is-click");
      const dur = cursorThemeKey === "aim" ? 210 : 350;
      cursorClickTimer = window.setTimeout(() => {
        if (cursorEl) cursorEl.classList.remove("is-click");
        cursorClickTimer = null;
      }, dur);
    }

    function applyCursorTheme(nextKey) {
      if (!cursorEl || !cursorThemeEl) return;
      if (!nextKey || !canUseThemedCursor() || !CURSOR_THEMES[nextKey]) {
        if (cursorThemeKey) {
          stopPlayTimecode();
          clearCursorClick();
          CURSOR_THEME_KEYS.forEach((k) =>
            cursorEl.classList.remove(`is-theme-${k}`)
          );
          cursorThemeEl.innerHTML = "";
          cursorThemeKey = "";
        }
        return;
      }

      stopPlayTimecode();
      clearCursorClick();
      CURSOR_THEME_KEYS.forEach((k) =>
        cursorEl.classList.remove(`is-theme-${k}`)
      );
      cursorThemeEl.innerHTML = CURSOR_THEMES[nextKey];
      void cursorThemeEl.offsetWidth;
      cursorEl.classList.add(`is-theme-${nextKey}`);
      cursorThemeKey = nextKey;

      if (nextKey === "play") {
        startPlayTimecode();
      }
    }

    function setCanvasCursor(nextCursor) {
      if (nextCursor === currentCanvasCursor) return;
      currentCanvasCursor = nextCursor;
      canvas.style.cursor = nextCursor;
    }

    function resolvePointerUnderCursor(clientX, clientY) {
      const rect = stage.getBoundingClientRect();
      const px = clientX - rect.left;
      const py = clientY - rect.top;
      const topEl = document.elementFromPoint(clientX, clientY);
      const onCanvas = topEl === canvas;
      const slot = onCanvas ? hitTestSlot(px, py, currentBendAmt) : null;
      return { px, py, onCanvas, slot };
    }

    function syncHoverTag(slot) {
      if (slot === null) {
        cursorWorkKey = "";
        applyCursorTheme("");
        return;
      }
      const hoveredWork = sortedWorks[wrapIdx(slot)];
      const workNo = hoveredWork ? formatNo(hoveredWork.no) : "";
      if (workNo && workNo !== cursorWorkKey) {
        cursorWorkKey = workNo;
        if (cursorNoEl) cursorNoEl.textContent = workNo;
        if (cursorDotEl && hoveredWork.cardBg) {
          cursorDotEl.style.setProperty("--cursor-accent", hoveredWork.cardBg);
        }
        applyCursorTheme(hoveredWork.cursor || "");
      } else if (workNo && hoveredWork && canUseThemedCursor() && !cursorThemeKey) {
        applyCursorTheme(hoveredWork.cursor || "");
      } else if (!canUseThemedCursor() && cursorThemeKey) {
        applyCursorTheme("");
      }
    }

    // Pointer / Drag / Click on Canvas
    canvas.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 || isAnyOverlayOpen()) return;
      const rect = stage.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      const isMouse = e.pointerType === "mouse";

      if (isMouse) {
        pointer = { clientX: e.clientX, clientY: e.clientY };
        isCoarse = false;
      } else {
        isCoarse = true;
        pointer = null;
      }

      isPointerDown = true;
      isDragging = false;
      activePointerId = e.pointerId;
      downX = e.clientX;
      downY = e.clientY;
      lastPtrX = e.clientX;
      lastPtrY = e.clientY;
      lastPtrTime = performance.now();
      dragVel = 0;

      const hit = hitTestSlot(px, py, currentBendAmt);
      if (isMouse) {
        hoveredSlot = hit;
        syncHoverTag(hoveredSlot);
        updateActiveTitle(hoveredSlot);
        if (hit !== null) {
          triggerCursorClick();
        }
      }
      downSlot = hit !== null ? hit : isMouse ? hoveredSlot : null;

      try {
        canvas.setPointerCapture(e.pointerId);
      } catch {
        // Ignore capture errors
      }
    });

    window.addEventListener("pointermove", (e) => {
      if (e.pointerType === "mouse") {
        pointer = { clientX: e.clientX, clientY: e.clientY };
        isCoarse = false;
      }
      if (isAnyOverlayOpen()) return;

      if (!isPointerDown || e.pointerId !== activePointerId) return;

      const totalMove = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (!isDragging) {
        if (totalMove < DRAG_THRESHOLD_PX) return;
        isDragging = true;
        clearCursorClick();
        vel = 0;
        lastPtrX = e.clientX;
        lastPtrY = e.clientY;
        lastPtrTime = performance.now();
        setCanvasCursor("grabbing");
        return;
      }

      const now = performance.now();
      const dtMs = Math.max(8, now - lastPtrTime);
      lastPtrTime = now;

      const dx = e.clientX - lastPtrX;
      const dy = e.pointerType !== "mouse" || isVert ? e.clientY - lastPtrY : 0;
      lastPtrX = e.clientX;
      lastPtrY = e.clientY;

      const delta = isVert
        ? Math.abs(dy) >= Math.abs(dx)
          ? dy
          : dx
        : Math.abs(dx) >= Math.abs(dy)
          ? dx
          : dy;

      targetPos -= delta;
      dragVel = dragVel * 0.6 + ((-delta / dtMs) * 1000) * 0.4;
    });

    const endDrag = (e) => {
      if (!isPointerDown || e.pointerId !== activePointerId) return;

      const wasDragging = isDragging;
      const savedDownSlot = downSlot;
      isPointerDown = false;
      isDragging = false;
      activePointerId = null;
      downSlot = null;
      setCanvasCursor("");

      try {
        if (canvas.hasPointerCapture(e.pointerId)) {
          canvas.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore release errors
      }

      if (wasDragging) {
        lastDragEndAt = performance.now();
        vel =
          lastDragEndAt - lastPtrTime < 90
            ? Math.max(-5000, Math.min(5000, dragVel))
            : 0;
        return;
      }

      if (e.type === "pointerup" && !isAnyOverlayOpen()) {
        const rect = stage.getBoundingClientRect();
        const hit = hitTestSlot(
          e.clientX - rect.left,
          e.clientY - rect.top,
          currentBendAmt
        );
        const slotToOpen =
          e.pointerType === "mouse"
            ? hit !== null
              ? hit
              : hoveredSlot
            : hit !== null
              ? hit
              : savedDownSlot;
        if (slotToOpen !== null) {
          hoveredSlot = slotToOpen;
          syncHoverTag(slotToOpen);
          updateActiveTitle(slotToOpen);
          vel = 0;
          openSlotWork(slotToOpen);
        }
      }
    };

    window.addEventListener("pointerup", endDrag);
    window.addEventListener("pointercancel", endDrag);

    // Fallback click handler for environments dispatching synthetic clicks
    canvas.addEventListener("click", (e) => {
      if (isAnyOverlayOpen() || isDragging) return;
      const now = performance.now();
      if (now - lastOpenedAt < 250 || now - lastDragEndAt < 250) return;
      const rect = stage.getBoundingClientRect();
      const hit = hitTestSlot(
        e.clientX - rect.left,
        e.clientY - rect.top,
        currentBendAmt
      );
      const slotToOpen = hit !== null ? hit : hoveredSlot;
      if (slotToOpen !== null) {
        hoveredSlot = slotToOpen;
        syncHoverTag(slotToOpen);
        updateActiveTitle(slotToOpen);
        openSlotWork(slotToOpen);
      }
    });

    document.documentElement.addEventListener("mouseleave", () => {
      pointer = null;
    });

    // Mouse Wheel (vertical or horizontal) drives the infinite strip!
    window.addEventListener(
      "wheel",
      (e) => {
        if (isAnyOverlayOpen()) return;
        e.preventDefault();
        const primary =
          Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
        const scaled = primary * (e.deltaMode === 1 ? 32 : 1) * 4.8;
        vel = Math.max(-6000, Math.min(6000, vel + scaled));
      },
      { passive: false }
    );

    // Keyboard Arrow + Enter/Space Navigation on Strip
    window.addEventListener("keydown", (e) => {
      if (isAnyOverlayOpen()) return;
      const tag = e.target && e.target.tagName;
      if (tag && /INPUT|TEXTAREA|SELECT/.test(tag)) return;

      if ((e.key === "Enter" || e.key === " ") && e.target === canvas) {
        e.preventDefault();
        const targetSlot =
          hoveredSlot !== null ? hoveredSlot : Math.round(pos / getStride());
        openSlotWork(targetSlot);
        return;
      }

      if (
        !["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp"].includes(e.key)
      ) {
        return;
      }
      e.preventDefault();
      const dir =
        e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1;
      vel = Math.max(-5000, Math.min(5000, vel + dir * 1350));
    });

    // Desktop Horizontal Progress Scrubber
    if (progressEl) {
      let progDragging = false;
      const seekFromClientX = (clientX) => {
        const rect = progressEl.getBoundingClientRect();
        const frac = Math.max(
          0,
          Math.min(0.9999, (clientX - rect.left) / Math.max(1, rect.width))
        );
        seekToFraction(frac);
      };

      progressEl.addEventListener("pointerdown", (e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        progDragging = true;
        progressEl.classList.add("is-dragging");
        try {
          progressEl.setPointerCapture(e.pointerId);
        } catch {
          // Ignore
        }
        seekFromClientX(e.clientX);
      });

      progressEl.addEventListener("pointermove", (e) => {
        if (progDragging) seekFromClientX(e.clientX);
      });

      const endProgDrag = () => {
        if (!progDragging) return;
        progDragging = false;
        progressEl.classList.remove("is-dragging");
        seekToFraction(null);
      };

      progressEl.addEventListener("pointerup", endProgDrag);
      progressEl.addEventListener("pointercancel", endProgDrag);

      progressEl.addEventListener("keydown", (e) => {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        e.preventDefault();
        const cycle = getStride() * itemCount;
        const curFrac = cycle > 0 ? ((pos % cycle) + cycle) % cycle / cycle : 0;
        const nextFrac =
          (curFrac + (e.key === "ArrowRight" ? 0.08 : -0.08) + 1) % 1;
        seekToFraction(nextFrac);
        seekToFraction(null);
      });
    }

    // Mobile Vertical Scrubber
    if (vscrubHit && vscrubEl) {
      let vDragging = false;
      const seekFromClientY = (clientY) => {
        const rect = vscrubEl.getBoundingClientRect();
        const frac = Math.max(
          0,
          Math.min(0.9999, (clientY - rect.top) / Math.max(1, rect.height))
        );
        seekToFraction(frac);
      };

      vscrubHit.addEventListener("pointerdown", (e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        e.stopPropagation();
        vDragging = true;
        vscrubEl.classList.add("is-dragging");
        try {
          vscrubHit.setPointerCapture(e.pointerId);
        } catch {
          // Ignore
        }
        seekFromClientY(e.clientY);
      });

      vscrubHit.addEventListener("pointermove", (e) => {
        if (vDragging) seekFromClientY(e.clientY);
      });

      const endVDrag = () => {
        if (!vDragging) return;
        vDragging = false;
        vscrubEl.classList.remove("is-dragging");
        seekToFraction(null);
      };

      vscrubHit.addEventListener("pointerup", endVDrag);
      vscrubHit.addEventListener("pointercancel", endVDrag);
    }

    // Animation Loop
    let lastFrameMs = performance.now();

    function renderFrame(now) {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameMs) / 1000));
      lastFrameMs = now;

      const reduced = prefersReducedMotion();
      const introSec = reduced
        ? 99
        : introStarted
          ? (now - introStartMs) / 1000
          : 0;
      const timeSec = now / 1000;
      const f60 = dt * 60;

      const stride = getStride();
      const distToSnap = () =>
        Math.abs(pos - Math.round(pos / stride) * stride) / stride;

      const driftBase =
        reduced || !introStarted || isAnyOverlayOpen()
          ? 0
          : DRIFT_SPEED * smoothstep(1.55, 2.55, introSec);

      // Smooth 0.4s deceleration to full stop when hovering a card (and 0.4s resume on leave)
      const isHoveringCard = hoveredSlot !== null && !isCoarse && !isDragging;
      if (isHoveringCard) {
        driftStopT = Math.min(1, driftStopT + dt / 0.4);
      } else {
        driftStopT = Math.max(0, driftStopT - dt / 0.4);
      }
      driftBlend = 1 - smoothstep(0, 1, driftStopT);

      const activeDrift = isCoarse
        ? driftBase * 2.2 * (0.14 + 0.86 * smoothstep(0, 0.32, distToSnap()))
        : driftBase * driftBlend;

      if (!isDragging && !isSeeking) {
        vel *= 0.5 ** (dt / 0.5);
        if (Math.abs(vel) < 1) vel = 0;
        targetPos += (activeDrift + vel) * dt;
      }

      pos += (targetPos - pos) * (1 - (isDragging || isSeeking ? 0.55 : 0.35) ** f60);

      const speed = (pos - prevPos) / dt;
      const normSpeed = Math.min(1, Math.abs(speed) / 2600);
      prevPos = pos;

      shrinkAmt +=
        (normSpeed - shrinkAmt) * (normSpeed > shrinkAmt ? 0.25 : 0.06) * f60;
      wobVel += (normSpeed - wobVel) * 0.12 * f60;
      {
        const signedNorm = Math.max(-1, Math.min(1, speed / 2400));
        const rising = Math.abs(signedNorm) > Math.abs(velFx);
        velFx += (signedNorm - velFx) * (rising ? 0.2 : 0.07) * f60;
        if (Math.abs(velFx) < 0.004) velFx = 0;
      }

      const bendAmt = 1;
      currentBendAmt = bendAmt;
      currentTimeSec = reduced ? 12 : timeSec;

      // Re-evaluate card under cursor EVERY frame even when mouse is completely stationary
      let pointerState = null;
      let nextHover = null;
      if (introStarted && introSec > 0.6 && !isAnyOverlayOpen()) {
        if (isCoarse) {
          nextHover = distToSnap() < 0.34 ? Math.round(pos / stride) : null;
        } else if (!isDragging && pointer) {
          pointerState = resolvePointerUnderCursor(
            pointer.clientX,
            pointer.clientY
          );
          nextHover = pointerState.slot;
        }
      }

      if (nextHover !== null && nextHover !== hoveredSlot) {
        hoverSeed = Math.random() * 100;
        hoverT = 0;
      }
      hoveredSlot = nextHover;
      hoverT =
        nextHover === null
          ? Math.max(0, hoverT - dt / 0.25)
          : Math.min(1, hoverT + dt / 0.45);

      if (introStarted && introSec > 0.6 && (nextHover !== null || !isCoarse)) {
        updateActiveTitle(nextHover);
      }

      // Reactive ambient color tint
      const targetTint =
        nextHover === null ? null : sortedWorks[wrapIdx(nextHover)]?.tint;
      tintAmt += ((targetTint ? 1 : 0) - tintAmt) * 0.04 * f60;
      if (targetTint) {
        for (let i = 0; i < 3; i += 1) {
          tint[i] += (targetTint[i] - tint[i]) * 0.08 * f60;
        }
      }

      // Per-work themed cursor + floating [NO] VIEW ↗ tag (always synced to hoveredSlot)
      const showCursor =
        !isCoarse &&
        !isAnyOverlayOpen() &&
        nextHover !== null &&
        !isDragging &&
        !!pointerState &&
        pointerState.onCanvas;

      syncHoverTag(showCursor ? nextHover : null);

      if (showCursor !== cursorVisible) {
        cursorVisible = showCursor;
        if (cursorEl) {
          cursorEl.setAttribute("data-show", showCursor ? "1" : "0");
        }
        if (showCursor && pointerState) {
          cursorX = pointerState.px;
          cursorY = pointerState.py;
        }
      }

      if (!isDragging) {
        const desiredCursor = cursorVisible
          ? canUseThemedCursor()
            ? "none"
            : "pointer"
          : !isCoarse &&
              pointerState &&
              pointerState.onCanvas &&
              isInStripBand(pointerState.px, pointerState.py)
            ? "grab"
            : "";
        setCanvasCursor(desiredCursor);
      }

      if (pointerState && cursorEl) {
        const lerp = reduced ? 1 : 0.25;
        cursorX += (pointerState.px - cursorX) * lerp;
        cursorY += (pointerState.py - cursorY) * lerp;
        cursorEl.classList.toggle("is-flip-left", cursorX > W - 165);
        cursorEl.style.transform = `translate3d(${cursorX.toFixed(1)}px, ${cursorY.toFixed(1)}px, 0)`;
      }

      // Sync background mood color (--mood) with the work centered on the strip
      if (!isDetailOpen && !isDetailTransitioning && currentViewMode === "strip") {
        const centerSlot = Math.round(pos / stride);
        const centerWork = sortedWorks[wrapIdx(centerSlot)];
        if (centerWork?.cardBg) {
          setMoodColor(centerWork.cardBg);
        }
      }

      // Sync progress scrubbers
      const cycle = stride * itemCount;
      const frac = cycle > 0 ? (((pos % cycle) + cycle) % cycle) / cycle : 0;

      if (!isVert && progressEl && progressThumb) {
        const trackW = Math.max(1, progressEl.clientWidth - 2);
        progressThumb.style.transform = `translateX(${(frac * trackW).toFixed(1)}px)`;
        if (progressFill) {
          progressFill.style.transform = `scaleX(${frac.toFixed(4)})`;
        }
        progressEl.setAttribute("aria-valuenow", String(Math.round(frac * 100)));
      }
      if (isVert && vscrubThumb) {
        vscrubThumb.style.transform = `translateY(${(frac * 159).toFixed(1)}px)`;
      }

      // 카드 영상: 영상 작품 카드는 화면에 보이는 동안 무음 루프 재생 (모바일은 가운데 카드만)
      {
        const wantPlay = new Set();
        if (
          !reduced &&
          !document.hidden &&
          !isAnyOverlayOpen() &&
          introSec >= 1.55 &&
          atlasReady &&
          currentViewMode === "strip"
        ) {
          if (isCoarse) {
            const wi = wrapIdx(Math.round(pos / stride));
            if (workHasCardVideo(wi)) wantPlay.add(wi);
          } else {
            const span = isVert ? H : W;
            const kMin = Math.floor((0 - a0 + pos) / stride + 0.5) - 1;
            const kMax = Math.floor((span - a0 + pos) / stride + 0.5) + 1;
            for (let k = kMin; k <= kMax; k += 1) {
              const wi = wrapIdx(k);
              if (workHasCardVideo(wi)) wantPlay.add(wi);
            }
          }
        }
        syncCardVideos(wantPlay);
        uploadCardVideoFrames(wantPlay);
      }

      // WebGL draw
      if (gl && W > 0 && H > 0) {
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, atlasTex);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, previewTex);
        gl.activeTexture(gl.TEXTURE0);
        gl.uniform2f(U.uRes, W, H);
        gl.uniform1f(U.uDpr, dpr);
        gl.uniform1i(U.uAtlas, 0);
        gl.uniform2f(U.uGrid, gridCols, gridRows);
        gl.uniform1f(U.uN, itemCount);
        gl.uniform1f(U.uOffset, pos);
        gl.uniform1f(U.uS, cardSize);
        gl.uniform1f(U.uGap, gap);
        gl.uniform1f(U.uLabH, labH);
        gl.uniform1f(U.uRad, 6);
        gl.uniform1f(U.uVert, isVert ? 1 : 0);
        gl.uniform1f(U.uA0, a0);
        gl.uniform1f(U.uC0, c0);
        gl.uniform1f(U.uLo, lo);
        gl.uniform1f(U.uHi, hi);
        gl.uniform1f(U.uStride, stride);
        gl.uniform4f(U.uFade, fade[0], fade[1], fade[2], fade[3]);
        gl.uniform1f(U.uShrink, reduced ? 0 : shrinkAmt);
        gl.uniform1f(U.uTime, reduced ? 12 : timeSec);
        gl.uniform1f(U.uIntro, reduced ? 99 : introSec);
        gl.uniform1f(U.uWob, reduced ? 0 : 1.5 + 8.5 * wobVel);
        gl.uniform1f(U.uE0, bend.e0);
        gl.uniform1f(U.uMag, bend.mag);
        gl.uniform1f(U.uLift, bend.lift * cardSize);
        gl.uniform1f(U.uVMag, bend.vmag);
        gl.uniform1f(U.uBendAmt, bendAmt);
        gl.uniform3f(U.uCube, 0.95, 0.95, 0.94);
        gl.uniform3f(U.uLabel, 0.88, 0.88, 0.86);
        gl.uniform3fv(U.uTint, tint);
        gl.uniform1f(U.uTintAmt, tintAmt);
        gl.uniform1f(U.uHover, nextHover === null ? -1e4 : nextHover);
        gl.uniform1f(U.uHoverT, hoverT);
        gl.uniform1f(U.uSeed, hoverSeed);
        gl.uniform1i(U.uPreviewTex, 1);
        gl.uniform1f(
          U.uPreviewSlot,
          previewTexHasFrame && previewMix > 0.001 ? previewTexSlot : -1e4
        );
        gl.uniform1f(U.uPreviewMix, previewTexHasFrame ? previewMix : 0);
        gl.uniform1f(U.uPreviewAspect, previewTexAspect);
        gl.uniform1f(U.uVel, reduced ? 0 : velFx);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }

      window.requestAnimationFrame(renderFrame);
    }

    // Boot sequence: draw backdrop/labels upfront so 2.2s intro deadline enters immediately even if slow
    measureStage();
    sortedWorks.forEach((work, idx) => {
      const cx = (idx % gridCols) * 512;
      const ry = Math.floor(idx / gridCols) * ATLAS_CELL_H + ATLAS_LABEL_H;
      paintCardBackdrop(cx, ry, work);
    });
    drawAtlasLabels();
    uploadAtlas();
    atlasReady = true;
    window.requestAnimationFrame(renderFrame);

    const resizeObserver = new ResizeObserver(() => measureStage());
    resizeObserver.observe(stage);

    introCtrl.onExit(({ skipped }) => {
      // Desktop: start with [01] as the first fully visible card (not the last work)
      if (!isVert && pos === 0 && targetPos === 0) {
        pos = getStride();
        targetPos = pos;
        prevPos = pos;
      }
      introStarted = true;
      introStartMs =
        skipped || prefersReducedMotion()
          ? performance.now() - 99000
          : performance.now();
    });

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        measureStage();
        drawAtlasLabels();
        uploadAtlas();
      });
    }

    loadAtlasCovers((loaded, total) => introCtrl.setProgress(loaded, total)).then(
      () => {
        measureStage();
        drawAtlasLabels();
        uploadAtlas();
        introCtrl.finish();
      }
    );
  }

  // 5. #work 인덱스 패널 데스크톱 hover 미리보기 (rAF + lerp 0.15)
  function initWorkHoverPreview() {
    if (!workListEl || !workPreviewEl || !workPreviewImg) return;

    const hoverMedia = window.matchMedia("(hover: hover)");
    const LERP = 0.15;
    const PREVIEW_W = 360;
    const PREVIEW_H = 270;
    const OFFSET_X = 24;
    const OFFSET_Y = -PREVIEW_H / 2;

    let isVisible = false;
    let rafId = null;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let currentSrc = "";

    function calcTargetPosition(clientX, clientY) {
      const margin = 16;
      let x = clientX + OFFSET_X;
      let y = clientY + OFFSET_Y;

      if (x + PREVIEW_W + margin > window.innerWidth) {
        x = clientX - PREVIEW_W - OFFSET_X;
      }

      x = Math.max(margin, Math.min(x, window.innerWidth - PREVIEW_W - margin));
      y = Math.max(margin, Math.min(y, window.innerHeight - PREVIEW_H - margin));
      return { x, y };
    }

    function applyTransform(x, y) {
      workPreviewEl.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
    }

    function tick() {
      currentX += (targetX - currentX) * LERP;
      currentY += (targetY - currentY) * LERP;
      applyTransform(currentX, currentY);

      if (isVisible) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    }

    const workPreviewFrame = workPreviewEl.querySelector(".work-preview-frame");

    function showPreview(src, alt, cardBg, clientX, clientY) {
      if (!src) {
        hidePreview();
        return;
      }

      if (workPreviewFrame && cardBg) {
        workPreviewFrame.style.setProperty("--card-bg", cardBg);
      }

      if (currentSrc !== src) {
        currentSrc = src;
        loadCachedImage(src);
        workPreviewImg.src = src;
      }
      if (alt) {
        workPreviewImg.alt = alt;
      }

      const pos = calcTargetPosition(clientX, clientY);
      targetX = pos.x;
      targetY = pos.y;

      if (!isVisible) {
        currentX = targetX;
        currentY = targetY;
        applyTransform(currentX, currentY);
        isVisible = true;
        workPreviewEl.classList.add("is-visible");
        if (rafId === null) {
          rafId = window.requestAnimationFrame(tick);
        }
      }
    }

    function hidePreview() {
      if (!isVisible) return;
      isVisible = false;
      workPreviewEl.classList.remove("is-visible");
    }

    workListEl.addEventListener("pointerover", (event) => {
      if (!hoverMedia.matches || event.pointerType === "touch") return;
      const row = event.target.closest(".work-row");
      if (!row) return;
      showPreview(
        row.dataset.preview || "",
        row.dataset.previewAlt || "",
        row.dataset.cardBg || "",
        event.clientX,
        event.clientY
      );
    });

    workListEl.addEventListener("pointermove", (event) => {
      if (!hoverMedia.matches || event.pointerType === "touch") return;
      const row = event.target.closest(".work-row");
      if (!row) {
        hidePreview();
        return;
      }
      const src = row.dataset.preview || "";
      const alt = row.dataset.previewAlt || "";
      const cardBg = row.dataset.cardBg || "";
      if (!src) {
        hidePreview();
        return;
      }
      if (!isVisible) {
        showPreview(src, alt, cardBg, event.clientX, event.clientY);
        return;
      }
      if (workPreviewFrame && cardBg) {
        workPreviewFrame.style.setProperty("--card-bg", cardBg);
      }
      if (currentSrc !== src) {
        currentSrc = src;
        loadCachedImage(src);
        workPreviewImg.src = src;
      }
      if (alt) {
        workPreviewImg.alt = alt;
      }
      const pos = calcTargetPosition(event.clientX, event.clientY);
      targetX = pos.x;
      targetY = pos.y;
    });

    workListEl.addEventListener("pointerleave", hidePreview);
    if (workPanel) {
      workPanel.addEventListener("scroll", hidePreview, { passive: true });
    }
    window.addEventListener("hashchange", hidePreview);
  }

  // 6. 메뉴 오버레이 열기 / 닫기 + 접근성 포커스 트랩
  function initMenuOverlay() {
    if (!menuToggle || !menuOverlay) return;

    function getFocusableInMenu() {
      return Array.from(
        menuOverlay.querySelectorAll(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      );
    }

    function openMenu() {
      if (isMenuOpen) return;
      isMenuOpen = true;

      menuOverlay.removeAttribute("inert");
      menuOverlay.setAttribute("aria-hidden", "false");
      menuOverlay.classList.add("is-open");

      menuToggle.setAttribute("aria-expanded", "true");
      cancelScramble(menuToggle);
      menuToggle.textContent = "[ CLOSE ]";

      const firstLink = menuOverlay.querySelector("a[href]");
      if (firstLink) {
        firstLink.focus({ preventScroll: true });
      }
    }

    function closeMenu({ restoreFocus = true } = {}) {
      if (!isMenuOpen) return;
      isMenuOpen = false;

      menuOverlay.classList.remove("is-open");
      menuOverlay.setAttribute("aria-hidden", "true");
      menuOverlay.setAttribute("inert", "");

      menuToggle.setAttribute("aria-expanded", "false");
      cancelScramble(menuToggle);
      menuToggle.textContent = "[ MENU ]";

      if (restoreFocus) {
        menuToggle.focus({ preventScroll: true });
      }
    }

    closeMenuOverlayRef = closeMenu;

    menuToggle.addEventListener("click", () => {
      if (isMenuOpen) {
        closeMenu({ restoreFocus: true });
      } else {
        openMenu();
      }
    });

    if (headerLogo) {
      headerLogo.addEventListener("click", (event) => {
        event.preventDefault();
        if (isMenuOpen) closeMenu({ restoreFocus: false });
        if (window.location.hash) {
          window.location.hash = "";
        }
      });
    }

    menuOverlay.addEventListener("click", (event) => {
      const clickedLink = event.target.closest("a");
      if (!clickedLink) return;
      closeMenu({ restoreFocus: false });
    });

    document.addEventListener("keydown", (event) => {
      if (!isMenuOpen) return;

      if (event.key === "Escape") {
        event.preventDefault();
        closeMenu({ restoreFocus: true });
        return;
      }

      if (event.key === "Tab") {
        const focusables = [menuToggle, ...getFocusableInMenu()];
        if (focusables.length === 0) return;
        const firstEl = focusables[0];
        const lastEl = focusables[focusables.length - 1];

        if (event.shiftKey && document.activeElement === firstEl) {
          event.preventDefault();
          lastEl.focus();
        } else if (!event.shiftKey && document.activeElement === lastEl) {
          event.preventDefault();
          firstEl.focus();
        }
      }
    });
  }

  // 7. 패널(#work / #about / #contact) + 작품 상세(#work-01) 통합 해시 라우터
  function initRouterAndOverlays() {
    let lastFocusedEl = null;

    function updateActiveNav(key) {
      headerNavLinks.forEach((link) => {
        const href = (link.getAttribute("href") || "").replace(/^#/, "");
        link.classList.toggle("is-active", href === key);
      });
    }

    function revealElementsInside(container) {
      if (!container) return;
      const reveals = container.querySelectorAll(".reveal");
      const rules = container.querySelectorAll(".rule");
      window.requestAnimationFrame(() => {
        reveals.forEach((el) => el.classList.add("is-visible"));
        rules.forEach((el) => el.classList.add("is-visible"));
      });
    }

    function closePagePanels() {
      Object.values(pagePanels).forEach((panel) => {
        if (!panel) return;
        panel.classList.remove("is-open");
        panel.setAttribute("aria-hidden", "true");
        panel.setAttribute("inert", "");
      });
      activePanelKey = null;
      updateActiveNav(null);
    }

    function openPagePanel(key) {
      const panel = pagePanels[key];
      if (!panel) return;

      if (closeMenuOverlayRef) closeMenuOverlayRef({ restoreFocus: false });

      Object.entries(pagePanels).forEach(([k, p]) => {
        if (!p || k === key) return;
        p.classList.remove("is-open");
        p.setAttribute("aria-hidden", "true");
        p.setAttribute("inert", "");
      });

      activePanelKey = key;
      updateActiveNav(key);
      panel.scrollTop = 0;
      panel.removeAttribute("inert");
      panel.setAttribute("aria-hidden", "false");
      panel.classList.add("is-open");

      revealElementsInside(panel);

      const closeBtn = panel.querySelector("[data-close-panel]");
      if (closeBtn) closeBtn.focus({ preventScroll: true });
    }

    function getWorkFromHash(hash) {
      const match = /^#work-(\d+)$/i.exec((hash || "").trim());
      if (!match) return null;
      const targetNo = formatNo(match[1]);
      const index = sortedWorks.findIndex(
        (work) => formatNo(work.no) === targetNo
      );
      if (index === -1) return null;
      return { work: sortedWorks[index], index };
    }

    function getFocusableIn(container) {
      return Array.from(
        container.querySelectorAll(
          'a[href], button:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])'
        )
      ).filter((el) => !el.hidden && el.offsetParent !== null);
    }

    let detailVideoObserver = null;

    function cleanupDetailVideos() {
      if (detailVideoObserver) {
        detailVideoObserver.disconnect();
        detailVideoObserver = null;
      }
      if (detailVideoEl) {
        detailVideoEl.querySelectorAll("video").forEach((v) => {
          try {
            v.pause();
          } catch {
            // Ignore
          }
        });
      }
    }

    function renderDetailProcess(work) {
      if (!detailProcessEl) return;
      detailProcessEl.innerHTML = "";

      const rawItems = Array.isArray(work.process)
        ? work.process
        : work.process && typeof work.process === "object"
          ? [work.process]
          : [];

      const items = rawItems
        .map((entry) => {
          if (!entry || typeof entry !== "object") return null;
          const before =
            typeof entry.before === "string" ? entry.before.trim() : "";
          const after =
            typeof entry.after === "string" ? entry.after.trim() : "";
          const label =
            typeof entry.label === "string" ? entry.label.trim() : "";
          if (!before || !after) return null;
          return { before, after, label };
        })
        .filter(Boolean);

      if (items.length === 0) {
        detailProcessEl.hidden = true;
        return;
      }

      detailProcessEl.hidden = false;
      const workName = work.title || work.titleEn || `작품 ${formatNo(work.no)}`;
      const fragment = document.createDocumentFragment();

      items.forEach((item, idx) => {
        const beforeSrc = resolveAssetSrc(item.before);
        const afterSrc = resolveAssetSrc(item.after);
        loadCachedImage(beforeSrc);
        loadCachedImage(afterSrc);

        const figure = document.createElement("figure");
        figure.className = "detail-process-item";

        const head = document.createElement("figcaption");
        head.className = "detail-process-head";

        const tagEl = document.createElement("span");
        tagEl.className = "detail-process-tag label";
        tagEl.textContent = "[ PROCESS ]";
        head.appendChild(tagEl);

        if (item.label) {
          const labelEl = document.createElement("span");
          labelEl.className = "detail-process-label label";
          labelEl.textContent = item.label;
          head.appendChild(labelEl);
        }

        const stage = document.createElement("div");
        stage.className = "detail-process-stage";

        const media = document.createElement("div");
        media.className = "detail-process-media";

        const afterImg = document.createElement("img");
        afterImg.className = "detail-process-after";
        afterImg.src = afterSrc;
        afterImg.alt = item.label
          ? `${workName} — ${item.label} 비교 이미지`
          : `${workName} — 프로세스 ${idx + 1}번째 비교 이미지`;
        afterImg.loading = "lazy";
        afterImg.draggable = false;

        const beforeWrap = document.createElement("div");
        beforeWrap.className = "detail-process-before-wrap";
        beforeWrap.setAttribute("aria-hidden", "true");

        const beforeImg = document.createElement("img");
        beforeImg.className = "detail-process-before";
        beforeImg.src = beforeSrc;
        beforeImg.alt = "";
        beforeImg.loading = "lazy";
        beforeImg.draggable = false;
        beforeWrap.appendChild(beforeImg);

        const divider = document.createElement("div");
        divider.className = "detail-process-divider";
        divider.setAttribute("aria-hidden", "true");

        media.append(afterImg, beforeWrap, divider);

        const handle = document.createElement("button");
        handle.type = "button";
        handle.className = "detail-process-handle label";
        handle.setAttribute("role", "slider");
        handle.setAttribute(
          "aria-label",
          item.label
            ? `프로세스 비교 슬라이더 — ${item.label}`
            : `${workName} 프로세스 비교 슬라이더`
        );
        handle.setAttribute("aria-valuemin", "0");
        handle.setAttribute("aria-valuemax", "100");
        handle.textContent = "[ ◀ ▶ ]";

        stage.append(media, handle);
        figure.append(head, stage);

        let posPct = 50;
        let activePointerId = null;

        const setPos = (nextPct) => {
          const clamped = Math.max(0, Math.min(100, nextPct));
          posPct = clamped;
          stage.style.setProperty("--pos", `${clamped.toFixed(3)}%`);
          const rounded = Math.round(clamped);
          handle.setAttribute("aria-valuenow", String(rounded));
          handle.setAttribute("aria-valuetext", `${rounded}%`);
        };

        const setPosFromClientX = (clientX) => {
          const rect = stage.getBoundingClientRect();
          if (rect.width <= 0) return;
          const ratio = ((clientX - rect.left) / rect.width) * 100;
          setPos(ratio);
        };

        const endDrag = (pointerId) => {
          if (activePointerId === null) return;
          if (pointerId !== undefined && pointerId !== activePointerId) return;
          const idToRelease = activePointerId;
          activePointerId = null;
          stage.classList.remove("is-dragging");
          try {
            if (stage.hasPointerCapture(idToRelease)) {
              stage.releasePointerCapture(idToRelease);
            }
          } catch {
            // Ignore capture release errors
          }
        };

        stage.addEventListener("pointerdown", (e) => {
          if (e.pointerType === "mouse" && e.button !== 0) return;
          if (e.pointerType !== "touch" || e.target === handle) {
            e.preventDefault();
          }
          activePointerId = e.pointerId;
          stage.classList.add("is-dragging");
          try {
            stage.setPointerCapture(e.pointerId);
          } catch {
            // Ignore pointer capture errors
          }
          setPosFromClientX(e.clientX);
          handle.focus({ preventScroll: true });
        });

        stage.addEventListener("pointermove", (e) => {
          if (activePointerId !== e.pointerId) return;
          setPosFromClientX(e.clientX);
        });

        stage.addEventListener("pointerup", (e) => endDrag(e.pointerId));
        stage.addEventListener("pointercancel", (e) => endDrag(e.pointerId));
        stage.addEventListener("lostpointercapture", (e) =>
          endDrag(e.pointerId)
        );

        handle.addEventListener("keydown", (e) => {
          const step = e.shiftKey ? 1 : 5;
          if (e.key === "ArrowLeft") {
            e.preventDefault();
            e.stopPropagation();
            setPos(posPct - step);
          } else if (e.key === "ArrowRight") {
            e.preventDefault();
            e.stopPropagation();
            setPos(posPct + step);
          } else if (e.key === "Home") {
            e.preventDefault();
            e.stopPropagation();
            setPos(0);
          } else if (e.key === "End") {
            e.preventDefault();
            e.stopPropagation();
            setPos(100);
          }
        });

        setPos(50);
        fragment.appendChild(figure);
      });

      detailProcessEl.appendChild(fragment);
    }

    function buildEditorialNode(block, { isGalleryChapter = false } = {}) {
      if (!block || typeof block !== "object") return null;

      if (Array.isArray(block.columns) && block.columns.length > 0) {
        const grid = document.createElement("div");
        grid.className = "detail-breakdown-grid";
        block.columns.forEach((col) => {
          const item = document.createElement("div");
          item.className = "detail-breakdown-col";
          if (col.kicker) {
            const k = document.createElement("p");
            k.className = "detail-editorial-kicker label";
            k.textContent = col.kicker;
            item.appendChild(k);
          }
          if (col.title) {
            const h = document.createElement("h3");
            h.className = "detail-breakdown-title";
            h.textContent = col.title;
            item.appendChild(h);
          }
          if (col.body) {
            const p = document.createElement("p");
            p.className = "detail-breakdown-text";
            p.textContent = col.body;
            item.appendChild(p);
          }
          grid.appendChild(item);
        });
        return grid;
      }

      const paragraphs = Array.isArray(block.paragraphs)
        ? block.paragraphs.filter(Boolean)
        : typeof block.body === "string" && block.body.trim()
          ? [block.body.trim()]
          : [];
      const bullets = Array.isArray(block.bullets)
        ? block.bullets.filter(Boolean)
        : [];
      const hasBody = paragraphs.length > 0 || bullets.length > 0;

      const wrap = document.createElement("div");
      wrap.className = isGalleryChapter
        ? hasBody
          ? "detail-gallery-chapter"
          : "detail-gallery-chapter is-compact"
        : "detail-editorial-row";

      if (isGalleryChapter && !hasBody) {
        if (block.kicker) {
          const k = document.createElement("p");
          k.className = "detail-editorial-kicker label";
          k.textContent = block.kicker;
          wrap.appendChild(k);
        }
        if (block.title) {
          const h = document.createElement("h3");
          h.className = "detail-editorial-title";
          h.textContent = block.title;
          wrap.appendChild(h);
        }
        return wrap;
      }

      const head = document.createElement("div");
      head.className = "detail-editorial-head";
      if (block.kicker) {
        const k = document.createElement("p");
        k.className = "detail-editorial-kicker label";
        k.textContent = block.kicker;
        head.appendChild(k);
      }
      if (block.title) {
        const h = document.createElement("h3");
        h.className = "detail-editorial-title";
        h.textContent = block.title;
        head.appendChild(h);
      }
      wrap.appendChild(head);

      const copy = document.createElement("div");
      copy.className = "detail-editorial-copy";
      paragraphs.forEach((txt) => {
        const p = document.createElement("p");
        p.className = "detail-editorial-text";
        p.textContent = txt;
        copy.appendChild(p);
      });
      if (bullets.length > 0) {
        const ul = document.createElement("ul");
        ul.className = "detail-editorial-list";
        bullets.forEach((txt) => {
          const li = document.createElement("li");
          li.className = "detail-editorial-list-item";
          li.textContent = txt;
          ul.appendChild(li);
        });
        copy.appendChild(ul);
      }
      wrap.appendChild(copy);
      return wrap;
    }

    function renderEditorialSectionList(container, blocks) {
      if (!container) return;
      container.innerHTML = "";
      const list = Array.isArray(blocks) ? blocks.filter(Boolean) : [];
      if (list.length === 0) {
        container.hidden = true;
        return;
      }
      const frag = document.createDocumentFragment();
      list.forEach((block) => {
        const node = buildEditorialNode(block, { isGalleryChapter: false });
        if (node) frag.appendChild(node);
      });
      container.appendChild(frag);
      container.hidden = container.childElementCount === 0;
    }

    function normalizeVideoEntry(entry) {
      if (!entry) return { src: "", kicker: "", title: "" };
      if (typeof entry === "string") {
        return { src: entry, kicker: "", title: "" };
      }
      if (typeof entry === "object") {
        return {
          src: typeof entry.src === "string" ? entry.src : "",
          kicker: typeof entry.kicker === "string" ? entry.kicker.trim() : "",
          title: typeof entry.title === "string" ? entry.title.trim() : "",
        };
      }
      return { src: "", kicker: "", title: "" };
    }

    function renderDetailVideo(work) {
      cleanupDetailVideos();
      if (!detailVideoEl) return;
      detailVideoEl.innerHTML = "";

      const videoEntries = (
        Array.isArray(work.video)
          ? work.video
          : work.video
            ? [work.video]
            : []
      )
        .map(normalizeVideoEntry)
        .filter((v) => v.src);

      if (videoEntries.length === 0) {
        detailVideoEl.hidden = true;
        return;
      }

      const fragment = document.createDocumentFragment();
      const observedBoxes = [];
      let renderedCount = 0;

      const wrapWithVideoMeta = (box, entry) => {
        if (!entry.kicker && !entry.title) return box;
        const item = document.createElement("div");
        item.className = "detail-video-item";
        const head = document.createElement("div");
        head.className = "detail-video-head";
        if (entry.kicker) {
          const k = document.createElement("span");
          k.className = "detail-video-kicker label";
          k.textContent = entry.kicker;
          head.appendChild(k);
        }
        if (entry.title) {
          const t = document.createElement("span");
          t.className = "detail-video-title";
          t.textContent = entry.title;
          head.appendChild(t);
        }
        item.append(head, box);
        return item;
      };

      videoEntries.forEach((videoEntry) => {
        const rawUrl = videoEntry.src;
        const videoId = extractYouTubeId(rawUrl);

        if (videoId) {
          renderedCount += 1;
          const box = document.createElement("div");
          box.className = "detail-video-box";
          box.dataset.videoKind = "youtube";
          box.dataset.youtubeId = videoId;

          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "detail-video-btn";
          btn.setAttribute(
            "aria-label",
            `${videoEntry.title || work.title || work.titleEn || "작품"} 영상 재생`
          );

          const thumb = document.createElement("img");
          thumb.className = "detail-video-thumb";
          thumb.src = `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`;
          thumb.alt = `${videoEntry.title || work.title || work.titleEn || "작품"} 영상 썸네일`;
          thumb.loading = "lazy";
          thumb.addEventListener("load", () => {
            if (thumb.naturalWidth <= 120) {
              thumb.src = `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
            }
          });
          thumb.addEventListener("error", () => {
            if (!thumb.src.includes("hqdefault.jpg")) {
              thumb.src = `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
            }
          });

          const playIcon = document.createElement("span");
          playIcon.className = "detail-video-play";
          playIcon.setAttribute("aria-hidden", "true");
          playIcon.textContent = "▶";

          btn.append(thumb, playIcon);
          box.appendChild(btn);
          fragment.appendChild(wrapWithVideoMeta(box, videoEntry));

          const mountYouTube = ({ muted = false } = {}) => {
            if (box.querySelector("iframe")) return;
            const iframe = document.createElement("iframe");
            iframe.className = "detail-video-iframe";
            iframe.src = `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&mute=${muted ? 1 : 0}&playsinline=1&rel=0&enablejsapi=1`;
            iframe.title = `${videoEntry.title || work.title || work.titleEn || "작품"} 영상`;
            iframe.allow =
              "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
            iframe.allowFullscreen = true;

            box.innerHTML = "";
            box.appendChild(iframe);
          };

          box._mountYouTube = mountYouTube;
          btn.addEventListener("click", () => mountYouTube({ muted: false }));
          observedBoxes.push(box);
        } else if (/\.(?:mp4|webm|mov)(?:\?.*)?$/i.test(rawUrl)) {
          renderedCount += 1;
          const box = document.createElement("div");
          box.className = "detail-video-box";
          box.dataset.videoKind = "mp4";

          const player = document.createElement("video");
          player.className = "detail-video-player";
          player.src = resolveAssetSrc(rawUrl);
          player.controls = true;
          player.playsInline = true;
          player.muted = false;
          player.defaultMuted = false;
          player.volume = 1;
          player.loop = true;
          player.preload = "auto";
          player.setAttribute("playsinline", "");

          const leadSrc = getLeadImageSrc(work);
          if (leadSrc) player.poster = leadSrc;

          const soundBtn = document.createElement("button");
          soundBtn.type = "button";
          soundBtn.className = "detail-video-sound label is-unmuted";
          soundBtn.textContent = "SOUND ON";
          soundBtn.setAttribute("aria-pressed", "true");

          const syncSoundLabel = () => {
            const isMuted = player.muted || player.volume === 0;
            soundBtn.textContent = isMuted ? "SOUND OFF" : "SOUND ON";
            soundBtn.setAttribute("aria-pressed", String(!isMuted));
            soundBtn.classList.toggle("is-unmuted", !isMuted);
          };

          const playSmart = () => {
            const wantMuted = player.dataset.userMuted === "1";
            player.muted = wantMuted;
            if (!wantMuted && player.volume === 0) player.volume = 1;
            syncSoundLabel();

            const playPromise = player.play();
            if (playPromise && typeof playPromise.catch === "function") {
              playPromise.catch(() => {
                // Only fall back to muted if browser blocks unmuted autoplay (e.g. direct URL load before first click)
                if (!player.muted) {
                  player.muted = true;
                  syncSoundLabel();
                  player.play().catch(() => {});
                }
              });
            }
          };

          box._playSmart = playSmart;

          soundBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            const nextMuted = !(player.muted || player.volume === 0);
            player.muted = nextMuted;
            player.dataset.userMuted = nextMuted ? "1" : "0";
            if (!nextMuted && player.volume === 0) player.volume = 1;
            if (player.paused) {
              player.dataset.userPaused = "0";
              player.play().catch(() => {});
            }
            syncSoundLabel();
          });

          player.addEventListener("volumechange", syncSoundLabel);

          player.addEventListener("loadedmetadata", () => {
            if (player.videoHeight > player.videoWidth) {
              box.classList.add("is-portrait");
            }
            if (
              box.dataset.inView === "1" &&
              player.dataset.userPaused !== "1" &&
              !prefersReducedMotion()
            ) {
              playSmart();
            }
          });

          // Track manual pause vs viewport auto-pause
          player.addEventListener("pause", () => {
            if (box.dataset.autoPausing === "1") {
              box.dataset.autoPausing = "0";
              return;
            }
            if (box.dataset.inView === "1") {
              player.dataset.userPaused = "1";
            }
          });

          player.addEventListener("play", () => {
            player.dataset.userPaused = "0";
          });

          box.append(player, soundBtn);
          fragment.appendChild(wrapWithVideoMeta(box, videoEntry));
          observedBoxes.push(box);
        }
      });

      if (renderedCount === 0) {
        detailVideoEl.hidden = true;
        return;
      }

      detailVideoEl.hidden = false;
      detailVideoEl.appendChild(fragment);

      if (
        observedBoxes.length > 0 &&
        detailOverlay &&
        "IntersectionObserver" in window &&
        !prefersReducedMotion()
      ) {
        detailVideoObserver = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              const box = entry.target;
              const isVisible =
                isDetailOpen &&
                !isDetailTransitioning &&
                !document.hidden &&
                entry.isIntersecting &&
                entry.intersectionRatio >= 0.35;

              box.dataset.inView = isVisible ? "1" : "0";

              if (box.dataset.videoKind === "mp4") {
                const player = box.querySelector("video");
                if (!player) return;
                if (isVisible) {
                  if (player.dataset.userPaused !== "1" && player.paused) {
                    if (typeof box._playSmart === "function") {
                      box._playSmart();
                    } else {
                      player.play().catch(() => {});
                    }
                  }
                } else {
                  player.dataset.userPaused = "0";
                  if (!player.paused) {
                    box.dataset.autoPausing = "1";
                    player.pause();
                  }
                }
              } else if (box.dataset.videoKind === "youtube") {
                const iframe = box.querySelector("iframe");
                if (isVisible) {
                  if (!iframe && typeof box._mountYouTube === "function") {
                    box._mountYouTube({ muted: false });
                  } else if (iframe && iframe.contentWindow) {
                    iframe.contentWindow.postMessage(
                      JSON.stringify({ event: "command", func: "playVideo", args: [] }),
                      "*"
                    );
                  }
                } else if (iframe && iframe.contentWindow) {
                  iframe.contentWindow.postMessage(
                    JSON.stringify({ event: "command", func: "pauseVideo", args: [] }),
                    "*"
                  );
                }
              }
            });
          },
          {
            root: detailOverlay,
            threshold: [0, 0.2, 0.35, 0.6],
          }
        );

        observedBoxes.forEach((box) => detailVideoObserver.observe(box));
      }
    }

    function extractLeadStatement(desc, fallback) {
      if (!desc || typeof desc !== "string") return fallback || "";
      const cleaned = desc.trim();
      const periodIdx = cleaned.indexOf(".");
      if (periodIdx !== -1 && periodIdx < cleaned.length - 1) {
        return cleaned.slice(0, periodIdx + 1).trim();
      }
      return cleaned;
    }

    function setOptionalFactRow(rowEl, valEl, value) {
      if (!rowEl || !valEl) return;
      const text = typeof value === "string" ? value.trim() : "";
      if (!text) {
        valEl.textContent = "";
        rowEl.hidden = true;
      } else {
        valEl.textContent = text;
        rowEl.hidden = false;
      }
    }

    function fillOtherCard(work, els, directionLabel) {
      if (!work || !els.link) return;
      const noText = formatNo(work.no);
      const leadSrc = getLeadImageSrc(work);

      els.link.href = `#work-${noText}`;
      els.link.setAttribute(
        "aria-label",
        `${directionLabel}: ${work.title || work.titleEn || noText}`
      );
      if (els.no) {
        cancelScramble(els.no);
        els.no.textContent = `[${noText}]`;
      }
      if (els.thumb && work.cardBg) {
        els.thumb.style.setProperty("--card-bg", work.cardBg);
      }
      if (els.link && work.cardBg) {
        els.link.style.setProperty("--next-accent", work.cardBg);
      }
      if (els.img) {
        if (leadSrc) loadCachedImage(leadSrc);
        els.img.src = leadSrc;
        els.img.alt = formatWorkImageAlt(work, 1);
      }
      if (els.imgDim) {
        els.imgDim.src = leadSrc;
      }
      if (els.title) {
        els.title.textContent = work.titleEn || work.title || "";
      }
      if (els.cat) {
        els.cat.textContent = work.category || "";
      }
    }

    let activeNextWorkNo = null;
    let resetNextAutoTransitionRef = null;

    function renderDetailContent(work, index) {
      const noText = formatNo(work.no);
      const displayTitle = work.titleEn
        ? work.title
          ? `${work.titleEn} — ${work.title}`
          : work.titleEn
        : work.title || "";

      if (work.cardBg) {
        setMoodColor(work.cardBg);
      }
      if (detailProgressFill) {
        detailProgressFill.style.transform = "scaleX(0)";
      }

      if (detailBarNo) {
        cancelScramble(detailBarNo);
        detailBarNo.textContent = `[${noText}]`;
      }
      if (detailBarTitle) detailBarTitle.textContent = displayTitle;
      if (detailKickerNo) {
        cancelScramble(detailKickerNo);
        detailKickerNo.textContent = `[${noText}]`;
      }
      if (detailKickerYear) detailKickerYear.textContent = work.year || "2026";
      if (detailTitleEl) {
        detailTitleEl.textContent = work.titleEn || work.title || "";
      }

      if (detailTitleKoEl) {
        if (work.titleEn && work.title) {
          detailTitleKoEl.textContent = work.title;
          detailTitleKoEl.hidden = false;
        } else {
          detailTitleKoEl.textContent = "";
          detailTitleKoEl.hidden = true;
        }
      }

      if (detailStatementEl) {
        detailStatementEl.textContent =
          work.subtitle ||
          extractLeadStatement(work.desc, work.title || work.titleEn || "");
      }

      const images = Array.isArray(work.images) ? work.images : [];
      if (detailHeroCoverEl && detailHeroImgEl) {
        const heroFrame = detailHeroCoverEl.querySelector(".detail-hero-frame");
        if (images.length > 0) {
          const heroEntry = normalizeImageEntry(images[0]);
          const artworkMeta = workArtworkMeta.get(noText);
          if (heroFrame) {
            if (artworkMeta && artworkMeta.aspect > 0) {
              heroFrame.style.aspectRatio = String(artworkMeta.aspect);
            } else {
              heroFrame.style.aspectRatio = "";
            }
          }
          detailHeroImgEl.onload = () => {
            if (heroFrame) heroFrame.style.aspectRatio = "";
          };
          const heroSrc = resolveAssetSrc(heroEntry.src);
          if (heroSrc) loadCachedImage(heroSrc);
          detailHeroImgEl.src = heroSrc;
          detailHeroImgEl.alt = formatWorkImageAlt(work, 1);
          if (detailHeroCaptionEl) {
            if (heroEntry.caption) {
              detailHeroCaptionEl.textContent = heroEntry.caption;
              detailHeroCaptionEl.hidden = false;
            } else {
              detailHeroCaptionEl.textContent = "";
              detailHeroCaptionEl.hidden = true;
            }
          }
          detailHeroCoverEl.hidden = false;
          setDetailHeroVideo(heroFrame, work, heroSrc);
        } else {
          setDetailHeroVideo(heroFrame, null, "");
          if (heroFrame) heroFrame.style.aspectRatio = "";
          detailHeroImgEl.onload = null;
          detailHeroImgEl.src = "";
          if (detailHeroCaptionEl) {
            detailHeroCaptionEl.textContent = "";
            detailHeroCaptionEl.hidden = true;
          }
          detailHeroCoverEl.hidden = true;
        }
      }

      if (detailProjectNameEl) {
        detailProjectNameEl.textContent = work.title || work.titleEn || "—";
      }
      if (detailYearEl) detailYearEl.textContent = work.year || "—";
      if (detailCategoryEl) detailCategoryEl.textContent = work.category || "—";
      setOptionalFactRow(detailRoleRowEl, detailRoleEl, work.role);
      setOptionalFactRow(detailToolsRowEl, detailToolsEl, work.tools);
      setOptionalFactRow(detailDurationRowEl, detailDurationEl, work.duration);
      {
        const liveRow = document.getElementById("detail-live-row");
        const liveLink = document.getElementById("detail-live");
        if (liveRow && liveLink) {
          const liveUrl = typeof work.liveUrl === "string" ? work.liveUrl.trim() : "";
          liveRow.hidden = !liveUrl;
          if (liveUrl) {
            liveLink.href = liveUrl;
            liveLink.textContent = liveUrl.replace(/^https?:\/\//, "").replace(/\/$/, "") + " ↗";
          } else {
            liveLink.removeAttribute("href");
            liveLink.textContent = "";
          }
        }
      }

      if (detailDescEl) {
        if (work.desc) {
          detailDescEl.textContent = work.desc;
          detailDescEl.hidden = false;
        } else {
          detailDescEl.textContent = "";
          detailDescEl.hidden = true;
        }
      }

      renderDetailProcess(work);
      renderEditorialSectionList(detailStoryBlocksEl, work.storySections);
      renderDetailVideo(work);

      if (typeof hideDetailCursorRef === "function") {
        hideDetailCursorRef();
      }

      if (detailImagesEl) {
        galleryRenderToken += 1;
        const renderToken = galleryRenderToken;
        detailImagesEl.innerHTML = "";
        const restImages = images.slice(1);
        const preparedItems = restImages
          .map((entry, idx) => {
            const { src, caption, note, section, afterSection } =
              normalizeImageEntry(entry);
            if (!src) return null;
            return {
              idx,
              caption,
              note,
              section,
              afterSection,
              resolvedSrc: resolveAssetSrc(src),
              link: entry && typeof entry === "object" && typeof entry.link === "string" ? entry.link : "",
              linkLabel: entry && typeof entry === "object" && entry.linkLabel ? entry.linkLabel : "LIVE PROTOTYPE",
              alt: formatWorkImageAlt(work, idx + 2),
              labelNo: `[${formatNo(idx + 1)}]`,
            };
          })
          .filter(Boolean);

        if (preparedItems.length === 0) {
          detailImagesEl.hidden = true;
        } else {
          detailImagesEl.hidden = false;

          const allCached = preparedItems.every((item) => {
            const cached = imageCache.get(item.resolvedSrc);
            return Boolean(
              cached &&
                cached.loaded &&
                cached.img &&
                cached.img.naturalWidth > 0 &&
                cached.img.naturalHeight > 0
            );
          });

          const applyItemLayout = (record, imgObj) => {
            const { figure, wrap, img, metaEl, resolvedSrc } = record;
            figure.classList.remove("is-pending", "is-half", "is-full", "is-long-page");
            const existingHint = metaEl.querySelector(".detail-image-hint");
            if (existingHint) existingHint.remove();

            if (imgObj && imgObj.naturalWidth > 0 && imgObj.naturalHeight > 0) {
              const w = imgObj.naturalWidth;
              const h = imgObj.naturalHeight;
              const ratio = w / h;
              const isLongPage = ratio < 0.38;
              const isPortrait = !isLongPage && h > w * 1.1;

              if (isLongPage) {
                figure.classList.add("is-long-page");
                const hintEl = document.createElement("span");
                hintEl.className = "detail-image-hint label";
                hintEl.textContent = "SCROLL FULL PAGE ↕";
                metaEl.appendChild(hintEl);
              } else {
                figure.classList.add(isPortrait ? "is-half" : "is-full");
              }

              wrap.style.setProperty("--img-ratio", ratio.toFixed(6));
              if (img.getAttribute("src") !== resolvedSrc) {
                img.src = resolvedSrc;
              }
              figure.classList.add("is-ready");
            } else {
              figure.classList.add("is-full");
              wrap.style.setProperty("--img-ratio", "1.6");
            }
          };

          const fragment = document.createDocumentFragment();
          const records = preparedItems.map((item) => {
            if (item.section) {
              const chapterNode = buildEditorialNode(item.section, {
                isGalleryChapter: true,
              });
              if (chapterNode) fragment.appendChild(chapterNode);
            }

            const figure = document.createElement("figure");
            figure.className = allCached
              ? "detail-gallery-item"
              : "detail-gallery-item is-pending";

            const wrap = document.createElement("div");
            wrap.className = "detail-image-wrap";
            wrap.tabIndex = 0;
            wrap.setAttribute("role", "button");
            wrap.setAttribute("aria-label", "이미지 크게 보기 (3D)");

            const img = document.createElement("img");
            img.className = "detail-image";
            img.alt = item.alt;
            img.decoding = "async";

            wrap.appendChild(img);
            figure.appendChild(wrap);

            const metaEl = document.createElement("figcaption");
            metaEl.className = "detail-image-meta";

            const noEl = document.createElement("span");
            noEl.className = "detail-image-no label";
            noEl.textContent = item.labelNo;
            metaEl.appendChild(noEl);

            if (item.caption) {
              const capEl = document.createElement("span");
              capEl.className = "detail-image-caption";
              capEl.textContent = item.caption;
              metaEl.appendChild(capEl);
            }

            figure.appendChild(metaEl);


            if (item.note) {
              const noteEl = document.createElement("p");
              noteEl.className = "detail-image-note";
              noteEl.textContent = item.note;
              figure.appendChild(noteEl);
            }

            if (item.link) {
              const linkEl = document.createElement("a");
              linkEl.className = "detail-image-link";
              linkEl.href = item.link;
              linkEl.target = "_blank";
              linkEl.rel = "noopener noreferrer";
              const linkText = document.createElement("span");
              linkText.textContent = item.linkLabel;
              const linkArrow = document.createElement("span");
              linkArrow.className = "detail-image-link-arrow";
              linkArrow.setAttribute("aria-hidden", "true");
              linkArrow.textContent = "↗";
              linkEl.append(linkText, linkArrow);
              figure.appendChild(linkEl);
            }

            const record = {
              figure,
              wrap,
              img,
              metaEl,
              resolvedSrc: item.resolvedSrc,
            };

            if (allCached) {
              const cached = imageCache.get(item.resolvedSrc);
              applyItemLayout(record, cached ? cached.img : null);
            }

            fragment.appendChild(figure);

            if (item.afterSection) {
              const afterNode = buildEditorialNode(item.afterSection, {
                isGalleryChapter: true,
              });
              if (afterNode) fragment.appendChild(afterNode);
            }

            return record;
          });

          detailImagesEl.appendChild(fragment);

          if (!allCached) {
            const waitWithCap = (src) =>
              Promise.race([
                loadCachedImage(src),
                new Promise((resolve) => window.setTimeout(() => resolve(null), 2500)),
              ]);

            Promise.all(records.map((r) => waitWithCap(r.resolvedSrc))).then(
              (loadedImages) => {
                if (renderToken !== galleryRenderToken) return;
                records.forEach((record, i) => {
                  const loadedImg = loadedImages[i];
                  if (
                    loadedImg &&
                    loadedImg.naturalWidth > 0 &&
                    loadedImg.naturalHeight > 0
                  ) {
                    applyItemLayout(record, loadedImg);
                  } else {
                    applyItemLayout(record, null);
                    loadCachedImage(record.resolvedSrc).then((lateImg) => {
                      if (
                        renderToken !== galleryRenderToken ||
                        !lateImg ||
                        !lateImg.naturalWidth
                      ) {
                        return;
                      }
                      applyItemLayout(record, lateImg);
                    });
                  }
                });
              }
            );
          }
        }
      }

      renderEditorialSectionList(detailClosingNotesEl, work.closingNotes);

      const total = sortedWorks.length;
      if (total > 0) {
        const prevWork = sortedWorks[(index - 1 + total) % total];
        const nextWork = sortedWorks[(index + 1) % total];
        activeNextWorkNo = nextWork ? formatNo(nextWork.no) : null;

        fillOtherCard(
          prevWork,
          {
            link: detailPrevLink,
            no: detailPrevNo,
            title: detailPrevTitle,
          },
          "이전 작품"
        );

        fillOtherCard(
          nextWork,
          {
            link: detailNextLink,
            no: detailNextNo,
            thumb: detailNextThumb,
            img: detailNextImg,
            imgDim: detailNextImgDim,
            title: detailNextTitle,
            cat: detailNextCat,
          },
          "다음 작품"
        );
      } else {
        activeNextWorkNo = null;
      }

      if (typeof resetNextAutoTransitionRef === "function") {
        resetNextAutoTransitionRef();
      }
    }

    const FLIP_DURATION_MS = 900;
    const FLIP_EASING = "cubic-bezier(0.7, 0, 0.2, 1)";
    let activeDetailSlot = null;
    let flipToken = 0;
    let galleryRenderToken = 0;
    let hideDetailCursorRef = null;
    let activeFlipCleanup = null;
    let staggerCleanupTimer = null;

    function clearStaggerState() {
      if (staggerCleanupTimer) {
        window.clearTimeout(staggerCleanupTimer);
        staggerCleanupTimer = null;
      }
      if (!detailOverlay) return;
      detailOverlay.classList.remove("is-stagger-prep", "is-stagger-in");
    }

    function playDetailStagger() {
      if (!detailOverlay || prefersReducedMotion()) {
        clearStaggerState();
        return;
      }
      if (staggerCleanupTimer) {
        window.clearTimeout(staggerCleanupTimer);
        staggerCleanupTimer = null;
      }
      detailOverlay.classList.remove("is-stagger-in");
      detailOverlay.classList.add("is-stagger-prep");
      void detailOverlay.offsetWidth;
      window.requestAnimationFrame(() => {
        if (!detailOverlay || !isDetailOpen) return;
        detailOverlay.classList.remove("is-stagger-prep");
        detailOverlay.classList.add("is-stagger-in");
        staggerCleanupTimer = window.setTimeout(() => {
          if (detailOverlay) detailOverlay.classList.remove("is-stagger-in");
          staggerCleanupTimer = null;
        }, 1250);
      });
    }

    function cancelActiveFlip() {
      flipToken += 1;
      if (typeof activeFlipCleanup === "function") {
        const fn = activeFlipCleanup;
        activeFlipCleanup = null;
        fn();
      }
      isDetailTransitioning = false;
      if (detailOverlay) {
        detailOverlay.classList.remove(
          "is-flip-measuring",
          "is-instant-open",
          "is-instant-close"
        );
      }
    }

    function createFlipElements(imgSrc, rect) {
      const backdrop = document.createElement("div");
      backdrop.className = "detail-flip-backdrop";

      const clone = document.createElement("div");
      clone.className = "detail-flip-clone";
      clone.style.left = `${rect.left}px`;
      clone.style.top = `${rect.top}px`;
      clone.style.width = `${rect.width}px`;
      clone.style.height = `${rect.height}px`;

      const img = document.createElement("img");
      img.className = "detail-flip-clone-img";
      img.src = imgSrc;
      img.alt = "";
      img.referrerPolicy = "no-referrer";

      clone.appendChild(img);
      document.body.append(backdrop, clone);
      return { backdrop, clone };
    }

    function triggerInViewDetailVideos() {
      if (!isDetailOpen || isDetailTransitioning || !detailVideoEl) return;
      if (prefersReducedMotion() || document.hidden) return;
      detailVideoEl.querySelectorAll(".detail-video-box").forEach((box) => {
        if (box.dataset.inView !== "1") return;
        if (box.dataset.videoKind === "mp4") {
          const player = box.querySelector("video");
          if (player && player.dataset.userPaused !== "1" && player.paused) {
            if (typeof box._playSmart === "function") {
              box._playSmart();
            } else {
              player.play().catch(() => {});
            }
          }
        } else if (box.dataset.videoKind === "youtube") {
          const iframe = box.querySelector("iframe");
          if (!iframe && typeof box._mountYouTube === "function") {
            box._mountYouTube({ muted: false });
          }
        }
      });
    }

    function openDetail(work, index, { sourceRect = null, sourceSlot = null } = {}) {
      if (!detailOverlay || !detailCloseBtn) return;
      const targetNo = formatNo(work.no);
      const wasOpen = isDetailOpen;

      if ((wasOpen || isDetailTransitioning) && activeDetailNo === targetNo) {
        return;
      }

      cancelActiveFlip();
      clearStaggerState();

      if (!wasOpen) {
        lastFocusedEl =
          document.activeElement instanceof HTMLElement
            ? document.activeElement
            : null;
        if (closeMenuOverlayRef) {
          closeMenuOverlayRef({ restoreFocus: false });
        }
      }

      activeDetailNo = targetNo;
      if (sourceSlot !== null && sourceSlot !== undefined) {
        activeDetailSlot = sourceSlot;
      } else if (wasOpen) {
        activeDetailSlot = null;
      }

      detailOverlay.scrollTop = 0;
      renderDetailContent(work, index);

      const heroFrame = detailHeroCoverEl
        ? detailHeroCoverEl.querySelector(".detail-hero-frame")
        : null;
      const hasLeadImage = Boolean(
        heroFrame &&
          detailHeroCoverEl &&
          !detailHeroCoverEl.hidden &&
          detailHeroImgEl &&
          detailHeroImgEl.src
      );
      const canFlipOpen =
        !wasOpen &&
        !prefersReducedMotion() &&
        Boolean(sourceRect && sourceRect.width > 8 && sourceRect.height > 8) &&
        hasLeadImage &&
        typeof Element.prototype.animate === "function";

      if (canFlipOpen) {
        const token = ++flipToken;
        isDetailTransitioning = true;

        detailOverlay.removeAttribute("inert");
        detailOverlay.setAttribute("aria-hidden", "false");
        detailOverlay.classList.remove("is-open", "is-stagger-in");
        detailOverlay.classList.add("is-flip-measuring", "is-stagger-prep");
        detailOverlay.scrollTop = 0;

        // Guarantee non-zero hero height even if image metadata hasn't decoded yet
        if (heroFrame && !heroFrame.style.aspectRatio) {
          const nw = detailHeroImgEl.naturalWidth;
          const nh = detailHeroImgEl.naturalHeight;
          if (nw > 0 && nh > 0) {
            heroFrame.style.aspectRatio = String(nw / nh);
          } else {
            heroFrame.style.aspectRatio = "16 / 10";
          }
        }

        void detailOverlay.offsetWidth;
        const lastRect = heroFrame.getBoundingClientRect();

        if (lastRect.width > 10 && lastRect.height > 10) {
          const cloneSrc =
            getLeadImageSrc(work) ||
            detailHeroImgEl.currentSrc ||
            detailHeroImgEl.src;
          const { backdrop, clone } = createFlipElements(
            cloneSrc,
            lastRect,
            work.cardBg
          );

          const dx = sourceRect.left - lastRect.left;
          const dy = sourceRect.top - lastRect.top;
          const sx = sourceRect.width / lastRect.width;
          const sy = sourceRect.height / lastRect.height;
          const startRadius = Math.min(
            96,
            Math.max(
              6,
              Math.round(
                (sourceRect.radius || 6) / Math.max(Math.min(sx, sy), 0.1)
              )
            )
          );

          const cloneAnim = clone.animate(
            [
              {
                transform: `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0) scale(${sx.toFixed(5)}, ${sy.toFixed(5)})`,
                borderRadius: `${startRadius}px`,
                boxShadow: "0 14px 36px rgba(0, 0, 0, 0.42)",
              },
              {
                transform: "translate3d(0px, 0px, 0) scale(1, 1)",
                borderRadius: "6px",
                boxShadow: "0 0 0 rgba(0, 0, 0, 0)",
              },
            ],
            {
              duration: FLIP_DURATION_MS,
              easing: FLIP_EASING,
              fill: "forwards",
            }
          );

          const backdropAnim = backdrop.animate(
            [{ opacity: 0 }, { opacity: 1 }],
            {
              duration: Math.round(FLIP_DURATION_MS * 0.72),
              easing: "cubic-bezier(0.4, 0, 0.2, 1)",
              fill: "forwards",
            }
          );

          const cleanup = () => {
            try {
              cloneAnim.cancel();
            } catch {
              // Ignore
            }
            try {
              backdropAnim.cancel();
            } catch {
              // Ignore
            }
            clone.remove();
            backdrop.remove();
          };
          activeFlipCleanup = cleanup;

          cloneAnim.finished
            .then(() => {
              if (token !== flipToken) return;
              isDetailTransitioning = false;
              isDetailOpen = true;

              detailOverlay.classList.add("is-instant-open");
              detailOverlay.classList.remove("is-flip-measuring");
              detailOverlay.classList.add("is-open");

              window.requestAnimationFrame(() => {
                if (token !== flipToken) return;
                activeFlipCleanup = null;
                cleanup();
                detailOverlay.classList.remove("is-instant-open");
                playDetailStagger();
                if (refreshDetailParallaxRef) {
                  refreshDetailParallaxRef();
                }
                triggerInViewDetailVideos();
                detailCloseBtn.focus({ preventScroll: true });
              });
            })
            .catch(() => {
              // Cancelled by another transition
            });

          return;
        }

        // Fallback if target rect measurement failed
        isDetailTransitioning = false;
        detailOverlay.classList.remove("is-flip-measuring", "is-stagger-prep");
      }

      if (!wasOpen) {
        isDetailOpen = true;
        detailOverlay.removeAttribute("inert");
        detailOverlay.setAttribute("aria-hidden", "false");
        detailOverlay.classList.add("is-open");
      }

      if (!prefersReducedMotion()) {
        playDetailStagger();
      }

      if (refreshDetailParallaxRef) {
        window.requestAnimationFrame(() => refreshDetailParallaxRef());
      }

      detailCloseBtn.focus({ preventScroll: true });
    }

    document.addEventListener("visibilitychange", () => {
      if (!isDetailOpen || !detailVideoEl) return;
      detailVideoEl.querySelectorAll(".detail-video-box").forEach((box) => {
        const player = box.querySelector("video");
        if (!player) return;
        if (document.hidden) {
          if (!player.paused) {
            box.dataset.autoPausing = "1";
            player.pause();
          }
        } else if (
          box.dataset.inView === "1" &&
          player.dataset.userPaused !== "1" &&
          !prefersReducedMotion()
        ) {
          if (typeof box._playSmart === "function") {
            box._playSmart();
          } else {
            player.play().catch(() => {});
          }
        }
      });
    });

    function openWorkByNo(no, opts = {}) {
      const targetNo = formatNo(no);
      const index = sortedWorks.findIndex(
        (work) => formatNo(work.no) === targetNo
      );
      if (index === -1) return;

      const work = sortedWorks[index];
      const targetHash = `#work-${targetNo}`;
      openDetail(work, index, opts);
      if (window.location.hash !== targetHash) {
        window.location.hash = targetHash;
      }
    }

    openWorkByNoRef = openWorkByNo;

    function closeDetail({
      clearHash = false,
      restoreFocus = true,
      animate = true,
    } = {}) {
      if ((!isDetailOpen && !isDetailTransitioning) || !detailOverlay) return;
      if (typeof window.__sdyCloseImgViewer === "function") {
        window.__sdyCloseImgViewer({ instant: true, restoreFocus: false });
      }
      {
        const heroVid = detailOverlay.querySelector(".detail-hero-video");
        if (heroVid) {
          try {
            heroVid.pause();
          } catch {
            // Ignore
          }
        }
      }
      if (typeof resetNextAutoTransitionRef === "function") {
        resetNextAutoTransitionRef();
      }
      if (typeof hideDetailCursorRef === "function") {
        hideDetailCursorRef();
      }

      const closingNo = activeDetailNo;
      const closingSlot = activeDetailSlot;
      const wasOpen = isDetailOpen;
      const heroFrame = detailHeroCoverEl
        ? detailHeroCoverEl.querySelector(".detail-hero-frame")
        : null;
      const heroImgSrc =
        detailHeroImgEl && (detailHeroImgEl.currentSrc || detailHeroImgEl.src)
          ? detailHeroImgEl.currentSrc || detailHeroImgEl.src
          : "";
      const rawHeroRect =
        wasOpen && heroFrame && detailHeroCoverEl && !detailHeroCoverEl.hidden
          ? heroFrame.getBoundingClientRect()
          : null;
      const closingWork = sortedWorks.find(
        (w) => formatNo(w.no) === closingNo
      );

      cancelActiveFlip();
      clearStaggerState();

      isDetailOpen = false;
      activeDetailNo = null;
      activeDetailSlot = null;

      cleanupDetailVideos();

      if (clearHash) clearUrlHash();

      const targetRect =
        animate &&
        wasOpen &&
        !prefersReducedMotion() &&
        activePanelKey === null &&
        currentViewMode === "strip" &&
        closingNo &&
        rawHeroRect &&
        rawHeroRect.width > 10 &&
        rawHeroRect.height > 10 &&
        heroImgSrc &&
        typeof Element.prototype.animate === "function" &&
        typeof getStripCardRectRef === "function"
          ? getStripCardRectRef(closingNo, closingSlot, { ensureVisible: true })
          : null;

      if (targetRect && targetRect.width > 8 && targetRect.height > 8) {
        const token = ++flipToken;
        isDetailTransitioning = true;

        const wasHeroOffscreen =
          rawHeroRect.bottom <= 48 || rawHeroRect.top >= window.innerHeight - 48;
        const fromRect = wasHeroOffscreen
          ? {
              left: rawHeroRect.left,
              top: 96,
              width: rawHeroRect.width,
              height: rawHeroRect.height,
            }
          : rawHeroRect;

        const { backdrop, clone } = createFlipElements(
          heroImgSrc,
          fromRect,
          closingWork ? closingWork.cardBg : "#3b59f5"
        );

        detailOverlay.classList.add("is-instant-close");
        detailOverlay.classList.remove("is-open");
        detailOverlay.setAttribute("aria-hidden", "true");
        detailOverlay.setAttribute("inert", "");
        if (detailVideoEl) detailVideoEl.innerHTML = "";

        const dx = targetRect.left - fromRect.left;
        const dy = targetRect.top - fromRect.top;
        const sx = targetRect.width / fromRect.width;
        const sy = targetRect.height / fromRect.height;
        const endRadius = Math.min(
          96,
          Math.max(
            6,
            Math.round(
              (targetRect.radius || 6) / Math.max(Math.min(sx, sy), 0.1)
            )
          )
        );

        const keyframes = [
          {
            transform: "translate3d(0px, 0px, 0) scale(1, 1)",
            borderRadius: "6px",
            opacity: wasHeroOffscreen ? 0 : 1,
            boxShadow: "0 0 0 rgba(0, 0, 0, 0)",
          },
          ...(wasHeroOffscreen ? [{ offset: 0.14, opacity: 1 }] : []),
          {
            transform: `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0) scale(${sx.toFixed(5)}, ${sy.toFixed(5)})`,
            borderRadius: `${endRadius}px`,
            opacity: 1,
            boxShadow: "0 14px 36px rgba(0, 0, 0, 0.42)",
          },
        ];

        const cloneAnim = clone.animate(keyframes, {
          duration: FLIP_DURATION_MS,
          easing: FLIP_EASING,
          fill: "forwards",
        });

        const backdropAnim = backdrop.animate(
          [{ opacity: 1 }, { opacity: 0 }],
          {
            duration: Math.round(FLIP_DURATION_MS * 0.78),
            delay: Math.round(FLIP_DURATION_MS * 0.1),
            easing: "cubic-bezier(0.4, 0, 0.2, 1)",
            fill: "forwards",
          }
        );

        const cleanup = () => {
          try {
            cloneAnim.cancel();
          } catch {
            // Ignore
          }
          try {
            backdropAnim.cancel();
          } catch {
            // Ignore
          }
          clone.remove();
          backdrop.remove();
        };
        activeFlipCleanup = cleanup;

        const focusTarget = lastFocusedEl;
        lastFocusedEl = null;

        cloneAnim.finished
          .then(() => {
            if (token !== flipToken) return;
            activeFlipCleanup = null;
            cleanup();
            detailOverlay.classList.remove("is-instant-close");
            isDetailTransitioning = false;
            if (restoreFocus && focusTarget && document.contains(focusTarget)) {
              focusTarget.focus({ preventScroll: true });
            }
          })
          .catch(() => {
            // Cancelled
          });

        return;
      }

      detailOverlay.classList.remove("is-open");
      detailOverlay.setAttribute("aria-hidden", "true");
      detailOverlay.setAttribute("inert", "");
      if (detailVideoEl) detailVideoEl.innerHTML = "";

      if (restoreFocus && lastFocusedEl && document.contains(lastFocusedEl)) {
        lastFocusedEl.focus({ preventScroll: true });
      }
      lastFocusedEl = null;
    }

    function syncRouteFromHash() {
      const hash = (window.location.hash || "").trim();

      const matchedWork = getWorkFromHash(hash);
      if (matchedWork) {
        openDetail(matchedWork.work, matchedWork.index);
        return;
      }

      if (isDetailOpen || isDetailTransitioning) {
        closeDetail({
          clearHash: false,
          restoreFocus: false,
          animate: !hash,
        });
      }

      if (hash === "#work") {
        openPagePanel("work");
        return;
      }
      if (hash === "#about") {
        openPagePanel("about");
        return;
      }
      if (hash === "#contact") {
        openPagePanel("contact");
        return;
      }

      closePagePanels();
    }

    // Delegated click handler so every #work-XX link opens reliably
    document.addEventListener("click", (event) => {
      const link = event.target.closest('a[href^="#work-"]');
      if (!link) return;
      if (
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey ||
        event.button !== 0
      ) {
        return;
      }
      const href = (link.getAttribute("href") || "").trim();
      const match = /^#work-(\d+)$/i.exec(href);
      if (!match) return;
      event.preventDefault();
      let sourceRect = null;
      if (link.classList.contains("strip-fallback-card")) {
        const thumb =
          link.querySelector(".strip-fallback-img-wrap") ||
          link.querySelector(".strip-fallback-img") ||
          link;
        const r = thumb.getBoundingClientRect();
        if (r.width > 8 && r.height > 8) {
          sourceRect = {
            left: r.left,
            top: r.top,
            width: r.width,
            height: r.height,
            radius: 8,
            slot: null,
          };
        }
      }
      openWorkByNo(match[1], { sourceRect, sourceSlot: null });
    });

    // Close panel buttons
    document.querySelectorAll("[data-close-panel]").forEach((btn) => {
      btn.addEventListener("click", () => {
        closePagePanels();
        clearUrlHash();
      });
    });

    if (detailCloseBtn) {
      detailCloseBtn.addEventListener("click", () => {
        closeDetail({ clearHash: false, restoreFocus: true });
        if (activePanelKey) {
          history.replaceState(
            null,
            "",
            `${window.location.pathname}${window.location.search}#${activePanelKey}`
          );
        } else {
          clearUrlHash();
        }
      });
    }

    if (detailAllLink) {
      detailAllLink.addEventListener("click", (event) => {
        event.preventDefault();
        closeDetail({ clearHash: false, restoreFocus: false, animate: false });
        window.location.hash = "#work";
      });
    }

    if (detailOverlay) {
      const NEXT_HOLD_REQUIRED_MS = 300;
      const NEXT_WHEEL_GAP_MS = 260;
      const SCROLL_FILL_CAP = 0.88;

      let bottomHoldMs = 0;
      let lastDownIntentMs = 0;
      let autoNextTriggered = false;
      let autoNextCooldownUntil = 0;
      let touchActive = false;
      let touchStartY = 0;
      let touchPullingDown = false;
      let nextTickRaf = 0;
      let lastTickMs = 0;

      const isDetailAtBottom = () => {
        const maxScroll = Math.max(
          0,
          detailOverlay.scrollHeight - detailOverlay.clientHeight
        );
        return maxScroll > 40 && detailOverlay.scrollTop >= maxScroll - 3;
      };

      const renderNextProgress = () => {
        if (!detailNextLink) return;
        const vh = detailOverlay.clientHeight || window.innerHeight || 1;
        const rect = detailNextLink.getBoundingClientRect();
        const scrollRatio = Math.max(
          0,
          Math.min(1, (vh - rect.top) / Math.max(1, rect.height))
        );
        const holdRatio = Math.max(
          0,
          Math.min(1, bottomHoldMs / NEXT_HOLD_REQUIRED_MS)
        );
        const totalRatio = Math.max(
          0,
          Math.min(1, scrollRatio * SCROLL_FILL_CAP + holdRatio * (1 - SCROLL_FILL_CAP))
        );

        detailNextLink.style.setProperty(
          "--next-fill",
          `${(totalRatio * 100).toFixed(2)}%`
        );
        if (detailNextProgressFill) {
          detailNextProgressFill.style.transform = `scaleX(${totalRatio.toFixed(4)})`;
        }
        if (detailNextPctEl) {
          detailNextPctEl.textContent = `${String(Math.round(totalRatio * 100)).padStart(2, "0")}%`;
        }
        const isHolding = holdRatio > 0.02;
        detailNextLink.classList.toggle("is-holding", isHolding);
        if (detailNextHintEl) {
          detailNextHintEl.textContent = isHolding
            ? "CONTINUE SCROLLING…"
            : scrollRatio >= 0.96
              ? "KEEP SCROLLING TO OPEN"
              : "SCROLL TO CONTINUE";
        }
      };

      const syncDetailScrollProgress = () => {
        if (detailProgressFill) {
          const maxScroll = Math.max(
            0,
            detailOverlay.scrollHeight - detailOverlay.clientHeight
          );
          const ratio =
            maxScroll > 0
              ? Math.max(0, Math.min(1, detailOverlay.scrollTop / maxScroll))
              : 0;
          detailProgressFill.style.transform = `scaleX(${ratio.toFixed(4)})`;
        }
        if (!isDetailAtBottom()) {
          bottomHoldMs = 0;
          lastDownIntentMs = 0;
        }
        renderNextProgress();
      };

      const triggerAutoNext = () => {
        if (
          autoNextTriggered ||
          !isDetailOpen ||
          isDetailTransitioning ||
          !activeNextWorkNo
        ) {
          return;
        }
        autoNextTriggered = true;
        autoNextCooldownUntil = performance.now() + 900;
        bottomHoldMs = NEXT_HOLD_REQUIRED_MS;
        renderNextProgress();
        const targetNo = activeNextWorkNo;
        openWorkByNo(targetNo, { sourceRect: null, sourceSlot: null });
      };

      const ensureNextTick = () => {
        if (nextTickRaf) return;
        lastTickMs = performance.now();
        const step = (now) => {
          const dt = Math.min(64, Math.max(0, now - lastTickMs));
          lastTickMs = now;

          if (!isDetailOpen || isDetailTransitioning || autoNextTriggered) {
            nextTickRaf = 0;
            return;
          }

          const atBottom = isDetailAtBottom();
          const continuingTouch = touchActive && touchPullingDown && atBottom;
          const recentWheelIntent =
            atBottom &&
            lastDownIntentMs > 0 &&
            now - lastDownIntentMs <= NEXT_WHEEL_GAP_MS;

          if (continuingTouch) {
            bottomHoldMs = Math.min(NEXT_HOLD_REQUIRED_MS, bottomHoldMs + dt);
          } else if (!recentWheelIntent) {
            bottomHoldMs = Math.max(0, bottomHoldMs - dt * 1.8);
          }

          renderNextProgress();

          if (
            atBottom &&
            bottomHoldMs >= NEXT_HOLD_REQUIRED_MS &&
            now >= autoNextCooldownUntil
          ) {
            nextTickRaf = 0;
            triggerAutoNext();
            return;
          }

          if (bottomHoldMs > 0 || continuingTouch || recentWheelIntent) {
            nextTickRaf = window.requestAnimationFrame(step);
          } else {
            nextTickRaf = 0;
          }
        };
        nextTickRaf = window.requestAnimationFrame(step);
      };

      const registerDownwardScrollAtBottom = () => {
        const now = performance.now();
        if (
          !isDetailOpen ||
          isDetailTransitioning ||
          autoNextTriggered ||
          now < autoNextCooldownUntil ||
          !isDetailAtBottom()
        ) {
          return;
        }

        if (lastDownIntentMs > 0 && now - lastDownIntentMs <= NEXT_WHEEL_GAP_MS) {
          const dt = Math.min(now - lastDownIntentMs, 110);
          bottomHoldMs = Math.min(NEXT_HOLD_REQUIRED_MS, bottomHoldMs + dt);
        }
        lastDownIntentMs = now;
        renderNextProgress();

        if (bottomHoldMs >= NEXT_HOLD_REQUIRED_MS) {
          triggerAutoNext();
          return;
        }
        ensureNextTick();
      };

      resetNextAutoTransitionRef = () => {
        bottomHoldMs = 0;
        lastDownIntentMs = 0;
        touchActive = false;
        touchPullingDown = false;
        autoNextTriggered = false;
        if (nextTickRaf) {
          window.cancelAnimationFrame(nextTickRaf);
          nextTickRaf = 0;
        }
        if (detailNextLink) {
          detailNextLink.style.setProperty("--next-fill", "0%");
          detailNextLink.classList.remove("is-holding");
        }
        if (detailNextProgressFill) {
          detailNextProgressFill.style.transform = "scaleX(0)";
        }
        if (detailNextPctEl) {
          detailNextPctEl.textContent = "00%";
        }
        if (detailNextHintEl) {
          detailNextHintEl.textContent = "SCROLL TO CONTINUE";
        }
      };

      detailOverlay.addEventListener("scroll", syncDetailScrollProgress, {
        passive: true,
      });
      window.addEventListener("resize", syncDetailScrollProgress, {
        passive: true,
      });

      detailOverlay.addEventListener(
        "wheel",
        (e) => {
          if (!isDetailOpen || isDetailTransitioning) return;
          if (e.deltaY >= 2) {
            registerDownwardScrollAtBottom();
          } else if (e.deltaY < -1) {
            bottomHoldMs = 0;
            lastDownIntentMs = 0;
            renderNextProgress();
          }
        },
        { passive: true }
      );

      detailOverlay.addEventListener(
        "touchstart",
        (e) => {
          if (!isDetailOpen || e.touches.length !== 1) return;
          touchActive = true;
          touchStartY = e.touches[0].clientY;
          touchPullingDown = false;
        },
        { passive: true }
      );

      detailOverlay.addEventListener(
        "touchmove",
        (e) => {
          if (!touchActive || !isDetailOpen || e.touches.length !== 1) return;
          const dy = touchStartY - e.touches[0].clientY;
          if (isDetailAtBottom() && dy > 14) {
            if (!touchPullingDown) {
              touchPullingDown = true;
              ensureNextTick();
            }
          } else if (dy < -8) {
            touchPullingDown = false;
            bottomHoldMs = 0;
            renderNextProgress();
          }
        },
        { passive: true }
      );

      const endDetailTouch = () => {
        if (!touchActive) return;
        touchActive = false;
        touchPullingDown = false;
        if (bottomHoldMs > 0) ensureNextTick();
      };
      detailOverlay.addEventListener("touchend", endDetailTouch, {
        passive: true,
      });
      detailOverlay.addEventListener("touchcancel", endDetailTouch, {
        passive: true,
      });

      detailOverlay.addEventListener("keydown", (e) => {
        if (
          e.key === "ArrowDown" ||
          e.key === "PageDown" ||
          (e.key === " " && !e.shiftKey)
        ) {
          registerDownwardScrollAtBottom();
        }
      });

      // Detail gallery image hover cursor tag: [ VIEW 3D ↗ ]
      if (detailCursorEl) {
        const hoverNoneDetailQuery = window.matchMedia("(hover: none)");
        let detailCursorVisible = false;
        let detailCursorX = 0;
        let detailCursorY = 0;
        let detailTargetX = 0;
        let detailTargetY = 0;
        let detailLastClientX = null;
        let detailLastClientY = null;
        let detailCursorRaf = 0;

        const stopDetailCursorLoop = () => {
          if (detailCursorRaf) {
            window.cancelAnimationFrame(detailCursorRaf);
            detailCursorRaf = 0;
          }
        };

        const hideDetailCursor = () => {
          if (detailCursorVisible) {
            detailCursorVisible = false;
            detailCursorEl.setAttribute("data-show", "0");
          }
          stopDetailCursorLoop();
        };

        hideDetailCursorRef = hideDetailCursor;

        const tickDetailCursor = () => {
          detailCursorRaf = 0;
          if (!detailCursorVisible) return;
          const lerp = prefersReducedMotion() ? 1 : 0.25;
          detailCursorX += (detailTargetX - detailCursorX) * lerp;
          detailCursorY += (detailTargetY - detailCursorY) * lerp;
          detailCursorEl.classList.toggle(
            "is-flip-left",
            detailCursorX > window.innerWidth - 155
          );
          detailCursorEl.style.transform = `translate3d(${detailCursorX.toFixed(1)}px, ${detailCursorY.toFixed(1)}px, 0)`;

          if (
            Math.abs(detailTargetX - detailCursorX) > 0.35 ||
            Math.abs(detailTargetY - detailCursorY) > 0.35
          ) {
            detailCursorRaf = window.requestAnimationFrame(tickDetailCursor);
          }
        };

        const syncDetailCursorHover = (clientX, clientY, targetEl) => {
          if (
            !isDetailOpen ||
            isDetailTransitioning ||
            hoverNoneDetailQuery.matches
          ) {
            hideDetailCursor();
            return;
          }
          const hitEl =
            targetEl || document.elementFromPoint(clientX, clientY);
          const onDetailImage = Boolean(
            hitEl &&
              typeof hitEl.closest === "function" &&
              hitEl.closest(".detail-image-wrap, .detail-hero-frame")
          );

          if (!onDetailImage) {
            hideDetailCursor();
            return;
          }

          detailTargetX = clientX;
          detailTargetY = clientY;
          if (!detailCursorVisible) {
            detailCursorVisible = true;
            detailCursorX = clientX;
            detailCursorY = clientY;
            detailCursorEl.classList.toggle(
              "is-flip-left",
              detailCursorX > window.innerWidth - 155
            );
            detailCursorEl.style.transform = `translate3d(${detailCursorX.toFixed(1)}px, ${detailCursorY.toFixed(1)}px, 0)`;
            detailCursorEl.setAttribute("data-show", "1");
          }
          if (!detailCursorRaf) {
            detailCursorRaf = window.requestAnimationFrame(tickDetailCursor);
          }
        };

        detailOverlay.addEventListener("pointermove", (e) => {
          if (e.pointerType !== "mouse") {
            hideDetailCursor();
            return;
          }
          detailLastClientX = e.clientX;
          detailLastClientY = e.clientY;
          syncDetailCursorHover(e.clientX, e.clientY, e.target);
        });

        detailOverlay.addEventListener("pointerleave", () => {
          detailLastClientX = null;
          detailLastClientY = null;
          hideDetailCursor();
        });

        detailOverlay.addEventListener(
          "scroll",
          () => {
            if (detailLastClientX === null || detailLastClientY === null) return;
            syncDetailCursorHover(detailLastClientX, detailLastClientY, null);
          },
          { passive: true }
        );
      }
    }

    // ── Image viewer: [ VIEW 3D ↗ ] — 상세 이미지 클릭 시 전체 화면 + 마우스 따라 기울어지는 3D 뷰
    (() => {
      const viewerEl = document.getElementById("img-viewer");
      if (!viewerEl || !detailOverlay) return;
      const stageEl = viewerEl.querySelector(".img-viewer-stage");
      const imgEl = viewerEl.querySelector(".img-viewer-img");
      const countEl = viewerEl.querySelector(".img-viewer-count");
      const capEl = viewerEl.querySelector(".img-viewer-caption");
      const closeBtn = viewerEl.querySelector(".img-viewer-close");
      const prevBtn = viewerEl.querySelector(".img-viewer-prev");
      const nextBtn = viewerEl.querySelector(".img-viewer-next");
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
      let items = [];
      let idx = 0;
      let isOpen = false;
      let returnFocusEl = null;
      let prevOverflow = "";
      let hideTimer = 0;
      let swipeX = null;

      const collect = () =>
        Array.from(
          detailOverlay.querySelectorAll(".detail-hero-frame img, .detail-image-wrap img")
        )
          .filter((img) => img.getAttribute("src"))
          .map((img) => {
            const fig = img.closest("figure");
            let caption = "";
            if (fig) {
              const c = fig.querySelector(".detail-image-caption");
              caption = c ? c.textContent : "";
            } else {
              const hc = document.getElementById("detail-hero-caption");
              caption = hc && !hc.hidden ? hc.textContent : "";
            }
            return {
              el: img,
              src: img.currentSrc || img.src,
              alt: img.alt || "",
              caption: (caption || "").trim(),
              long: Boolean(img.closest(".is-long-page")),
            };
          });

      const resetTilt = () => {
        imgEl.style.transform = "";
        viewerEl.classList.remove("is-tilting");
      };

      const show = (i) => {
        if (!items.length) return;
        idx = (i + items.length) % items.length;
        const it = items[idx];
        resetTilt();
        viewerEl.classList.toggle("is-long", it.long);
        imgEl.src = it.src;
        imgEl.alt = it.alt;
        countEl.textContent = `${String(idx + 1).padStart(2, "0")} / ${String(items.length).padStart(2, "0")}`;
        capEl.textContent = it.caption;
        const multi = items.length > 1;
        prevBtn.hidden = !multi;
        nextBtn.hidden = !multi;
        stageEl.scrollTop = 0;
      };

      const open = (startImg) => {
        items = collect();
        if (!items.length) return;
        const start = Math.max(0, items.findIndex((it) => it.el === startImg));
        returnFocusEl = document.activeElement;
        window.clearTimeout(hideTimer);
        viewerEl.hidden = false;
        show(start);
        prevOverflow = detailOverlay.style.overflow;
        detailOverlay.style.overflow = "hidden";
        isOpen = true;
        window.requestAnimationFrame(() => viewerEl.classList.add("is-open"));
        try { closeBtn.focus({ preventScroll: true }); } catch (_) {}
      };

      const close = ({ instant = false, restoreFocus = true } = {}) => {
        if (!isOpen) return;
        isOpen = false;
        viewerEl.classList.remove("is-open");
        detailOverlay.style.overflow = prevOverflow;
        resetTilt();
        const finish = () => {
          viewerEl.hidden = true;
          imgEl.removeAttribute("src");
        };
        if (instant) finish();
        else hideTimer = window.setTimeout(finish, 260);
        if (restoreFocus && returnFocusEl && typeof returnFocusEl.focus === "function") {
          try { returnFocusEl.focus({ preventScroll: true }); } catch (_) {}
        }
      };
      window.__sdyCloseImgViewer = close;

      detailOverlay.addEventListener("click", (e) => {
        if (!isDetailOpen || isOpen) return;
        if (e.target.closest("a, button")) return;
        const wrap = e.target.closest(".detail-image-wrap, .detail-hero-frame");
        if (!wrap) return;
        const img = wrap.querySelector("img");
        if (!img || !img.getAttribute("src")) return;
        open(img);
      });

      detailOverlay.addEventListener("keydown", (e) => {
        if (isOpen || (e.key !== "Enter" && e.key !== " ")) return;
        const wrap = e.target.closest && e.target.closest(".detail-image-wrap");
        if (!wrap) return;
        e.preventDefault();
        const img = wrap.querySelector("img");
        if (img && img.getAttribute("src")) open(img);
      });

      closeBtn.addEventListener("click", () => close());
      prevBtn.addEventListener("click", () => show(idx - 1));
      nextBtn.addEventListener("click", () => show(idx + 1));
      viewerEl.addEventListener("click", (e) => {
        if (e.target === viewerEl || e.target === stageEl) close();
      });

      // 3D tilt (mouse only)
      viewerEl.addEventListener("pointermove", (e) => {
        if (!isOpen || e.pointerType !== "mouse" || reduceMotion.matches) return;
        if (viewerEl.classList.contains("is-long")) return;
        const nx = e.clientX / window.innerWidth - 0.5;
        const ny = e.clientY / window.innerHeight - 0.5;
        viewerEl.classList.add("is-tilting");
        imgEl.style.transform = `rotateY(${(nx * 16).toFixed(2)}deg) rotateX(${(-ny * 12).toFixed(2)}deg) translateZ(0)`;
      });
      viewerEl.addEventListener("pointerleave", resetTilt);

      // swipe (touch)
      viewerEl.addEventListener("pointerdown", (e) => {
        swipeX = e.pointerType === "mouse" ? null : e.clientX;
      });
      viewerEl.addEventListener("pointerup", (e) => {
        if (swipeX === null || items.length < 2) return;
        const dx = e.clientX - swipeX;
        swipeX = null;
        if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1));
      });

      // keys: 뷰어가 열려 있으면 상세 페이지의 ESC/포커스 처리보다 먼저 처리
      window.addEventListener(
        "keydown",
        (e) => {
          if (!isOpen) return;
          if (e.key === "Escape") {
            close();
          } else if (e.key === "ArrowLeft" && items.length > 1) {
            show(idx - 1);
          } else if (e.key === "ArrowRight" && items.length > 1) {
            show(idx + 1);
          } else if (e.key === "Tab") {
            const btns = [closeBtn, prevBtn, nextBtn].filter((b) => !b.hidden);
            const cur = btns.indexOf(document.activeElement);
            const next = (cur + (e.shiftKey ? -1 : 1) + btns.length) % btns.length;
            btns[next].focus();
          } else {
            return;
          }
          e.preventDefault();
          e.stopImmediatePropagation();
        },
        true
      );
    })();

    // ESC + Focus trap for Detail Overlay & Page Panels
    document.addEventListener("keydown", (event) => {
      if (isMenuOpen) return;

      if ((isDetailOpen || isDetailTransitioning) && detailOverlay) {
        if (event.key === "Escape") {
          event.preventDefault();
          detailCloseBtn.click();
          return;
        }
        if (event.key === "Tab") {
          const focusables = getFocusableIn(detailOverlay);
          if (focusables.length === 0) return;
          const firstEl = focusables[0];
          const lastEl = focusables[focusables.length - 1];
          if (event.shiftKey && document.activeElement === firstEl) {
            event.preventDefault();
            lastEl.focus();
          } else if (!event.shiftKey && document.activeElement === lastEl) {
            event.preventDefault();
            firstEl.focus();
          }
        }
        return;
      }

      if (activePanelKey && pagePanels[activePanelKey]) {
        const panel = pagePanels[activePanelKey];
        if (event.key === "Escape") {
          event.preventDefault();
          closePagePanels();
          clearUrlHash();
          return;
        }
        if (event.key === "Tab") {
          const focusables = getFocusableIn(panel);
          if (focusables.length === 0) return;
          const firstEl = focusables[0];
          const lastEl = focusables[focusables.length - 1];
          if (event.shiftKey && document.activeElement === firstEl) {
            event.preventDefault();
            lastEl.focus();
          } else if (!event.shiftKey && document.activeElement === lastEl) {
            event.preventDefault();
            firstEl.focus();
          }
        }
      }
    });

    window.addEventListener("hashchange", syncRouteFromHash);
    syncRouteFromHash();
  }

  // 8. Contact 패널 (이메일 복사 1.5초 피드백 + 연도 + 스트립으로 복귀)
  function initContactFooter() {
    const emailEl = document.getElementById("contact-email");
    const copyBtn = document.getElementById("copy-email");
    const footerYearEl = document.getElementById("footer-year");
    const backToTopBtn = document.getElementById("back-to-top");

    if (footerYearEl) {
      footerYearEl.textContent = String(new Date().getFullYear());
    }

    if (backToTopBtn) {
      backToTopBtn.addEventListener("click", () => {
        if (window.location.hash) {
          window.location.hash = "";
        }
      });
    }

    if (copyBtn && emailEl) {
      let resetTimer = null;

      async function copyText(text) {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(text);
          return;
        }
        const temp = document.createElement("textarea");
        temp.value = text;
        temp.setAttribute("readonly", "");
        temp.style.position = "fixed";
        temp.style.opacity = "0";
        document.body.appendChild(temp);
        temp.select();
        document.execCommand("copy");
        document.body.removeChild(temp);
      }

      copyBtn.addEventListener("click", async () => {
        const emailText = emailEl.textContent.trim();
        if (!emailText) return;

        try {
          await copyText(emailText);
          copyBtn.textContent = "[ COPIED ]";

          if (resetTimer) window.clearTimeout(resetTimer);
          resetTimer = window.setTimeout(() => {
            copyBtn.textContent = "[ COPY ]";
            resetTimer = null;
          }, 1500);
        } catch {
          // 클립보드 권한이 거부된 경우 기본 상태 유지
        }
      });
    }
  }

  // 9. 상세 오버레이 이미지: 디자인 보드 원본 비율 유지 (크롭/확대 없이 선명하게 표시)
  function initDetailParallax() {
    refreshDetailParallaxRef = null;
  }

  // 10. 메인 스테이지 [ STRIP ] / [ INDEX ] 보기 전환 + 접힘 애니메이션 + localStorage 기억
  function initStageViewToggle() {
    const stageEl = document.getElementById("hero");
    const stripBtn = document.getElementById("view-toggle-strip");
    const indexBtn = document.getElementById("view-toggle-index");
    const stageIndexEl = document.getElementById("stage-index");
    const stageIndexListEl = document.getElementById("stage-index-list");
    const previewEl = document.getElementById("stage-index-preview");
    const previewImg = document.getElementById("stage-index-preview-img");
    const previewFrame = previewEl
      ? previewEl.querySelector(".stage-index-preview-frame")
      : null;

    if (!stageEl || !stripBtn || !indexBtn || !stageIndexEl || !stageIndexListEl) {
      return;
    }

    // Render single-line INDEX rows: 번호 | 제목 | 분류 | 연도
    stageIndexListEl.innerHTML = "";
    const fragment = document.createDocumentFragment();

    sortedWorks.forEach((work, idx) => {
      const noText = formatNo(work.no);
      const leadSrc = getLeadImageSrc(work);
      const leadAlt = formatWorkImageAlt(work, 1);

      const li = document.createElement("li");
      li.className = "stage-index-item";

      const link = document.createElement("a");
      link.href = `#work-${noText}`;
      link.className = "stage-index-row";
      link.dataset.workNo = noText;
      link.dataset.previewSrc = leadSrc;
      link.dataset.previewAlt = leadAlt;
      link.dataset.cardBg = work.cardBg || "";
      link.style.setProperty("--row-delay", `${idx * 26}ms`);

      const noEl = document.createElement("span");
      noEl.className = "stage-index-no";
      noEl.textContent = `[${noText}]`;

      const titleWrap = document.createElement("span");
      titleWrap.className = "stage-index-title";

      const titleEn = document.createElement("span");
      titleEn.className = "stage-index-title-en";
      titleEn.textContent = work.titleEn || work.title || "";
      titleWrap.appendChild(titleEn);

      if (work.title && work.titleEn) {
        const titleKo = document.createElement("span");
        titleKo.className = "stage-index-title-ko";
        titleKo.textContent = work.title;
        titleWrap.appendChild(titleKo);
      }

      const catEl = document.createElement("span");
      catEl.className = "stage-index-cat";
      catEl.textContent = work.category || "";

      const yearEl = document.createElement("span");
      yearEl.className = "stage-index-year";
      yearEl.textContent = work.year || "";

      link.append(noEl, titleWrap, catEl, yearEl);
      li.appendChild(link);
      fragment.appendChild(li);
    });

    stageIndexListEl.appendChild(fragment);

    // Mouse-following lead image preview on INDEX rows
    const hoverMedia = window.matchMedia("(hover: hover)");
    const PREVIEW_W = 320;
    const PREVIEW_H = 240;
    const OFFSET_X = 24;
    const OFFSET_Y = -PREVIEW_H / 2;
    const LERP = 0.16;

    let previewVisible = false;
    let previewRafId = null;
    let previewSrc = "";
    let pTargetX = 0;
    let pTargetY = 0;
    let pCurX = 0;
    let pCurY = 0;

    function calcPreviewPos(clientX, clientY) {
      const margin = 16;
      let x = clientX + OFFSET_X;
      let y = clientY + OFFSET_Y;
      if (x + PREVIEW_W + margin > window.innerWidth) {
        x = clientX - PREVIEW_W - OFFSET_X;
      }
      x = Math.max(margin, Math.min(x, window.innerWidth - PREVIEW_W - margin));
      y = Math.max(margin, Math.min(y, window.innerHeight - PREVIEW_H - margin));
      return { x, y };
    }

    function applyPreviewPos(x, y) {
      if (!previewEl) return;
      previewEl.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
    }

    function tickPreview() {
      pCurX += (pTargetX - pCurX) * LERP;
      pCurY += (pTargetY - pCurY) * LERP;
      applyPreviewPos(pCurX, pCurY);
      if (previewVisible) {
        previewRafId = window.requestAnimationFrame(tickPreview);
      } else {
        previewRafId = null;
      }
    }

    function hideIndexPreview() {
      if (!previewVisible || !previewEl) return;
      previewVisible = false;
      previewEl.classList.remove("is-visible");
      if (previewRafId !== null) {
        window.cancelAnimationFrame(previewRafId);
        previewRafId = null;
      }
    }

    function showIndexPreview(src, alt, cardBg, clientX, clientY) {
      if (!previewEl || !previewImg || !hoverMedia.matches) return;
      if (!src || isDetailOpen || isMenuOpen || activePanelKey !== null) {
        hideIndexPreview();
        return;
      }
      if (previewFrame && cardBg) {
        previewFrame.style.setProperty("--card-bg", cardBg);
      }
      if (previewSrc !== src) {
        previewSrc = src;
        loadCachedImage(src);
        previewImg.src = src;
      }
      if (alt) {
        previewImg.alt = alt;
      }
      const next = calcPreviewPos(clientX, clientY);
      pTargetX = next.x;
      pTargetY = next.y;
      if (!previewVisible) {
        pCurX = pTargetX;
        pCurY = pTargetY;
        applyPreviewPos(pCurX, pCurY);
        previewVisible = true;
        previewEl.classList.add("is-visible");
        if (previewRafId === null) {
          previewRafId = window.requestAnimationFrame(tickPreview);
        }
      }
    }

    stageIndexListEl.addEventListener("mouseover", (event) => {
      if (!hoverMedia.matches || currentViewMode !== "index" || isViewTransitioning) {
        return;
      }
      const row = event.target.closest(".stage-index-row");
      if (!row) return;
      showIndexPreview(
        row.dataset.previewSrc || "",
        row.dataset.previewAlt || "",
        row.dataset.cardBg || "",
        event.clientX,
        event.clientY
      );
    });

    stageIndexListEl.addEventListener("mousemove", (event) => {
      if (!hoverMedia.matches || !previewVisible) return;
      const next = calcPreviewPos(event.clientX, event.clientY);
      pTargetX = next.x;
      pTargetY = next.y;
    });

    stageIndexListEl.addEventListener("mouseleave", hideIndexPreview);
    stageIndexListEl.addEventListener("click", hideIndexPreview);
    window.addEventListener("hashchange", hideIndexPreview);

    function updateToggleButtons(mode) {
      const isIndex = mode === "index";
      stripBtn.classList.toggle("is-active", !isIndex);
      stripBtn.setAttribute("aria-selected", String(!isIndex));
      indexBtn.classList.toggle("is-active", isIndex);
      indexBtn.setAttribute("aria-selected", String(isIndex));
    }

    function applyImmediateMode(mode) {
      currentViewMode = mode;
      updateToggleButtons(mode);
      hideIndexPreview();
      stageEl.classList.remove("is-strip-instant");
      if (mode === "index") {
        document.documentElement.classList.add("view-index");
        stageEl.classList.add("is-strip-hidden");
        stageIndexEl.hidden = false;
        stageIndexEl.classList.remove(
          "is-measuring",
          "is-fading-out",
          "is-unfold-prep",
          "is-unfold-in"
        );
      } else {
        document.documentElement.classList.remove("view-index");
        stageEl.classList.remove("is-strip-hidden");
        stageIndexEl.hidden = true;
        stageIndexEl.classList.remove(
          "is-measuring",
          "is-fading-out",
          "is-unfold-prep",
          "is-unfold-in"
        );
      }
    }

    function collectRowRects() {
      const map = new Map();
      stageIndexListEl.querySelectorAll(".stage-index-row").forEach((row) => {
        const no = row.dataset.workNo;
        if (!no) return;
        const r = row.getBoundingClientRect();
        if (r.width > 10 && r.height > 4) {
          map.set(no, r);
        }
      });
      return map;
    }

    function createFoldClone(work, rect) {
      const clone = document.createElement("div");
      clone.className = "view-fold-clone";
      const padX = Math.max(8, Math.round(rect.width * 0.08));
      const padY = Math.max(8, Math.round(rect.height * 0.1));
      clone.style.left = `${rect.left}px`;
      clone.style.top = `${rect.top}px`;
      clone.style.width = `${rect.width}px`;
      clone.style.height = `${rect.height}px`;
      clone.style.padding = `${padY}px ${padX}px`;
      if (work.cardBg) {
        clone.style.setProperty("--card-bg", work.cardBg);
      }
      if (work.cardBgEdge) {
        clone.style.setProperty("--card-bg-edge", work.cardBgEdge);
      }

      const leadSrc = getLeadImageSrc(work);
      if (leadSrc) {
        loadCachedImage(leadSrc);
        const img = document.createElement("img");
        img.className = "view-fold-clone-img";
        img.decoding = "sync";
        img.src = leadSrc;
        img.alt = "";
        clone.appendChild(img);
      }

      document.body.appendChild(clone);
      return clone;
    }

    let foldToken = 0;
    let activeFoldCleanup = null;

    function cancelFoldTransition() {
      foldToken += 1;
      if (typeof activeFoldCleanup === "function") {
        const fn = activeFoldCleanup;
        activeFoldCleanup = null;
        fn();
      }
      isViewTransitioning = false;
    }

    function switchViewMode(nextMode) {
      if (nextMode !== "strip" && nextMode !== "index") return;
      if (nextMode === currentViewMode && !isViewTransitioning) return;

      cancelFoldTransition();
      saveViewMode(nextMode);
      hideIndexPreview();

      if (
        prefersReducedMotion() ||
        typeof Element.prototype.animate !== "function" ||
        typeof getVisibleStripCardRectsRef !== "function"
      ) {
        applyImmediateMode(nextMode);
        return;
      }

      const token = ++foldToken;
      const FOLD_DURATION = 580;
      const UNFOLD_DURATION = 600;
      const FOLD_EASING = "cubic-bezier(0.65, 0, 0.2, 1)";
      const UNFOLD_EASING = "cubic-bezier(0.16, 1, 0.3, 1)";
      const STAGGER_MS = 20;

      if (nextMode === "index") {
        const visibleCards = getVisibleStripCardRectsRef();
        if (!visibleCards || visibleCards.length === 0) {
          applyImmediateMode("index");
          return;
        }

        isViewTransitioning = true;
        currentViewMode = "index";
        updateToggleButtons("index");

        // Measure exact final row positions invisibly before folding
        stageIndexEl.scrollTop = 0;
        stageIndexEl.hidden = false;
        stageIndexEl.classList.remove("is-fading-out", "is-unfold-in");
        stageIndexEl.classList.add("is-measuring", "is-unfold-prep");
        void stageIndexEl.offsetWidth;
        const rowRects = collectRowRects();
        const indexBounds = stageIndexEl.getBoundingClientRect();
        const minRowY = Math.max(indexBounds.top + 28, 120);
        const maxRowY = Math.max(minRowY + 40, window.innerHeight - 36);

        const clones = [];
        const anims = [];

        visibleCards.forEach((item, idx) => {
          const rowRect = rowRects.get(item.workNo);
          if (!rowRect) return;
          const cardRect = item.rect;
          const clone = createFoldClone(item.work, cardRect);
          clones.push(clone);

          const startX = cardRect.left + cardRect.width * 0.5;
          const startY = cardRect.top + cardRect.height * 0.5;
          const targetX = rowRect.left + Math.min(rowRect.width * 0.16, 160);
          const targetY = Math.min(
            maxRowY,
            Math.max(minRowY, rowRect.top + rowRect.height * 0.5)
          );
          const dx = targetX - startX;
          const dy = targetY - startY;

          const anim = clone.animate(
            [
              {
                transform: "translate3d(0px, 0px, 0) scale(1, 1)",
                opacity: 1,
              },
              {
                offset: 0.48,
                transform: `translate3d(${(dx * 0.54).toFixed(1)}px, ${(dy * 0.54).toFixed(1)}px, 0) scale(0.62, 0.42)`,
                opacity: 0.78,
              },
              {
                transform: `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(0.28, 0.06)`,
                opacity: 0,
              },
            ],
            {
              duration: FOLD_DURATION,
              delay: idx * STAGGER_MS,
              easing: FOLD_EASING,
              fill: "both",
            }
          );
          anims.push(anim);
        });

        // Hide WebGL canvas immediately on the exact frame clones appear (zero double-image ghosting)
        stageEl.classList.add("is-strip-instant", "is-strip-hidden");
        document.documentElement.classList.add("view-index");

        // Reveal rows gliding smoothly into place right as cards tuck in
        const revealTimer = window.setTimeout(() => {
          if (token !== foldToken) return;
          stageIndexEl.classList.remove("is-measuring");
          void stageIndexEl.offsetWidth;
          stageIndexEl.classList.remove("is-unfold-prep");
          stageIndexEl.classList.add("is-unfold-in");
        }, 170);

        const cleanup = () => {
          window.clearTimeout(revealTimer);
          anims.forEach((a) => {
            try {
              a.cancel();
            } catch {
              // Ignore
            }
          });
          clones.forEach((c) => c.remove());
          stageEl.classList.remove("is-strip-instant");
          stageIndexEl.classList.remove(
            "is-measuring",
            "is-unfold-prep",
            "is-unfold-in"
          );
        };
        activeFoldCleanup = cleanup;

        if (anims.length === 0) {
          applyImmediateMode("index");
          isViewTransitioning = false;
          return;
        }

        Promise.all(anims.map((a) => a.finished.catch(() => {}))).then(() => {
          if (token !== foldToken) return;
          activeFoldCleanup = null;
          clones.forEach((c) => c.remove());
          stageEl.classList.remove("is-strip-instant");
          isViewTransitioning = false;
          window.setTimeout(() => {
            if (token === foldToken) {
              stageIndexEl.classList.remove("is-unfold-in");
            }
          }, 520);
        });
      } else {
        // INDEX -> STRIP: dissolve list & unfold cards smoothly into the curved strip with zero-blink handoff
        const rowRects = collectRowRects();
        const visibleCards = getVisibleStripCardRectsRef();
        if (!visibleCards || visibleCards.length === 0 || rowRects.size === 0) {
          applyImmediateMode("strip");
          return;
        }

        isViewTransitioning = true;
        currentViewMode = "strip";
        updateToggleButtons("strip");

        const indexBounds = stageIndexEl.getBoundingClientRect();
        const minRowY = Math.max(indexBounds.top + 28, 120);
        const maxRowY = Math.max(minRowY + 40, window.innerHeight - 36);

        // Glide kicker back down toward strip while list dissolves smoothly
        stageEl.classList.remove("is-strip-instant");
        stageEl.classList.add("is-strip-hidden");
        document.documentElement.classList.remove("view-index");
        stageIndexEl.classList.add("is-fading-out");

        const clones = [];
        const anims = [];
        const fadeOutAnims = [];

        visibleCards.forEach((item, idx) => {
          const rowRect = rowRects.get(item.workNo);
          if (!rowRect) return;
          const cardRect = item.rect;
          const clone = createFoldClone(item.work, cardRect);
          clones.push(clone);

          const targetX = cardRect.left + cardRect.width * 0.5;
          const targetY = cardRect.top + cardRect.height * 0.5;
          const startX = rowRect.left + Math.min(rowRect.width * 0.16, 160);
          const startY = Math.min(
            maxRowY,
            Math.max(minRowY, rowRect.top + rowRect.height * 0.5)
          );
          const dx = startX - targetX;
          const dy = startY - targetY;

          const anim = clone.animate(
            [
              {
                transform: `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(0.28, 0.06)`,
                opacity: 0,
              },
              {
                offset: 0.42,
                transform: `translate3d(${(dx * 0.28).toFixed(1)}px, ${(dy * 0.28).toFixed(1)}px, 0) scale(0.74, 0.58)`,
                opacity: 0.9,
              },
              {
                transform: "translate3d(0px, 0px, 0) scale(1, 1)",
                opacity: 1,
              },
            ],
            {
              duration: UNFOLD_DURATION,
              delay: 36 + idx * STAGGER_MS,
              easing: UNFOLD_EASING,
              fill: "both",
            }
          );
          anims.push(anim);
        });

        // Reveal live WebGL strip gently underneath as clones arrive (zero black flash!)
        const stripRevealTimer = window.setTimeout(() => {
          if (token !== foldToken) return;
          stageIndexEl.hidden = true;
          stageIndexEl.classList.remove("is-fading-out");
          stageEl.classList.remove("is-strip-hidden");
        }, 420);

        const cleanup = () => {
          window.clearTimeout(stripRevealTimer);
          anims.forEach((a) => {
            try {
              a.cancel();
            } catch {
              // Ignore
            }
          });
          fadeOutAnims.forEach((a) => {
            try {
              a.cancel();
            } catch {
              // Ignore
            }
          });
          clones.forEach((c) => c.remove());
        };
        activeFoldCleanup = cleanup;

        if (anims.length === 0) {
          window.clearTimeout(stripRevealTimer);
          applyImmediateMode("strip");
          isViewTransitioning = false;
          return;
        }

        Promise.all(anims.map((a) => a.finished.catch(() => {}))).then(() => {
          if (token !== foldToken) return;
          stageIndexEl.hidden = true;
          stageIndexEl.classList.remove("is-fading-out");
          stageEl.classList.remove("is-strip-hidden");

          // Smoothly crossfade clones off on top of the already-visible WebGL strip
          clones.forEach((clone) => {
            const fade = clone.animate([{ opacity: 1 }, { opacity: 0 }], {
              duration: 190,
              easing: "ease-out",
              fill: "forwards",
            });
            fadeOutAnims.push(fade);
          });

          Promise.all(
            fadeOutAnims.map((a) => a.finished.catch(() => {}))
          ).then(() => {
            if (token !== foldToken) return;
            activeFoldCleanup = null;
            clones.forEach((c) => c.remove());
            isViewTransitioning = false;
          });
        });
      }
    }

    stripBtn.addEventListener("click", () => switchViewMode("strip"));
    indexBtn.addEventListener("click", () => switchViewMode("index"));

    // Restore persisted choice from localStorage on boot
    applyImmediateMode(currentViewMode);
  }

  // 11. Hover Text Scramble (Detail [NO] labels + Menu items)
  function initTextScramble() {
    const directTargets = [
      detailBarNo,
      detailKickerNo,
      detailPrevNo,
      detailNextNo,
      menuToggle,
      ...headerNavLinks,
      ...document.querySelectorAll(
        ".header-social, .menu-meta-link, .view-toggle-btn"
      ),
    ];

    directTargets.forEach((el) => {
      if (!el) return;
      el.addEventListener("mouseenter", () => {
        scrambleElement(el);
      });
    });

    if (menuWorksList) {
      menuWorksList.addEventListener("pointerover", (event) => {
        if (event.pointerType === "touch") return;
        const link = event.target.closest(".menu-work-link");
        if (!link) return;
        if (event.relatedTarget && link.contains(event.relatedTarget)) return;
        const noEl = link.querySelector(".menu-work-no");
        const titleEl = link.querySelector(".menu-work-title");
        const yearEl = link.querySelector(".menu-work-year");
        if (noEl) scrambleElement(noEl);
        if (titleEl) scrambleElement(titleEl);
        if (yearEl) scrambleElement(yearEl);
      });
    }
  }

  // Initialize everything
  syncSocialLinks();
  renderWorkCount();
  renderMenuWorks();
  renderWorkList();
  initGoboWorkStrip();
  initStageViewToggle();
  initWorkHoverPreview();
  initMenuOverlay();
  initDetailParallax();
  initRouterAndOverlays();
  initContactFooter();
  initTextScramble();
})();
