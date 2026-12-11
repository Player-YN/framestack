import { westMarkets } from "@/lib/markets-west";
import { itArMarkets } from "@/lib/markets-it-ar";

export type MarketLocale = "ja" | "ko" | "hi" | "zh-Hant" | "es" | "pt" | "de" | "fr" | "it" | "ar";

export interface MarketSource {
  url: string;
  label: string;
  note: string;
}

/** A query actually run on queriedOn, the page it surfaced, then the official page used to verify claims. */
export interface MarketDiscovery {
  query: string;
  queriedOn: string;
  foundUrl: string;
  foundLabel: string;
  foundNote: string;
  officialUrl: string;
  officialLabel: string;
  gap: string;
}

export interface MarketFact {
  label: string;
  text: string;
}

export interface MarketTool {
  slug: string;
  brand: string;
  officialUrl: string;
  metaTitle: string;
  metaDescription: string;
  heading: string;
  lede: string;
  scenario: string;
  fits: string[];
  unfit: string[];
  facts: MarketFact[];
  limits: string[];
  discovery: MarketDiscovery;
  sources: MarketSource[];
}

export interface MarketCriterion {
  label: string;
  left: string;
  right: string;
}

export interface MarketCompare {
  slug: string;
  left: string;
  right: string;
  metaTitle: string;
  metaDescription: string;
  heading: string;
  lede: string;
  criteria: MarketCriterion[];
  chooseLeft: string;
  chooseRight: string;
  neither: string;
}

export interface MarketCopy {
  locale: MarketLocale;
  htmlLang: string;
  ogLocale: string;
  dir?: "ltr" | "rtl";
  copyDay?: string;
  path: string;
  nativeName: string;
  metaTitle: string;
  metaDescription: string;
  heading: string;
  lede: string;
  scenarioTitle: string;
  scenario: string;
  criteriaTitle: string;
  criteria: string[];
  gapsTitle: string;
  gaps: string[];
  ui: {
    review: string;
    sources: string;
    provenance: string;
    query: string;
    found: string;
    verified: string;
    limits: string;
    fits: string;
    unfit: string;
    scenario: string;
    notRanking: string;
    official: string;
    checked: string;
    directoryEn: string;
    directoryZh: string;
    menu: string;
    choose: string;
    tools: string;
    otherLocales: string;
    otherLocalesNote: string;
    home: string;
  };
  tools: MarketTool[];
  compare: MarketCompare;
}

/**
 * Day this market editorial was written. Each listing's source-check day is
 * discovery.queriedOn. Sitemap lastmod takes the later of the two, not the
 * deploy clock.
 */
export const MARKET_COPY_DAY = "2026-11-07";
const checked = MARKET_COPY_DAY;

const existing4: MarketCopy[] = [
  {
    locale: "ja",
    htmlLang: "ja",
    ogLocale: "ja_JP",
    path: "/ja",
    nativeName: "日本語",
    metaTitle: "日本語のインタビュー粗編集と研修動画の内製",
    metaDescription:
      "日本語インタビューの字幕・テキスト粗編集と、社内研修・マニュアル動画の内製を、2026-11-07に読んだ公式ページの範囲で分けます。順位表ではありません。",
    heading: "日本語のインタビュー粗編集と、研修動画の内製",
    lede: "言い直しの多いインタビューを字幕付きで整える作業と、会社の手順を動画にする作業は、使う画面も契約の形も違います。テキストから法人向けの動画を生成する仕事は、そのどちらとも別です。順位は付けません。",
    scenarioTitle: "このページが想定している作業",
    scenario:
      "収録済みの日本語インタビューや解説から、言い淀みをテキストで探して粗く切り、公開前に字幕を読み直す。もう一方は、研修や操作手順を社内で動画にし、ナレーションや翻訳を見積のオプションとして比較する仕事です。",
    criteriaTitle: "先に見る基準",
    criteria: [
      "手元にあるのが完成前の日本語収録か、これから社内向けに作る教材か。",
      "編集画面で自分たちが切るのか、導入支援と個別見積が要るのか。",
      "外部のエージェントや API から操作したいのか。今回のページでは、その接続は確認できません。",
      "金額がページに無いことを、無料だとは扱わない。",
    ],
    gapsTitle: "まだ置いていないもの",
    gaps: [
      "日本の会社だと確認できた道具だけを集めた一覧ではありません。Vrew は日本語サイトがあるだけで、日本企業とは書いていません。",
      "API キー、MCP の接続、税込価格、契約年数は未確認です。",
      "韓国・インド・繁体中文のページは、この文章の翻訳ではなく別の市場です。",
      "日本語の字幕粗編集を、日本企業の製品だけで置き換える候補は、この確認ではまだありません。",
    ],
    ui: {
      review: "文章は公式ページを読んで編集しています。母語話者による校閲はまだです。",
      sources: "読んだ公式ページ",
      provenance: "日本語の検索で見つかった場所",
      query: "検索語",
      found: "見つかったページ",
      verified: "その後に確認した公式ページ",
      limits: "今回は書いていないこと",
      fits: "向いている作業",
      unfit: "向いていない作業",
      scenario: "想定している作業",
      notRanking: "これは順位表ではありません。条件が違う道具を、混ぜずに比べています。",
      official: "公式ページを開く",
      checked: `確認日 ${checked}（上海）`,
      directoryEn: "英語のツールディレクトリ",
      directoryZh: "簡体字のディレクトリ",
      menu: "メニュー",
      choose: "選び方",
      tools: "この市場で見ている道具",
      otherLocales: "ほかの市場",
      otherLocalesNote: "同じ記事の翻訳ではありません。市場ごとの別ページです。",
      home: "この市場",
    },
    tools: [
      {
        slug: "vrew",
        brand: "Vrew",
        officialUrl: "https://vrew.ai/ja/",
        metaTitle: "Vrewで日本語インタビューの字幕とテキスト粗編集",
        metaDescription:
          "Vrewの日本語サイトで確認できた自動字幕とテキスト編集の範囲です。日本企業ではなく、APIとMCPは未確認。金額の未掲載は無料ではありません。",
        heading: "Vrewで、日本語の言い直しをテキストから切る",
        lede: "Vrew の日本語サイトは、音声認識で字幕を作り、テキストを見ながらカットし、脚本から動画を組み立てる使い方を案内しています。公開前に字幕を読み直す前提の道具です。",
        scenario:
          "日本語のインタビューや解説を収録したあと、「どこで言い間違えたか」を耳だけで探さず、文字を見て粗いカットを入れる。長い素材に字幕を載せてから、人が直す作業です。",
        fits: [
          "収録済みの話し言葉を、字幕とテキストのカットで先に整えたい。",
          "Mac、Windows、Ubuntu のデスクトップアプリとして入れる前提を受け入れられる。サイトはその3つを案内しています。",
        ],
        unfit: [
          "外部のチャットや MCP からタイムラインを操作する前提。この確認では、その接続は出ていません。",
          "専任の導入支援や個別見積で社内展開したい。その説明は Video BRAIN の料金ページ側にあります。",
          "日本の会社の製品だと社内で説明する。日本語サイトはそれを示していません。運営会社の所在は、韓国語サイトのフッターに주식회사 보이저엑스（VoyagerX）、ソウル市瑞草区とあります。",
        ],
        facts: [
          { label: "確認できた操作", text: "音声認識による字幕の自動生成、テキストベースの動画制作、500以上のAI音声、脚本と動画をまとめて作る案内。" },
          { label: "操作の場所", text: "編集アプリの画面です。外部エージェントから制御できた事実ではありません。" },
          { label: "API / MCP", text: "未確認。未確認は「無い」とも「ある」とも書きません。" },
          { label: "料金", text: "基礎プランの金額は未確認です。未確認は無料を意味しません。" },
        ],
        limits: [
          "顧客の声に研修資料という言葉はありましたが、法人向けの見積体系としては読んでいません。",
          "母語話者の校閲前です。",
        ],
        discovery: {
          query: "Vrew 字幕 インタビュー テキスト編集",
          queriedOn: checked,
          foundUrl: "https://douga-edit-lab.com/vrew-auto-subtitle-guide/",
          foundLabel: "動画編集Labの日本語解説",
          foundNote: "この日本語クエリでは、公式サイトとは別の解説が上位に出ました。インタビューや講座の字幕とカットに触れています。そこに書かれた料金や精度の数字は採用していません。",
          officialUrl: "https://vrew.ai/ja/",
          officialLabel: "Vrew 日本語サイト",
          gap: "日本語で見つかったことは、日本企業である証拠ではありません。運営会社の表示は韓国語サイトのままです。",
        },
        sources: [
          { url: "https://vrew.ai/ja/", label: "Vrew 日本語サイト", note: "自動字幕、テキスト編集、対応OS。" },
          { url: "https://vrew.ai/ko/", label: "Vrew 韓国語サイトの運営者表示", note: "주식회사 보이저엑스（VoyagerX）とソウルの住所。日本企業である根拠には使いません。" },
        ],
      },
      {
        slug: "video-brain",
        brand: "Video BRAIN",
        officialUrl: "https://video-b.com/",
        metaTitle: "Video BRAINで社内研修とマニュアル動画を見積もる",
        metaDescription:
          "Video BRAINの日本語サイトは企業研修と動画マニュアルを掲げ、料金は初期費用と個別見積です。ナレーションや多言語はオプション。APIとMCPは未確認。",
        heading: "Video BRAINで、研修と手順動画を内製の見積にする",
        lede: "Video BRAIN の日本語サイトは、全社の教育研修と、動画マニュアルによる手順の共有を用途として掲げています。料金は初期費用にプランを足した個別見積です。",
        scenario:
          "日本の社内で、研修や操作手順を動画にして残したい。必要な機能と導入支援を見積に含めて、ナレーションや翻訳をオプションとして足すかどうかを決める仕事です。",
        fits: [
          "企業の研修、手順、社内向けの動画を、導入支援つきで比較したい。",
          "ナレーション生成、音声の文字起こし、日本語から英語への翻訳、49言語パックを、基本料金に含まれるものではなくオプションとして見たい。",
        ],
        unfit: [
          "公開ページの金額だけで席数を計算する。料金ページは個別見積で、税や最低席数は書いていません。",
          "外部 API や MCP で無人編集する。今回のページには、その接続がありません。",
          "シェアや導入社数を、こちらの計測結果として社内資料に転記する。",
        ],
        facts: [
          { label: "確認できた用途", text: "トップページに、全社教育研修の強化と、動画マニュアルによる効率化が並びます。" },
          { label: "料金の形", text: "初期費用＋プラン。基本機能とオプションを組み合わせて個別に見積もる、と料金ページにあります。" },
          { label: "オプションの例", text: "ナレーション生成、スピーチダイジェスト（音声の文字起こし）、日本語から英語の自動翻訳、全49言語の多言語化パック。" },
          { label: "API / MCP", text: "未確認。AIを使った制作画面であって、外部からの操作確認ではありません。" },
        ],
        limits: [
          "本社所在地は、今回読んだ2ページだけでは確定していません。",
          "49言語パックを、すべてのプランに含まれる機能だとは書いていません。",
        ],
        discovery: {
          query: "Video BRAIN 研修 動画マニュアル 見積",
          queriedOn: checked,
          foundUrl: "https://video-b.com/solution-human-resource-development/",
          foundLabel: "Video BRAIN の研修ページ",
          foundNote: "同じ日本語クエリの上位は、ベンダー自身の研修ページと料金ページでした。独立した第三者の記事は、この検索の上位にはありません。",
          officialUrl: "https://video-b.com/plan/",
          officialLabel: "料金プラン",
          gap: "日本語での発見は公式サイトの中です。トップページのシェア表示は、こちらの計測としては使っていません。",
        },
        sources: [
          { url: "https://video-b.com/", label: "Video BRAIN トップ", note: "企業の研修と動画マニュアル。" },
          { url: "https://video-b.com/plan/", label: "料金プラン", note: "初期費用と個別見積、ナレーションと言語のオプション。" },
        ],
      },
      {
        slug: "nolang",
        brand: "NoLang for Business",
        officialUrl: "https://no-lang.com/business",
        metaTitle: "NoLang for Businessはテキストから法人動画を生成する",
        metaDescription:
          "NoLangの法人ページは、テキストからスライドと動画、アバター、ボイスクローンを案内します。ビジネス欄に月額100,000の表示。税と契約期間はその欄にありません。字幕の粗編集でもMCPでもありません。",
        heading: "NoLangは、資料の文章から法人向け動画を起こす",
        lede: "NoLang for Business のページは、テキストからスライドと動画を作り、1枚の画像からアバターを動かし、短い音声から声を再現すると書いています。収録済みの言い直しを切る道具ではありません。",
        scenario: "社内報や商品説明、観光案内のように、もとになる文章や資料があり、本人が毎回カメラの前に立たずに動画へしたい仕事です。",
        fits: [
          "文章やスライドが先にあり、撮影済みのインタビューを切る仕事ではない。",
          "開発元を日本の自社開発だとページが言っていることを、導入検討の出発点にできる。ページは株式会社Mavericksが自社で開発・運用し、国産だと書いています。登記の再確認はしていません。",
        ],
        unfit: [
          "インタビューの言い淀みをテキストで切る。その作業は Vrew のページ側です。",
          "研修動画を初期費用と個別見積で比べる。その形は Video BRAIN の料金ページです。",
          "外部MCPとして接続できたと言う。ページには API の案内と curl の断片はあります。開発者ドキュメント一式と MCP の接続は、今回読んでいません。",
          "月額100,000を、税込の席単価や最短契約として社内資料に書く。ビジネス欄に月額100,000の表示はあります。税と契約期間はその欄にありません。",
        ],
        facts: [
          { label: "確認できた機能", text: "テキストからスライドと動画、テンプレート、34言語への展開、1枚の画像からのアバター、短い音声からのボイスクローン。" },
          { label: "開発元の自己表示", text: "株式会社Mavericksが代理店を介さず自社開発し、国産だとページにあります。ISO/IEC 27001:2022 と ISO 9001:2015 の認証取得もページにあります。認証書そのものは見ていません。" },
          { label: "料金の表示", text: "ビジネスプランの欄に月額100,000。税込か、最低利用期間かは、その欄からは読めません。未掲載の別料金を無料だとは扱いません。" },
          { label: "API / MCP", text: "API連携とOEMの案内、およびステータス確認の curl 例があります。MCPは未確認です。" },
        ],
        limits: [
          "ユーザー数No.1、導入500社、日本最大級は、ページの宣伝であり、こちらの計測ではありません。",
          "母語話者の校閲前です。",
        ],
        discovery: {
          query: "日本 国産 AI動画編集 ツール VideoBrain 以外 企業向け",
          queriedOn: checked,
          foundUrl: "https://no-lang.com/business",
          foundLabel: "NoLang for Business",
          foundNote: "この日本語クエリで記録された着地は、第三者の記事ではなく公式の法人ページそのものです。機能と金額の確認も、同じページで行いました。",
          officialUrl: "https://no-lang.com/business",
          officialLabel: "NoLang for Business",
          gap: "公式ページへの直着であり、独立した日本語レビューは、このクエリの記録にはありません。国産はページの自己表示です。",
        },
        sources: [{ url: "https://no-lang.com/business", label: "NoLang for Business", note: "生成、アバター、月額100,000の表示、APIの断片。" }],
      },
    ],
    compare: {
      slug: "vrew-vs-video-brain",
      left: "vrew",
      right: "video-brain",
      metaTitle: "VrewとVideo BRAINの選び方",
      metaDescription:
        "日本語インタビューのテキスト粗編集ならVrew、社内研修の内製見積ならVideo BRAIN。順位ではなく、素材・契約・未確認のAPIで分けます。",
      heading: "Vrew と Video BRAIN を、作業で分ける",
      lede: "二つを上下に並べるページではありません。収録済みの話し言葉を文字で切るのか、組織の教材を見積から入れるのかで分かれます。",
      criteria: [
        { label: "手元の素材", left: "収録済みの日本語インタビューや解説。", right: "これから社内向けに作る研修・手順。" },
        { label: "触る場所", left: "字幕とテキストのカットがある編集アプリ。", right: "導入支援と個別見積を含む法人向けの制作サービス。" },
        { label: "言語の根拠", left: "日本語サイトの機能説明。運営は韓国語サイトではソウルの VoyagerX。", right: "日本語の法人向けサイト。本社所在はこの確認では未確定。" },
        { label: "外部連携", left: "APIもMCPも未確認。", right: "APIもMCPも未確認。見積のオプションは製品画面の機能。" },
        { label: "お金", left: "基礎金額は未確認。無料とは書かない。", right: "初期費用＋プランの個別見積。税と最低契約は未確認。" },
      ],
      chooseLeft: "言い間違いの位置を文字で探して、字幕を人が直す仕事なら Vrew を先に開く。",
      chooseRight: "研修やマニュアルを、機能の組み合わせと導入支援の見積で比べるなら Video BRAIN を先に開く。",
      neither: "チャットからタイムラインを操作する MCP や、公開APIの呼び出しは、どちらのページでも確認していません。その要件なら、この二つでは決められません。",
    },
  },
  {
    locale: "ko",
    htmlLang: "ko",
    ogLocale: "ko_KR",
    path: "/ko",
    nativeName: "한국어",
    metaTitle: "한국어 강의 자막과 편집 화면 안의 숏폼",
    metaDescription:
      "한국어 강의·인터뷰를 자막과 텍스트로 다듬는 일과, 곰믹스10 편집 화면의 템플릿·AI 자막을 2026-11-07 공식 페이지 기준으로 나눕니다. 순위가 아닙니다.",
    heading: "한국어 강의의 자막과, 편집 화면 안의 숏폼",
    lede: "긴 강의를 자막으로 다시 쓰는 일, 데스크톱 편집기에서 템플릿을 쓰는 일, 휴대폰 앱에서 숏폼을 만드는 일, 편집기 없이 자막과 회의록만 받는 일은 다릅니다. 순위를 매기지 않습니다.",
    scenarioTitle: "이 페이지가 가정하는 작업",
    scenario:
      "이미 녹화된 한국어 강의나 인터뷰에서 말을 더듬은 자리를 글자로 찾고, 필요한 구간만 짧은 영상으로 다시 구성합니다. 다른 한쪽은 템플릿에 영상과 글자를 넣고, 편집 화면에서 AI 자막과 목소리를 붙이는 작업입니다.",
    criteriaTitle: "먼저 볼 기준",
    criteria: [
      "이미 있는 긴 영상을 자막과 함께 다시 쓰는지, 편집기 안에서 새로 만드는지.",
      "회사 바닥글의 주소가 서울이라고 해서, 두 제품의 기능이 같지는 않습니다.",
      "외부 에이전트 연결은 이번 페이지에서 확인하지 않았습니다.",
      "가격이 본문에 없으면 무료가 아닙니다. 예전 검색 가격은 쓰지 않습니다.",
    ],
    gapsTitle: "아직 두지 않은 것",
    gaps: [
      "한국 회사 제품만 모은 목록이 아닙니다. 브루의 운영사는 한국어 바닥글 기준으로 보이저엑스이고, 곰믹스는 곰앤컴퍼니입니다.",
      "API, MCP, 기본 요금의 숫자는 비워 둡니다.",
      "일본어·힌디어·번체 페이지는 이 글의 번역이 아닙니다.",
      "ENLIT, 알파컷, bake는 긴 영상을 숏폼으로 바꾸는 축입니다. 조회수와 바이럴 비율은 페이지 홍보라 여기 순위에 넣지 않습니다.",
    ],
    ui: {
      review: "공식 페이지를 읽고 편집한 글입니다. 모국어 화자의 교정은 아직 받지 않았습니다.",
      sources: "읽은 공식 페이지",
      provenance: "한국어 검색에서 찾은 곳",
      query: "검색어",
      found: "먼저 나온 페이지",
      verified: "이어서 확인한 공식 페이지",
      limits: "이번에 쓰지 않은 것",
      fits: "맞는 작업",
      unfit: "맞지 않는 작업",
      scenario: "가정하는 작업",
      notRanking: "순위표가 아닙니다. 조건이 다른 도구를 섞지 않고 비교합니다.",
      official: "공식 페이지 열기",
      checked: `확인일 ${checked} (상하이)`,
      directoryEn: "영어 도구 디렉터리",
      directoryZh: "간체 디렉터리",
      menu: "메뉴",
      choose: "고르는 기준",
      tools: "이 시장에서 보는 도구",
      otherLocales: "다른 시장",
      otherLocalesNote: "같은 글의 번역이 아닙니다. 시장마다 별도 페이지입니다.",
      home: "이 시장",
    },
    tools: [
      {
        slug: "vrew",
        brand: "브루 (Vrew)",
        officialUrl: "https://vrew.ai/ko/",
        metaTitle: "브루로 한국어 강의·인터뷰 자막과 숏폼 재구성",
        metaDescription:
          "브루 한국어 페이지에서 확인한 자동 자막, 텍스트 컷, 긴 영상의 짧은 재구성입니다. 운영사는 서울 보이저엑스. API와 MCP, 기본 요금은 미확인.",
        heading: "브루로 긴 강의와 인터뷰를 자막으로 다시 쓰기",
        lede: "브루의 한국어 페이지는 음성 인식으로 자막을 만들고, 글을 보면서 컷을 고치고, 긴 스트리밍이나 인터뷰를 짧은 영상으로 나누는 쓰임을 안내합니다.",
        scenario:
          "한국어 강의나 인터뷰 녹화를 받아, 틀린 말을 귀로만 찾지 않고 스크립트에서 지운 뒤, 필요한 구간을 숏츠로 다시 구성하는 작업입니다. 자막은 게시 전에 사람이 읽어야 합니다.",
        fits: [
          "이미 있는 긴 영상에서 자막과 텍스트 컷이 먼저 필요할 때.",
          "인터뷰 녹취를 스크립트로 만들고, 이전 영상에서 짧은 클립을 뽑는 흐름.",
        ],
        unfit: [
          "편집 화면 밖의 에이전트가 타임라인을 조작하는 전제. API와 MCP는 확인하지 않았습니다.",
          "기본 요금을 숫자로 보고하는 일. 금액은 확인하지 않았고, 미확인은 무료가 아닙니다.",
          "일본 법인으로 소개하는 일. 한국어 바닥글은 주식회사 보이저엑스, 서울시 서초구 서초대로38길 12입니다.",
        ],
        facts: [
          { label: "확인한 기능", text: "음성 인식 자동 자막, 텍스트로 비디오 만들기, 무음 구간 줄이기, 긴 스트리밍·인터뷰를 짧은 영상으로 만드는 안내, 100개 이상 언어의 번역 자막 안내." },
          { label: "실행 위치", text: "맥, 윈도우, 우분투용 편집 프로그램으로 안내합니다." },
          { label: "운영사", text: "바닥글에 주식회사 보이저엑스와 서울 서초구 주소가 있습니다." },
          { label: "API / MCP", text: "미확인." },
        ],
        limits: ["번역 자막이 모든 편집 단계를 자동으로 검수한다는 뜻은 아닙니다.", "모국어 교정 전입니다. 다른 한국어 글에 적힌 크레딧 단가는 공식 페이지에서 다시 보지 않아 적지 않습니다."],
        discovery: {
          query: "브루 자동 자막 텍스트 편집",
          queriedOn: checked,
          foundUrl: "https://ncondesign.com/vrew-subtitle-editing/",
          foundLabel: "엔씨온의 한국어 사용 글",
          foundNote: "한국어 검색에서 공식 홈이 아닌 사용 글이 먼저 나왔습니다. 자동 자막을 문서처럼 고친다는 설명입니다.",
          officialUrl: "https://vrew.ai/ko/",
          officialLabel: "브루 한국어 페이지",
          gap: "사용 글은 기능 안내이지, 우리가 다시 잰 정확도나 요금이 아닙니다.",
        },
        sources: [{ url: "https://vrew.ai/ko/", label: "브루 한국어 페이지", note: "자막, 텍스트 컷, 숏폼, 서울 보이저엑스 바닥글." }],
      },
      {
        slug: "gom-mix",
        brand: "곰믹스10",
        officialUrl: "https://www.gomlab.com/gommix-video-editor",
        metaTitle: "곰믹스10 편집 화면의 템플릿과 AI 자막",
        metaDescription:
          "곰믹스10 제품 페이지에서 확인한 컷 편집, 템플릿, AI 자막·보이스·텍스트/이미지 생성입니다. 곰앤컴퍼니는 서울 송파구. 기본 가격과 API/MCP는 비웁니다.",
        heading: "곰믹스10에서 템플릿과 AI 자막을 편집 화면 안에 두기",
        lede: "곰믹스10 제품 페이지는 컷 편집, 템플릿, AI 보이스, AI 자막, 텍스트와 이미지로 영상을 만드는 기능을 편집 프로그램의 기능으로 안내합니다. 외부 에이전트 연결과는 다르게 읽어야 합니다.",
        scenario:
          "한국어 짧은 영상을 템플릿에 올리고, 편집 화면에서 불필요한 장면을 자른 뒤 AI 자막과 목소리를 붙입니다. 강의 전체를 자막 문서로 재구성하는 일보다, 화면 안에서 한 편을 끝내는 일에 가깝습니다.",
        fits: [
          "템플릿과 컷 편집으로 짧은 영상을 편집기 안에서 끝낼 때.",
          "영상의 음성을 자막으로 만들고, 텍스트를 음성으로 바꾸는 기능을 같은 프로그램에서 볼 때.",
        ],
        unfit: [
          "예전에 검색되던 4만 원대 가격을 현재 기본가라고 적는 일. 이번에 읽은 제품 본문에는 그 금액이 없습니다.",
          "MCP나 공개 API로 외부에서 호출하는 일. 확인하지 않았습니다.",
          "구매 URL을 별도 가격표로 인용하는 일. 그 주소는 제품 페이지로 넘어갑니다.",
        ],
        facts: [
          { label: "확인한 기능", text: "AI 보이스, AI 자막 생성, 텍스트와 이미지로 영상 생성, 템플릿, 구간 자르기." },
          { label: "회사", text: "바닥글에 ㈜곰앤컴퍼니, 서울시 송파구 문정로 4길 16이 있습니다." },
          { label: "가격", text: "기본 금액은 비웁니다. 페이지에 플랜 메뉴는 있어도, 이번 본문에서 기초 가격을 확정하지 않았습니다." },
          { label: "API / MCP", text: "미확인. AI 기능은 편집 화면 안의 안내입니다." },
        ],
        limits: [
          "https://www.gomlab.com/gommixpro-video-editing/buy 는 302로 https://www.gomlab.com/gommix-video-editor 에 도착했습니다. 근거는 도착 페이지입니다.",
          "평점 숫자는 페이지의 마케팅 표시라 여기서 다시 인용하지 않습니다.",
          "AI 자막은 크레딧 차감으로 안내됩니다. 기본 라이선스 금액은 여전히 비웁니다.",
        ],
        discovery: {
          query: "곰믹스10 AI 자막 곰앤컴퍼니",
          queriedOn: checked,
          foundUrl: "https://www.gomlab.com/gommix-video-editor/ai-features",
          foundLabel: "곰랩의 AI 기능 문서",
          foundNote: "한국어 검색의 상위는 곰랩 자신의 문서였습니다. 독립 매체 기사는 이 검색 상위에 없었습니다. AI 자막 언어 목록에 힌디어가 있으나, 그것은 한국어 제품 안의 음성 언어입니다.",
          officialUrl: "https://www.gomlab.com/gommix-video-editor",
          officialLabel: "곰믹스10 제품 페이지",
          gap: "힌디어 음성 옵션을 힌디어 화면이나 인도 시장 페이지로 바꾸지 않습니다. 기본 가격도 여기서 확정하지 않습니다.",
        },
        sources: [
          { url: "https://www.gomlab.com/gommix-video-editor", label: "곰믹스10 제품 페이지", note: "AI 자막·보이스, 템플릿, 서울 송파구 곰앤컴퍼니." },
        ],
      },
      {
        slug: "vllo",
        brand: "VLLO (블로)",
        officialUrl: "https://www.vllo.io/?lang=ko",
        metaTitle: "VLLO는 안양 비모소프트의 한국어 모바일 편집 앱",
        metaDescription:
          "VLLO 한국어 페이지는 자동 자막, 무음 삭제, AI 보이스, 템플릿을 모바일 앱으로 안내합니다. 주식회사 비모소프트, 경기 안양. 다운로드 수와 기본 가격은 넣지 않습니다. API/MCP 미확인.",
        heading: "VLLO로 휴대폰에서 한국어 숏폼을 자막과 함께 다듬기",
        lede: "VLLO 한국어 페이지는 말소리가 나는 구간에 자동 자막을 넣고, 무음 구간을 지우고, 텍스트를 AI 보이스로 바꾸며, 템플릿으로 영상을 만든다고 안내합니다. 데스크톱 편집기가 아니라 모바일 앱입니다.",
        scenario: "이미 휴대폰에 있는 한국어 브이로그나 숏폼을, 컴퓨터 없이 자막과 무음 정리까지 앱 안에서 끝내는 작업입니다.",
        fits: [
          "모바일에서 자막, 무음 삭제, 템플릿을 한 앱에서 볼 때.",
          "회사 표시가 한국어 페이지에 있는 제품을 찾을 때. 바닥글은 주식회사 비모소프트, 경기도 안양시 동안구입니다.",
        ],
        unfit: [
          "긴 강의 녹화를 데스크톱에서 텍스트 문서로 다시 자르는 일. 그 축은 브루입니다.",
          "윈도우 편집기의 템플릿과 크레딧형 AI 자막. 그 축은 곰믹스10입니다.",
          "다운로드 수, 평점, 제3자 사이트의 원 단위 구독료를 사실로 적는 일. 공식 페이지의 마케팅 숫자와 다른 사이트의 가격표는 여기서 확정하지 않습니다.",
          "API나 MCP로 외부에서 호출하는 일. 이번 페이지에서 확인하지 않았습니다.",
        ],
        facts: [
          { label: "확인한 기능", text: "자동 자막, 무음 구간 삭제, AI 보이스, 템플릿, 키프레임, 추적 모자이크. 무료 사용자도 워터마크 없이 저장한다고 페이지가 말합니다. 직접 저장해 보지는 않았습니다." },
          { label: "회사", text: "주식회사 비모소프트. 주소는 경기도 안양시 동안구 시민대로327번길 11-35. 통신판매 2018-안양동안-0323." },
          { label: "가격", text: "기본 금액은 비웁니다. 워터마크 없음은 페이지의 설명이지, 모든 기능이 무료라는 뜻으로 쓰지 않습니다." },
          { label: "API / MCP", text: "미확인." },
        ],
        limits: [
          "네이버 사용기는 자막을 일괄 수정하는 팁이고, 지금 공식 페이지의 자동 자막 설명보다 이전 화면일 수 있습니다. 기능 문장은 공식 한국어 페이지를 따릅니다.",
          "일본어 크리에이터 영상도 페이지에 있지만, 이 후보는 한국어 시장용입니다.",
        ],
        discovery: {
          query: "블로 VLLO 자동 자막 비모소프트",
          queriedOn: checked,
          foundUrl: "https://m.blog.naver.com/ansl0512/223273587928",
          foundLabel: "네이버 블로그의 블로 자막 사용기",
          foundNote: "한국어 검색에서 공식 홈이 아닌 사용기가 나왔습니다. 앞서 기록된 my-best.com/29310 을 열었을 때는 일본어 랭킹 페이지로 보였으므로, 한국어 발견 근거로 쓰지 않습니다. 그 글의 원 가격도 넣지 않습니다.",
          officialUrl: "https://www.vllo.io/?lang=ko",
          officialLabel: "VLLO 한국어 페이지",
          gap: "사용기는 독립 후기이지 우리가 다시 잰 정확도가 아닙니다. 앱스토어 다운로드 수와 평점도 인용하지 않습니다.",
        },
        sources: [{ url: "https://www.vllo.io/?lang=ko", label: "VLLO 한국어 페이지", note: "자동 자막, 무음 삭제, 안양 비모소프트." }],
      },
      {
        slug: "subanana",
        brand: "Subanana",
        officialUrl: "https://subanana.com/ko",
        metaTitle: "Subanana는 편집기 없이 한국어 자막과 회의록을 만듭니다",
        metaDescription:
          "Subanana 한국어 페이지는 자막, 녹취록, 회의록, 실시간 자막과 SRT·VTT·FCPXML보내기를 안내합니다. 타임라인 편집기가 아니고, 회사 주소와 API/MCP는 이 페이지에서 확인하지 않았습니다.",
        heading: "Subanana로 영상 편집기 없이 자막과 회의록만 받기",
        lede: "Subanana 한국어 페이지는 녹음을 올리면 자막, 녹취록, 회의록, 번역이 나온다고 안내합니다. 컷을 다루는 편집기가 아니라, 글과 자막 파일을 받는 도구로 읽습니다.",
        scenario: "한국어 강의나 회의를 타임라인에서 자르지 않고, 자막 파일이나 회의록으로 먼저 건네야 할 때입니다.",
        fits: [
          "SRT, VTT, FCPXML, 이중 언어 자막, 회의록, 실시간 자막이 목적이고 편집 화면은 필요 없을 때.",
          "한국어 공식 페이지가 있는 자막 전용 도구를 한국어 시장 안에서 분리해 볼 때.",
        ],
        unfit: [
          "숏폼을 휴대폰에서 템플릿으로 완성하는 일. 그 축은 VLLO입니다.",
          "말실수 구간을 텍스트로 잘라 영상을 다시 쓰는 일. 그 축은 브루입니다.",
          "페이지의 사용자 수나 언어 개수를 우리의 측정치로 적는 일.",
          "한국 법인 주소, API, MCP를 확인됐다고 적는 일. 이번 홈에서는 보지 못했습니다.",
        ],
        facts: [
          { label: "확인한 범위", text: "자막, 번역, 녹취록, 회의록, 실시간 자막. 보내기 형식으로 SRT, VTT, FCPXML, Word, Excel과 이중 언어 자막을 페이지가 안내합니다." },
          { label: "편집기", text: "전체 타임라인 편집기로 쓰지 않습니다." },
          { label: "회사 소재", text: "이번 홈에서 주소를 확인하지 않았습니다. 한국 회사라고 단정하지 않습니다." },
          { label: "API / MCP", text: "미확인. 블로그성 문장의 API 언급을 제품 API 문서로 바꾸지 않습니다." },
        ],
        limits: ["모국어 교정 전입니다.", "발견에 쓰인 비교 글은 Subanana 자신의 글이라, 독립 매체의 평가가 아닙니다."],
        discovery: {
          query: "자막 자동 생성 프로그램 비교 2026",
          queriedOn: checked,
          foundUrl: "https://subanana.com/ko/blog/ai-%EC%9E%90%EB%A7%89-%EC%83%9D%EC%84%B1-%ED%94%84%EB%A1%9C%EA%B7%B8%EB%9E%A8-%EB%B9%84%EA%B5%90",
          foundLabel: "Subanana 자신의 한국어 비교 글",
          foundNote: "이 검색어의 기록된 착지는 제3자 기사가 아니라 Subanana 블로그입니다. 기능 문장은 이어서 읽은 한국어 홈을 기준으로 합니다. 비교 글의 순위는 가져오지 않습니다.",
          officialUrl: "https://subanana.com/ko",
          officialLabel: "Subanana 한국어 홈",
          gap: "독립 한국어 리뷰는 이 검색 기록에 없습니다. CapCut이나 Descript를 한국 토종 도구로 넣지 않습니다.",
        },
        sources: [{ url: "https://subanana.com/ko", label: "Subanana 한국어 홈", note: "자막, 회의록, SRT·FCPXML. 주소와 API는 미확인." }],
      },
      {
        slug: "enlit",
        brand: "ENLIT",
        officialUrl: "https://www.enlit.co.kr/",
        metaTitle: "ENLIT은 한국어 긴 영상을 숏폼 후보로 고릅니다",
        metaDescription:
          "ENLIT 한국어 사이트는 강의·인터뷰 원본에서 구간을 고르고 자막과 템플릿을 입힌 뒤 업로드 일정을 잡는다고 안내합니다. 주식회사 리터러블은 별도 공식 페이지의 상호입니다. 서울대·홍대 문구와 조회수는 검증하지 않았습니다.",
        heading: "ENLIT으로 긴 한국어 강의에서 숏폼 후보를 받기",
        lede: "ENLIT 한국어 홈은 편집 전 원본을 올리고, 핵심 구간과 자막·디자인을 고른 뒤, 캘린더에 올린 시각에 채널별로 게시한다고 적습니다. 60분이 넘는 영상도 길이만큼 이용량이 빠진다고 FAQ에 있습니다.",
        scenario: "이미 있는 한국어 강의, 설명회, 인터뷰를 직접 타임라인에서 자르지 않고, 후보 숏폼을 받아 자막만 확인한 뒤 올릴 때입니다.",
        fits: [
          "말 중심의 긴 원본이 있고, 숏폼 후보와 게시 일정이 필요할 때.",
          "한국어 제품 사이트와 한국어 회사 표시를 함께 볼 때. https://www.enlit.co.kr/meta 하단에 주식회사 리터러블이 있습니다.",
        ],
        unfit: [
          "홈의 ‘서울대가 만들고 홍대가 디자인했다’를 학교 공식 확인으로 쓰는 일. 그 문장은 슬로건으로만 봤습니다.",
          "종로학원 조회수처럼 홈에 적힌 재생 수를 우리 측정으로 옮기는 일.",
          "비교 페이지의 월 2,900원·19,900원과 가입 30분(워터마크)을 결제 완료로 적는 일. 그 숫자는 https://www.enlit.co.kr/vs 에 있고, 결제는 하지 않았습니다.",
          "API나 MCP 연결. 이번 페이지들에서 확인하지 않았습니다.",
        ],
        facts: [
          { label: "확인한 흐름", text: "원본 업로드, 핵심 구간 선별, 침묵·불필요 대화 정리, 템플릿과 자막, 워크스페이스 캘린더의 채널별 업로드." },
          { label: "회사 표시", text: "메타 페이지에 주식회사 리터러블. 홈 슬로건의 대학 이름은 별도 확인하지 않았습니다." },
          { label: "요금 문구", text: "공식 비교 페이지는 베이직 월 2,900원·원본 50분, 프로 월 19,900원·300분, 가입 시 30분·카드 없이·무료 결과에 워터마크라고 적습니다. 2026-10-24 안내로 그 페이지가 적습니다." },
          { label: "API / MCP", text: "미확인." },
        ],
        limits: ["이 검색의 상위는 ENLIT 자신의 글이었습니다. 독립 한국어 리뷰는 상위에서 보지 못했습니다.", "제휴 링크는 달지 않습니다."],
        discovery: {
          query: "엔릿 ENLIT AI 영상 편집",
          queriedOn: checked,
          foundUrl: "https://www.enlit.co.kr/blog/guides/ai-video-editor",
          foundLabel: "ENLIT 자신의 한국어 가이드",
          foundNote: "한국어 검색의 상위는 공식 홈과 공식 블로그였습니다. 제3자 기사는 이 검색 상위에 없었습니다. 기능은 홈과 그 가이드, 회사명은 메타 페이지를 따릅니다.",
          officialUrl: "https://www.enlit.co.kr/",
          officialLabel: "ENLIT 한국어 홈",
          gap: "공식 사이트 안의 발견입니다. 글로벌 제품의 얇은 번역 페이지는 아닙니다. 그래도 독립 검증은 아닙니다.",
        },
        sources: [
          { url: "https://www.enlit.co.kr/", label: "ENLIT 홈", note: "구간 선별, 자막, 업로드 캘린더, 60분 이상 FAQ." },
          { url: "https://www.enlit.co.kr/meta", label: "ENLIT 메타", note: "주식회사 리터러블." },
          { url: "https://www.enlit.co.kr/vs", label: "ENLIT 비교 페이지", note: "월 요금과 30분 체험 문구. 결제는 하지 않음." },
        ],
      },
      {
        slug: "alphacut",
        brand: "Alphacut",
        officialUrl: "https://alphacut.video/",
        metaTitle: "알파컷은 한국어로 링크를 쇼츠와 자막으로 바꿉니다",
        metaDescription:
          "알파컷 한국어 홈은 유튜브 링크나 파일로 하이라이트 쇼츠, 자동 자막, 무음 제거를 만든다고 안내합니다. 바이럴 73%와 조회수 합계는 홍보라 쓰지 않습니다. 법인 주소와 API/MCP는 이번 홈에서 못 봤습니다.",
        heading: "알파컷은 한국어 롱폼 링크를 쇼츠 후보로 바꿉니다",
        lede: "알파컷 홈은 링크나 파일을 넣으면 하이라이트, 자막, 제목을 만들고, 무음 구간을 빼며, 말하는 사람을 따라 화면을 키운다고 적습니다. 이용량은 원본 길이만큼 빠지고, 홈은 무료 이용권 30분을 안내합니다.",
        scenario: "이미 올린 한국어 롱폼을 여러 쇼츠로 나누고, 자동 자막을 단어 단위로 고친 뒤 SNS 예약을 검토할 때입니다.",
        fits: [
          "한국어 인터페이스의 롱폼→쇼츠 도구가 필요하고, 자막을 나중에 고칠 수 있어야 할 때.",
          "이용량이 원본 분 단위라는 FAQ를 가격 구조의 출발점으로 둘 때. 원 단위 단가는 이 홈에서 확정하지 않았습니다.",
        ],
        unfit: [
          "‘바이럴 확률 73%’나 ‘쇼츠 조회수 10억’을 측정 결과로 쓰는 일. 홈의 홍보입니다.",
          "법인 소재를 한국이라고 단정하는 일. 이번 홈과 가이드에서 사업자 주소를 보지 못했습니다. support@alphacut.video 만 있습니다.",
          "편집기 없이 자막 파일만 받는 일. 그 축은 Subanana입니다.",
          "API나 MCP. 미확인입니다.",
        ],
        facts: [
          { label: "확인한 기능", text: "하이라이트 추출, 자동 자막, 무음 제거, 템플릿, 화자 추적, 음성 향상, AI 후킹 보이스, SNS 예약. 재생성은 최초 이용량의 절반이라고 FAQ가 적습니다." },
          { label: "분량", text: "10분 원본은 10분 이용량. 쇼츠 수는 원본 2분당 약 1개라는 FAQ. 홈은 30분 무료 이용권을 적습니다." },
          { label: "회사", text: "주소 미확인. 해외 결제 페이지가 있다는 FAQ만 있습니다." },
          { label: "API / MCP", text: "미확인." },
        ],
        limits: ["검색 상위도 알파컷 블로그와 홈이었습니다.", "제휴 파라미터가 없는 공식 주소만 링크합니다."],
        discovery: {
          query: "알파컷 Alphacut 자막 쇼츠",
          queriedOn: checked,
          foundUrl: "https://alphacut.video/",
          foundLabel: "알파컷 자신의 자막 가이드",
          foundNote: "한국어 검색은 공식 블로그와 홈으로 모였습니다. 독립 매체는 이 검색 상위에 없었습니다. 기능 문장은 홈 FAQ와 그 가이드를 따릅니다.",
          officialUrl: "https://alphacut.video/",
          officialLabel: "알파컷 홈",
          gap: "얇은 번역 셸은 아닙니다. 다만 발견이 공식 사이트 안이고, 법인 소재는 비어 있습니다.",
        },
        sources: [{ url: "https://alphacut.video/", label: "알파컷 홈", note: "링크 입력, 자막, 무음, 30분 무료 이용권 문구." }],
      },
      {
        slug: "bake",
        brand: "bake",
        officialUrl: "https://bake.ai.kr/",
        metaTitle: "bake는 훈연스튜디오의 한국어 숏폼 앱입니다",
        metaDescription:
          "bake.ai.kr 은 아이디어, 컷 편집, 자막, 더빙을 한 모바일 앱으로 안내합니다. 훈연스튜디오, 사업자 856-07-02550, 2023-07-01 한국. 기본 가격과 API/MCP는 비웁니다.",
        heading: "bake로 한국어 숏폼의 기획과 자막을 앱에서 잇기",
        lede: "bake 한국어 홈은 링크나 글로 컷 구성과 자막 초안을 만들고, 사진·영상으로 순서를 바꾼 뒤, 자막과 더빙으로 릴스·쇼츠를 낸다고 적습니다. 운영은 훈연스튜디오라고 홈이 말합니다.",
        scenario: "새 한국어 숏폼의 자막 초안이 먼저 필요하고, 촬영본을 휴대폰에서 잘라 붙일 때입니다. 이미 있는 긴 강의에서 하이라이트만 뽑는 일과는 다릅니다.",
        fits: [
          "기획 문구와 컷 편집, 자막, 직접 녹음 또는 AI 음성을 한 앱에서 볼 때.",
          "한국 사업자 표시가 홈에 있을 때. 훈연스튜디오, 개업 2023-07-01, 사업자등록번호 856-07-02550.",
        ],
        unfit: [
          "데스크톱에서 긴 원본의 하이라이트만 자동으로 받는 일. ENLIT·알파컷 쪽입니다.",
          "앱에 표시된다는 크레딧 수량을 여기서 금액으로 바꾸는 일. 홈은 생성 전 확인하라고만 합니다.",
          "API나 MCP. 가이드에서 제품 API 문서를 보지 못했습니다.",
        ],
        facts: [
          { label: "확인한 기능", text: "AI 기획, 컷 선택·순서·속도, 자막, 배경음악, 직접 더빙, AI 음성. 가이드는 1080×1920 저장을 안내합니다." },
          { label: "회사", text: "훈연스튜디오. 한국. 사업자등록번호 856-07-02550. contact@bake.ai.kr." },
          { label: "가격", text: "기본 금액은 비웁니다. 무료 다운로드·앱 내 구입이라고만 홈이 적습니다." },
          { label: "API / MCP", text: "미확인." },
        ],
        limits: ["검색 상위는 bake 가이드와 홈이었습니다.", "모국어 교정 전입니다."],
        discovery: {
          query: "bake.ai.kr 영상 편집",
          queriedOn: checked,
          foundUrl: "https://bake.ai.kr/guide/editing/",
          foundLabel: "bake 편집 가이드",
          foundNote: "한국어 검색은 공식 홈과 공식 가이드로 이어졌습니다. 독립 리뷰는 이 검색 상위에 없었습니다.",
          officialUrl: "https://bake.ai.kr/",
          officialLabel: "bake 홈",
          gap: "공식 사이트 안의 발견입니다. 한국 팀 표시는 홈에 있으므로 얇은 해외 번역 페이지로 보지는 않습니다.",
        },
        sources: [
          { url: "https://bake.ai.kr/", label: "bake 홈", note: "훈연스튜디오, 자막·더빙·숏폼." },
          { url: "https://bake.ai.kr/guide/editing/", label: "편집 가이드", note: "컷, 순서, 1080×1920." },
        ],
      },
    ],
    compare: {
      slug: "vrew-vs-gom-mix",
      left: "vrew",
      right: "gom-mix",
      metaTitle: "브루와 곰믹스10을 가르는 기준",
      metaDescription:
        "긴 한국어 강의를 자막으로 다시 쓸 때는 브루, 편집 화면의 템플릿과 AI 자막은 곰믹스10. 순위가 아니라 작업과 미확인 가격으로 나눕니다.",
      heading: "브루와 곰믹스10을 작업으로 나누기",
      lede: "둘 다 한국어 페이지와 서울 소재 회사 표시가 있지만, 긴 녹화를 자막으로 다시 쓰는 일과 편집기 템플릿으로 한 편을 만드는 일은 다릅니다.",
      criteria: [
        { label: "소재", left: "이미 있는 강의, 인터뷰, 긴 스트리밍.", right: "템플릿에 올릴 영상, 사진, 글자." },
        { label: "손보는 곳", left: "자막과 텍스트 컷으로 긴 영상을 짧게 다시 구성.", right: "편집 화면 안에서 자르고, AI 자막과 보이스를 붙임." },
        { label: "회사", left: "보이저엑스, 서울 서초구. 한국어 바닥글.", right: "곰앤컴퍼니, 서울 송파구. 제품 페이지 바닥글." },
        { label: "외부 연결", left: "API / MCP 미확인.", right: "API / MCP 미확인. AI는 편집 기능으로 안내." },
        { label: "가격", left: "기초 금액 미확인. 무료로 쓰지 않음.", right: "이번 본문에 기초 금액 없음. 구 검색 가격은 버림." },
      ],
      chooseLeft: "강의나 인터뷰를 자막 스크립트로 정리하고 짧은 영상으로 다시 뽑을 때는 브루를 먼저 엽니다.",
      chooseRight: "템플릿과 컷, AI 자막을 한 편집 프로그램 안에서 끝낼 때는 곰믹스10을 먼저 엽니다.",
      neither: "어느 쪽도 외부 MCP 연결을 확인하지 못했습니다. 그 조건이면 이 비교로 고르지 않습니다.",
    },
  },
  {
    locale: "hi",
    htmlLang: "hi",
    ogLocale: "hi_IN",
    path: "/hi",
    nativeName: "हिन्दी",
    metaTitle: "हिंदी डबिंग और हिंदी वॉइसओवर में फ़र्क",
    metaDescription:
      "अंग्रेज़ी आधिकारिक पृष्ठों पर invideo की हिंदी डबिंग और Steve AI के हिंदी वॉइसओवर को 2026-11-07 को अलग किया गया है। हिंदी इंटरफ़ेस नहीं मिला। यह रैंकिंग नहीं है।",
    heading: "हिंदी डबिंग और हिंदी वॉइसओवर एक ही काम नहीं है",
    lede: "किसी बनी हुई अंग्रेज़ी वीडियो को हिंदी बोलियों और उपशीर्षक में बदलना, और पाठ से वीडियो बनाकर हिंदी आवाज़ लगाना, दो अलग काम हैं। दोनों के स्रोत अंग्रेज़ी आधिकारिक पृष्ठ हैं। हिंदी इंटरफ़ेस इस जाँच में नहीं मिला।",
    scenarioTitle: "ये पृष्ठ किस काम के लिए हैं",
    scenario:
      "एक काम: तैयार अंग्रेज़ी डेमो या व्याख्यान को हिंदी डब और उपशीर्षक के साथ टाइमलाइन पर जाँचना। दूसरा काम: पाठ या कहानी पर हिंदी AI वॉइसओवर लगाना। ऑडियो फ़ाइल से वीडियो बनाने वाली सूची में हिंदी नहीं है, इसलिए हर मोड को हिंदी मत मानिए।",
    criteriaTitle: "चुनने से पहले",
    criteria: [
      "सामग्री पहले से बनी वीडियो है, या पाठ से नई वीडियो बनानी है।",
      "हिंदी आवाज़ का वाक्य किस मोड के लिए लिखा है। एक पृष्ठ पर दो अलग भाषा-सूचियाँ हो सकती हैं।",
      "MCP का विज्ञापन कनेक्शन की जाँच नहीं है।",
      "कीमत पृष्ठ पर न हो तो उसे मुफ़्त मत लिखिए।",
    ],
    gapsTitle: "जो इस बार नहीं है",
    gaps: [
      "देवनागरी खोज «इनवीडियो हिंदी डबिंग», «Steve AI हिंदी वॉइसओवर» और «हिंदी वीडियो एडिटिंग AI टूल सबटाइटल डबिंग» पर हिंदी उत्पाद होम नहीं मिला। ButterCut भी अंग्रेज़ी UI है। हिंदी क्षमता हिंदी इंटरफ़ेस नहीं है।",
      "हिंदी मीडिया और हिंदी इंटरफ़ेस अलग बातें हैं। उत्पाद का हिंदी UI नहीं मिला। हिंदी ≠ भारतीय अंग्रेज़ी।",
      "जापानी, कोरियाई और पारंपरिक चीनी पृष्ठ इसी लेख के अनुवाद नहीं हैं।",
    ],
    ui: {
      review: "यह पाठ आधिकारिक अंग्रेज़ी पृष्ठों से संपादित है। हिंदी भाषी समीक्षक ने इस पाठ की जाँच अभी नहीं की है।",
      sources: "पढ़े गए आधिकारिक पृष्ठ",
      provenance: "इस भाषा की खोज में क्या मिला",
      query: "खोज शब्द",
      found: "जो पृष्ठ ऊपर आया",
      verified: "जिस आधिकारिक पृष्ठ से दावे जाँचे",
      limits: "जो इस बार नहीं लिखा",
      fits: "जहाँ यह फिट बैठता है",
      unfit: "जहाँ यह फिट नहीं बैठता",
      scenario: "माना गया काम",
      notRanking: "यह रैंकिंग नहीं है। अलग शर्तों वाले औज़ारों को मिलाया नहीं गया है।",
      official: "आधिकारिक पृष्ठ खोलें",
      checked: `जाँच की तारीख ${checked} (शंघाई)`,
      directoryEn: "अंग्रेज़ी निर्देशिका",
      directoryZh: "सरलीकृत चीनी निर्देशिका",
      menu: "मेनू",
      choose: "चुनने के मापदंड",
      tools: "इस बाज़ार में देखे गए औज़ार",
      otherLocales: "दूसरे बाज़ार",
      otherLocalesNote: "ये उसी लेख के अनुवाद नहीं हैं। हर बाज़ार का अपना पृष्ठ है।",
      home: "यह बाज़ार",
    },
    tools: [
      {
        slug: "invideo",
        brand: "invideo",
        officialUrl: "https://invideo.io/make/video-translator/",
        metaTitle: "invideo से अंग्रेज़ी वीडियो की हिंदी डबिंग",
        metaDescription:
          "invideo के अंग्रेज़ी अनुवाद पृष्ठ पर हिंदी डबिंग और MCP का विज्ञापन है। कनेक्शन नहीं जाँचा गया। हिंदी इंटरफ़ेस या भारतीय कंपनी का दावा नहीं। कीमत अनिश्चित।",
        heading: "invideo पर बनी वीडियो को हिंदी डब और उपशीर्षक में देखना",
        lede: "invideo का अंग्रेज़ी पृष्ठ वीडियो अनुवाद को 50 से अधिक भाषाओं में बताता है और हिंदी को डबिंग की उदाहरण भाषाओं में गिनता है। वही पृष्ठ MCP से चैट में अनुवाद का विज्ञापन भी करता है। हमने वह कनेक्शन चलाकर नहीं देखा।",
        scenario:
          "एक तैयार अंग्रेज़ी उत्पाद डेमो या व्याख्यान है। उसे हिंदी आवाज़ और उपशीर्षक वाली प्रति में बदलना है, फिर संपादन योग्य टाइमलाइन पर उच्चारण और पंक्तियाँ पढ़नी हैं।",
        fits: [
          "मौजूदा वीडियो की बोली और उपशीर्षक दूसरी भाषा में चाहिएँ, और हिंदी उस सूची में नाम से हो।",
          "परिणाम को टाइमलाइन पर खुद जाँचना स्वीकार हो। पृष्ठ खुद समीक्षा का कदम लिखता है।",
        ],
        unfit: [
          "इसे हिंदी इंटरफ़ेस मानना। पढ़ा गया पृष्ठ अंग्रेज़ी में है।",
          "MCP को जाँची हुई कनेक्शन बताना। पृष्ठ कहता है कि LLM से invideo MCP जोड़कर चैट से अनुवाद किया जा सकता है। पता, प्रमाणीकरण और असली कॉल इस जाँच में नहीं हुए।",
          "API की कीमत या कंपनी का देश लिखना। ये दोनों इस पृष्ठ से तय नहीं हुए। राशि का न होना मुफ़्त नहीं है।",
        ],
        facts: [
          { label: "हिंदी का वाक्य", text: "पृष्ठ फ्रेंच, स्पेनिश, जर्मन और हिंदी समेत 50 से अधिक भाषाओं में AI डबिंग लिखता है।" },
          { label: "MCP का विज्ञापन", text: "“Use invideo MCP to translate videos with LLMs” और चैट से अनुवाद कर टाइमलाइन पर समीक्षा। यह आधिकारिक विज्ञापन है, रनटाइम जाँच नहीं।" },
          { label: "API", text: "इस पृष्ठ पर अलग सार्वजनिक API की पुष्टि नहीं हुई।" },
          { label: "कीमत", text: "आधार योजना की राशि अनिश्चित है। अनिश्चित का अर्थ मुफ़्त नहीं।" },
        ],
        limits: ["हिंदी भाषी समीक्षा बाकी है।", "अंग्रेज़ी निर्देशिका का पुराना invideo कार्ड इस बाज़ार पृष्ठ का अनुवाद नहीं है।"],
        discovery: {
          query: "इनवीडियो हिंदी डबिंग",
          queriedOn: checked,
          foundUrl: "https://invideo.io/make/video-translator/",
          foundLabel: "invideo का अंग्रेज़ी अनुवाद पृष्ठ",
          foundNote: "देवनागरी खोज के ऊपर यही अंग्रेज़ी पृष्ठ आया। हिंदी लिपि के परिणाम Canva और ElevenLabs के थे। वे invideo के पृष्ठ नहीं हैं, इसलिए उनका पाठ यहाँ प्रमाण नहीं बना।",
          officialUrl: "https://invideo.io/make/video-translator/",
          officialLabel: "invideo AI Video Translator",
          gap: "हिंदी इंटरनेट पर इस ब्रांड का अपना पृष्ठ नहीं मिला। अंग्रेज़ी पृष्ठ पर हिंदी डबिंग का नाम होना हिंदी इंटरफ़ेस नहीं है।",
        },
        sources: [
          { url: "https://invideo.io/make/video-translator/", label: "invideo AI Video Translator", note: "हिंदी डबिंग और MCP का विज्ञापन, एक ही अंग्रेज़ी पृष्ठ।" },
        ],
      },
      {
        slug: "steve-ai",
        brand: "Steve AI",
        officialUrl: "https://www.steve.ai/ai-video-maker",
        metaTitle: "Steve AI का हिंदी वॉइसओवर और उसकी सीमा",
        metaDescription:
          "Steve AI के पृष्ठ पर 8 भाषाओं के AI वॉइसओवर में हिंदी और तेलुगु हैं। ऑडियो-से-वीडियो की छह भाषाओं में हिंदी नहीं है। हिंदी UI, API और MCP नहीं मिले।",
        heading: "Steve AI पर हिंदी वॉइसओवर, हर मोड पर नहीं",
        lede: "Steve AI का अंग्रेज़ी पृष्ठ AI वॉइसओवर की 8 भाषाओं में अंग्रेज़ी, फ्रेंच, जर्मन, इतालवी, पुर्तगाली, स्पेनिश, तेलुगु और हिंदी गिनता है। उसी पृष्ठ पर ऑडियो से वीडियो की सूची केवल छह भाषाओं की है और उसमें हिंदी नहीं है।",
        scenario:
          "पाठ या कहानी से एक छोटा पाठ बनाना है और उस पर हिंदी AI आवाज़ चाहिए। यह किसी तैयार अंग्रेज़ी वीडियो की डबिंग वाला काम नहीं है।",
        fits: [
          "वॉइसओवर वाली 8 भाषाओं की सूची आपके काम पर लागू होती हो, और हिंदी उसी सूची में चाहिए।",
          "आप परिणाम को आधिकारिक दावे की तरह नहीं, एक मोड की सीमा के साथ पढ़ते हों।",
        ],
        unfit: [
          "पॉडकास्ट या व्याख्यान की ऑडियो फ़ाइल को हिंदी समर्थन मानना। voice-to-video वाला वाक्य छह भाषाएँ लिखता है: अंग्रेज़ी, फ्रेंच, जर्मन, इतालवी, पुर्तगाली और स्पेनिश।",
          "हिंदी इंटरफ़ेस, भारतीय कंपनी, API या MCP लिखना। इस पृष्ठ पर ये तय नहीं हुए।",
          "कीमत की संख्या लिखना। राशि अनिश्चित है और मुफ़्त नहीं मानी गई।",
        ],
        facts: [
          { label: "8 भाषाओं का वॉइसओवर", text: "English, French, German, Italian, Portuguese, Spanish, Telugu, and Hindi।" },
          { label: "ऑडियो से वीडियो", text: "छह भाषाएँ: English, French, German, Italian, Portuguese and Spanish। हिंदी इस वाक्य में नहीं है।" },
          { label: "और इनपुट", text: "ब्लॉग, URL और स्क्रिप्ट का ज़िक्र है, पर उनके लिए हिंदी की अलग सूची नहीं मिली।" },
          { label: "API / MCP", text: "नहीं मिला।" },
        ],
        limits: ["पृष्ठ अंग्रेज़ी में है। हिंदी UI का दावा नहीं।", "4K और क्लिप संग्रह की मार्केटिंग संख्याएँ यहाँ दोहराई नहीं गईं।", "Steve के दूसरे अंग्रेज़ी पृष्ठ भाषाएँ 6, 8 या 10 गिनते हैं। हम इसी ai-video-maker पृष्ठ के दो अलग वाक्यों पर रहते हैं।"],
        discovery: {
          query: "Steve AI हिंदी वॉइसओवर",
          queriedOn: checked,
          foundUrl: "https://www.steve.ai/ai-video-maker",
          foundLabel: "Steve AI का अंग्रेज़ी वीडियो-मेकर पृष्ठ",
          foundNote: "देवनागरी खोज पर हिंदी पृष्ठ नहीं मिला। ऊपर अंग्रेज़ी steve.ai पृष्ठ रहे। एक अंग्रेज़ी वॉइसओवर पृष्ठ भी हिंदी को 8 भाषाओं में लिखता है, पर वह हिंदी स्रोत नहीं है।",
          officialUrl: "https://www.steve.ai/ai-video-maker",
          officialLabel: "Steve AI video maker",
          gap: "हिंदी भाषा में इस ब्रांड की खोज खाली रही। हिंदी वॉइसओवर की सीमा अंग्रेज़ी पृष्ठ से आई है।",
        },
        sources: [{ url: "https://www.steve.ai/ai-video-maker", label: "Steve AI video maker", note: "8 भाषा वॉइसओवर और 6 भाषा voice-to-video।" }],
      },
      {
        slug: "buttercut",
        brand: "ButterCut",
        officialUrl: "https://www.buttercut.ai/",
        metaTitle: "ButterCut: अंग्रेज़ी साइट पर हिंदी और अन्य भारतीय भाषाओं के सबटाइटल",
        metaDescription:
          "ButterCut का आधिकारिक पृष्ठ अंग्रेज़ी में है। यह हिंदी, तमिल, तेलुगु और अन्य भाषाओं में छोटे वीडियो के सबटाइटल, बी-रोल और डबिंग लिखता है। हिंदी UI नहीं। कीमत और MCP नहीं जाँचे।",
        heading: "ButterCut हिंदी सबटाइटल बताता है, हिंदी इंटरफ़ेस नहीं",
        lede: "ButterCut का होम अंग्रेज़ी में है और भारतीय क्रिएटर्स के लिए छोटे वीडियो का संपादक बताता है। हिंदी समेत कई भारतीय भाषाओं में ऑटो-सबटाइटल, बी-रोल और डबिंग का वाक्य है। इसे हिंदी-प्रथम उत्पाद मत पढ़िए।",
        scenario: "रील्स, शॉर्ट्स या मोज जैसी छोटी वीडियो पर हिंदी या अन्य भारतीय भाषा का सबटाइटल चाहिए, और टीम अंग्रेज़ी इंटरफ़ेस पढ़ सकती है।",
        fits: [
          "काम सबटाइटल, बी-रोल या डबिंग का है, और भाषाओं की सूची में हिंदी नाम से है।",
          "आप अंग्रेज़ी UI स्वीकार करते हैं और परिणाम की जाँच खुद करेंगे।",
        ],
        unfit: [
          "हिंदी इंटरफ़ेस या देवनागरी होम माँगना। यह पृष्ठ अंग्रेज़ी है।",
          "तैयार अंग्रेज़ी वीडियो की डबिंग वाले invideo पृष्ठ को इसी काम का अनुवाद मानना। काम अलग है, और दोनों UI अंग्रेज़ी हैं।",
          "सटीकता का प्रतिशत, प्रोसेस्ड सबटाइटल की संख्या, या क्रेडिट की राशि लिखना। ये विक्रेता के आँकड़े या अपुष्ट कीमत हैं।",
          "CapCut को भारतीय या हिंदी उपकरण बताना। ButterCut का प्रश्नोत्तर समय की तुलना में CapCut का नाम लेता है। हम उसे स्थानीय खोज नहीं मानते।",
          "MCP या जाँची हुई API कॉल। ऊँची मात्रा के लिए API का उल्लेख हो सकता है, कनेक्शन नहीं जाँचा।",
        ],
        facts: [
          { label: "भाषा का वाक्य", text: "होम हिंदी, तमिल, तेलुगु, बंगाली, मराठी, कन्नड़ और मलयालम में सबटाइटल, बी-रोल और डबिंग लिखता है। वेब और मोबाइल का उल्लेख है।" },
          { label: "इंटरफ़ेस", text: "पढ़ा गया पृष्ठ अंग्रेज़ी है। हिंदी UI नहीं।" },
          { label: "कीमत", text: "इस होम से राशि नहीं ली। रिक्त राशि मुफ़्त नहीं।" },
          { label: "API / MCP", text: "MCP नहीं मिला। API को हरी जाँच नहीं माना।" },
        ],
        limits: ["हिंदी भाषी समीक्षा बाकी है।", "99.8% सटीकता विक्रेता का वाक्य है, स्वतंत्र जाँच नहीं।"],
        discovery: {
          query: "हिंदी वीडियो एडिटिंग AI टूल सबटाइटल डबिंग",
          queriedOn: checked,
          foundUrl: "https://www.buttercut.ai/",
          foundLabel: "ButterCut का अंग्रेज़ी होम",
          foundNote: "देवनागरी खोज का दर्ज परिणाम यही अंग्रेज़ी उत्पाद पृष्ठ है। अलग हिंदी लेख नहीं मिला। इसलिए खोज और आधिकारिक जाँच एक ही URL पर है।",
          officialUrl: "https://www.buttercut.ai/",
          officialLabel: "ButterCut AI",
          gap: "यह हिंदी इंटरनेट का हिंदी पृष्ठ नहीं है। क्षमता का वाक्य अंग्रेज़ी UI पर है। en-IN को hi नहीं लिखा गया।",
        },
        sources: [{ url: "https://www.buttercut.ai/", label: "ButterCut AI", note: "अंग्रेज़ी होम। हिंदी सबटाइटल की सूची। हिंदी UI नहीं।" }],
      },
    ],
    compare: {
      slug: "invideo-vs-steve-ai",
      left: "invideo",
      right: "steve-ai",
      metaTitle: "invideo और Steve AI में हिंदी का अलग अर्थ",
      metaDescription:
        "बनी वीडियो की हिंदी डबिंग invideo के पृष्ठ पर है। Steve AI पर हिंदी 8 भाषाओं के वॉइसओवर में है, ऑडियो-से-वीडियो की छह भाषाओं में नहीं। रैंकिंग नहीं।",
      heading: "invideo और Steve AI को हिंदी के काम से अलग कीजिए",
      lede: "दोनों अंग्रेज़ी पृष्ठ हैं। एक मौजूदा वीडियो की डबिंग बताता है, दूसरा वॉइसओवर की एक सूची और ऑडियो-से-वीडियो की दूसरी सूची। इन्हें एक ही “हिंदी AI वीडियो” मत बनाइए।",
      criteria: [
        { label: "सामग्री", left: "पहले से बनी वीडियो, जिसे दूसरी भाषा में बोलना है।", right: "पाठ या कहानी, जिस पर हिंदी AI आवाज़ लगानी है।" },
        { label: "हिंदी कहाँ लिखी है", left: "50 से अधिक डबिंग भाषाओं की मिसाल में हिंदी है।", right: "8 भाषाओं के वॉइसओवर में हिंदी है। 6 भाषाओं की ऑडियो सूची में नहीं।" },
        { label: "इंटरफ़ेस", left: "पढ़ा पृष्ठ अंग्रेज़ी है। हिंदी UI नहीं मिला।", right: "पढ़ा पृष्ठ अंग्रेज़ी है। हिंदी UI नहीं मिला।" },
        { label: "एजेंट / API", left: "MCP का आधिकारिक विज्ञापन है। कनेक्शन नहीं जाँचा। अलग API की पुष्टि नहीं।", right: "API और MCP नहीं मिले।" },
        { label: "कीमत और कंपनी", left: "राशि और कंपनी का देश अनिश्चित।", right: "राशि और कंपनी का देश अनिश्चित।" },
      ],
      chooseLeft: "तैयार अंग्रेज़ी वीडियो को हिंदी डब और उपशीर्षक में बदलकर टाइमलाइन पर जाँचना हो तो invideo का अनुवाद पृष्ठ खोलिए। MCP को केवल विज्ञापन की तरह पढ़िए।",
      chooseRight: "पाठ पर हिंदी वॉइसओवर चाहिए और आप 8 भाषाओं वाली सूची के अंदर रहना चाहते हों तो Steve AI देखिए। ऑडियो फ़ाइल वाले मोड को हिंदी मत मानिए।",
      neither: "हिंदी इंटरफ़ेस, भारतीय कंपनी का प्रमाण, या जाँची हुई API कॉल इनमें से किसी पृष्ठ से नहीं निकलती।",
    },
  },
  {
    locale: "zh-Hant",
    htmlLang: "zh-Hant",
    ogLocale: "zh_TW",
    path: "/zh-Hant",
    nativeName: "繁體中文",
    metaTitle: "台灣繁中短影音：時間軸精修與瀏覽器範本",
    metaDescription:
      "威力導演的 AI 初稿落到時間軸，以及 FlexClip 繁中網站的範本、字幕與雲端協作。2026-11-07 只採用讀過的官方頁。不是香港頁，也不把繁中寫成粵語。",
    heading: "台灣繁中短影音：先有初稿，再決定要不要精修",
    lede: "用日常語句讓剪輯助手把初稿放上多軌時間軸，和用瀏覽器範本跟團隊一起做社群短片，是兩種不同的工作。這裡只談讀過的威力導演繁中頁與 FlexClip 繁中站。不排名。",
    scenarioTitle: "這一頁想定的工作",
    scenario:
      "台灣創作者或內部團隊要先產出繁中短影音初稿，再在時間軸上改字幕、節奏與畫面。另一條是行銷同事在瀏覽器裡套範本、加自動字幕，把檔案放在雲端給別人接。香港產品、報價與粵語辨識不在這次範圍。",
    criteriaTitle: "先看這些條件",
    criteria: [
      "成品要回到多軌時間軸裡改，還是在瀏覽器範本裡做完。",
      "繁體中文介面不等於粵語辨識或粵語配音。",
      "自然語言剪輯仍是軟體裡的助手，不是已測試的外部 API 或 MCP。",
      "方案種類出現了，不代表金額已經核對。金額空白不是免費。",
    ],
    gapsTitle: "這次明確不做的市場",
    gaps: [
      "香港沒有單獨的 FrameStack 頁。what'sub 的語言清單含廣東話，那是辨識語言之一，不是香港產品、報價或駐留證據。Fomofly 首頁把台灣與香港名稱放在一起，本目錄拆開寫，不另開香港影片頁。",
      "粵語辨識或粵語配音沒有被寫成已實測。what'sub 只把廣東話列在語言清單。",
      "FlexClip 不標成台灣公司或香港公司。威力導演的公司證據是台灣訊連科技，不能外推到另一個品牌。",
      "簡體中文 /zh 維持原目錄，不會轉到這組繁體頁。",
    ],
    ui: {
      review: "這批頁面依官方頁改寫。這批頁面尚未經過母語者校閱。",
      sources: "讀過的官方頁",
      provenance: "繁體中文搜尋裡先出現的頁",
      query: "搜尋詞",
      found: "先出現的頁",
      verified: "接著核對的官方頁",
      limits: "這次不寫的事",
      fits: "適合的工作",
      unfit: "不適合的工作",
      scenario: "想定的工作",
      notRanking: "這不是排行榜。條件不同的工具分開看。",
      official: "開啟官方頁",
      checked: `查核日 ${checked}（上海）`,
      directoryEn: "英文工具目錄",
      directoryZh: "簡體中文目錄",
      menu: "選單",
      choose: "怎麼選",
      tools: "這個市場裡查看的工具",
      otherLocales: "其他市場",
      otherLocalesNote: "不是同一篇文章的翻譯。每個市場各自成頁。",
      home: "這個市場",
    },
    tools: [
      {
        slug: "powerdirector",
        brand: "威力導演",
        officialUrl: "https://tw.cyberlink.com/products/powerdirector-video-editing-software/overview_zh_TW.html",
        metaTitle: "威力導演：繁中 AI 初稿與時間軸精修",
        metaDescription:
          "訊連科技台灣繁中頁寫明 AI 剪輯助手會把結果放到時間軸，並可用逐字稿刪詞剪片。基礎版、365 與 2027 買斷並存，金額未核。不是 API/MCP，也不等於粵語。",
        heading: "威力導演把 AI 初稿放回時間軸再改",
        lede: "威力導演的台灣繁中產品頁寫著：用日常的話描述想法，AI 剪輯助手會規劃、生成、剪輯，並把結果放在時間軸上，之後仍可調整。公司說明指向台灣訊連科技。",
        scenario:
          "繁中短影音要先有一版初稿，再在多軌時間軸上改字幕、音樂與畫面。語音也可以先轉成逐字稿，刪掉字詞來切掉對應片段。這是軟體裡的助手，不是外部程式呼叫。",
        fits: [
          "初稿之後還要自己改時間軸、字幕和多軌。",
          "需要分清永久免費的基礎版、訂閱制 365、買斷制 2027，而不是只記一個價格。",
        ],
        unfit: [
          "把它寫成已測試的 API 或 MCP。頁面上的自然語言助手沒有提供這次查核的外部連接。",
          "把繁中介面寫成粵語辨識或粵語配音。頁面沒有這項證據。",
          "寫下訂閱金額。FAQ 確認方案種類，金額要另對價格頁，這次沒有核對數字。",
          "把出貨量或媒體獎項當成我們的實測。",
        ],
        facts: [
          { label: "公司", text: "FAQ 寫明由創立於 1996 年的台灣訊連科技（CyberLink）開發，並自稱為台灣品牌。" },
          { label: "助手做什麼", text: "描述需求後，助手規劃、挑選片段、生成旁白與剪輯，結果放在時間軸上再改。" },
          { label: "文字剪輯", text: "語音轉逐字稿後，刪除字詞會切掉對應片段，並產生動態字幕。" },
          { label: "方案種類", text: "永久免費的基礎版（完整功能需另升級、頁面提到移除浮水印）、訂閱制威力導演 365、買斷制威力導演 2027。金額未核。" },
        ],
        limits: ["Windows 與 Mac 都有被提到，行動版不在這次範圍。", "尚未母語校閱。"],
        discovery: {
          query: "威力導演 AI 剪輯助手 訊連 時間軸",
          queriedOn: checked,
          foundUrl: "https://www.ctee.com.tw/news/20260918700815-430201",
          foundLabel: "工商時報（台北）",
          foundNote: "繁中搜尋先出現台灣報紙，寫訊連威力導演的 AI 助手更新。報導裡的 Agent 是產品說法，不是我們測過的外部 MCP。",
          officialUrl: "https://tw.cyberlink.com/products/powerdirector-video-editing-software/overview_zh_TW.html",
          officialLabel: "威力導演台灣繁中總覽",
          gap: "香港語系官網和香港店家標價是另一次搜尋看到的，沒有寫進功能結論，也不證明粵語。",
        },
        sources: [
          {
            url: "https://tw.cyberlink.com/products/powerdirector-video-editing-software/overview_zh_TW.html",
            label: "威力導演台灣繁中總覽",
            note: "AI 時間軸、逐字稿剪輯、訊連科技、三種方案類型。",
          },
        ],
      },
      {
        slug: "flexclip",
        brand: "FlexClip",
        officialUrl: "https://www.flexclip.com/tw/",
        metaTitle: "FlexClip 繁中站的範本、字幕與雲端協作",
        metaDescription:
          "FlexClip 繁體中文站列出範本、AI 自動字幕、團隊協作、雲端儲存與 4K 匯出。不標成台港公司，也沒有查到 MCP。基礎價格未核。",
        heading: "FlexClip 用繁中網站做範本短片與雲端交接",
        lede: "FlexClip 的繁體中文站把自己寫成線上影片編輯器，並列出範本、AI 自動字幕、團隊協作、雲端儲存和 4K 匯出。它是瀏覽器裡的製作流程，不是已查核的外部 MCP。",
        scenario:
          "行銷同事要用繁中介面選一個社群短片範本，換文字和字幕，把專案放在雲端讓下一個人接。不假設團隊在台灣或香港，也不假設會說粵語。",
        fits: [
          "短片主要靠範本、自動字幕和雲端檔案交接，而不是多軌精修。",
          "團隊需要在瀏覽器裡協作，官方頁寫了團隊成員合作與雲端儲存。",
        ],
        unfit: [
          "寫成台灣公司或香港公司。這次讀到的頁面沒有這個歸屬。",
          "寫成粵語產品，或寫成已連接的 API／MCP。",
          "用舊部落格價格當作現在的訂閱金額。這次沒有核對價格數字。",
          "把註冊人數當成我們測過的成效。",
        ],
        facts: [
          { label: "介面語言", text: "讀到的是繁體中文網站，不是簡體目錄的翻譯。" },
          { label: "確認到的能力", text: "範本、AI 自動字幕、AI 文字轉影片、團隊協作、雲端儲存、4K 匯出。" },
          { label: "公司所在", text: "未核對。不標台灣或香港。" },
          { label: "API / MCP", text: "未查到。AI 工具是站內功能介紹。" },
        ],
        limits: ["價格金額留白，不表示有免費的完整商用方案。", "尚未母語校閱。", "第三方頁上的美元標價沒有採用。"],
        discovery: {
          query: "FlexClip 繁體 字幕 範本",
          queriedOn: checked,
          foundUrl: "https://blog.easylife.tw/video/t6820495.xfCc",
          foundLabel: "台灣繁中教學文",
          foundNote: "這篇把 FlexClip 和剪映放在繁中字幕教學裡提到，不是完整評測。功能敘述仍以官方繁中站為準。",
          officialUrl: "https://www.flexclip.com/tw/tools/subtitle-editor/",
          officialLabel: "FlexClip 繁中字幕編輯器",
          gap: "這次搜尋沒有香港 FlexClip 產品頁。LinkedIn 展示頁寫總部在香港，尚未核對，不改成香港公司。台灣頁也不等於粵語。",
        },
        sources: [
          { url: "https://www.flexclip.com/tw/", label: "FlexClip 繁體中文站", note: "範本、自動字幕、雲端協作與 4K。" },
          { url: "https://www.flexclip.com/tw/tools/subtitle-editor/", label: "FlexClip 繁中字幕編輯器", note: "繁中站上的字幕編輯與 AI 自動字幕說明。" },
        ],
      },
      {
        slug: "whatsub",
        brand: "what'sub",
        officialUrl: "https://whatsub.equal2.app/",
        metaTitle: "what'sub：台灣用語的繁中字幕，影片留在本機",
        metaDescription:
          "what'sub 官方頁寫明壹加壹製作、等於貳有限公司，影片不上傳、只送聲音，並做台灣用語校正。廣東話只是語言清單的一項，不是香港方案。價格金額未核。不是完整剪輯軟體。",
        heading: "what'sub 把繁中字幕留在台灣用語，影片本體留在電腦",
        lede: "what'sub 的繁中頁說，聽打、斷句和對時間自動做，改過的字會記住，並把用詞校正成台灣習慣。影片留在自己的電腦，辨識只抽聲音。它不是多軌剪輯軟體，也不是香港產品頁。",
        scenario: "訪談或口播要交繁中字幕，客戶在意影片本體不要上傳，而且簡轉繁的用字（頭發、視頻）不能直接出街。",
        fits: [
          "工作是字幕、逐字稿、SRT，或要接到 Premiere、Final Cut Pro、DaVinci。",
          "需要頁面上寫明的台灣用語校正，而不是把全球剪輯軟體當成台灣公司。",
        ],
        unfit: [
          "要在時間軸上做 AI 初稿再精修。那是威力導演的頁。",
          "要瀏覽器範本和雲端協作短片。那是 FlexClip 的繁中站，而且公司所在仍未核對。",
          "把語言清單裡的廣東話寫成香港在地方案或粵語配音實測。清單很長，廣東話只是其中一項。",
          "把剪映或 CapCut 寫成台灣本土替代。發現用的文章拿它們當全球對照，不是本頁要收的品牌。",
          "採用文章裡的約每月 NT$100。定價頁這次沒有核對金額。空白不是免費。",
        ],
        facts: [
          { label: "誰做的", text: "頁面寫 what'sub 是壹加壹做的，並標等於貳有限公司、統一編號 90888561。這是產品頁的自我說明。" },
          { label: "資料", text: "影片留在電腦、不上傳；辨識只擷取聲音；聲音副本保留 7 天後刪除。進度存在雲端，所以不是完全離線。" },
          { label: "語言", text: "寫明繁體中文與台灣人習慣用詞。語言清單另含廣東話、英文、日文、韓文等很多項。廣東話不等於香港站。" },
          { label: "API / MCP", text: "未查到。" },
        ],
        limits: ["尚未母語校閱。", "發現文章比較了 CapCut 與 Vrew，那些比較和價格不轉抄。"],
        discovery: {
          query: "剪映替代方案台灣怎麼選：4 款繁中字幕工具比較",
          queriedOn: checked,
          foundUrl: "https://ai.js-store.com.tw/learn/jianying-alternatives-taiwan",
          foundLabel: "台灣「AI 工作術」的繁中比較文",
          foundNote: "這篇把 what'sub 放在台灣繁中字幕情境裡，同時提到 CapCut 與 Vrew。CapCut 不當台灣品牌。文章中的價格不採用。",
          officialUrl: "https://whatsub.equal2.app/",
          officialLabel: "what'sub 官方頁",
          gap: "比較文不是我們的排名。香港產品頁仍缺。廣東話選項沒有變成香港市場頁。",
        },
        sources: [{ url: "https://whatsub.equal2.app/", label: "what'sub", note: "台灣用語、影片不上傳、等於貳有限公司。價格金額未讀。" }],
      },
      {
        slug: "fomofly",
        brand: "Fomofly",
        officialUrl: "https://www.fomofly.ai/",
        metaTitle: "Fomofly：香港團隊的繁中長片轉短片，台灣見證分開記",
        metaDescription:
          "Fomofly 關於頁寫加入香港數碼港培育。首頁的台灣見證只有標明台灣的 P.League+。樹洞香港與 memehongkong 只留在香港名單，不併進台灣結論，也不另開香港市場頁。",
        heading: "Fomofly 把長片轉成短片，台灣和香港見證分開看",
        lede: "Fomofly 的繁中首頁說，長片會被抽出句子、去掉停頓，再排成短片，並做風格、重新取景和字幕。關於頁把自己放在香港數碼港培育，不是台灣公司。同一頁上的客戶名稱分屬台灣和香港，這裡不併成一個市場。",
        scenario: "已有的訪談、講座或賽事長片要先變成直式短片，而且讀的是繁中介面。它不代替台灣字幕專用工具，也不填香港市場的空白頁。",
        fits: [
          "長片轉短片，而且可以接受廠商自述的香港團隊、繁中介面。",
          "只引用首頁明確寫「台灣職業男子籃球聯盟」的 P.League+ 引言，當作廠商頁上的台灣見證，不是我們的成效測量。",
        ],
        unfit: [
          "把樹洞香港、memehongkong 寫成台灣客戶。它們出現在同一條標誌列，地區標籤是香港，所以只記在下面的香港名單。",
          "為香港另開 FrameStack 影片頁。這次沒有獨立的香港產品站、粵語實測或香港報價頁可當一個市場。",
          "把青璞中醫放進台灣或香港。首頁沒有寫城市。",
          "採用他們對 Videotto 的「實測」速度、模型等級或兩萬名台灣客戶。那是自家比較文。",
          "使用分潤計畫或聯盟連結。這頁是編輯說明，不是聯盟頁。",
          "API 或 MCP。未查到。",
        ],
        facts: [
          { label: "台灣見證（只此）", text: "首頁引言標題為 P.League+，並寫「台灣職業男子籃球聯盟」，內容是節省短影音製作時間。這是廠商頁上的話。" },
          { label: "香港名稱（不併入台灣）", text: "同一首頁的標誌列有樹洞香港 TreeholeHK 與 memehongkong。不把它們寫成台灣案例，也不因此建立香港工具頁。" },
          { label: "公司自述", text: "關於頁寫 2025 年 6 月加入香港數碼港培育計劃。未核對商業登記全文。" },
          { label: "方案頁上的數字", text: "定價頁寫免費兩個試用專案、匯出有浮水印、720p；創作者方案每月 18 美元；進階方案每月 26 美元並含智能剪輯。未下單。" },
        ],
        limits: ["尚未母語校閱。", "20,000+ 與訂閱數是首頁宣傳，不引用為流量。", "競品站 edimakor 的評測不當成中立結論，也不採用它寫的公司街道。"],
        discovery: {
          query: "Fomofly 台灣 香港 AI 影片",
          queriedOn: checked,
          foundUrl: "https://edimakor.hitpaw.tw/ai-video-tools/fomofly-review.html",
          foundLabel: "台灣站上的競品評測",
          foundNote: "繁中搜尋先出現這篇 HitPaw／Edimakor 的評測，它在賣自己的剪輯軟體。只把它當作「有台灣網頁提到 Fomofly」。功能與方案改看官方頁。",
          officialUrl: "https://www.fomofly.ai/",
          officialLabel: "Fomofly 繁中首頁",
          gap: "官方關於頁是香港培育自述。台灣與香港見證已拆開。沒有香港市場 URL。",
        },
        sources: [
          { url: "https://www.fomofly.ai/", label: "Fomofly 首頁", note: "長片轉短片。台灣與香港名稱在同一頁，目錄裡分開。" },
          { url: "https://www.fomofly.ai/about", label: "關於", note: "香港數碼港培育。不是台灣公司登記。" },
          { url: "https://www.fomofly.ai/pricing", label: "定價", note: "免費兩案、18 與 26 美元。未下單。" },
        ],
      },
    ],
    compare: {
      slug: "powerdirector-vs-flexclip",
      left: "powerdirector",
      right: "flexclip",
      metaTitle: "威力導演與 FlexClip 的繁中分工",
      metaDescription:
        "要把 AI 初稿放回多軌時間軸精修，看威力導演。要在繁中瀏覽器裡用範本和雲端交接，看 FlexClip。不是排行，也不涵蓋香港或粵語。",
      heading: "威力導演和 FlexClip 按工作拆開",
      lede: "兩邊都有繁體中文頁面，但一個是台灣訊連的桌面剪輯軟體，一個是未標公司所在的線上範本工具。香港和粵語都不在這次證據裡。",
      criteria: [
        { label: "工作落點", left: "AI 初稿落到多軌時間軸，再改字幕與剪輯。", right: "瀏覽器範本、自動字幕、雲端把檔案交給下一個人。" },
        { label: "語言證據", left: "台灣繁中產品頁與 FAQ。沒有粵語證據。", right: "繁體中文網站。沒有台灣或香港公司證據，也沒有粵語證據。" },
        { label: "誰做的", left: "台灣訊連科技。", right: "公司所在未核對。" },
        { label: "外部連接", left: "自然語言助手在軟體內。API／MCP 未查到。", right: "站內 AI 工具。API／MCP 未查到。" },
        { label: "錢", left: "基礎版、365 訂閱、2027 買斷三種都有被提到。金額未核。", right: "基礎金額未核。空白不是免費。" },
      ],
      chooseLeft: "初稿之後還要在時間軸上精修，而且可以接受桌面軟體與分開的方案種類，就先看威力導演。",
      chooseRight: "短片要在瀏覽器範本和雲端協作裡做完，就先看 FlexClip 的繁中站，同時不要把它寫成在地公司。",
      neither: "若需求是香港在地報價、粵語配音，或已實測的 MCP，這兩頁都不夠，不應假裝已經涵蓋。",
    },
  },
];

export const markets: MarketCopy[] = [...existing4, ...westMarkets, ...itArMarkets];

const byLocale = new Map(markets.map((market) => [market.locale, market]));

for (const market of markets) {
  const slugs = new Set(market.tools.map((tool) => tool.slug));
  if (!slugs.has(market.compare.left) || !slugs.has(market.compare.right)) {
    throw new Error(`Compare slugs missing for ${market.locale}`);
  }
  const expected = `${market.compare.left}-vs-${market.compare.right}`;
  if (market.compare.slug !== expected) {
    throw new Error(`Compare slug ${market.compare.slug} != ${expected}`);
  }
}

export function isMarketLocale(value: string): value is MarketLocale {
  return byLocale.has(value as MarketLocale);
}

export function getMarket(locale: MarketLocale): MarketCopy {
  const market = byLocale.get(locale);
  if (!market) throw new Error(`Unknown market ${locale}`);
  return market;
}

export function getMarketTool(locale: MarketLocale, slug: string): MarketTool | undefined {
  return getMarket(locale).tools.find((tool) => tool.slug === slug);
}

export function marketToolPath(locale: MarketLocale, slug: string): string {
  return `/${locale}/tools/${slug}`;
}

export function marketComparePath(locale: MarketLocale): string {
  return `/${locale}/compare/${getMarket(locale).compare.slug}`;
}

export function marketIndexablePaths(): string[] {
  return markets.flatMap((market) => [
    market.path,
    ...market.tools.map((tool) => marketToolPath(market.locale, tool.slug)),
    marketComparePath(market.locale),
  ]);
}

export interface MarketLastmodInputs {
  copyDay: string;
  sourceDays: string[];
}

/** Copy day plus the source-check days of the listings that page actually renders. */
export function marketLastmodInputs(path: string): MarketLastmodInputs | null {
  for (const market of markets) {
    const copyDay = market.copyDay ?? MARKET_COPY_DAY;
    if (path === market.path) {
      return { copyDay, sourceDays: market.tools.map((tool) => tool.discovery.queriedOn) };
    }
    if (path === marketComparePath(market.locale)) {
      const left = getMarketTool(market.locale, market.compare.left);
      const right = getMarketTool(market.locale, market.compare.right);
      if (!left || !right) return null;
      return { copyDay, sourceDays: [left.discovery.queriedOn, right.discovery.queriedOn] };
    }
    const tool = market.tools.find((item) => marketToolPath(market.locale, item.slug) === path);
    if (tool) return { copyDay, sourceDays: [tool.discovery.queriedOn] };
  }
  return null;
}
