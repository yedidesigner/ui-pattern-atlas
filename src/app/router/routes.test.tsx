import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { describe, expect, it, vi } from "vitest";

import { PATTERNS } from "@/entities/pattern/catalog";
import { ROADMAP_PATTERN_TOPICS } from "@/entities/pattern/catalog/roadmap";
import { roadmapEntryAnchor } from "@/entities/pattern/catalog/roadmapLinks";
import { COMPARISON_GUIDES } from "@/entities/pattern/catalog/comparisons/comparisonGuides";

import { routes } from "@/app/router/routes";

/** Catalog entries are the links into pattern detail pages. */
function getCardLinks() {
  return screen
    .getAllByRole("link")
    .filter((link) => /^\/(patterns|concepts)\//.test(link.getAttribute("href") ?? ""));
}

function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  render(<RouterProvider router={router} />);
  return router;
}

/** Opens a detail page and waits for its guidance sections, which load after the header. */
async function renderDetailAt(path: string) {
  const router = renderAt(path);
  await screen.findByRole("region", { name: "Accessibility" });
  return router;
}

const PLANNED = ROADMAP_PATTERN_TOPICS.flatMap((topic) =>
  topic.entries.map((entry) => ({ topic, entry })),
).findLast(({ entry }) => entry.priority !== "완료");
const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

describe("home page", () => {
  it("opens on the pattern game, with the catalog one nav step away", async () => {
    renderAt("/");
    expect(await screen.findByRole("heading", { level: 1, name: /UI 패턴,\s*게임으로 외우기/ })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "YEDI UI GAME" })).toHaveAttribute("href", "/");
    expect(screen.getByRole("link", { name: "패턴 도감" })).toHaveAttribute("href", "/patterns");
  });
});

describe("catalog page", () => {
  it("counts each roadmap item once and distinguishes ready demos", () => {
    renderAt("/patterns");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("패턴 도감");
    expect(screen.getByRole("region", { name: /오버레이/ })).toBeInTheDocument();
    expect(getCardLinks()).toHaveLength(PATTERNS.length);
    expect(screen.getByRole("button", { name: "전체" })).toHaveAttribute("aria-pressed", "true");
    // Every catalog pattern plus every comparison guide that ships a demo.
    const demoCount = PATTERNS.length + Object.keys(COMPARISON_GUIDES).length;
    expect(screen.getByRole("status")).toHaveTextContent(`695개 항목 · 데모 ${demoCount}개`);
    const itemLinks = screen
      .getAllByRole("link")
      .map((link) => link.getAttribute("href") ?? "")
      .filter((href) => /^\/(patterns\/|concepts\/|roadmap\?|compare\/)/.test(href));
    expect(itemLinks).toHaveLength(695);
    expect(new Set(itemLinks).size).toBe(695);
  }, 15_000);

  it("shows each category's entry count and indexes the topics on the page", async () => {
    renderAt("/patterns");
    const tabs = within(screen.getByRole("group", { name: "카테고리" }));
    const count = (name: string) => tabs.getByRole("button", { name }).lastChild?.textContent;
    expect(count("전체")).toBe("695");
    const topicIndex = within(screen.getByRole("navigation", { name: "주제 목차" }));
    const topics = topicIndex.getAllByRole("link").slice(0, -1);
    expect(topics.map((link) => new URL((link as HTMLAnchorElement).href).hash)).toEqual(
      screen
        .getAllByRole("heading", { level: 2 })
        .map((heading) => `#${heading.closest("section")?.id}`),
    );
    expect(topics[0]).toHaveTextContent("오버레이15");
    expect(topicIndex.getByRole("link", { name: /전체 주제 보기/ })).toHaveAttribute(
      "href",
      "/roadmap",
    );
    // The narrow-screen picker lists the same topics, then the full index.
    const picker = screen.getByRole("combobox");
    expect(within(picker).getAllByRole("option")).toHaveLength(topics.length + 1);

    await userEvent.click(tabs.getByRole("button", { name: "UX 심리" }));
    expect(count("UX 심리")).toBe(
      String(
        within(screen.getByRole("navigation", { name: "주제 목차" }))
          .getAllByRole("link")
          .slice(0, -1)
          .reduce((sum, link) => sum + Number(link.lastChild?.textContent), 0),
      ),
    );
  });

  it("serves concepts under /concepts and moves a concept opened under /patterns", () => {
    const pattern = renderAt("/patterns/hicks-law");
    expect(pattern.state.location.pathname).toBe("/concepts/hicks-law");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("힉의 법칙");
    cleanup();
    const component = renderAt("/concepts/toast");
    expect(component.state.location.pathname).toBe("/patterns/toast");
  });

  it("filters cards as the user types and keeps the query in the URL", async () => {
    const router = renderAt("/patterns");
    await userEvent.type(screen.getByRole("searchbox", { name: "UI 패턴 검색" }), "모달");
    const results = screen.getByRole("region", { name: "검색 결과" });
    expect(within(results).getAllByRole("link")[0]).toHaveTextContent("모달 다이얼로그");
    expect(router.state.location.search).toBe("?q=%EB%AA%A8%EB%8B%AC");
  }, 15_000);

  it("keeps the topic menu when a suggestion is selected and filters without losing the query", async () => {
    const user = userEvent.setup();
    const router = renderAt("/patterns");
    await user.click(screen.getByRole("button", { name: "AI" }));
    const menu = within(screen.getByRole("navigation", { name: "주제 목차" }));
    const resultLinks = () =>
      within(screen.getByRole("region", { name: "검색 결과" })).getAllByRole("link");
    const originalResults = resultLinks().map((link) => link.getAttribute("href"));
    const firstTopic = menu.getAllByRole("link")[1]!;
    const topicId = new URL((firstTopic as HTMLAnchorElement).href).searchParams.get("category");
    const count = Number(firstTopic.lastElementChild?.textContent);
    await user.click(firstTopic);
    expect(screen.getByRole("searchbox")).toHaveValue("AI");
    expect(new URLSearchParams(router.state.location.search).get("category")).toBe(topicId);
    expect(resultLinks()).toHaveLength(count);
    const picker = screen.getByRole("combobox");
    expect(picker).toHaveValue(topicId);
    await user.selectOptions(picker, within(picker).getAllByRole("option")[0]!);
    expect(screen.getByRole("searchbox")).toHaveValue("AI");
    await user.click(
      within(screen.getByRole("group", { name: "카테고리" })).getByRole("button", {
        name: "전체",
      }),
    );
    expect(resultLinks().map((link) => link.getAttribute("href"))).toEqual(originalResults);
  }, 15_000);

  it("resets the active category to all when a suggestion is clicked", async () => {
    const router = renderAt("/patterns?category=components");
    await userEvent.click(screen.getByRole("button", { name: "UX 법칙" }));
    expect(screen.getByRole("searchbox")).toHaveValue("UX 법칙");
    expect(new URLSearchParams(router.state.location.search).get("category")).toBeNull();
    expect(
      within(screen.getByRole("group", { name: "카테고리" })).getByRole("button", { name: "전체" }),
    ).toHaveAttribute("aria-pressed", "true");
    const results = screen.getByRole("region", { name: "검색 결과" });
    expect(within(results).getAllByRole("link").length).toBeGreaterThan(0);
  });

  it("shows domain demos when a domain suggestion chip is clicked", async () => {
    renderAt("/patterns");
    await userEvent.click(screen.getByRole("button", { name: "어드민" }));
    expect(screen.getByRole("searchbox")).toHaveValue("어드민");
    const results = within(screen.getByRole("region", { name: "검색 결과" }));
    const tableCard = results.getByRole("link", { name: /데이터 테이블/ });
    expect(tableCard).toBeInTheDocument();
    expect(tableCard).toHaveTextContent("일치");
    expect(tableCard).toHaveTextContent("어드민");
  }, 15_000);

  it("shows a one-line alias match hint only when the query is hidden from card copy", () => {
    renderAt("/patterns?q=%ED%8B%80+%EA%B3%A0%EC%A0%95");
    const pinnedCard = screen.getByRole("link", { name: /열 고정/ });
    expect(pinnedCard).toHaveTextContent("일치");
    expect(pinnedCard).toHaveTextContent("틀 고정");

    renderAt("/patterns?q=%EC%97%B4+%EA%B3%A0%EC%A0%95");
    const directCard = screen.getAllByRole("link", { name: /열 고정/ }).at(-1)!;
    expect(directCard).not.toHaveTextContent("일치");
  });

  it("suggests close partial matches when a multi-word catalog search has zero exact hits", () => {
    renderAt(
      "/patterns?q=%EB%8D%94%EB%B3%B4%EA%B8%B0+%EB%88%84%EB%A5%B4%EB%A9%B4+%EB%A1%9C%EB%94%A9",
    );
    expect(screen.getByText("'더보기 누르면 로딩'에 맞는 패턴이 없어요")).toBeInTheDocument();
    const partial = within(screen.getByRole("region", { name: "일부 단어가 맞는 패턴" }));
    expect(partial.getByRole("link", { name: /더 보기 버튼/ })).toHaveAttribute(
      "href",
      "/patterns/load-more",
    );
  });

  it("keeps each keystroke in the search box while the URL catches up (Korean IME)", async () => {
    // Router updates run in a React transition. If the input reads its value back from the URL,
    // React restores the stale value right after the input event, which breaks IME composition
    // ("알림" turns into "ㅇㅏㄹㄹㅣㅁ"). Dispatch outside act() so the transition stays pending.
    vi.spyOn(console, "error").mockImplementation(() => {});
    const router = renderAt("/patterns");
    const input = screen.getByRole<HTMLInputElement>("searchbox", { name: "UI 패턴 검색" });
    const setNativeValue = Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      "value",
    )?.set;

    for (const value of ["ㅇ", "아", "알", "알ㄹ", "알리", "알림"]) {
      setNativeValue?.call(input, value);
      input.dispatchEvent(new Event("input", { bubbles: true }));
      expect(input.value).toBe(value);
    }

    await act(async () => {});
    expect(router.state.location.search).toBe(`?q=${encodeURIComponent("알림")}`);
    vi.restoreAllMocks();
    // Renders the whole catalog; it took 4-5 s on CI runners under coverage.
  }, 15_000);

  it("syncs the search box when the URL changes from outside", async () => {
    const router = renderAt("/patterns?q=modal");
    expect(screen.getByRole("searchbox")).toHaveValue("modal");
    await act(() => router.navigate("/patterns?q=toast"));
    expect(screen.getByRole("searchbox")).toHaveValue("toast");
    await act(() => router.navigate(-1));
    expect(screen.getByRole("searchbox")).toHaveValue("modal");
  });

  it("offers a search jump once the field scrolls away and keeps the active filters", async () => {
    let reportVisibility: ((visible: boolean) => void) | undefined;
    const scrollTo = vi.spyOn(window, "scrollTo");
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        private readonly callback: (entries: object[]) => void;
        constructor(callback: (entries: object[]) => void) {
          this.callback = callback;
        }
        observe(element: Element) {
          if (element instanceof HTMLInputElement) {
            reportVisibility = (visible) =>
              this.callback([
                {
                  target: element,
                  isIntersecting: visible,
                  boundingClientRect: { bottom: visible ? 80 : -1 },
                },
              ]);
          }
        }
        unobserve() {}
        disconnect() {}
      },
    );
    try {
      const search = "?category=components&q=modal";
      const router = renderAt(`/patterns${search}`);
      const jump = () => screen.queryByRole("button", { name: "UI 패턴 검색" });
      expect(jump()).not.toBeInTheDocument();
      act(() => reportVisibility?.(false));
      await userEvent.click(screen.getByRole("button", { name: "UI 패턴 검색" }));
      expect(screen.getByRole("searchbox")).toHaveFocus();
      expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "smooth" });
      expect(router.state.location.search).toBe(search);
      act(() => reportVisibility?.(true));
      expect(jump()).not.toBeInTheDocument();
    } finally {
      scrollTo.mockRestore();
      vi.unstubAllGlobals();
    }
  });

  it("focuses the search box with the / shortcut", async () => {
    renderAt("/patterns");
    await userEvent.keyboard("/");
    expect(screen.getByRole("searchbox")).toHaveFocus();
    // Renders the whole catalog; it took 4-5 s on CI runners under coverage.
  }, 15_000);

  it.each([
    { reducedMotion: false, behavior: "smooth" },
    { reducedMotion: true, behavior: "instant" },
  ])(
    "returns to the catalog top with $behavior scrolling and preserves filters",
    async ({ reducedMotion, behavior }) => {
      vi.stubGlobal("scrollY", 0);
      const matchMedia = window.matchMedia.bind(window);
      vi.spyOn(window, "matchMedia").mockImplementation((query) => ({
        ...matchMedia(query),
        matches: query === "(prefers-reduced-motion: reduce)" && reducedMotion,
      }));
      const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {
        vi.stubGlobal("scrollY", 0);
        window.dispatchEvent(new Event("scroll"));
      });

      try {
        const search = "?category=ui-comparison&q=UI";
        const router = renderAt(`/patterns${search}`);
        scrollTo.mockClear();
        expect(screen.queryByRole("button", { name: "맨 위로" })).not.toBeInTheDocument();

        act(() => {
          vi.stubGlobal("scrollY", window.innerHeight + 1);
          window.dispatchEvent(new Event("scroll"));
        });
        const button = screen.getByRole("button", { name: "맨 위로" });
        expect(button.textContent?.trim()).toBe("");
        expect(button.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
        button.focus();
        await userEvent.keyboard("{Enter}");

        expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior });
        expect(screen.getByRole("heading", { level: 1 })).toHaveFocus();
        expect(screen.queryByRole("button", { name: "맨 위로" })).not.toBeInTheDocument();
        expect(router.state.location.search).toBe(search);
      } finally {
        vi.unstubAllGlobals();
        vi.restoreAllMocks();
      }
    },
  );

  it("keeps the side index on the flows tab, listing each flow", () => {
    renderAt("/patterns?category=flows");
    const index = within(screen.getByRole("navigation", { name: "흐름 목차" }));
    const links = index.getAllByRole("link");
    // Twelve flows, then the full topic index as on the other tabs.
    expect(links).toHaveLength(13);
    expect(links[0]).toHaveTextContent("운동화 상세에서 주문까지");
    expect(links[0]).toHaveAttribute("href", "/guides/sneaker-checkout");
    expect(links[12]).toHaveTextContent("전체 주제 보기");
    expect(links[12]).toHaveAttribute("href", "/roadmap");
  });

  it("keeps the flow index while searching the flows tab", () => {
    renderAt("/patterns?category=flows&q=%ED%98%B8%ED%85%94");
    expect(screen.queryByRole("navigation", { name: "주제 목차" })).not.toBeInTheDocument();
    const index = within(screen.getByRole("navigation", { name: "흐름 목차" }));
    expect(index.getAllByRole("link").map((link) => link.textContent)).toEqual([
      "호텔 객실 예약하기",
      "전체 주제 보기›",
    ]);
  });

  it("keeps the topic scope of a bookmarked navigation category", () => {
    renderAt("/patterns?category=navigation");
    expect(screen.getByRole("button", { name: "컴포넌트" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    const links = getCardLinks();
    const navigation = PATTERNS.filter((pattern) => pattern.category === "navigation");
    expect(links.map((link) => link.getAttribute("href"))).toEqual(
      navigation.map((pattern) => `/patterns/${pattern.slug}`),
    );
    expect(screen.getByRole("status")).toHaveTextContent(`22개 항목 · 데모 ${navigation.length}개`);
  });

  // Renders the whole catalog under six tabs; under coverage on CI it takes 3-5 s.
  it("shows seven category controls and switches between their topic groups", async () => {
    const router = renderAt("/patterns");
    const categories = within(screen.getByRole("group", { name: "카테고리" }));
    expect(
      categories.getAllByRole("button").map((button) => button.firstChild?.textContent),
    ).toEqual([
      "전체",
      "컴포넌트",
      "상황별 화면",
      "UX 심리",
      "디자인 스타일",
      "헷갈리는 UI",
      "사용 흐름",
    ]);
    await userEvent.click(categories.getByRole("button", { name: "컴포넌트" }));
    expect(router.state.location.search).toBe("?category=components");
    expect(
      screen.getAllByRole("heading", { level: 2 }).map((heading) => heading.textContent),
    ).toEqual([
      "오버레이",
      "카드와 갤러리",
      "미디어 재생",
      "화면 배치",
      "데이터 시각화",
      "다이어그램",
      "화면 전환과 움직임",
      "글자 모션",
      "제스처",
      "커서 반응",
      "이동 구조",
      "콘텐츠 펼침",
      "알림과 피드백",
      "로딩",
      "인디케이터",
      "목록과 표",
      "특수 입력",
      "선택 컨트롤",
      "텍스트 입력",
      "버튼과 상태",
      "아이콘 이름",
    ]);
    await userEvent.click(categories.getByRole("button", { name: "상황별 화면" }));
    expect(router.state.location.search).toBe("?category=situations");
    expect(
      screen.getAllByRole("heading", { level: 2 }).map((heading) => heading.textContent),
    ).toEqual([
      "AI 화면",
      "완료와 보상",
      "이벤트와 보상",
      "가격과 할인 표시",
      "주문과 결제",
      "금융과 본인인증",
      "예약",
      "반응과 공유",
      "메신저",
      "검색과 탐색",
      "첫 실행",
      "가입과 로그인",
      "설정과 권한",
      "빈 화면과 오류",
      "위험한 동작과 되돌리기",
      "떠남과 다시 옴",
    ]);
    await userEvent.click(categories.getByRole("button", { name: "디자인 스타일" }));
    expect(
      screen.getAllByRole("heading", { level: 2 }).map((heading) => heading.textContent),
    ).toEqual(["디자인 기초", "여백과 간격", "디자인 스타일", "글자 스타일"]);
    await userEvent.click(categories.getByRole("button", { name: "UX 심리" }));
    expect(
      screen.getAllByRole("heading", { level: 2 }).map((heading) => heading.textContent),
    ).toEqual(["UX 법칙", "인지 편향", "습관과 동기", "가격의 심리", "다크 패턴", "UX 리서치"]);
    await userEvent.click(screen.getByRole("link", { name: /타협 효과 Compromise Effect/ }));
    const crumbs = within(screen.getByRole("navigation", { name: "현재 위치" }));
    expect(crumbs.getAllByRole("link").map((link) => link.textContent)).toEqual([
      "전체",
      "UX 심리",
      "가격의 심리",
    ]);
    await userEvent.click(crumbs.getByRole("link", { name: "가격의 심리" }));
    expect(router.state.location.search).toBe("?category=pricing-psychology");
    expect(screen.getByRole("button", { name: "UX 심리" })).toHaveAttribute("aria-pressed", "true");
  }, 15_000);

  it("shows an empty state and resets the search", async () => {
    renderAt("/patterns?q=zzzz");
    expect(screen.getByText("'zzzz'에 맞는 패턴이 없어요")).toBeInTheDocument();
    expect(
      screen.getByText("철자를 확인하거나 다른 이름·생김새로 찾아보세요."),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /전체에서 'zzzz' 다시 찾기/ }),
    ).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "전체 패턴 보기" }));
    expect(getCardLinks()).toHaveLength(PATTERNS.length);
    // Renders the whole catalog; it took 4-5 s on CI runners under coverage.
  }, 15_000);

  it("lets a narrowed empty search widen to all patterns without retyping the query", async () => {
    const router = renderAt(
      "/patterns?category=ui-comparison&q=%ED%8C%8C%EC%9D%BC+%EC%97%85%EB%A1%9C%EB%93%9C",
    );
    expect(screen.getByText("'파일 업로드'에 맞는 패턴이 없어요")).toBeInTheDocument();
    expect(
      screen.getByText("헷갈리는 UI에서 찾지 못했어요. 전체 범위에서 다시 찾아볼 수 있어요."),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "전체 패턴 보기" })).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "전체에서 '파일 업로드' 다시 찾기" }));
    expect(router.state.location.search).toBe("?q=%ED%8C%8C%EC%9D%BC+%EC%97%85%EB%A1%9C%EB%93%9C");
    expect(screen.getByRole("searchbox", { name: "UI 패턴 검색" })).toHaveValue("파일 업로드");
    expect(getCardLinks().map((link) => link.getAttribute("href"))).toContain(
      "/patterns/file-upload",
    );
  });

  it("names the narrowed topic when a topic search has no matches", () => {
    renderAt("/patterns?category=overlay&q=%ED%8C%8C%EC%9D%BC+%EC%97%85%EB%A1%9C%EB%93%9C");
    expect(
      screen.getByText("오버레이에서 찾지 못했어요. 전체 범위에서 다시 찾아볼 수 있어요."),
    ).toBeInTheDocument();
  });

  it("ignores an unknown category in the URL", () => {
    renderAt("/patterns?category=unknown");
    expect(screen.getByRole("button", { name: /전체/ })).toHaveAttribute("aria-pressed", "true");
  }, 15_000);
});

/** The site header; the detail page's own `<header>` also reads as a banner in jsdom. */
const siteHeader = () => within(screen.getAllByRole("banner")[0]!);

describe("small-screen header", () => {
  it("uses the full catalog bar height when its rows resize", () => {
    const measurements = new Map<Element, () => void>();
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(private readonly onResize: () => void) {}
        observe(element: Element) {
          measurements.set(element, this.onResize);
        }
        disconnect() {}
      },
    );
    try {
      renderAt("/patterns?category=navigation");
      const bar = screen.getByRole("navigation", { name: "둘러보기" });
      const height = vi.spyOn(bar, "offsetHeight", "get");
      for (const pixels of [114, 66]) {
        height.mockReturnValue(pixels);
        measurements.get(bar)?.();
        expect(bar.parentElement?.style.getPropertyValue("--catalog-navigation-height")).toBe(
          `${pixels}px`,
        );
      }
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it.each([true, false])("tracks scroll direction only on mobile (mobile: %s)", (mobile) => {
    const matchMedia = window.matchMedia.bind(window);
    const media = vi.spyOn(window, "matchMedia").mockImplementation((query) => ({
      ...matchMedia(query),
      matches: query === "(width < 40rem)" && mobile,
    }));
    const height = vi.spyOn(document.documentElement, "scrollHeight", "get").mockReturnValue(3000);
    function scrollTo(y: number) {
      vi.stubGlobal("scrollY", y);
      fireEvent.scroll(window);
    }

    try {
      renderAt("/patterns?q=toast");
      const layout = screen.getByRole("banner").parentElement;
      expect(layout).toHaveAttribute("data-header-hidden", "false");
      scrollTo(400);
      expect(layout).toHaveAttribute("data-header-hidden", String(mobile));
      scrollTo(397);
      expect(layout).toHaveAttribute("data-header-hidden", String(mobile));
      scrollTo(375);
      expect(layout).toHaveAttribute("data-header-hidden", "false");
      scrollTo(3600);
      scrollTo(3000 - window.innerHeight);
      expect(layout).toHaveAttribute("data-header-hidden", String(mobile));
      scrollTo(-10);
      scrollTo(0);
      expect(layout).toHaveAttribute("data-header-hidden", "false");
    } finally {
      media.mockRestore();
      height.mockRestore();
      vi.unstubAllGlobals();
    }
  });

  it("offers the theme and a compact language menu on the catalog", async () => {
    renderAt("/patterns");
    const user = userEvent.setup();
    const banner = within(screen.getByRole("banner"));
    expect(banner.queryByRole("link", { name: "뒤로" })).not.toBeInTheDocument();
    const language = banner.getByRole("button", { name: "언어: 한국어 (KO)" });
    expect(language).toHaveTextContent("KO");
    await user.click(language);
    expect(language).toHaveAttribute("aria-expanded", "true");
    const menus = banner.getAllByRole("list", { name: "언어" });
    expect(within(menus.at(-1)!).getByRole("link", { name: "English" })).toHaveAttribute(
      "href",
      "/en/patterns",
    );
    await user.keyboard("{Escape}");
    expect(language).toHaveAttribute("aria-expanded", "false");
    const headerGithubLink = banner.getByRole("link", { name: "GitHub" });
    expect(headerGithubLink).toHaveAttribute(
      "href",
      "https://github.com/yedidesigner/ui-pattern-atlas",
    );
    expect(
      within(screen.getByRole("contentinfo")).getByRole("link", { name: "UI Pattern Atlas" }),
    ).toHaveAttribute("href", "https://github.com/ydj515/ui-pattern-atlas");
    // Renders the whole catalog; it took 4-5 s on CI runners under coverage.
  }, 15_000);

  it("keeps navigation in the header and page copy with the pattern definition", async () => {
    const router = renderAt("/patterns/compromise-effect");
    const banner = siteHeader();
    expect(banner.getByRole("button", { name: /^패턴 검색/ })).toBeInTheDocument();
    expect(banner.queryByRole("button", { name: "페이지 복사" })).not.toBeInTheDocument();
    expect(
      within(screen.getByRole("article")).getByRole("button", { name: "페이지 복사" }),
    ).toBeInTheDocument();
    expect(banner.queryByRole("button", { name: "더 보기" })).not.toBeInTheDocument();
    expect(banner.getByRole("button", { name: "언어: 한국어 (KO)" })).toBeInTheDocument();
    await userEvent.click(banner.getByRole("link", { name: "뒤로" }));
    expect(router.state.location.search).toBe("?category=pricing-psychology");
  });

  it("goes back to the results a pattern page was opened from", async () => {
    const router = renderAt("/patterns?q=toast");
    await userEvent.click(screen.getAllByRole("link", { name: /토스트/ })[0] as HTMLElement);
    await userEvent.click(siteHeader().getByRole("link", { name: "뒤로" }));
    expect(router.state.location.pathname).toBe("/patterns");
    expect(router.state.location.search).toBe("?q=toast");
  });
});

describe("mobile header navigation", () => {
  it("opens and closes with Escape or an outside click and navigates to the selected page", async () => {
    const router = renderAt("/patterns");
    const user = userEvent.setup();
    const menuButton = screen.getByRole("button", { name: "메뉴" });
    expect(menuButton).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("navigation", { name: "모바일 메뉴" })).not.toBeInTheDocument();

    await user.click(menuButton);
    const navigation = screen.getByRole("navigation", { name: "모바일 메뉴" });
    expect(menuButton).toHaveAttribute("aria-expanded", "true");
    const menu = within(navigation);
    expect(menu.getAllByRole("link")).toEqual([
      menu.getByRole("link", { name: "패턴 게임" }),
      menu.getByRole("link", { name: "패턴 도감" }),
      menu.getByRole("link", { name: "전체 주제 보기" }),
      menu.getByRole("link", { name: "GitHub" }),
    ]);
    await user.tab();
    expect(menu.getByRole("link", { name: "패턴 게임" })).toHaveFocus();
    await user.keyboard("{Escape}");
    expect(menuButton).toHaveFocus();
    expect(menuButton).toHaveAttribute("aria-expanded", "false");

    await user.click(menuButton);
    fireEvent.pointerDown(screen.getByRole("main"));
    expect(menuButton).toHaveAttribute("aria-expanded", "false");

    await user.click(menuButton);
    await user.click(menu.getByRole("button", { name: "다크 모드로 전환" }));
    expect(document.documentElement).toHaveAttribute("data-theme", "dark");
    await user.click(menu.getByRole("button", { name: "라이트 모드로 전환" }));
    await user.click(menu.getByRole("link", { name: "전체 주제 보기" }));
    expect(router.state.location.pathname).toBe("/roadmap");
    expect(screen.getByRole("button", { name: "메뉴" })).toHaveAttribute("aria-expanded", "false");
    // Renders the whole catalog; it took 4-5 s on CI runners under coverage.
  }, 15_000);

  it("keeps the search query when switching categories in the catalog bar", async () => {
    const router = renderAt("/patterns?category=input&q=toggle");
    const categories = within(screen.getByRole("group", { name: "카테고리" }));
    expect(categories.getByRole("button", { name: "컴포넌트" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await userEvent.click(categories.getByRole("button", { name: "전체" }));
    expect(router.state.location.search).toBe("?q=toggle");
  });
});

describe("header search (⌘K)", () => {
  it.each(["Meta", "Control"])(
    "opens the palette in place on the catalog with %s+K",
    async (modifier) => {
      const search = "?q=toast&category=components";
      const router = renderAt(`/patterns${search}`);
      const catalogInput = screen.getByRole("searchbox");
      expect(screen.queryByRole("button", { name: /패턴 검색/ })).not.toBeInTheDocument();
      const scrollTo = vi.spyOn(window, "scrollTo");
      try {
        await userEvent.keyboard(`{${modifier}>}k{/${modifier}}`);
        const dialog = screen.getByRole("dialog", { name: "패턴 검색" });
        const input = within(dialog).getByRole("combobox");
        expect(input).toHaveFocus();
        await userEvent.type(input, "modal{ArrowDown}");
        expect(catalogInput).toHaveValue("toast");
        fireEvent(dialog, new Event("cancel", { cancelable: true }));
        expect(dialog).not.toHaveAttribute("open");
        expect(router.state.location.search).toBe(search);
        expect(scrollTo).not.toHaveBeenCalled();
      } finally {
        scrollTo.mockRestore();
      }
    },
  );

  it("opens from the header button, filters, and opens a pattern with the keyboard", async () => {
    const router = renderAt("/patterns/toast");
    await userEvent.click(screen.getByRole("button", { name: /패턴 검색/ }));
    const dialog = screen.getByRole("dialog", { name: "패턴 검색" });
    const input = within(dialog).getByRole("combobox");
    expect(input).toHaveFocus();
    expect(within(dialog).getAllByRole("option")).toHaveLength(PATTERNS.length);

    await userEvent.type(input, "탭");
    expect(within(dialog).getAllByRole("option")[0]).toHaveAttribute("aria-selected", "true");
    expect(input).toHaveAttribute(
      "aria-activedescendant",
      within(dialog).getAllByRole("option")[0]?.id,
    );

    await userEvent.keyboard("{Enter}");
    expect(router.state.location.pathname).toBe("/patterns/tabs");
    expect(dialog).not.toHaveAttribute("open");
  });

  it("opens with Ctrl+K, moves with arrow keys, and closes with Escape", async () => {
    renderAt("/patterns/toast");
    await userEvent.keyboard("{Control>}k{/Control}");
    const dialog = screen.getByRole("dialog", { name: "패턴 검색" });
    expect(dialog).toHaveAttribute("open");

    await userEvent.keyboard("{ArrowDown}{ArrowDown}{ArrowUp}");
    const options = within(dialog).getAllByRole("option");
    expect(options[1]).toHaveAttribute("aria-selected", "true");

    dialog.dispatchEvent(new Event("cancel", { cancelable: true }));
    await waitFor(() => expect(dialog).not.toHaveAttribute("open"));
  });

  it("shows alias match hints and navigable partial matches inside the command palette", async () => {
    const router = renderAt("/patterns/toast");
    await userEvent.click(screen.getByRole("button", { name: /패턴 검색/ }));
    const dialog = screen.getByRole("dialog", { name: "패턴 검색" });
    const input = within(dialog).getByRole("combobox");

    await userEvent.type(input, "틀 고정");
    const firstOption = within(dialog).getAllByRole("option")[0]!;
    expect(firstOption).toHaveTextContent("열 고정");
    expect(firstOption).toHaveTextContent("일치");
    expect(firstOption).toHaveTextContent("틀 고정");

    await userEvent.clear(input);
    await userEvent.type(input, "모달 없는단어");
    expect(within(dialog).getByText("'모달 없는단어'에 맞는 패턴이 없어요")).toBeInTheDocument();
    expect(within(dialog).getByText("일부 단어가 맞는 패턴")).toBeInTheDocument();
    expect(within(dialog).getAllByRole("option")[0]).toHaveTextContent("모달 다이얼로그");

    await userEvent.keyboard("{Enter}");
    expect(router.state.location.pathname).toBe("/patterns/modal-dialog");
  });

  it("says when nothing matches", async () => {
    renderAt("/patterns/toast");
    await userEvent.keyboard("{Meta>}k{/Meta}");
    await userEvent.type(screen.getByRole("combobox"), "zzzz");
    expect(screen.getByText("'zzzz'에 맞는 패턴이 없어요")).toBeInTheDocument();
  });
});

describe("roadmap and comparison", () => {
  // Uses a roadmap entry that is still planned; once every entry ships there is nothing to show.
  it.skipIf(!PLANNED)(
    "shows planned hits beside catalog search and opens the matching roadmap topic",
    async () => {
      const { topic, entry } = PLANNED!;
      const router = renderAt(`/patterns?q=${encodeURIComponent(entry.name)}`);
      const result = screen.getAllByRole("link", {
        name: new RegExp(`${entry.nameKo} ${escapeRegExp(entry.name)}`),
      })[0]!;
      expect(result).toHaveTextContent("준비 중");
      await userEvent.click(result);
      expect(router.state.location.pathname).toBe("/roadmap");
      expect(router.state.location.hash).toBe(`#${roadmapEntryAnchor(topic, entry)}`);
      expect(screen.getByRole("searchbox", { name: "로드맵 검색" })).toHaveValue(entry.name);
      const region = screen.getByRole("region", { name: topic.nameKo });
      const row = region.querySelector<HTMLElement>(`[id="${roadmapEntryAnchor(topic, entry)}"]`)!;
      expect(within(row).getByText(entry.nameKo)).toBeInTheDocument();
      expect(within(row).getByText(`준비 중 · ${entry.priority}`)).toBeInTheDocument();
    },
  );

  it("filters the full comparison topic from the catalog and opens a ready comparison", async () => {
    const router = renderAt("/patterns");
    await userEvent.click(screen.getByRole("button", { name: "헷갈리는 UI" }));
    expect(router.state.location.search).toBe("?category=ui-comparison");
    expect(screen.getByRole("status")).toHaveTextContent("65개 항목 · 데모 65개");
    await userEvent.click(screen.getByRole("link", { name: /토스트 \/ 스낵바 Toast \/ Snackbar/ }));
    expect(router.state.location.pathname).toBe("/compare/toast-snackbar");
    expect(screen.getByRole("region", { name: "비교 미리보기" })).toBeInTheDocument();
    // Renders the whole catalog; it took 4-5 s on CI runners under coverage.
  }, 15_000);

  it("filters topics and links completed roadmap entries to their demos", async () => {
    const router = renderAt("/roadmap");
    const breadcrumb = within(screen.getByRole("navigation", { name: "현재 위치" }));
    expect(breadcrumb.getAllByRole("link")).toHaveLength(1);
    expect(breadcrumb.getByRole("link", { name: "전체" })).toHaveAttribute("href", "/patterns");
    expect(breadcrumb.getByText("전체 주제")).toHaveAttribute("aria-current", "page");
    await userEvent.selectOptions(screen.getByRole("combobox", { name: "주제" }), "gesture");
    expect(router.state.location.search).toBe("?category=gesture");
    await userEvent.click(screen.getByRole("link", { name: "당겨서 새로고침" }));
    expect(router.state.location.pathname).toBe("/patterns/pull-to-refresh");
    expect(screen.getByRole("region", { name: "미리보기" })).toBeInTheDocument();
  });

  it("keeps comparison thumbnail cards when searching within comparisons", async () => {
    renderAt("/patterns?category=ui-comparison&q=토스트");
    const cards = within(screen.getByRole("list", { name: "비교 가이드" }));
    expect(cards.getByRole("link", { name: /토스트 \/ 스낵바/ })).toHaveAttribute(
      "href",
      "/compare/toast-snackbar",
    );
    expect(screen.queryByRole("list", { name: "로드맵과 비교 항목" })).not.toBeInTheDocument();
  });

  it("lists a single-topic tab once in the topic navigation while searching", () => {
    renderAt("/patterns?category=ui-comparison&q=토스트");
    const index = within(screen.getByRole("navigation", { name: "주제 목차" }));
    expect(index.getAllByRole("link", { name: /헷갈리는 UI/ })).toHaveLength(1);
    expect(index.queryByRole("link", { name: /^전체 \d/ })).not.toBeInTheDocument();
    const picker = within(screen.getByRole("combobox", { name: "주제 선택" }));
    expect(picker.getAllByRole("option").map((option) => option.getAttribute("value"))).toEqual([
      "ui-comparison",
      "__roadmap",
    ]);
  });

  it("includes comparison guides and index-only topics in the full index", async () => {
    renderAt("/roadmap");
    const topics = screen.getByRole("combobox", { name: "주제" });
    expect(within(topics).getByRole("option", { name: "UX 리서치" })).toBeInTheDocument();
    await userEvent.selectOptions(topics, "ui-comparison");
    expect(screen.getByRole("link", { name: "토스트 / 스낵바" })).toHaveAttribute(
      "href",
      "/compare/toast-snackbar",
    );
  });

  it("finds a comparison by both terms and opens its paired demos", async () => {
    const router = renderAt("/patterns");
    await userEvent.click(screen.getByRole("button", { name: "헷갈리는 UI" }));
    await userEvent.click(screen.getByRole("link", { name: "비교 가이드 목차" }));
    await userEvent.type(screen.getByRole("searchbox", { name: "비교쌍 검색" }), "toast snackbar");
    await userEvent.click(screen.getByRole("link", { name: /토스트 · 스낵바/ }));
    expect(router.state.location.pathname).toBe("/compare/toast-snackbar");
    expect(screen.getByRole("region", { name: "비교 미리보기" })).toBeInTheDocument();
    expect(await screen.findByRole("heading", { name: "정리" })).toBeInTheDocument();
    expect(
      screen.getAllByRole("heading", { level: 2 }).map((heading) => heading.textContent),
    ).toEqual(["비교 미리보기", "공통점", "차이점", "정리"]);
    const shared = within(screen.getByRole("region", { name: "공통점" }));
    expect(shared.getAllByRole("listitem")).toHaveLength(5);
    const table = within(screen.getByRole("table", { name: "차이점" }));
    expect(table.getAllByRole("columnheader").map((cell) => cell.textContent)).toEqual([
      "기준",
      "토스트",
      "스낵바",
    ]);
    const action = table.getByRole("row", { name: /누를 것/ });
    expect(
      within(action)
        .getAllByRole("cell")
        .map((cell) => cell.textContent),
    ).toEqual(["없음", "하나 (되돌리기, 다시 시도 등)"]);
    const summary = within(screen.getByRole("region", { name: "정리" }));
    expect(summary.getByText("알린 뒤 사용자가 누를 것이 있나요?")).toBeInTheDocument();
    expect(summary.getByRole("link", { name: "토스트 패턴" })).toHaveAttribute(
      "href",
      "/patterns/toast",
    );
    expect(summary.getByRole("link", { name: "스낵바 패턴" })).toHaveAttribute(
      "href",
      "/patterns/snackbar",
    );
    const breadcrumb = within(screen.getByRole("navigation", { name: "현재 위치" }));
    expect(breadcrumb.getByText("토스트 · 스낵바")).toHaveAttribute("aria-current", "page");
    await userEvent.click(breadcrumb.getByRole("link", { name: "헷갈리는 UI" }));
    expect(router.state.location.search).toBe("?category=ui-comparison");
    expect(screen.getByRole("button", { name: "헷갈리는 UI" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    // Renders the whole catalog; it took 4-5 s on CI runners under coverage.
  }, 15_000);

  it("shows decision questions on comparison index cards and highlights matched descriptions", async () => {
    renderAt("/compare");
    const spinnerCard = screen.getByRole("link", { name: /스피너 · 스켈레톤/ });
    expect(spinnerCard).toHaveTextContent("로딩 중에 콘텐츠 윤곽을 보여줄까?");
    expect(spinnerCard).not.toHaveTextContent("콘텐츠 배치가 알려진 영역을 채울 때");

    const search = screen.getByRole("searchbox", { name: "비교쌍 검색" });
    await userEvent.type(search, "동의");
    expect(screen.getByRole("status")).toHaveTextContent("1개 비교쌍");
    const switchCard = screen.getByRole("link", { name: /토글 · 체크박스/ });
    expect(switchCard).toHaveTextContent("설정을 즉시 반영할 때와 동의·목록 선택 값을 모을 때");
    const marks = Array.from(switchCard.querySelectorAll("mark")).map((node) => node.textContent);
    expect(marks).toContain("동의");

    await userEvent.clear(search);
    await userEvent.type(search, "toast snackbar");
    const toastCard = screen.getByRole("link", { name: /토스트 · 스낵바/ });
    expect(toastCard).not.toHaveTextContent("결과만 짧게 알릴 때와");

    await userEvent.clear(search);
    await userEvent.type(search, "없는비교항목");
    expect(screen.getByRole("status")).toHaveTextContent("검색에 맞는 비교쌍이 없어요.");
  });

  it("opens a comparison guide without an interactive demo and handles unknown slugs", async () => {
    const router = renderAt("/compare/pagination-infinite-scroll");
    expect(
      screen.getByRole("heading", { level: 1, name: "페이지네이션 · 무한 스크롤" }),
    ).toBeInTheDocument();
    const summary = within(await screen.findByRole("region", { name: "정리" }));
    expect(summary.getByText("특정 위치를 다시 찾아가야 하나요?")).toBeInTheDocument();
    expect(summary.getByRole("link", { name: "페이지네이션 패턴" })).toBeInTheDocument();
    await act(() => router.navigate("/compare/unknown"));
    expect(screen.getByRole("heading", { name: "페이지를 찾을 수 없어요" })).toBeInTheDocument();
  });

  it("keeps legacy category links working and hides the code navigator for concepts", async () => {
    const router = renderAt("/patterns?category=status");
    const links = getCardLinks().map((link) => link.getAttribute("href"));
    expect(links).toEqual(expect.arrayContaining(["/patterns/skeleton", "/patterns/empty-state"]));
    await act(() => router.navigate("/patterns?category=input"));
    expect(screen.getByRole("button", { name: "컴포넌트" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByRole("region", { name: "선택 컨트롤" })).toBeInTheDocument();
    await act(() => router.navigate("/patterns/compromise-effect"));
    expect(screen.getByRole("region", { name: "미리보기" })).toBeInTheDocument();
    expect(screen.queryByRole("tab", { name: "코드" })).not.toBeInTheDocument();
  });
});

describe("pattern detail page", () => {
  it("opens from a card and returns to the same search", async () => {
    const router = renderAt("/patterns?category=components&q=toast");
    await userEvent.click(screen.getAllByRole("link", { name: /토스트/ })[0] as HTMLElement);
    expect(router.state.location.pathname).toBe("/patterns/toast");
    expect(screen.getByRole("heading", { level: 1, name: "토스트 Toast" })).toBeInTheDocument();

    const breadcrumb = within(screen.getByRole("navigation", { name: "현재 위치" }));
    expect(breadcrumb.getByRole("link", { name: "알림과 피드백" })).toHaveAttribute(
      "href",
      "/patterns?category=feedback",
    );
    expect(breadcrumb.getByText("토스트")).toHaveAttribute("aria-current", "page");
    expect(breadcrumb.getByRole("link", { name: "컴포넌트" })).toHaveAttribute(
      "href",
      "/patterns?category=components",
    );
    expect(breadcrumb.getByRole("link", { name: "전체" })).toHaveAttribute("href", "/patterns");
    await userEvent.click(screen.getByRole("link", { name: "탐색 결과로 돌아가기" }));
    expect(router.state.location.search).toBe("?category=components&q=toast");
  });

  it("opens with the description, then the live preview, then other names", () => {
    renderAt("/patterns/modal-dialog");
    const description = screen.getByText(/사용자의 주의를 집중시키고/);
    const preview = screen.getByRole("region", { name: "미리보기" });
    const aliases = screen.getByText("다른 이름", { selector: "dt" });
    const follows = (a: Node, b: Node) =>
      Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
    expect(follows(description, preview)).toBe(true);
    expect(follows(preview, aliases)).toBe(true);
    expect(screen.queryByRole("heading", { name: "Interactive Preview" })).not.toBeInTheDocument();
  });

  it("tells where the name comes from only when there is a story", async () => {
    await renderDetailAt("/patterns/toast");
    const origin = screen.getByText("이름의 유래", { selector: "dt" });
    expect(origin.nextElementSibling).toHaveTextContent("토스터에서");
    cleanup();
    await renderDetailAt("/patterns/switch");
    expect(screen.queryByText("이름의 유래", { selector: "dt" })).toBeNull();
  });

  it("renders the sections in the documented order", async () => {
    await renderDetailAt("/patterns/modal-dialog");
    const headings = screen.getAllByRole("heading", { level: 2 });
    const toc = within(screen.getByRole("navigation", { name: "이 페이지의 섹션" }));
    const labels = ["When to use", "When not to use", "Alternatives", "Accessibility"];
    expect(headings).toHaveLength(labels.length);
    headings.forEach((heading, index) => {
      const name = labels[index];
      expect(heading).toHaveAccessibleName(name);
      const href = toc.getByRole("link", { name }).getAttribute("href");
      expect(within(heading).getByRole("link", { name })).toHaveAttribute("href", href);
      expect(href).toBe(`/patterns/modal-dialog#${heading.closest("section")?.id}`);
    });
    // The demo area heads the list; its code tab took the place of an implementation section.
    expect(toc.getAllByRole("link")[0]).toHaveAttribute("href", "/patterns/modal-dialog#preview");
    expect(toc.queryByRole("link", { name: "Implementation" })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: /토스트/ })).toHaveAttribute("href", "/patterns/toast");
  });

  it("marks only the current section as the reader scrolls in either direction", async () => {
    await renderDetailAt("/patterns/modal-dialog");
    const toc = within(screen.getByRole("navigation", { name: "이 페이지의 섹션" }));
    const links = toc.getAllByRole("link");
    links.forEach((link, index) => {
      const section = screen.getByRole("region", { name: link.textContent ?? "" });
      vi.spyOn(section, "getBoundingClientRect").mockImplementation(() =>
        DOMRect.fromRect({ y: 500 + index * 250 - window.scrollY }),
      );
    });
    vi.spyOn(document.documentElement, "scrollHeight", "get").mockReturnValue(2000);
    vi.stubGlobal("innerHeight", 700);
    try {
      for (const [top, current] of [
        [0, null],
        [510, "미리보기"],
        [1010, "When not to use"],
        [1300, "Accessibility"],
        [760, "When to use"],
        [0, null],
      ] as const) {
        vi.stubGlobal("scrollY", top);
        fireEvent.scroll(window);
        expect(
          toc.queryAllByRole("link", { current: "location" }).map((link) => link.textContent),
        ).toEqual(current ? [current] : []);
      }
    } finally {
      vi.unstubAllGlobals();
      vi.restoreAllMocks();
    }
  });

  it("keeps the selected anchor active when both guidance sections share a row", async () => {
    const router = await renderDetailAt("/patterns/popover");
    const toc = within(screen.getByRole("navigation", { name: "이 페이지의 섹션" }));
    const links = toc.getAllByRole("link");
    try {
      links.forEach((link, index) => {
        const section = screen.getByRole("region", { name: link.textContent ?? "" });
        // The preview sits above; the two guidance sections share a row at the top.
        vi.spyOn(section, "getBoundingClientRect").mockReturnValue(
          DOMRect.fromRect({ y: index === 0 ? -300 : index < 3 ? 0 : index * 200 }),
        );
      });
      fireEvent.scroll(window);
      expect(toc.getByRole("link", { current: "location" })).toHaveTextContent("When to use");
      for (const hash of ["#when-not-to-use", "#when-to-use"]) {
        await act(() => router.navigate(hash));
        expect(toc.getByRole("link", { current: "location" })).toHaveAttribute(
          "href",
          `/patterns/popover${hash}`,
        );
      }
    } finally {
      vi.restoreAllMocks();
    }
  });

  it("lands on a linked section once the guidance has loaded", async () => {
    const scrollIntoView = vi.fn();
    const original = Object.getOwnPropertyDescriptor(Element.prototype, "scrollIntoView");
    Element.prototype.scrollIntoView = scrollIntoView;
    try {
      await renderDetailAt("/patterns/pagination#accessibility");
      await waitFor(() => expect(scrollIntoView).toHaveBeenCalledTimes(1));
      expect(scrollIntoView.mock.contexts[0]).toBe(
        screen.getByRole("region", { name: "Accessibility" }),
      );
    } finally {
      if (original) Object.defineProperty(Element.prototype, "scrollIntoView", original);
      else delete (Element.prototype as Partial<Element>).scrollIntoView;
    }
  });

  it("links up to three similar patterns from the same topic", async () => {
    const router = renderAt("/patterns/modal-dialog");
    const topic = PATTERNS.filter((pattern) => pattern.category === "overlay");
    const index = topic.findIndex((pattern) => pattern.slug === "modal-dialog");
    const expected = [...topic.slice(index + 1), ...topic.slice(0, index)]
      .slice(0, 3)
      .map((pattern) => `/patterns/${pattern.slug}`);
    // The desktop rail and the line at the end of the page for narrow screens.
    const lists = screen.getAllByRole("navigation", { name: "비슷한 패턴" });
    expect(lists).toHaveLength(2);
    for (const list of lists) {
      expect(
        within(list)
          .getAllByRole("link")
          .map((link) => link.getAttribute("href")),
      ).toEqual(expected);
    }
    await userEvent.click(within(lists[0]!).getAllByRole("link")[0]!);
    expect(router.state.location.pathname).toBe(expected[0]);
  });

  it("shows the source in the code tab and keeps the demo state", async () => {
    const user = userEvent.setup();
    renderAt("/patterns/modal-dialog");
    const preview = screen.getByRole("tab", { name: "미리보기" });
    const code = screen.getByRole("tab", { name: "코드" });
    expect(preview).toHaveAttribute("aria-selected", "true");
    expect(screen.queryByRole("tablist", { name: "구현 파일" })).not.toBeInTheDocument();
    await user.click(code);
    expect(code).toHaveAttribute("aria-selected", "true");
    expect(screen.queryByRole("button", { name: "처음부터" })).not.toBeInTheDocument();
    await user.keyboard("{ArrowLeft}");
    expect(preview).toHaveFocus();
    expect(preview).toHaveAttribute("aria-selected", "true");
  });

  it("opens the code tab from a link to the implementation", () => {
    renderAt("/patterns/modal-dialog#implementation");
    expect(screen.getByRole("tab", { name: "코드" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tablist", { name: "구현 파일" })).toBeInTheDocument();
  });

  it("switches between implementation files", async () => {
    renderAt("/patterns/modal-dialog");
    await userEvent.click(screen.getByRole("tab", { name: "코드" }));
    const fileTabs = screen.getByRole("tablist", { name: "구현 파일" });
    await userEvent.click(within(fileTabs).getByRole("tab", { name: /Usage/ }));
    await waitFor(() =>
      expect(screen.getByLabelText("ModalDialogDemo.tsx 소스 코드")).toHaveTextContent(
        "export function ModalDialogDemo",
      ),
    );
  });

  it.each(PATTERNS.map((pattern) => [pattern.slug]))(
    "renders %s with its live preview",
    async (slug) => {
      renderAt(`/patterns/${slug}`);
      const preview = screen.getByRole("region", { name: "미리보기" });
      expect(within(preview).getByRole("button", { name: "처음부터" })).toBeInTheDocument();
      await waitFor(() =>
        expect(preview.querySelector('[aria-busy="false"]')).not.toBeEmptyDOMElement(),
      );
    },
  );

  it("shows a not-found view for an unknown slug", () => {
    renderAt("/patterns/unknown");
    expect(screen.getByRole("heading", { name: "페이지를 찾을 수 없어요" })).toBeInTheDocument();
  });
});
