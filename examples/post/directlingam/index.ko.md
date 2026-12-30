---
title: "DirectLiNGAM이 잔차를 비교하는 이유"
short: "DirectLiNGAM"
date: 2026-12-05
genre: "review"
tags: ["LiNGAM","Non-Gaussianity","Residual independence"]
series: ["Causal discovery"]
description: "상관계수만으로는 후보를 가려내기 어려운 이유를 살펴봅니다."
example: true
draft: false
---

두 변수 $X,Y$의 평균을 0으로 맞추자. $Y$를 $X$에 선형 회귀한 잔차를 다음처럼 정의한다.

$$
r_Y^{(X)}=Y-\frac{\operatorname{Cov}(X,Y)}{\operatorname{Var}(X)}X.
$$

분산이 양수라면 이 잔차와 설명변수의 공분산은 구성상 0이다. 방향을 바꾸어도 이 성질은 유지된다.

## 무상관보다 강한 조건

$Y=aX+\epsilon_Y$이고 $X$와 오차가 독립이라면 모집단에서 $r_Y^{(X)}$는 $\epsilon_Y$와 같다. 역방향 잔차의 경우에는 같은 독립성이 일반적으로 보장되지 않는다.

[DirectLiNGAM 논문](https://www.jmlr.org/papers/v12/shimizu11a.html)에서는 이런 독립성의 차이를 이용해 외생변수를 찾고 그 효과를 제거하며 순서를 정한다. 이 논리의 적용 범위는 선형·비순환 구조와 오차에 대한 가정에 달려 있다.
