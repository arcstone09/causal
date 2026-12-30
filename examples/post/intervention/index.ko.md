---
title: "조건부 평균과 개입 평균은 언제 다를까?"
short: "관측과 개입"
date: 2026-12-02
genre: "study"
tags: ["SCM","DAG","Intervention","Confounding"]
series: ["Graphical models"]
description: "공통 원인이 있는 선형 모형에서 관측과 개입을 비교합니다."
example: true
draft: false
---

서로 독립인 표준정규변수 $Z,U,V$로 다음 구조적 인과모형을 만든다.

$$
X=Z+U,\qquad Y=2X+Z+V.
$$

$Z$는 $X$와 $Y$ 모두의 원인이다. $X$가 높게 관측된 표본에는 $Z$가 큰 경우가 더 자주 포함된다.

## 관측

$Z$와 $U$의 대칭성과 $X=Z+U$에서 $\mathbb E[Z\mid X=x]=x/2$를 얻는다. 따라서

$$
\mathbb E[Y\mid X=x]=2x+\tfrac{x}{2}.
$$

## 개입

$X$의 식을 $X:=x$로 바꾸면 $Z$는 여전히 평균이 0이다. 개입 평균은 $\mathbb E[Y\mid\operatorname{do}(X=x)]=2x$가 된다.

관측 평균의 기울기에는 공통 원인이 만든 차이 $1/2$가 들어 있다. 개입의 정의에서 어느 식이 바뀌는지 명시하면 그 차이가 보인다.
