---
title: "합을 관측하면 독립이 사라질까?"
short: "충돌점 실험"
date: 2026-12-04
genre: "research"
tags: ["Collider","DAG","Conditional independence","d-separation"]
series: ["Graphical models"]
description: "독립 정규변수 둘의 합을 조건으로 두고 공분산을 계산합니다."
example: true
draft: false
---

서로 독립인 두 표준정규변수 $X,Y$를 더해 $S=X+Y$를 만든다. 두 변수가 충돌점 $S$의 부모인 경우다. 합이 고정되면 한 변수가 커질 때 다른 변수는 그만큼 작아져야 한다.

## 계산

$D=X-Y$라고 놓자. $S$와 $D$는 결합정규이고 공분산이 0이므로 독립이다. $X=(S+D)/2$, $Y=(S-D)/2$를 대입하면

$$
\operatorname{Cov}(X,Y\mid S)
=-\frac{1}{4}\operatorname{Var}(D)
=-\frac{1}{2}.
$$

## 재현

아래 코드는 조건부 평균 $S/2$를 뺀 잔차의 표본 공분산을 구한다. 이 모형에서는 조건부 공분산이 $S$에 대해 일정하므로 결과가 $-0.5$에 가까워진다.

```python
import numpy as np
rng = np.random.default_rng(42)
x, y = rng.standard_normal((2, 100_000))
s = x + y
print(np.cov(x - s/2, y - s/2)[0, 1])
```

다음으로 $S$에 독립적인 측정 오차를 더하면 음의 공분산이 얼마나 약해지는지 살펴볼 수 있다.
