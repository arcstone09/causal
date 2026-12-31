---
title: "확률분포에서 그래프로"
short: "분포에서 그래프로"
date: "2026-12-31"
genre: study
tags: ["Graphical Model", "Probabilistic Modeling", "Graph Theory", "Independence Theory", "Causal Discovery"]
series: [Probabilistic Modeling]
description: "조건부 독립성만으로 화살표 방향까지 알 수 있을까? PC 알고리즘으로 시험 사례의 그래프를 복원하고, 시험지 종류를 뺀 결과와 비교한다."
coverAlt: "한 점에서 갈라진 금빛과 청록빛 두 경로가 반대편의 어두운 점에서 만나는 모습"
draft: false
toc: true
typora-copy-images-to: ./images
---


# 마르코프 동치와 인과 구조 학습 {#markov-equivalence-and-causal-structure-learning}

[이전 글](../probabilistic-modeling-01/index.ko.md)에서는 시험에 관한 그래프를 하나 그려 놓고 이야기를 시작했다. 이번에는 그 그림을 지우고 변수 네 개만 남겨 보자. $A$는 공부량, $B$는 시험지의 종류, $C$는 시험 점수 구간, $D$는 최종 합격 여부이다.

데이터를 분석해서 다음 세 가지 사실을 알아냈다고 하자.

$$
\begin{aligned}
A&\perp\!\!\!\perp B,\\
A&\perp\!\!\!\perp D\mid C,\\
B&\perp\!\!\!\perp D\mid C.
\end{aligned}
$$

이 세 줄만 보고 종이에 노드 네 개를 그린 뒤 간선을 연결해 보자. 어느 두 노드 사이에는 간선을 그리지 않아도 될까? 간선을 그려야 하는 곳까지 알아냈다고 하더라도 화살표는 어느 쪽을 향하게 그려야 할까?

한 가지 주의할 점이 있다. **위의 세 독립성이 성립한다**는 말과 **다른 모든 조건부 독립성에 대한 질문에도 답할 수 있다**는 말에는 꽤 큰 차이가 있다. 가령 네 변수가 모두 독립이어도 위의 세 문장은 참이다. 간선을 지우는 근거뿐만 아니라 어떤 간선을 끝까지 남겨 두는 근거도 필요하다.

## From Modeling to Learning

[그래프 모형과 인과추론 한눈에 보기](../graphical-model-01/index.ko.md)의 분류를 다시 보자. 이전 글에서는 *Modeling* 아래의 *Probabilistic Modeling*에서 DAG와 MRF를 가지고 조건부 독립성을 표현했다. 이 글의 앞부분도 같은 영역에 속한다. Faithfulness와 Markov Equivalence가 분류도에서 *Independence Theory*에 들어가 있던 이유를 알아볼 것이다.

그 후에 두 번 관점을 바꾼다.

| 첫 글에서의 위치 | 여기서의 질문 |
| --- | --- |
| Modeling → Probabilistic Modeling → Independence Theory | 독립성 관계가 같아지는 그래프들은 무엇을 공유하는가? |
| Modeling → Probabilistic Modeling → Graph Theory | 여러 DAG의 공통점과 차이점을 CPDAG 하나에 어떻게 나타낼까? |
| Learning → Causal Discovery → Constraint-Based | 조건부 독립성 정보를 이용해 PC 알고리즘은 그 CPDAG를 어떻게 찾아낼까? |
| Statistical Theory → Identifiability | 관측분포를 완벽히 알아도 결정할 수 없는 방향이 있는가? |

첫 글의 *Learning*을 읽으면서 Structure Learning은 Statistical Learning 아래에도 있지 않았나 싶은 분이 있을 것이다. 맞다. 예를 들어 정규분포의 Precision Matrix를 추정해서 어느 원소가 0인지 알아내는 것도 Structure Learning이다. 이 글에서는 추론한 방향을 **인과방향으로 해석할 수 있는 조건**까지 관심을 두고 있기 때문에 뒤에서 Causal Discovery 쪽으로 넘어간다.

### What Do We Know about the Distribution?

표본이 적어서 독립성 검정을 잘못할 수 있다는 문제는 일단 미뤄 두자. 어떤 서로소인 노드 집합 $U,W,S$를 물어보든 $X_U\perp\!\!\!\perp X_W\mid X_S$가 참인지 거짓인지 정확히 알려 주는 장치가 있다고 하자. 이를 ***Conditional Independence Oracle***이라고 한다. 실제로는 모집단의 분포를 완벽히 알고 있다면 할 수 있는 일을 하나 떼어 낸 것이다.

이 장치에 $P(C=1\mid A=1,B=0)$이 얼마인지, 합격 확률이 몇 배로 늘어나는지 등을 물어볼 수는 없다. 오직 독립과 종속에 대한 답만 받는다. 따라서 지금 사용할 정보가 정확히 무엇인지 쓸 수 있다.

$$
\mathcal I(P)=\{(U,W,S):X_U\perp\!\!\!\perp X_W\mid X_S\}.
$$

한편 그래프만 보고 d-separation으로 얻는 집합은 다음과 같았다.

$$
\mathcal I(G)=\{(U,W,S):U\perp_G^d W\mid S\}.
$$

이전 글에서는 $G$가 주어져 있었고 $\mathcal I(G)$를 통해 $\mathcal I(P)$의 일부를 알아냈다. 이번에는 $\mathcal I(P)$를 전부 아는 상황에서 $G$를 결정하고자 한다. 두 단계로 나누어 생각해 보자.

1. $\mathcal I(P)$를 알면 $\mathcal I(G)$를 알 수 있는가?
2. $\mathcal I(G)$를 알면 $G$를 알 수 있는가?

첫 번째 질문에 답할 수 있어도 두 번째 질문은 여전히 남는다.

## Markov Property and Faithfulness

### Can Two Active Paths Cancel Each Other?

$P$가 $G$에 대해 Markov Property를 만족한다는 것을 집합으로 표현하면 $\mathcal I(G)\subseteq\mathcal I(P)$이다. 즉 $G$가 $P$의 I-map이다. 그래프가 가리키는 독립성이 분포에서 실제로 성립한다. 그런데 분포에서 발견한 독립성을 보고 그래프에서도 두 노드가 d-separated되어 있다고 말할 수 있을까?

![A에서 B와 C를 각각 거쳐 D로 가는 두 경로. B의 계수는 1이고 C의 계수는 음의 1이다](./images/cancellation.svg)

이 예제에서만 $A,B,C,D$를 연속형 확률변수로 바꾸어 다음과 같은 선형 구조방정식 모형을 생각하자. 네 오차항은 서로 독립인 표준정규분포를 따른다고 하자.

$$
\begin{aligned}
A&:=\epsilon_A,\\
B&:=A+\epsilon_B,\\
C&:=A+\epsilon_C,\\
D&:=B-C+\epsilon_D.
\end{aligned}
$$

$A$에서 $D$까지는 $A\to B\to D$와 $A\to C\to D$라는 두 경로가 있다. 아무것도 관측하지 않았을 때 둘 다 열려 있다. 그런데 마지막 식에 $B,C$를 대입해 보자.

$$
\begin{aligned}
D&=(A+\epsilon_B)-(A+\epsilon_C)+\epsilon_D\\
&=\epsilon_B-\epsilon_C+\epsilon_D.
\end{aligned}
$$

$A$가 사라졌다. $A$는 $\epsilon_A$만의 함수이고 $D$는 나머지 독립인 오차항들만의 함수이므로 $A\perp\!\!\!\perp D$이다. 이 결론 자체에는 오차항의 정규성도 필요하지 않다. 두 경로의 계수 곱이 각각 $1,-1$이어서 정확히 상쇄되었다. 이를 ***Path Cancellation***이라고 한다.

그렇다면 Markov Property가 깨졌는가? 그래프는 $A,D$가 독립이어야 한다고 요구한 적이 없다. 그래프가 요구한 독립성은 모두 성립하면서 분포에 독립성이 하나 더 생겼다. 즉 이 경우에는 $\mathcal I(G)\subsetneq\mathcal I(P)$이다.

관측 데이터의 개수를 늘리면 해결될까? Oracle에게 물어봐도 $A,D$가 독립이라는 정확한 답을 받는다. 그 답을 보고 두 노드를 잇는 경로가 모두 닫혀 있었을 것이라고 추론하는 데 문제가 있다.

### I-map and Perfect Map

> [!Definition] Faithfulness
> 분포에서 성립하는 모든 조건부 독립성이 그래프의 d-separation으로 설명된다는 조건을 생각하자.
>
> $$
> X_U\perp\!\!\!\perp X_W\mid X_S
> \quad\Longrightarrow\quad U\perp_G^d W\mid S.
> $$
>
> Markov Property까지 함께 만족하여 $\mathcal I(G)=\mathcal I(P)$이면 $G$를 $P$의 Perfect Map이라고 하고 $P$가 $G$에 faithful하다고 한다.

문헌에 따라 위의 역방향 함의만을 Faithfulness Assumption으로 분리하기도 한다. 여기서는 강의에서 사용한 대로 분포가 그래프에 faithful하다고 할 때 두 집합이 일치한다는 의미로 쓰고, 인과구조 학습의 가정을 나열할 때에는 각 방향이 어디에 쓰이는지 따로 보겠다.

| 조건 | 집합으로 표현 | 할 수 있는 일 |
| --- | --- | --- |
| Markov | $\mathcal I(G)\subseteq\mathcal I(P)$ | 그래프의 분리로부터 분포의 독립성을 확인 |
| 역방향의 가정 | $\mathcal I(P)\subseteq\mathcal I(G)$ | 분포의 독립성으로부터 그래프의 분리를 확인 |
| Perfect Map | $\mathcal I(G)=\mathcal I(P)$ | 조건부 독립성과 d-separation을 양방향으로 사용 |

앞의 예시에서 $D:=B-tC+\epsilon_D$로 계수를 하나 바꾸면 $D=(1-t)A+\epsilon_B-t\epsilon_C+\epsilon_D$이다. $t=1$에서 사라졌던 $A$가 $t=0.999$에서는 아주 작은 계수로 남는다. 정확히 0인지 아닌지를 묻는 Oracle에게는 서로 다른 두 문제다. 유한한 표본으로 이 차이를 구별하는 문제는 글 마지막에 다시 보자.

이제 첫 번째 질문은 해결했다. Faithfulness를 가정하면 $\mathcal I(P)$를 $\mathcal I(G)$로 읽을 수 있다. 그렇다면 두 번째 질문은 어떨까?

## Markov Equivalence

### Three DAGs and One Distribution

첫 글에서 공부 시간, 시험 점수, 합격 여부를 각각 $X,Y,Z$로 놓고 $X\perp\!\!\!\perp Z\mid Y$를 가정했다. 이번에는 세 변수 사이의 비자명한 독립성이 대칭인 경우를 제외하면 이것 하나뿐이라고 하자. 그래프를 그려 보기 전에 식을 먼저 변형해 보자.

$$
\begin{aligned}
p(x,y,z)&=p(x)p(y\mid x)p(z\mid y)\\
&=p(y)p(x\mid y)p(z\mid y)\\
&=p(z)p(y\mid z)p(x\mid y).
\end{aligned}
$$

첫 줄에서 둘째 줄로 갈 때 $p(x)p(y\mid x)=p(y)p(x\mid y)$를 사용했다. 둘째 줄에서 셋째 줄로 갈 때에도 같은 일을 $Y,Z$에 대해 한 번 더 했다. 서로 다른 세 개의 DAG가 나왔다.

![X와 Z 사이의 세 Non-collider 구조는 같은 동치류에 속하고 두 화살표가 Y에서 만나는 구조는 따로 떨어진다](./images/equivalence.svg)

첫 세 그래프에서 $Y$를 관측하면 $X,Z$ 사이의 유일한 경로가 닫힌다. $Y$를 관측하지 않으면 열린다. $X,Y$와 $Y,Z$는 직접 연결되어 있으므로 어느 쌍도 다른 변수로 분리할 수 없다. 이로써 세 그래프에 관한 모든 d-separation 관계를 비교했다. 네 번째는 $Y$를 관측하기 전부터 $X,Z$가 분리되므로 결과가 다르다.

공부하고 시험을 본 다음 합격 여부가 결정된다는 시간 순서를 우리는 이미 알고 있다. 그 지식을 쓰면 후보를 줄일 수 있다. 방금 세 가지가 가능했던 이유는 조건부 독립성 정보만 사용했기 때문이다.

> [!Definition] Markov Equivalence Class
> 같은 노드 집합 위의 두 DAG $G_1,G_2$가 정확히 같은 d-separation 관계를 가지면 Markov equivalent하다고 한다.
>
> $$
> G_1\sim G_2\iff\mathcal I(G_1)=\mathcal I(G_2).
> $$
>
> $G$와 Markov equivalent한 모든 DAG의 집합 $[G]=\{G':G'\sim G\}$를 Markov Equivalence Class(MEC)라고 한다.

앞의 세 DAG는 하나의 동치류를 이룬다. 어느 것이 참이든 Oracle이 주는 답은 완전히 똑같다. **Faithfulness는 독립성을 정확히 읽도록 해 주지만, 같은 독립성을 갖는 DAG들을 구별해 주지는 않는다.**

### Skeleton, Unshielded Triple, and V-structure

DAG 두 개가 주어졌을 때 모든 조건집합에 대한 d-separation 결과를 나열해 비교하려면 첫 글에서 이야기했던 $2^{p-2}$개의 조건집합 문제가 또 등장한다. 그런데 정작 두 그래프를 비교할 때 확인해야 하는 것은 두 가지뿐이다. 먼저 필요한 그래프 용어를 정리하자.

- ***Skeleton***은 DAG에서 모든 간선의 방향만 제거한 무방향 그래프이다. Moralization에서처럼 부모들 사이에 간선을 추가하는 과정은 없다.
- ***Unshielded Triple***은 $i-k-j$처럼 $i,k$와 $k,j$는 각각 인접하지만 양 끝 $i,j$는 인접하지 않은 세 노드의 구조이다.
- ***Unshielded Collider***는 그중 $i\to k\leftarrow j$와 같이 가운데 노드가 Collider인 경우이다. 이 글에서 V-structure는 이 구조를 의미한다.

마지막 정의에서 양 끝점의 비인접성이 왜 중요할까? $i\to k\leftarrow j$에 $i\to j$가 하나 더 있다고 하자. $k$는 여전히 이 경로의 Collider이다. 그러나 $i,j$ 사이에 직접적인 간선이 있으니 어떤 조건을 주어도 두 노드가 분리되지 않는다. 세 노드가 완전히 연결된 경우에는 순환이 생기지 않게 방향을 바꾸어 Collider의 위치를 옮겨도 여전히 독립성을 하나도 읽을 수 없다.

> [!Theorem] Markov Equivalence Theorem (Verma–Pearl)
> 두 DAG가 Markov equivalent하기 위한 필요충분조건은 같은 Skeleton과 같은 Unshielded Collider 집합을 갖는 것이다.
>
> $$
> G_1\sim G_2\iff
> \begin{cases}
> \operatorname{Skel}(G_1)=\operatorname{Skel}(G_2),\\
> \operatorname{Vstr}(G_1)=\operatorname{Vstr}(G_2).
> \end{cases}
> $$

이 정리가 어떻게 Structure Learning 알고리즘으로 연결되는지 보려면 두 조건이 왜 필요한지 직접 증명해 보는 것이 좋다.


### Recovering the Skeleton

> [!Theorem] Adjacency and d-Separation
> DAG에서 서로 다른 두 노드 $i,j$가 비인접하기 위한 필요충분조건은 두 노드를 d-separate하는 조건집합이 하나 이상 존재하는 것이다.
>
> $$
> i,j\text{ nonadjacent}\iff
> \exists S\subseteq V\setminus\{i,j\}:\ i\perp_G^d j\mid S.
> $$

> [!Proof]
> **인접한 경우.** $i\to j$ 또는 $i\leftarrow j$라는 길이 1의 경로가 존재한다. 이 경로에는 중간 노드가 없으므로 $i,j$를 제외한 어떤 노드들을 조건으로 주더라도 경로를 차단할 수 없다.
>
> **비인접한 경우.** DAG에는 방향 순환이 없으므로 $i,j$가 서로의 자손일 수 없다. 일반성을 잃지 않고 $j$가 $i$의 비자손이라고 하자. 두 노드가 비인접하므로 $j$는 $i$의 부모도 아니다. 이전 글에서 Global에서 Local로 넘어갈 때 확인한 경로 차단 논리에 의해
>
> $$
> i\perp_G^d j\mid\operatorname{pa}_G(i).
> $$
>
> 따라서 적어도 $S=\operatorname{pa}_G(i)$라는 집합 하나는 존재한다. 부모가 없으면 $S=\varnothing$이다.

이 명제에는 두 가지 쓸모가 있다. 우선 $\mathcal I(G)$만 알면 모든 노드 쌍에 대해 간선의 존재 여부를 결정할 수 있다. 따라서 두 DAG의 $\mathcal I(G)$가 같다면 Skeleton도 같아야 한다.

또 한 가지가 이후 알고리즘에서 중요하다. 분리집합을 찾기 위해 반드시 양 끝점 이외의 모든 변수를 조사해야 할까? 위 증명은 **어느 한쪽 끝점의 부모들**을 사용하면 충분한 경우가 항상 있음을 보였다. 부모들이 누군지는 아직 모르지만, 적어도 그 노드의 이웃 중에 들어 있다는 것은 안다.

### Recovering the V-structures

복원한 Skeleton에 $i-k-j$라는 Unshielded Triple이 있다고 하자. $i,j$가 비인접하므로 방금 증명한 결과에 의해 이 둘을 분리하는 집합이 반드시 하나 이상 있다. 그중 하나를 골라 $\operatorname{Sep}(i,j)$라고 쓰자.

**가운데가 Non-collider인 경우.** 다음 세 방향 중 하나이다.

$$
i\to k\to j,\qquad i\leftarrow k\to j,\qquad i\leftarrow k\leftarrow j.
$$

조건집합에 $k$가 없으면 길이 2인 이 경로가 그대로 열린다. 아무리 다른 경로를 다 막았더라도 두 노드는 분리되지 않는다. 그러므로 $i,j$를 분리하는 **모든** 집합에 $k$가 들어 있어야 한다.

**가운데가 Collider인 경우.** $i\to k\leftarrow j$에서 $k$를 조건으로 주면 바로 그 경로가 열린다. $k$의 자손을 조건으로 주어도 마찬가지다. 따라서 $i,j$를 분리하는 집합에는 $k$도, $k$의 자손도 들어 있을 수 없다.

이제 이미 찾아 놓은 분리집합 하나만 꺼내 보면 된다.

$$
\boxed{k\notin\operatorname{Sep}(i,j)
\iff i\to k\leftarrow j\quad\text{(unshielded triple)}}
$$

여기서 분리집합을 하나만 저장해도 된다는 결론이 꽤 유용하다. 분리집합에 다른 어떤 노드가 들어가느냐는 달라질 수 있지만 $k$의 포함 여부만큼은 모두 일치하기 때문이다.

> [!Remark] 조건집합과 분리집합
> 아무 집합 $S$를 골라 $k\notin S$인지만 확인해서 Collider라고 할 수는 없다. $S$가 **실제로 $i,j$를 분리한다**는 전제가 필요하다. 또한 $k$가 Non-collider일 때 $k$를 조건으로 주면 이 경로는 닫히지만 다른 경로가 열려 있을 수 있다.

결국 $\mathcal I(G)$는 Skeleton뿐만 아니라 모든 Unshielded Collider도 결정한다. 여기까지가 Markov Equivalence Theorem의 필요조건에 대한 증명이다.

### Why Are These Two Conditions Sufficient?

반대 방향은 조금 더 까다롭다. 짧은 경로에서 방향을 바꾸어도 문제가 없다는 사실만으로 긴 경로의 d-separation이 그대로 보존된다고 단정할 수는 없다. 이전 글에서 배운 Ancestral Moral Graph를 이용해 이 부분도 살펴보자.

$X\to Y$에서 $X$의 부모 집합을 $K$라고 하고 $Y$의 부모가 정확히 $K\cup\{X\}$라고 하자. 이 간선을 ***Covered Edge***라고 한다. $X,Y$가 자신들 사이의 간선을 제외하면 동일한 부모를 갖는 경우다. Chickering(1995)의 논문에서 사용한 간선 선택 방법을 따라가 보자.

**① 같은 Skeleton과 V-structure를 가진 두 그래프를 한 간선씩 바꿔 가며 일치시킬 수 있을까?** 현재 그래프를 $G$, 목표 그래프를 $H$라고 하자. $G$의 위상순서에서 들어오는 화살표 중 $H$와 방향이 다른 것이 있는 첫 노드를 $Y$라고 하자. 방향이 다른 간선을 보내는 부모 중 위상순서상 가장 뒤에 있는 부모를 $X$로 고른다. 따라서 $G$에는 $X\to Y$, $H$에는 $Y\to X$가 있다.

- $G$에서 $Z\to X$라면 $X$가 $Y$보다 앞에 있으므로 이 방향은 $H$에서도 그대로이다. $Z,Y$가 비인접하면 $H$에서만 $Z\to X\leftarrow Y$가 생긴다. 따라서 둘은 인접하고, 위상순서에 의해 $G$에서 $Z\to Y$이다.
- 이번에는 $G$에서 $Z\to Y$이고 $Z\ne X$라고 하자. $Z,X$가 비인접하면 $G$의 $Z\to Y\leftarrow X$가 $H$에서 사라지므로 두 노드는 인접한다. 만약 $G$에서 $X\to Z$라면 $X,Z,Y$ 순서이다. $Y$를 고른 방법에 의해 $H$에서도 $X\to Z$이고, $X$를 고른 방법에 의해 $Z\to Y$도 유지된다. 그러면 $H$에서 $Y\to X\to Z\to Y$라는 순환이 생긴다. 그러므로 $G$에서 $Z\to X$여야 한다.

두 결과를 합하면 우리가 고른 $X\to Y$는 Covered Edge이다. 이 간선을 뒤집어도 방향 순환이 생기지 않는다. 만약 $X$에서 $Y$로 가는 다른 Directed Path가 있다면 그 경로에서 $Y$ 직전의 노드가 $X$의 부모이기도 하므로 원래부터 순환이 있었다는 모순이 생긴다. 또한 양쪽의 다른 부모들은 모두 $X,Y$에 동시에 인접하므로 Unshielded Collider가 생기거나 사라지지 않는다.

한 번 뒤집을 때마다 $H$와 다른 간선이 하나씩 줄어든다. 같은 방법을 반복하면 결국 $H$를 얻는다.

**② Covered Edge 하나를 뒤집으면 d-separation은 왜 보존될까?** 임의의 질문 $U\perp_G^d W\mid S$를 고정하고 $T=U\cup W\cup S$라고 놓자. $X\to Y$를 잠시 지운 상태에서 $X,Y$ 중 어느 노드가 $T$에 속하거나 $T$의 조상인지 확인한다. 다른 노드들의 조상 집합 포함 여부는 방향을 뒤집어도 바뀌지 않는다. 두 노드로 들어오는 다른 부모가 공통이어서 한쪽을 거쳐 들어오던 조상이 다른 쪽에도 도달할 수 있기 때문이다.

- **둘 다 해당하면** 어느 방향에서나 조상 그래프에 둘 다 남는다. Moralization하면 양쪽 모두 $K\cup\{X,Y\}$가 Clique를 이루고 나머지도 같다.
- **둘 다 해당하지 않으면** 양쪽 모두에서 두 노드가 제거된다.
- **한쪽만 해당하면** 방향에 따라 다른 한 노드가 조상 그래프에 더 들어올 수 있다. 예를 들어 $Y$만 해당하면 $X\to Y$일 때만 $X$가 추가로 남는다. 이때 남은 그래프에서 $X$의 자식은 $Y$뿐이다. 다른 자식이 남았다면 간선을 지운 상태에서도 $X$가 조상이었을 것이다. Moralization 후 $X$의 이웃은 $K\cup\{Y\}$이고 이미 서로 모두 연결되어 있다. 게다가 $X\notin T$이다. 따라서 $X$를 지워도 $S$를 제외한 나머지 노드들 사이의 연결 여부가 바뀌지 않는다. $X$만 해당하는 경우도 대칭적이다.

세 경우 모두 Ancestral Moral Graph에서 $S$가 $U,W$를 분리하는지에 대한 답이 같다. 따라서 한 번의 뒤집기가 모든 d-separation 관계를 보존한다. ①과 ②를 연결하면 충분조건까지 얻는다.

### Equivalent DAGs and Distribution Families

같은 현상을 *Probability Models*의 관점에서도 확인해 보자. $G$에 따라 factorize되는 모든 분포의 집합을 다음과 같이 정의한다.

$$
\begin{aligned}
\mathcal M(G)
&=\left\{P:p(x)=\prod_i p(x_i\mid x_{\operatorname{pa}_G(i)})\right\}\\
&=\{P:\mathcal I(G)\subseteq\mathcal I(P)\}.
\end{aligned}
$$

두 번째 등식에는 이전 글에서 공부한 DAG Factorization과 Global Markov Property의 동치를 사용했다. 그러므로 $G_1\sim G_2$이면 $\mathcal M(G_1)=\mathcal M(G_2)$이다.

Covered Edge의 예시에서는 이를 식 하나로 볼 수 있다. 공통 부모들의 값을 $k$로 고정하자.

$$
p(x\mid k)p(y\mid x,k)
=p(x,y\mid k)
=p(y\mid k)p(x\mid y,k).
$$

나머지 인자를 하나도 건드리지 않고 두 인자만 바꿔 같은 결합분포를 표현할 수 있다. 앞에서 세 노드의 Chain을 Fork로 바꿀 때 했던 계산과 같다.

여기서 같은 것은 **표현할 수 있는 분포들의 집합**이다. 두 DAG에 각각 임의로 숫자를 대입해서 만든 분포가 같다는 이야기는 아니다. 또한 지금까지는 국소 조건부분포의 형태를 자유롭게 선택했다. 선형성이나 오차분포에 관한 별도의 제약을 가하면 한쪽에서 사용한 분포를 다른 쪽에서 똑같이 표현할 수 있을지 다시 확인해야 한다.

## Completed Partially Directed Acyclic Graph

그래프를 학습하고 나서 후보 DAG가 1,000개 남았다고 하자. 어느 간선의 방향을 믿고 사용할 수 있을지 알아보기 위해 1,000개를 전부 그려 보아야 할까? 다시 *Graph Theory*로 돌아가서 동치류를 그래프 하나로 표현하는 방법을 공부하자.

### Compelled and Reversible Edges

동일한 MEC 안에서는 Skeleton이 같다. 간선 하나를 골라 동치류에 속하는 모든 DAG에서 방향을 조사하면 두 경우가 존재한다.

- ***Compelled Edge.*** 모든 DAG에서 방향이 같다. 해당 방향으로 화살표를 그린다.
- ***Reversible Edge.*** 한 방향을 갖는 DAG도 있고 반대 방향을 갖는 DAG도 있다. 무방향 간선으로 남긴다.

이렇게 하나의 MEC에서 강제되는 방향을 모두 표시한 그래프를 ***Completed Partially Directed Acyclic Graph(CPDAG)***라고 한다. 모든 간선이 무방향일 수도 있고 모든 방향이 결정되어 DAG 하나가 남을 수도 있다.

![두 DAG가 A에서 B로, C에서 B로 가는 화살표를 공유하고 C와 D 사이의 방향에서만 다르다. CPDAG에서는 마지막 간선만 무방향이다](./images/cpdag.svg)

여기서는 시험 예제와 다른 형태의 그래프를 하나 보자. $A\to B\leftarrow C\to D$와 $A\to B\leftarrow C\leftarrow D$를 비교해 보자. 둘의 Skeleton은 $A-B-C-D$이고 V-structure는 $A\to B\leftarrow C$ 하나이다. 따라서 동치류를 나타내는 CPDAG는 $A\to B\leftarrow C-D$이다. 여기서 $C-D$의 방향을 바꾸는 것은 $B$에서 이미 결정된 Collider에 영향을 주지 않는다.

### What Does an Undirected Edge Mean?

이전 글에서 $X-Y-Z$라는 무방향 그래프를 보았다. 앞에서 세 DAG의 MEC를 표현해도 $X-Y-Z$가 나온다. 생긴 것이 똑같으니 같은 그래프로 취급해도 될까?

| | MRF의 무방향 그래프 | CPDAG |
| --- | --- | --- |
| 표현하는 대상 | 결합분포가 만족하는 그래프 구조 | 어느 한 Markov 동치류의 DAG들 |
| $X-Y$의 의미 | 두 노드가 이웃이다 | 동치류 안에 두 방향이 모두 존재한다 |
| 독립성 확인 | 무방향 그래프의 Separation | 동치류에 속하는 DAG에서 d-Separation |
| 간선 방향 | 모형에서 방향을 정의하지 않는다 | 개별 DAG에는 방향이 있다 |

CPDAG에서 $X-Y$도 양쪽 방향이 가능하고 $Y-Z$도 양쪽 방향이 가능하다면 $2\times2=4$개의 DAG가 나와야 하지 않을까? 실제로는 세 개였다. $X\to Y\leftarrow Z$를 만들면 새로운 V-structure가 생기기 때문이다. 각각이 뒤집힐 수 있다고 해서 여러 간선의 방향을 독립적으로 선택할 수 있는 것은 아니다.

앞에서 그림을 바꾸는 작업을 여러 번 했으니 구분해 두자. **Skeleton**에서는 모든 화살표를 지운다. **Moral Graph**에서는 공통 자식을 가진 부모들까지 연결한다. **CPDAG**에서는 동치류 전체에서 방향이 일치하는 간선에만 화살표를 그린다.


## Constraint-Based Causal Discovery

여기서부터 첫 글의 분류도에서 **Learning → Causal Discovery → Constraint-Based**로 이동한다. 앞에서는 그래프 두 개를 가져다 놓고 같은 MEC에 속하는지 판정할 수 있었다. 지금부터는 그래프가 하나도 주어지지 않은 상태에서 출발한다.

비교적 단순한 방법 하나를 생각해 볼 수 있다. 가능한 모든 DAG를 만들고, 각 DAG의 d-separation 결과가 Oracle의 답과 일치하는지 확인한다. 마지막까지 남은 DAG들을 모으면 원하는 MEC이다. 그런데 앞의 정리가 맞다면 모든 DAG를 만들 필요가 없다. Skeleton과 V-structure 두 가지를 알아내면 이미 동치류가 결정되기 때문이다. 이 아이디어를 사용하는 대표적인 알고리즘이 ***PC Algorithm***이다.

### Assumptions

지금까지 Markov Equivalence를 설명하는 동안에는 DAG가 확률분포를 어떻게 표현하는지에만 관심이 있었다. PC의 결과를 실제 인과구조에 관한 정보로 읽으려면 데이터가 어떤 과정에서 나왔는지 가정해야 한다.

| 가정 | 이 글에서의 의미 |
| --- | --- |
| Acyclicity | 관심 있는 변수들의 인과구조를 DAG로 나타낼 수 있다. |
| Causal Sufficiency | 관측 변수들 사이에 관측하지 못한 공통 원인이 없다. |
| Causal Markov Property | 실제 인과 DAG에서 d-separated인 변수들은 분포에서 조건부 독립이다. |
| Faithfulness | 분포에서 발견되는 독립성이 실제 인과 DAG의 d-separation으로 설명된다. |

관측 대상이 특정한 값에 따라 선택되어 생기는 편향도 없다고 하자. 예를 들어 시험 예제의 데이터가 애초에 **합격자 명단에서만** 수집되었다면, 전체 응시자에 대해서 성립한 $A\perp\!\!\!\perp B$를 첫 단계부터 사용할 수 없을 것이다. 이전 글에서 $D=1$을 관측했을 때 계산한 두 확률이 달랐던 것을 떠올려 보자.

이하에서는 이러한 가정들을 만족하고 Oracle의 답이 정확한 경우를 먼저 다룬다. Oracle은 실제 데이터 생성 과정에 관한 가정과 구분해 두어야 한다. 표본을 가지고 구현할 때는 이 부분이 통계적 검정으로 대체된다.

### Skeleton Discovery

앞에서 증명한 그래프에 관한 명제를 관측분포에 관한 명제로 바꿔 보자.

$$
\begin{aligned}
&i,j\text{ nonadjacent in }G\\
&\iff \exists S\subseteq V\setminus\{i,j\}: i\perp_G^d j\mid S\\
&\iff \exists S\subseteq V\setminus\{i,j\}:
X_i\perp\!\!\!\perp X_j\mid X_S.
\end{aligned}
$$

두 번째 동치에서 어느 방향에 어떤 가정이 쓰였는지 보자.

- 실제로 간선이 없으면 적어도 하나의 d-separating set이 있다. **Markov Property**에 의해 이 집합을 조건으로 주었을 때 독립성을 발견할 수 있다.
- 관측분포에서 독립성을 하나 발견하면 **Faithfulness**에 의해 그래프에서도 두 노드가 분리된다. 그러므로 둘 사이의 간선을 지워도 된다.

PC는 처음에 모든 노드 쌍이 연결된 완전 무방향 그래프에서 출발한다. 처음부터 간선을 채워 놓고 하나씩 지우는 이유가 무엇일까? 간선이 없음을 보이기 위해서는 독립성을 만족하는 집합을 하나만 찾으면 된다. 반대로 $X_i$와 $X_j$가 주변적으로 종속이라는 사실을 확인했다고 해서 직접 연결되어 있다고 결론 내릴 수는 없다. 둘 사이에 긴 Chain이 있을 수도 있다.

현재 작업 중인 그래프를 $H$라고 하고 $i$의 현재 이웃을 $\operatorname{Adj}_H(i)$로 쓰자. 조건집합의 크기 $\ell$을 0부터 하나씩 늘리면서 인접한 **순서쌍** $(i,j)$마다

$$
S\subseteq\operatorname{Adj}_H(i)\setminus\{j\},
\qquad |S|=\ell
$$

인 집합을 조사한다. $\ell=0$에서는 주변 독립성, $\ell=1$에서는 변수를 하나씩 조건으로 주었을 때의 독립성을 검사한다. 독립이라는 답이 나오면 $i-j$를 제거하고 그때 사용한 집합을 $\operatorname{Sep}(i,j)$와 $\operatorname{Sep}(j,i)$에 저장한다.

왜 수많은 조건집합을 제쳐 두고 현재 이웃들 안에서만 찾아도 되는가? 참인 간선은 어떤 조건집합을 사용해도 Oracle이 독립이라는 답을 주지 않으므로 한 번도 제거되지 않는다. 따라서 실제 부모는 탐색 도중에도 항상 이웃 후보에 남아 있다. 비인접인 경우에는 양 끝 중 적어도 한쪽의 부모 집합이 두 노드를 분리한다는 것을 증명했다. $(i,j)$와 $(j,i)$를 모두 조사하는 이유다.

이렇게 해도 이웃이 많은 그래프에서는 가능한 부분집합의 수가 크다. 반면 이웃이 빠르게 줄어드는 희소한 그래프에서는 조사해야 할 조건집합도 크게 줄어든다.

### Orienting Unshielded Colliders

Skeleton을 얻었다. 이제 $i-k-j$에서 $i,j$가 비인접한 경우를 전부 찾는다. $i-j$를 제거하면서 저장했던 $\operatorname{Sep}(i,j)$를 다시 꺼낸다.

| 확인한 사실 | 할 수 있는 방향 결정 |
| --- | --- |
| $k\notin\operatorname{Sep}(i,j)$ | $i\to k\leftarrow j$로 결정한다. |
| $k\in\operatorname{Sep}(i,j)$ | $k$가 이 경로에서 Non-collider임을 기록한다. |

두 번째 경우에 양쪽 방향을 모두 확정하지 않는 것이 중요하다. Non-collider라는 조건을 만족하는 방향 조합이 세 가지이기 때문이다. 그중 어떤 조합이 허용되는지는 주변의 다른 간선에 대해서도 알아본 뒤에야 판단할 수 있다.

### Meek Rules

이 시점에 이미 Skeleton과 모든 Unshielded Collider를 알고 있다. 그러므로 MEC도 결정되었다. 그런데 현재 그림에 화살표가 표시된 간선들은 일단 V-structure의 일부인 것들뿐이다. V-structure에 직접 참여하지 않으면서도 동치류 전체에서 방향이 같은 간선이 남아 있을 수 있다.

여기서 질문을 바꾸어 보자. *아직 방향이 없는 간선을 반대로 그린다면 무슨 일이 생길까?* 새로운 Unshielded Collider가 생기거나 Directed Cycle이 만들어지면 그 방향은 허용되지 않는다. 배경지식 없이 관측 자료에서 얻은 동치류를 다루는 경우의 세 가지 규칙을 보자.

![Meek의 R1, R2, R3에 대해 왼쪽의 부분 방향 그래프에서 오른쪽의 녹색 간선으로 방향이 정해지는 세 경우](./images/meek.svg)

**R1. Avoiding New Unshielded Colliders**

$A\to B-C$이고 $A,C$는 비인접이라고 하자. 만약 $C\to B$라면 $A\to B\leftarrow C$가 된다. 이 Triple이 Collider라면 이미 앞의 V-structure 탐색 단계에서 그렇게 표시되었어야 한다. 그러므로 $B\to C$이다. $A,C$가 인접했다면 이 논리가 작동하지 않는다.

**R2. Avoiding Directed Cycles**

$A-B$가 남아 있고 이미 $A\to C\to B$가 있다고 하자. $B\to A$로 두면 $A\to C\to B\to A$라는 순환이 생긴다. 따라서 $A\to B$이다. 똑같은 이유로 $A$에서 $B$까지 이미 더 긴 Directed Path가 존재하는 경우에도 그 반대 방향은 불가능하다.

**R3. Two Parents Force an Orientation**

이번에는 $A-B,A-C,A-D$가 무방향 간선이고 $C\to B\leftarrow D$가 이미 결정되어 있다고 하자. $C,D$는 비인접이다. $A-B$의 방향을 결정하고 싶다.

1. $B\to A$라고 가정하자.
2. 만약 $A\to C$라면 $B\to A\to C\to B$가 되므로 반드시 $C\to A$여야 한다. 마찬가지로 $D\to A$여야 한다.
3. 그러면 $C\to A\leftarrow D$라는 새로운 Unshielded Collider가 생긴다.

결국 순환을 피하기 위해 선택한 방향이 다른 제약을 위반한다. 따라서 $A\to B$여야 한다.

한 번 방향을 결정하면 방금 전에는 만족하지 않았던 규칙의 조건이 새로 만족될 수 있다. 예를 들어 $A\to C\leftarrow B$가 있고 여기에 $C-D-E$만 더 붙어 있다고 하자. R1에 의해 $C\to D$가 결정되면 이번에는 $C\to D-E$에 R1을 적용해 $D\to E$까지 결정하게 된다.

이런 방향 전파(Orientation Propagation)는 더 이상 새로운 방향이 나오지 않을 때까지 반복한다. 이 과정에서 Oracle에게 새로운 질문을 한 적은 없다. **MEC의 크기는 그대로이고, 그 안의 모든 DAG가 이미 공유하고 있던 방향을 찾아 그림에 표시한 것이다.**

### The PC Algorithm

앞에서 유도한 절차를 합치면 PC 알고리즘을 얻는다. 아래는 모집단에서의 논리를 보기 위한 의사코드이다. $\operatorname{CI}(i,j,S)$는 $X_i\perp\!\!\!\perp X_j\mid X_S$가 참일 때 True를 반환한다.


```text
H = complete undirected graph on V
l = 0
while some ordered adjacent pair (i, j) has |Adj_H(i) - {j}| >= l:
    for each ordered pair (i, j) still adjacent in H:
        for each l-element subset S of Adj_H(i) - {j}:
            if CI(i, j, S):
                remove i-j from H
                Sep(i, j) = Sep(j, i) = S
                break
    l = l + 1

for each unshielded triple i-k-j of the skeleton:
    if k is not in Sep(i, j):
        orient i -> k <- j

repeat R1, R2, R3 until no edge changes
return H
```

가운데 단계에서 $i-k-j$를 찾을 때는 Skeleton에서의 인접성을 본다. 한 Triple의 방향을 먼저 정했다고 해서 그 간선을 공유하는 다른 Triple을 조사 대상에서 빼면 안 된다.

### Reconstructing the Exam Graph

이제 처음의 네 변수로 돌아가자. 이전 글에서 정한 표를 이용하면 직접 Oracle을 만들어 볼 수 있다. $A,B$의 네 조합은 각각 $1/4$의 확률을 갖는다. 각 조합에서 $C=1$일 확률은 차례대로 $(0.1,0.7,0.7,0.9)$였고 $C=0,1$일 때 $D=1$일 확률은 각각 $0.2,0.8$이었다. 이 숫자로 만든 **열여섯 개의 결합확률**만 알고 있다고 하자. PC에는 각 조건부 독립성 검사의 참과 거짓만 알려 준다.

예를 들어 $A,D$ 사이에 간선이 있는지 궁금하다. 주변확률부터 확인하면 다음과 같다.

$$
\begin{aligned}
P(D=1\mid A=0)&=(0.26+0.62)/2=0.44,\\
P(D=1\mid A=1)&=(0.62+0.74)/2=0.68.
\end{aligned}
$$

따라서 $A,D$는 종속이다. 여기서 멈추면 $A-D$는 남는다. 그런데 $C=1$인 집단 안에서는 $A$가 0이든 1이든 합격 확률이 $0.8$이고, $C=0$인 집단 안에서는 두 경우 모두 $0.2$이다. 즉 $A\perp\!\!\!\perp D\mid C$이다. 이제 $A-D$를 지울 수 있다.

네 변수에서는 노드 쌍이 6개이고 각 쌍마다 나머지 두 노드의 부분집합이 4개이므로 가능한 질문은 총 24개이다. PC가 실제로 물어볼 질문을 이해하기 위해 여기서는 먼저 모든 답을 정리해 보자.

| 노드 쌍 | 독립이 성립하는 조건집합 $S$ 전부 |
| --- | --- |
| $A,B$ | $\varnothing$ |
| $A,C$ | 없음 |
| $A,D$ | $\{C\},\,\{B,C\}$ |
| $B,C$ | 없음 |
| $B,D$ | $\{C\},\,\{A,C\}$ |
| $C,D$ | 없음 |

첫 줄의 $\varnothing$과 둘째 줄의 ‘없음’이 다르다. 첫 줄은 조건을 아무것도 주지 않는다는 답 하나를 찾은 경우다. 둘째 줄은 어떤 조건을 주더라도 독립이 성립하지 않는 경우다.

![PC가 완전 그래프에서 A와 B 사이를 지운 뒤 두 간선을 더 제거한다. V-structure를 찾고 마지막에 C에서 D로 가는 방향을 확정한다](./images/pc-exam.svg)

**① Skeleton.** 처음에는 간선이 $\binom42=6$개다. $\ell=0$에서 $A-B$를 제거한다. $\ell=1$에서 $A-D,B-D$를 제거한다. 이 쌍들은 이미 제거되었으므로 나중에 크기가 2인 분리집합까지 찾을 필요가 없다. 남은 세 간선은 더 큰 조건집합으로도 지워지지 않는다.

**② Separating Sets.** 지운 세 간선에 대해 분리집합을 기록하였다. 남은 세 간선이 모두 $C$와 연결되어 있으므로 가운데가 $C$인 Unshielded Triple이 세 개 생겼다.

| Triple | 저장된 분리집합 | $C$의 역할 |
| --- | --- | --- |
| $A-C-B$ | $\operatorname{Sep}(A,B)=\varnothing$ | Collider |
| $A-C-D$ | $\operatorname{Sep}(A,D)=\{C\}$ | Non-collider |
| $B-C-D$ | $\operatorname{Sep}(B,D)=\{C\}$ | Non-collider |

**③ V-structure.** 첫 번째 행에 의해 $A\to C\leftarrow B$가 결정된다. 처음 그림에서 $A,B$를 연결한 선을 지우면서 저장했던 빈 집합이 이 두 화살표를 결정한 셈이다.

**④ Meek R1.** $C-D$를 $D\to C$로 설정하면 $A\to C\leftarrow D$와 $B\to C\leftarrow D$가 동시에 생긴다. 둘 다 방금 Non-collider라고 확인했던 경로다. 따라서 $C\to D$가 강제된다.

$$
\boxed{A\to C\leftarrow B,\qquad C\to D}
$$

이전 글의 첫 그림을 얻었다. 이 예제에서는 CPDAG의 모든 간선에 방향이 붙었으므로 MEC에 속하는 DAG가 정확히 하나이다. 시험지를 나누어 준 시점이나 시험 결과가 발표된 시점을 알고리즘에 알려 주지 않고도 위 가정하에서 세 방향을 모두 알아냈다.

### What If We Had Only Three Variables?

여기서 시험지의 종류 $B$를 데이터에 기록하지 않았다고 해 보자. 위 표에서 $B$가 질문에 들어가지 않는 행과 조건집합만 남기면 $A,C,D$ 사이에서 유일한 비자명한 독립성은 $A\perp\!\!\!\perp D\mid C$이다.

따라서 Skeleton은 $A-C-D$이다. $\operatorname{Sep}(A,D)=\{C\}$이므로 $C$는 Non-collider이다. V-structure가 하나도 없으니 방향 전파를 시작할 화살표도 없다. 최종 CPDAG에 남는 것은 $A-C-D$이다.

| 기록한 변수 | 조건부 독립성만으로 구별할 수 없는 후보 DAG 수 | 방향이 확정된 간선 수 |
| --- | ---: | ---: |
| $A,C,D$ | 3 | 0 |
| $A,B,C,D$ | 1 | 3 |

처음에 공부량과 아무 관계도 없을 것 같았던 시험지 종류 $B$를 기록한 덕분에, 심지어 $B$와 직접 연결되지도 않은 $C-D$의 방향까지 결정할 수 있었다. 첫 글에서 세 가지 Factorization을 나열하고 끝났던 예시에 변수 하나를 추가한 결과다.

물론 일반적으로 변수를 관측하지 않으면 Causal Sufficiency부터 다시 확인해야 한다. 이 예제에서 $B$는 $C$에만 직접 들어가며 남은 두 변수의 숨은 공통 원인이 되지 않는다. 관측하지 않은 공통 원인을 허용하는 문제는 첫 글의 Constraint-Based 분류에서 PC와 함께 소개했던 FCI와 연결된다.

## What Can We Identify from Observational Data?

### Identifiability and Estimation

처음의 Oracle을 없애고 실제 데이터가 주어졌다고 하자. 이제 검정 결과 하나가 틀리면 어떤 일이 생길까? 공부량과 시험지가 모집단에서는 독립인데 표본에서 종속이라고 판단했다면 $A-B$를 처음에 지우지 못한다. 끝까지 이 간선이 남는다면 $A-C-B$는 더 이상 Unshielded Triple이 아니므로 앞서 사용한 방향 결정 규칙도 적용할 수 없다.

이 현상은 처음부터 세 변수만 관측한 경우와 구분할 필요가 있다.

- 네 변수에 대한 유한 표본에서 독립성 검정이 틀렸다면 추정한 그래프가 목표 CPDAG와 다를 수 있다. 올바른 검정과 적절한 조건하에서 표본 크기가 증가하면 이 오차를 줄일 수 있다.
- 세 변수의 독립성 정보를 정확히 아는데도 세 DAG가 남았다면 Oracle의 답을 몇 번 더 확인해도 후보가 줄어들지 않는다. 어떤 방향을 식별할 수 있는가에 관한 문제다.

이 지점에서 첫 글의 *Statistical Theory*가 등장한다. 참인 CPDAG를 일관되게 추정할 수 있는가, 주어진 정확도를 얻으려면 표본이 얼마나 필요한가, 가정이 조금 어긋나면 결과가 얼마나 달라지는가가 각각 Consistency, Sample Complexity, Robustness와 관련된다. 앞에서 $t=1$과 $t=0.999$를 구분해 본 이유도 여기에 있다. 앞의 모형에서 $A$와 $D$는 두 경로의 효과가 정확히 상쇄될 때에만 독립이다. 표본에서는 거의 상쇄된 경우도 독립처럼 보일 수 있다.

### Observational Equivalence in Gaussian Models

지금까지 PC에게 준 정보는 조건부 독립성뿐이었다. 그렇다면 처음부터 결합분포의 숫자까지 모두 사용한다면 어떨까? 변수를 두 개만 남겨서 생각해 보자. $b\ne0$, $\tau^2>0$이라고 하고

$$
X\sim N(0,1),\quad Y:=bX+\epsilon,\quad
\epsilon\sim N(0,\tau^2),\quad X\perp\!\!\!\perp\epsilon
$$

이라고 하자. $v=b^2+\tau^2$로 놓으면 $\operatorname{Var}(Y)=v$, $\operatorname{Cov}(X,Y)=b$이다. 두 변수는 독립인 정규변수들의 선형결합이므로 다음 결합분포를 갖는다.

$$
\begin{pmatrix}X\\Y\end{pmatrix}
\sim N_2\left(
\begin{pmatrix}0\\0\end{pmatrix},
\begin{pmatrix}1&b\\b&v\end{pmatrix}\right).
$$

반대 방향인 $Y\to X$로 동일한 분포를 만들어 보자. $X$를 $Y$에 선형회귀하면 모집단 회귀계수가 $\operatorname{Cov}(X,Y)/\operatorname{Var}(Y)=b/v$이다. 잔차를 $\eta=X-(b/v)Y$라고 놓으면

$$
\begin{aligned}
\operatorname{Cov}(\eta,Y)&=b-\frac bv v=0,\\
\operatorname{Var}(\eta)
&=1-\frac{2b^2}{v}+\frac{b^2}{v}
=\frac{\tau^2}{v}.
\end{aligned}
$$

여기까지 무상관이라는 결과는 선형회귀계수를 그렇게 골랐기 때문에 얻어졌다. 다음 단계에서 Gaussian이라는 가정이 사용된다. $(\eta,Y)$도 결합정규분포를 따르므로 공분산이 0이면 독립이다. 따라서 다음과 같은 역방향 구조방정식 모형을 구성할 수 있다.

$$
\begin{aligned}
Y&\sim N(0,v),\\
X&:=\frac bv Y+\eta,\\
\eta&\sim N\left(0,\frac{\tau^2}{v}\right),\qquad
\eta\perp\!\!\!\perp Y.
\end{aligned}
$$

이 모형에서도 $\operatorname{Var}(X)=b^2/v+\tau^2/v=1$이고 $\operatorname{Cov}(X,Y)=b$이다. 두 모형의 평균벡터와 공분산행렬이 완전히 같고 둘 다 결합정규분포이므로 **관측 가능한 결합분포 자체가 같다.** 이 경우에는 Oracle에게 주지 않았던 분포의 나머지 정보까지 전부 사용해도 두 방향을 구분할 수 없다.

여기에서 첫 글의 *Inference*로 잠시 넘어가면 두 모형의 차이가 보인다. 각각을 실제 구조방정식으로 받아들이고 $X$의 값을 $x$로 고정하는 개입을 생각하자.

| 모형 | $\mathbb E[Y\mid X=x]$ | $\mathbb E[Y\mid\operatorname{do}(X=x)]$ |
| --- | --- | --- |
| $X\to Y$ | $bx$ | $bx$ |
| $Y\to X$ | $bx$ | $0$ |

첫 번째 모형에서 $X$를 고정하면 $Y=bx+\epsilon$이 된다. 두 번째 모형에서 바뀌는 식은 $X:=(b/v)Y+\eta$뿐이다. $Y$의 분포는 여전히 $N(0,v)$이다. 완전히 같은 관측분포로부터 출발했는데도 개입에 대한 두 답은 달라진다. 확률적 그래프의 방향과 인과적 방향을 구분한 이유를 이 예제에서 확인할 수 있다.

### Beyond Markov Equivalence

두 글의 출발점에서 공부한 문제를 다시 정리해 보자.

| 우리가 가진 것 | 궁금한 것 | 사용한 성질 |
| --- | --- | --- |
| DAG $G$ | 어떤 독립성이 반드시 성립하는가? | Factorization, Markov Property |
| 관측분포의 독립성 $\mathcal I(P)$ | 그래프의 분리 관계는 무엇인가? | Markov Property와 Faithfulness |
| 그래프의 분리 관계 $\mathcal I(G)$ | 어떤 DAG들이 가능한가? | Markov Equivalence Theorem |
| 조건부 독립성을 판정하는 방법 | 동치류를 어떻게 찾아 표현하는가? | PC Algorithm, CPDAG |
| 같은 관측분포를 만드는 여러 SCM | 개입 후에도 같은 답을 주는가? | 각 SCM에서 바뀌는 식 확인 |

마지막으로 역방향 모형을 구하는 과정에서 딱 한 줄만 다시 보자.

$$
\operatorname{Cov}(\eta,Y)=0
\quad\Longrightarrow\quad \eta\perp\!\!\!\perp Y.
$$

이 줄에서 두 변수가 결합정규분포를 따른다는 사실을 사용했다. 그렇다면 정방향 모형의 오차들이 독립이면서 Gaussian이 아니라고 가정하면 어떻게 될까? 반대 방향으로 회귀한 잔차와 설명변수의 공분산은 여전히 0일 것이다. 이때도 둘이 독립이라고 할 수 있을까?

이 질문에서 첫 글의 *Causal Discovery* 아래 나란히 있던 두 접근법이 만난다. PC에서는 변수들 사이의 조건부 독립성을 이용했다. *Functional Models*에 속하는 LiNGAM에서는 선형 구조방정식과 비가우스 독립 오차를 가정하고, 방향을 바꾸었을 때 오차의 독립성이 어떻게 달라지는지를 이용한다.

---

이 글은 2026년 다변량자료분석 및 실습(Multivariate Data Analysis and Lab) 강의에서 공부한 내용을 바탕으로 작성했다. Covered Edge를 이용한 변환은 [Chickering (1995), *A Transformational Characterization of Equivalent Bayesian Network Structures*](https://maxchickering.com/publications/uai95.pdf)를 참고했다.

