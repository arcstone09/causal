---
title: "d-separation으로 경로 읽기"
short: "경로 읽기"
date: 2026-12-01
genre: "study"
tags: ["DAG","d-separation","Conditional independence"]
series: ["Graphical models"]
description: "변수 세 개만으로 조건부 독립을 읽는 세 가지 경우를 비교합니다."
example: true
draft: false
---

세 변수의 경로에서 가운데 변수 $Z$의 값을 알면 $X$와 $Y$ 사이에 어떤 정보가 남을까? 화살표의 방향에 따라 답이 달라진다.

## 가운데 변수가 매개 또는 공통 원인일 때

$X\to Z\to Y$에서는 $Z$가 중간 단계다. $X\leftarrow Z\to Y$에서는 $Z$가 공통 원인이다. 두 그래프 모두 $Z$에 조건을 걸면 유일한 경로가 닫힌다. 분포가 각 DAG에 대해 마르코프 성질을 만족한다면

$$
X\mathrel{\perp\!\!\!\perp}Y\mid Z.
$$

## 두 화살표가 만날 때

$X\to Z\leftarrow Y$에서는 $Z$가 충돌점이다. 이 경로는 평소에 닫혀 있다가 $Z$ 또는 그 자손을 조건으로 주면 열린다. 이때 그래프만 보고 두 변수가 반드시 종속이라고 결론 내릴 수는 없다.

더 큰 그래프에서는 두 변수 사이의 **모든 경로**를 점검한다. 한 경로만 차단해서는 충분하지 않다.

[더 읽기 · DAGitty, d-Separation Without Tears](https://www.dagitty.net/learn/dsep/index.html)
