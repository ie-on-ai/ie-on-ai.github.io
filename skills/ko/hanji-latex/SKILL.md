---
name: hanji-latex
description: "AI 에이전트의 컨텍스트(시스템 프롬프트, 지침 파일, 스킬, 메모리, 도구 결과, 대화 기록)를 분석한 글을 Hanji LaTeX 문서 클래스와 Beamer 테마(latex-hanji)로 PDF 보고서나 슬라이드로 만들 때 씁니다. 클래스, 테마, 글꼴을 설치하고, hanji-export로 LaTeX, Markdown, Org에서 빌드하고, 프롬프트 인용, 대화 턴, 도구 호출, 고쳐 쓰기 전과 후, 콜아웃, 측정값 표에 맞는 블록을 고르고, 라이트, 다크, 인쇄 모드를 고르고, 차트가 페이지 색을 따르도록 저장하고, 빌드는 성공하지만 상자로 인쇄되는 글자(체크 표시 같은 이모지, Pretendard로 조판된 한자)에 대한 hanji-export의 경고를 처리하는 일을 다룹니다."
license: CC-BY-4.0
---

# AI 에이전트 분석을 Hanji LaTeX 보고서와 슬라이드로 쓰기

## 확인할 질문

Hanji로 글을 쓰기 전에, 그리고 PDF를 공유하기 전에 다시, 다음을 묻습니다.

1. **LaTeX, Markdown, Org 중 어떤 방식으로 쓰며, 먼저 무엇을 설치해야 합니까?** 세 방식 모두 명령 하나로 같은 PDF가 됩니다. 어느 방식이든 XeLaTeX와 글꼴 세 가지가 필요합니다. Markdown에는 pandoc이, Org에는 Emacs가 더 필요합니다.
2. **프롬프트, 대화 턴, 고쳐 쓴 문장, 측정값 가운데 인용하려는 것에는 어떤 블록이 맞습니까?** 블록이 저마다 따로 있어서, 독자가 인용한 프롬프트와 에이전트의 답과 글쓴이의 본문을 구별할 수 있습니다.
3. **라이트, 다크, 인쇄 중 어떤 모드로 만들며, 그 모드에서 글자가 잘 읽히게 하는 것은 무엇입니까?** 세 모드는 같은 색 이름을 씁니다. 테스트는 글자 색마다 그 글자가 놓이는 배경과 비교합니다.
4. **오류 없이 끝난 빌드가 알려 주지 않는 것은 무엇입니까?** 모든 글자가 인쇄되었다는 것은 알려 주지 않습니다. 글꼴에 없는 글자는 상자로 인쇄된 채 빌드되며, 이를 알리는 것은 `hanji-export`의 경고뿐입니다.

## 가이드

AI 에이전트의 컨텍스트 분석은 에이전트의 시스템 프롬프트, 지침 파일, 스킬, 메모리, 도구 결과가 어떻게 조합되는지, 그리고 그중 하나를 고쳐 쓰면 무엇이 달라지는지를 묻습니다. 이런 분석을 정리한 글은 일반 보고서 템플릿이 잘 다루지 못하는 것을 인용합니다. 긴 프롬프트, 사용자와 에이전트와 도구 사이에 오간 대화의 턴, 고쳐 쓰기 전과 후의 규칙, 측정값 표입니다. latex-hanji는 이런 인용을 중심으로 만든 XeLaTeX 문서 클래스와 Beamer 테마이며, Hanji 컬러 스킴의 색을 씁니다. 모드는 세 가지입니다. 라이트(따뜻한 종이색), 다크(에스프레소), 인쇄(흰 종이, 흑백으로도 읽힘)입니다.

![라이트 모드의 보고서 페이지: 프롬프트 인용의 끝부분, 사용자 턴, 어시스턴트 턴, 도구 호출과 결과, 발견 사항, 고쳐 쓰기 전과 후](/guides/hanji-latex/article-page.png)

### 1단계: 글꼴을 설치하고 클래스와 테마를 연결하기

XeLaTeX(저장소는 TeX Live 2026으로 시험했습니다)와 글꼴 세 가지가 필요합니다. 세 글꼴 모두 SIL Open Font License를 따르며, 저장소에는 들어 있지 않습니다.

- Noto Serif CJK KR: 본문과 제목
- Pretendard: 프롬프트 인용, 콜아웃, 사용자 턴, 여백 메모
- Iosevka SS14: 코드, 도구 턴, 표의 숫자

Markdown에는 pandoc 3이, Org에는 Org가 들어 있는 Emacs가 더 필요합니다. 그다음 클래스와 테마를 개인 TeX 트리에 연결합니다.

```sh
git clone https://github.com/iParkHanji/latex-hanji.git
cd latex-hanji
./install.sh
kpsewhich hanji-article.cls beamerthemehanji.sty
```

`install.sh`는 파일을 복사하지 않고 링크를 만들므로, 저장소를 새로 받으면 설치된 파일도 함께 바뀝니다. `hanji-export`도 홈 폴더의 `.local/bin`에 링크합니다. TeX가 두 파일을 모두 찾으면 `kpsewhich`가 파일마다 경로를 하나씩 출력합니다.

### 2단계: 쓰던 형식으로 쓰고, 명령 하나로 빌드하기

- **LaTeX:** 보고서는 `\documentclass[light]{hanji-article}`, Beamer 슬라이드는 `\usetheme[light]{hanji}`를 씁니다.
- **Markdown:** `::: prompt`, `[text]{.added}` 같은 펜스 블록과 스팬을 씁니다.
- **Org:** `#+latex_class: hanji-article`(또는 `hanji-beamer`)과 `#+begin_prompt` 같은 특수 블록을 씁니다. 클래스는 저장소의 `emacs/hanji-ox.el`에 정의되어 있습니다.

`hanji-export`는 세 형식 모두에서 PDF를 만듭니다.

```sh
hanji-export report.org
hanji-export notes.md --mode dark
hanji-export talk.md --beamer --output slides.pdf
```

`--output`으로 다른 곳을 정하지 않으면 PDF는 입력 파일 옆에 생깁니다. `hanji-export`는 임시 폴더에서 빌드하고 PDF만 남기며, LaTeX 로그는 그 폴더와 함께 지워집니다. LaTeX가 오류로 멈추면 `hanji-export`는 그 오류를 출력하고 실패로 끝납니다. 글꼴에 없는 글자는 LaTeX를 멈추지 않습니다. 이때 `hanji-export`는 PDF를 만들고 평소처럼 끝나면서, 그런 글자와 그 글꼴을 하나하나 적은 경고를 출력합니다.

### 3단계: 인용하는 것마다 알맞은 블록에 넣기

| 인용하는 것 | LaTeX | Markdown |
|---|---|---|
| 프롬프트나 지침 파일 | `prompt[label]` | `::: {.prompt label="STYLE.md"}` |
| 사용자 턴이나 어시스턴트 턴 | `userturn`, `assistantturn` | `::: userturn`, `::: assistantturn` |
| 도구 호출과 결과 | `toolcall`, `toolresult[badge={…}]` | `::: toolcall`, `::: toolresult`, 명령은 그 안의 코드 블록에 넣음 |
| 고쳐 쓰기 | `comparison` 안에 `before[label]`과 `after[label]`; `\removed{…}`, `\added{…}` | `::: comparison` 안에 `::: before`와 `::: after`; `[text]{.removed}`, `[text]{.added}` |
| 발견 사항, 주의 사항, 방법 메모 | `finding[title]`, `caveat[title]`, `method[title]` | `::: finding`과 `title="…"` |
| 측정값 | 숫자에는 열 형식 `N`, 칸 안의 작은 막대에는 `\sparkbar{value}{max}`, 그리고 `hanjitable{caption}{label}` | 파이프 표 |

Org에서는 같은 이름이 특수 블록이 됩니다. `#+begin_prompt`, `#+begin_userturn`, `#+begin_comparison` 등입니다. 프롬프트 블록은 여러 페이지에 걸쳐 이어질 수 있으므로, 긴 프롬프트도 작은 코드 상자에 줄여 넣지 않고 그대로 인용합니다. 도구 턴은 입력한 그대로 유지되므로, 슬라이드에서는 `[fragile]` 프레임이 필요합니다. Beamer 테마에는 목차, 섹션의 주장, 핵심 요약이 붙는 슬라이드, 한 문장을 강조하는 슬라이드, 차트, 마무리 슬라이드를 위한 슬라이드 유형이 더 있습니다. `\agendaframe`, `\sectionthesis{…}`, `withtakeaway{…}`, `\highlightframe{…}{…}`, `\chartframe{…}{…}{…}`, `\closingframe{…}`입니다.

![라이트 모드의 차트 슬라이드: 대화 턴에 따른 깨끗한 변경 비율을 보여 주는 세 선과, 모서리의 핵심 요약 상자](/guides/hanji-latex/chart-slide.png)

### 4단계: 모드를 고르고, 모드에 맞게 차트 그리기

모드는 파일 안에서 정하거나(클래스나 테마 옵션 `[dark]`, Markdown 메타데이터 `mode: dark`, Org에서는 보고서에 `#+latex_class_options: [dark]`, 슬라이드에 `#+beamer_theme: hanji [dark]`), 파일 설정보다 우선하는 `--mode`로 정합니다. 인쇄 모드는 흰 종이에 거의 검은 잉크와 회색만 쓰고, 지운 부분과 더한 부분의 표시를 괄호로 감싸므로 흑백 프린터에서도 둘이 구별됩니다.

문서 안에서 pgfplots로 그린 차트는 그 모드의 팔레트 차트 색을 씁니다. 다른 곳에서 만들어 이미지로 넣은 차트는 자기 색을 그대로 유지합니다. 라이트와 인쇄 문서에는 짙은 잉크로, 다크 문서에는 밝은 잉크로 그리고, 배경을 투명하게 저장해 페이지 색이 비치게 합니다. 불투명한 흰 배경으로 저장한 차트는 종이색 페이지 위에 흰 상자로 보입니다. [Hanji 컬러 스킴](https://ie-on-ai.github.io/ko/guides/hanji-colorscheme/)의 gghanji(R)와 hanji-mplstyle(Python)은 기본으로 투명한 차트를 저장합니다.

### 5단계: 테스트가 무엇을 점검하는지 알기

`bash tests/run.sh`는 저장소의 모든 시험용 문서와 예제를 모든 모드로 컴파일하고 다음을 점검합니다.

- 선언된 글자 색과 배경의 쌍이 모든 모드에서 4.5:1 이상인지. 일반 텍스트에 대한 WCAG AA 수준의 최소 대비입니다[1].
- 페이지 배치, 그리고 페이지 밖으로 넘치는 것이 없는지
- 인쇄되지 않는 글자
- 다크 모드가 검은 잉크로 돌아가지 않는지
- Markdown과 Org 경로

템플릿은 색을 값이 아니라 역할 이름(`hanjiInk`, `hanjiAccent` 등)으로 부르며, 이를 지키는지 확인하는 테스트도 있습니다. 이 테스트는 모두 저장소 자체의 예제와 시험용 문서에서 돌아갑니다. 내 문서를 읽는 테스트는 없습니다.

## 점검

보고서나 슬라이드를 공유하기 전에 다음을 확인합니다.

- `kpsewhich`가 `hanji-article.cls`와 `beamerthemehanji.sty`를 모두 찾습니다.
- 공유할 모드마다 PDF가 빌드되고, 모드마다 모든 페이지를 직접 보았습니다.
- 공유할 모든 모드에서 `hanji-export`가 인쇄되지 않는 글자에 대한 경고를 출력하지 않았습니다.
- 첫 페이지의 정보(저자, 버전, 라이선스, 지표)가 뜻한 그대로입니다. 첫 페이지에는 `\license{…}`를 정했을 때만 라이선스가 나옵니다.
- 실제 실행에서 나오지 않은 숫자는 저장소의 예제처럼 페이지에 예시라고 밝혀 두었습니다.
- 이미지로 넣은 차트는 모두 투명한 배경으로 저장했고, 잉크 색이 모드에 맞습니다.
- 클래스, 테마, 템플릿을 고쳤다면 `bash tests/run.sh`가 통과합니다.

## 한계

이 가이드에 기댈 때 다음 한계를 염두에 둡니다.

- 대비 테스트는 선언된 글자 색과 배경의 쌍만, 일반 텍스트에 대한 WCAG 최소 기준[1]과 비교합니다. 넣은 이미지나 차트는 점검하지 않으며, 텍스트가 아닌 요소의 대비에 대한 WCAG의 별도 기준[1]도 점검하지 않습니다.
- 테스트는 내 문서가 아니라 저장소의 예제와 시험용 문서에서 돌아갑니다. `hanji-export`는 LaTeX 오류를 알리고 인쇄되지 않는 글자를 경고하지만, 인쇄되지 않는 글자가 있어도 종료 상태는 바뀌지 않으며, 여백 밖으로 넘친 줄(overfull box)은 알리지 않습니다.
- Pretendard에는 한자가 없습니다. Noto Serif CJK KR과 Pretendard 모두 체크 표시 같은 이모지가 없습니다.
- 출력은 PDF뿐입니다.
- 저장소는 TeX Live 2026으로 시험했습니다. 다른 버전은 시험하지 않았습니다. 글꼴은 들어 있지 않습니다.
- 저장소의 예제 보고서와 슬라이드, 그리고 이 페이지의 이미지는 예시 숫자를 씁니다. 결과가 아니라 배치를 보여 줍니다.
