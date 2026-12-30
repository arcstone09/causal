# Causal Notes

[한국어](https://arcstone09.github.io/causal/ko/) · [English](https://arcstone09.github.io/causal/en/)

인과추론과 그래프 모형을 공부하며 남기는 노트입니다. **Study**는 개념 정리, **Review**는 논문 리뷰, **Research**는 실험과 연구 질문을 다룹니다. 홈의 선은 각 글과 그 글에 붙인 태그를 잇습니다. 인과 방향을 나타내는 화살표와는 의미가 다릅니다.

## 사이트 구성

- `content/post/`에 직접 작성한 글을 보관합니다. 같은 폴더의 `index.ko.md`와 `index.en.md`가 한·영 번역 쌍입니다.
- `examples/post/`에는 레이아웃과 수식 표시 확인을 위해 새로 작성한 예시 6편이 있습니다. 표시 일자도 예시입니다.
- `hugo.toml`에서 첫 화면과 슬라이드, 주제 목록, 서체를 조정합니다. `source = 'examples'` 아래 `files = ['**']`를 `files = ['! **']`로 바꾸면 사이트 전체에서 예시를 제외합니다.
- `tools/typora-math.html`은 로컬에서 여는 수식 팔레트입니다. 글을 작성할 때 공식을 클릭하고 Typora에 붙여 넣습니다.
- `./scripts/hugo server -D --baseURL http://127.0.0.1:1313/causal/`로 로컬에서 미리 봅니다. 첫 실행에서 macOS 또는 Linux x86_64용 Hugo Extended 0.168.0을 프로젝트 안에 준비합니다.

## 사용한 오픈 소스

[Hugo Brewm](https://github.com/foxihd/hugo-brewm/tree/ac375566baa919844acf0433a42904cc6284aeac)의 레이아웃과 접근성 도구를 기반으로 합니다. [MIT 라이선스](themes/hugo-brewm/LICENSE)와 [글꼴 고지](themes/hugo-brewm/static/css/fonts/README.md)가 적용됩니다. 연결망은 [D3](static/vendor/d3/LICENSE), 글 수식은 [MathJax](static/vendor/mathjax/LICENSE), 로컬 수식 도구는 KaTeX를 사용합니다. KaTeX 라이선스는 HTML 안에 있습니다. Inter, Amiri Latin, Inconsolata의 글꼴과 OFL 문서는 [폰트 폴더](static/vendor/fonts)에 있습니다.
