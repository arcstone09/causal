# do(x)

[한국어 홈](https://arcstone09.github.io/causal/ko/) · [English](https://arcstone09.github.io/causal/en/) · [배포 확인](https://github.com/arcstone09/causal/actions)

인과추론, 그래프 모형, DAG, LiNGAM을 다루는 개인 연구 노트입니다. 별도 저장소 `arcstone09/causal`에서 운영합니다. 글과 설정은 이 폴더에서 관리합니다.

## Mac에서 첫 글 쓰기

Finder에서 이 프로젝트 폴더를 열면 네 가지 실행 파일이 있습니다. 파일을 더블클릭하면 터미널에서 번호나 글 제목을 입력할 수 있습니다.

| 실행할 파일 | 하는 일 |
| --- | --- |
| **새 글.command** | 제목, 언어, 글 종류, 태그를 받아 Typora와 로컬 수식 팔레트를 엽니다. 같은 주소와 언어를 다시 입력하면 기존 글을 엽니다. |
| **미리보기.command** | 두 언어와 초안을 이 Mac에서만 보여 줍니다. 저장하면 화면이 갱신됩니다. 끝낼 때 터미널에서 `Control + C`를 누릅니다. |
| **발행.command** | 선택한 글과 관련 이미지 또는 설정 파일을 검사합니다. 공개할 파일을 확인하고 `발행`이라고 입력하면 커밋해 GitHub에 올립니다. |
| **홈 설정.command** | 홈 레이아웃, 예시 글, 연결망 표시를 바꿉니다. 미리 본 뒤 발행할 때 `hugo.toml`을 선택합니다. |

### 1. 새 글 만들기

**새 글.command**를 열고 글 주소에 `backdoor-criterion`, 언어에 `ko`를 입력합니다. 예를 들어 분류를 `1`, 태그를 `DAG, Confounding`, 연결망 이름을 `뒷문 기준`으로 지정합니다. 글은 [content/post](content/post) 아래에 저장됩니다.

```text
content/post/backdoor-criterion/
├── index.ko.md
├── index.en.md         영어판을 만들면 생기는 파일
└── images/             글에 넣은 그림
```

Typora에서 두 번째 `---` 다음 줄부터 평소처럼 작성합니다. 위쪽 설정은 다음과 같습니다.

```yaml
---
title: "뒷문 기준으로 조정 변수 고르기"
short: "뒷문 기준"
date: "2026-12-30"
genre: study
tags: ["DAG", "Confounding"]
series: ["Graphical models"]
description: "어떤 경로를 막아야 하는지 작은 예제로 살펴봅니다."
draft: true
typora-copy-images-to: ./images
---
```

- `genre`는 글 옆에 표시되는 분류입니다. `study`는 청록색 개념 정리, `review`는 파란색 논문 리뷰, `research`는 보라색 연구 기록입니다. 홈과 글 목록에서 분류를 눌러 필터링할 수 있습니다.
- `tags`는 주제입니다. 같은 철자를 사용하면 같은 주제 노드에 연결됩니다. `short`는 연결망에 쓰는 짧은 이름입니다. `series`와 `description`은 선택 사항입니다.
- `series`의 첫 이름은 홈 글 목록에서 `Study | Graphical Model`처럼 표시됩니다. 글 아래에는 같은 언어의 다른 글 중 시리즈가 같은 글을 우선하고, 이어서 태그를 공유하는 글을 최대 세 편까지 연결합니다.
- `title`과 `description`은 한영 각각 작성하세요. `description`을 채우면 검색 설명, 공유 미리보기와 요약 카드에 사용합니다. 비우면 본문에서 가져옵니다. 검색엔진은 검색어에 맞춰 다른 문장을 표시할 수 있습니다.
- 글 폴더의 `cover.webp`를 두 언어가 함께 사용합니다. 배포하면 링크 공유용 가로 이미지가 자동으로 만들어집니다. `coverAlt`에 표지의 모습을 간단히 적어 두세요. 홈과 표지가 없는 글은 `hugo.toml`의 `socialCoverPost`가 가리키는 글의 표지를 사용합니다.
- `date`에는 작성 도구가 한국 날짜를 넣습니다. 날짜는 발행 전에 조정할 수 있습니다.
- 이미지는 글 폴더 안에 두고 `![그림 설명](./images/dag.png)`처럼 상대 경로로 연결합니다. `cover.png` 같은 표지는 글 폴더 바로 아래에 둡니다. [Typora 이미지 설정](https://support.typora.io/Images/)에서 붙여 넣은 이미지의 복사 동작도 확인할 수 있습니다.

### 2. 클릭해서 수식 넣기

[수식 팔레트](tools/typora-math.html)는 Mac에 저장된 HTML 파일입니다. Finder에서 `tools/typora-math.html`을 브라우저로 열어도 됩니다. 네트워크 연결 없이 48개 공식을 검색하고 값을 바꿀 수 있습니다.

1. **문장 안**, **독립 수식**, **LaTeX** 중 원하는 형식을 고릅니다.
2. 분수, 정적분, 기댓값, 조건부 독립, DAG 인수분해 등 원하는 카드를 누르면 예시 식이 바로 복사됩니다. 변수를 바꿀 때는 입력칸을 수정하고 **수식 복사**를 누릅니다.
3. Typora에 `⌘V`로 붙입니다. **문장 안**은 `$...$`, **독립 수식**은 위아래에 `$$`를 포함합니다. 이미 열려 있는 수식 칸에는 **LaTeX**를 사용합니다.

Typora에서 인라인 수식이 일반 문자처럼 보이면 [Typora 설정 → Markdown → 수식 → Inline Math](https://support.typora.io/Math/)를 켭니다. 사이트의 수식은 MathJax가 처리합니다. 긴 식은 수식 영역 안에서 좌우로 움직여 읽을 수 있습니다.

### 형광펜, 글자색, 정의와 증명 박스

[글 서식 예제](글%20서식%20예제.md)를 Typora로 열어 복사하거나 [수식 팔레트](tools/typora-math.html)에서 **글 서식**을 누릅니다. 카드를 누르면 예문이 복사됩니다. 편집칸에서 문구와 색상, 박스 제목 등을 바꾼 뒤 **서식 복사**를 눌러도 됩니다. 박스는 빈 줄에 붙여 넣고 **미리보기.command**에서 확인합니다.

```markdown
==핵심 개념==과 <span style="color:#215eb0">관측 변수</span>

> [!Definition] 조건부 독립
> 정의를 여기에 적습니다.

> [!Proof]
> 증명을 여기에 적습니다.
```

박스 종류는 `Definition`, `Theorem`, `Proof`, `Remark`, `Example`입니다. `]` 뒤의 제목은 선택 사항입니다. Typora에서 인용문으로 보여도 블로그에서 박스로 표시됩니다. Typora 자체의 형광펜은 [설정 → Markdown → Highlight](https://support.typora.io/Markdown-Reference/#highlight)에서 켭니다.

#### 글의 목차

글 맨 위에 `toc: true`를 넣고 본문에 `##`와 `###` 제목을 쓰면 목차가 생깁니다. 넓은 화면에서는 왼쪽 목차가 본문을 따라오며 읽는 절을 표시합니다. 좁은 화면에서는 상단의 목차를 누르면 펼쳐집니다. 제목이 없거나 `toc: false`인 글에는 목차가 표시되지 않습니다.

### 3. 번역을 붙이거나 한국어부터 발행하기

먼저 한 언어만 공개해도 됩니다. **새 글.command**를 다시 열고 **같은 글 주소**와 `en`을 선택하면 제목과 본문을 새로 쓸 영어 파일이 만들어집니다. 상단의 **한국어** 또는 **English**를 누르면 같은 글의 번역으로 이동합니다. 한쪽 언어만 발행했다면 번역 링크가 표시되지 않습니다. 번역문은 직접 작성합니다. [Hugo의 파일명별 번역 방식](https://gohugo.io/content-management/multilingual/#translation-by-file-name)을 사용합니다.

### 4. 미리 보고 공개하기

1. **미리보기.command**를 열어 초안과 수식을 확인합니다. 서버가 실행 중인 동안 글을 저장하면 브라우저가 갱신됩니다.
2. 공개할 언어의 파일만 `draft: false`로 고쳐 저장합니다.
3. **발행.command**에서 번호를 고릅니다. 두 언어를 같이 공개할 때는 예를 들어 `1,2`를 입력합니다. 이미지, 글, 설정 파일 목록이 맞는지 확인하고 `발행`을 입력합니다. 빈칸으로 두면 취소됩니다.
4. [GitHub Actions](https://github.com/arcstone09/causal/actions)에서 두 단계가 모두 초록색이 되면 [사이트](https://arcstone09.github.io/causal/)에 반영됩니다. 이미 공개한 글도 같은 파일을 수정해 같은 방식으로 발행합니다.

**이 저장소는 공개입니다.** 새 글 폴더는 기본적으로 Git에서 무시하고, 발행 도구가 선택된 공개 파일만 추가합니다. `draft: true`는 Hugo의 화면 표시 옵션입니다. 파일을 직접 Git에 강제 추가하면 원문은 GitHub에서 읽을 수 있습니다. 이미 공개한 글을 초안으로 되돌려도 공개된 과거 커밋은 남습니다. 비공개 연구 자료와 원본 데이터는 발행 목록에서 제외하세요.

## 방문 수와 댓글

- [내 브라우저 방문 제외](https://arcstone09.github.io/causal/en/#exclude-visits)를 기기와 브라우저마다 한 번씩 열어 주세요. 사이트 하단의 **Today · Total**을 눌러 설정을 확인하거나 해제할 수 있습니다.
- **Today**는 한국 시간 자정부터 같은 브라우저를 한 번만 셉니다. **Total**은 집계를 시작한 날부터 일별 방문 수를 더한 값입니다. 번역 전환이나 새로고침으로 숫자가 늘지 않습니다.
- 새 글을 발행하면 좋아요, 👏, 💡, 🤔와 댓글이 자동으로 붙습니다. 같은 폴더 안의 한국어와 영어 글은 반응과 댓글을 함께 씁니다. 폴더 이름을 바꾸면 다른 글로 취급합니다.
- 이름을 비워 두면 익명으로 게시됩니다. 작성한 브라우저에서 삭제할 수 있고, 사이트 데이터를 지우면 삭제 권한도 사라집니다. 로컬 미리보기에서는 공개 집계와 댓글을 꺼 둡니다.
- [댓글 관리 및 Supabase 설정](supabase/README.md)

## 홈을 바꾸는 가장 쉬운 방법

Brewm의 [인도네시아어 데모](https://foxihd.github.io/hugo-brewm/id/)와 [영어 데모](https://foxihd.github.io/hugo-brewm/en/)는 같은 테마입니다. 화면 구성과 실제 사이트의 언어는 따로 고를 수 있습니다.

**홈 설정.command**에서 원하는 번호를 입력합니다. 기본값은 1번입니다.

| 번호 | 한국어 홈 | 영어 홈 |
| --- | --- | --- |
| 1 | 연결망과 월별 목록 | 연결망과 월별 목록 |
| 2 | 슬라이드, 연결망, 요약 카드와 선 무늬 | 왼쪽과 동일 |
| 3 | 연결망과 월별 목록 | 슬라이드, 연결망, 요약 카드와 선 무늬 |
| 4 / 5 | 예시 6편 전체 숨기기 / 다시 표시 | 두 언어에 함께 적용 |
| 6 / 7 | 연결망 숨기기 / 다시 표시 | 두 언어에 함께 적용 |

변경은 로컬에 먼저 저장됩니다. **미리보기.command**로 확인하고 **발행.command**에서 `hugo.toml`을 선택합니다. 이전 설정은 `.local/settings/`에 보관됩니다. 예시 글은 [examples/post](examples/post)에 따로 있으며, 날짜도 사용 방법을 보여 주기 위한 예시입니다. 4번을 선택하면 개별 페이지, 주제, 연결망과 RSS에서 모두 빠집니다. 예시 파일은 저장소에 남습니다.

한글 본문과 메뉴는 [Pretendard v1.3.9](https://github.com/orioncactus/pretendard/tree/v1.3.9/packages/pretendard/dist/web/static/woff2-subset)의 Regular와 SemiBold 웹폰트를 로컬에서 불러옵니다. [라이선스](static/vendor/fonts/OFL-Pretendard.txt)는 글꼴과 함께 배포합니다.

### 직접 조합하기

[설정 파일 hugo.toml](hugo.toml)의 첫 부분을 수정합니다. `disable`로 시작하는 옵션은 `false`일 때 켜집니다.

| 위치 | 바꿀 값 | 효과 |
| --- | --- | --- |
| `[params.home]` | `network = true`, `graphHeight = 332` | 홈의 연결망 표시와 기본 높이(px) |
| `[params.home]` | `disableSlide = false` | 추천 슬라이드 켜기 |
| `[params.home]` | `disableListing = false` | 주제 바로가기 켜기 |
| `[params.home]` | `featuredListing = ['tags', 'series']` | 주제와 시리즈를 모두 표시 |
| `[params.home]` | `listStyle = 'archive'` 또는 `'feed'` | 월별 목록 또는 요약과 표지가 들어가는 목록 |
| `[params.feed]` | `flowlines = true` | `feed`에서 표지가 없는 글에 선 무늬 사용 |
| `[[module.mounts]]` 중 `source = 'examples'` | `files = ['! **']` 또는 `['**']` | 예시 글 전체 숨기기 또는 표시 |
| `[params.typeface]` | `webSafe = false`, `roman = 'crimson'`, `sans = 'inter'` | 데모의 기본 서체 조합 |

예를 들어 한국어는 지금처럼 두고 **영어에만 슬라이드를 켜려면** `# BEGIN EN PRESET`과 `# END EN PRESET` 사이의 다섯 줄에서 앞의 `#`을 지웁니다. 같은 항목을 파일 맨 아래에 중복해 넣으면 오류가 납니다.

```toml
[languages.en.params.home]
  disableSlide = false
  listStyle = 'feed'
[languages.en.params.feed]
  flowlines = true
```

슬라이드만 원하면 `listStyle = 'archive'`와 `flowlines = false`를 함께 쓸 수 있습니다. 한국어에만 적용하려면 `languages.en` 대신 `languages.ko`를 씁니다. 직접 고친 영어 프리셋은 홈 설정 메뉴가 임의로 덮어쓰지 않습니다.

- **홈 소개문**은 [한국어](content/_index.ko.md)와 [영어](content/_index.en.md)에서 편집합니다.
- **슬라이드**는 [첫 번째](content/intro-slide.ko.md)와 [두 번째](content/papers-slide.ko.md) 글에서 제목, 본문, `cover`, `weight` 순서를 바꿉니다. 영어 파일은 같은 이름의 `.en.md`입니다. 표지는 [로컬 SVG](static/vendor/flowlines)에서 고를 수 있습니다.
- **소개 페이지**는 [한국어](content/about.ko.md)와 [영어](content/about.en.md)에서 바꿉니다.
- **연결망**은 글과 태그를 이어 줍니다. 인과 방향을 나타내는 선과 구분해서 보세요. 점을 끌거나 선택할 수 있고, 마우스를 올리면 연결된 항목이 강조됩니다. `−`와 `+`로 크기를 바꾸고 `⟲`로 처음 움직임을 다시 볼 수 있습니다. 운영체제의 동작 줄이기 설정도 따릅니다.

## 다른 Mac에서 다시 시작하기

Git, Python 3.9 이상, Typora를 사용합니다. GitHub CLI로 로그인해 두면 발행 도구가 해당 인증을 사용합니다. 이 프로젝트는 [GitHub Pages용 Hugo 배포 방식](https://gohugo.io/host-and-deploy/deploy-to-github-pages/)을 사용합니다.

```bash
git clone https://github.com/arcstone09/causal.git
cd causal
./미리보기.command
```

처음 실행할 때 Hugo Extended 0.168.0을 내려받아 체크섬을 확인하고 프로젝트의 `.local/bin`에 둡니다. 운영체제 전체에 설치할 필요는 없습니다. 이 Mac의 현재 프로젝트에는 준비되어 있습니다.

터미널에서 직접 확인하려면 프로젝트 폴더에서 다음 명령을 실행합니다.

```bash
./scripts/hugo --minify --cleanDestinationDir
python3 scripts/check.py public
python3 scripts/notes.py publish --dry-run
```

검사 명령은 GitHub로 전송하지 않습니다. `public/`은 빌드 결과입니다. 수정할 곳은 `content/`와 `hugo.toml`입니다. 새 글, 기존 글 수정, 홈 설정은 발행 도구를 쓰면 됩니다. 테마 코드 변경이나 공개 글의 삭제는 대상 파일만 지정해 별도 Git 커밋으로 관리합니다.

## 테마와 라이선스

- [Hugo Brewm](https://github.com/foxihd/hugo-brewm/tree/ac375566baa919844acf0433a42904cc6284aeac)의 레이아웃과 읽기 설정을 사용합니다. [MIT 라이선스](themes/hugo-brewm/LICENSE) · [글꼴 고지](themes/hugo-brewm/static/css/fonts/README.md)
- [foxihd/hugo-et-hd](https://github.com/foxihd/hugo-et-hd/tree/5f7dd49c3eb22d38c9d872191a0c6eb7fb9c205d/static/svg/flowlines)의 선 무늬 원본을 사용합니다. [MIT 라이선스](static/vendor/flowlines/LICENSE)
- 연결망은 [D3](static/vendor/d3/LICENSE), 글 수식은 [MathJax](static/vendor/mathjax/LICENSE), 로컬 수식 도구는 KaTeX를 사용합니다. KaTeX 라이선스는 HTML 안에 있습니다.
- [데모의 Crimson 설정](https://github.com/foxihd/hugo-brewm/blob/ac375566baa919844acf0433a42904cc6284aeac/assets/css/typeface/Crimson.css)은 기기의 Crimson을 먼저 찾고 그다음 Amiri Latin을 불러옵니다. Inter, Amiri Latin, Inconsolata와 [OFL 문서](static/vendor/fonts)를 함께 둡니다. 한글은 기기의 명조·고딕 서체로 표시됩니다.
