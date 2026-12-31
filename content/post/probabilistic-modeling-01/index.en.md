---
title: "From Graphs to Distributions"
short: "From G to D"
date: "2026-12-31"
genre: study
tags: ["Graphical Model", "Probabilistic Modeling", "Graph Theory", "Independence Theory", "Probability Model"]
series: [Probabilistic Modeling]
description: "Why does observing a test score make one detail redundant and another useful? We follow the same four variables through DAGs, Markov blankets, and moralization."
coverAlt: "A diagonal slice of golden beads through a cube of teal beads"
draft: false
toc: true
typora-copy-images-to: ./images
---


# Conditional Independence in Graphical Models

In [Graphical Models at a Glance](../graphical-model-01/index.en.md), we looked at how long a student studied, what score they earned on an exam, and whether they passed. Suppose that once we know the score, knowing how long the student studied tells us nothing more about whether they passed. When we factored the joint distribution of the three variables, that assumption let us drop study time from one of the conditioning sets.

Now imagine that we prepare two versions of the exam and hand them out at random. We’d like to know whether a particular student studied a lot. Someone tells us that the student got the easier version. How much does that help? The student finished studying before drawing an exam paper, so I’d expect it to tell us very little.

What if we **already knew that the student scored well**? Among high scorers, would we give the same odds of having studied a lot to a student who took the hard exam and one who took the easy exam?

In the first question, knowing the score made a piece of information redundant. In the second, knowing the score seems to make a previously unhelpful piece of information useful. We can see both effects in a single graph.

## Probabilistic Modeling

In the opening post, I divided research on graphical models into *modeling*, *learning*, *inference*, and *statistical theory*. Here we’ll focus on **probabilistic modeling**, one of the two branches of *modeling*. Let’s return to the three subjects that sat side by side under that heading.

| Subject | Question we’ll ask |
| --- | --- |
| Graph theory | Which nodes are connected? When does a path between them close? |
| Independence theory | How does a blocked path relate to conditional independence between random variables? |
| Probability models | How do we construct a joint distribution that satisfies the independences a graph requires? |

We’ll need all three even to describe a Bayesian network. Its directed acyclic graph belongs to the first subject, the Markov property to the second, and the Bayesian network itself to the third. As we go, it helps to keep track of which object we’re making a statement about.

### Random Variables and Graphs

Write $P=\mathcal L(X)$ for the joint distribution of a random vector $X=(X_1,\ldots,X_p)$. Here $\mathcal L$ denotes the law of a random variable. Assign one node to each random variable to form a graph $G=(V,E)$, where $V=\{1,\ldots,p\}$ is the set of nodes and $E$ is the set of edges.

For a subset $S\subseteq V$, write $X_S=(X_j)_{j\in S}$. For example, if $S=\{1,3\}$, then $X_S=(X_1,X_3)$ and $x_S=(x_1,x_3)$ is a particular realization. In examples, I’ll use a node’s name, say $A$, for its random variable as well, to save us from writing $X_A$ every time.

![Study time A and exam version B point to score C, which points to the final outcome D.](./images/exam-dag-en.svg)

Here are the four nodes in our exam example.

| Variable | What it records | What a value of 1 means |
| --- | --- | --- |
| $A$ | Study time | The student studied a lot. |
| $B$ | Randomly assigned exam version | The student got the easier version. |
| $C$ | Score bracket | The student scored well. |
| $D$ | Final outcome | The student passed. |

To keep the arithmetic simple, we’ll use two score brackets. Imagine a selection process in which the chance of passing depends on the bracket. Within a bracket, study time and exam version tell us nothing more about the chance of passing.

In $A\to C$, we call $A$ a *parent* of $C$ and $C$ a *child* of $A$. Starting at a node, follow one or more arrows forward to reach its *descendants*. Follow them backward to reach its *ancestors*. For example,

$$
\begin{aligned}
\operatorname{pa}(C)&=\{A,B\},& \operatorname{ch}(C)&=\{D\},\\
\operatorname{pa}(D)&=\{C\},& \operatorname{de}(A)&=\{C,D\}.
\end{aligned}
$$

Two nodes joined by an edge are *adjacent*. To trace a **path**, we move between adjacent nodes regardless of which way the arrows point. The sequence $A,C,B$ is a path. If all the arrows point in the direction we travel, we have a *directed path*, as in $A,C,D$.

A ***directed acyclic graph (DAG)*** is a directed graph in which we can never get back to our starting node by following arrows forward. Have we said anything about probabilities or causation yet? So far, we’ve done only graph theory.

### Conditional Independence

We’ll need a little probability notation as well. I’ll use $p$ for either a probability mass function (pmf) or a probability density function (pdf). To eliminate $B$ from $p(a,b,c)$, we sum over $b$ in the discrete case or integrate in the continuous case. We can use the resulting marginal distribution to calculate a conditional distribution. For discrete variables,

$$
p(a,c)=\sum_b p(a,b,c),\qquad p(a\mid c)=\frac{p(a,c)}{p(c)}.
$$

Whenever we write conditional probabilities as ratios, we assume the denominator is positive. In the continuous case, equalities between conditional distributions hold almost everywhere with respect to the relevant distribution.

> [!Definition] Conditional Independence
> We say that $A$ and $B$ are conditionally independent given $C$ if their joint distribution given $C$ factors into the product of their individual conditional distributions.
>
> $$
> A\perp\!\!\!\perp B\mid C
> \quad\Longleftrightarrow\quad
> p(a,b\mid c)=p(a\mid c)p(b\mid c).
> $$

Divide both sides of the equality on the right by $p(b\mid c)$. We get $p(a\mid b,c)=p(a\mid c)$. Dividing by $p(a\mid c)$ instead gives $p(b\mid a,c)=p(b\mid c)$. So when we ask whether an extra observation tells us anything, we’re asking whether it changes the conditional distribution. Equality of the means alone wouldn’t settle the question.

We can now distinguish two questions. If $A\perp\!\!\!\perp B$, does it follow that $A\perp\!\!\!\perp B\mid C$? Conversely, if $A\perp\!\!\!\perp D\mid C$, can we conclude that $A\perp\!\!\!\perp D$? Neither implication holds in general. Let’s see how both can fail in our graph.

## Directed Graphical Models

### DAG Factorization

The chain rule of probability always gives us

$$
p(a,b,c,d)=p(a)p(b\mid a)p(c\mid a,b)p(d\mid a,b,c).
$$

We assigned exam versions at random and assumed that students in the same score bracket have the same chance of passing. We can therefore simplify two factors.

$$
\begin{aligned}
p(b\mid a)&=p(b),\\
p(d\mid a,b,c)&=p(d\mid c).
\end{aligned}
$$

Substituting these equalities gives

$$
\boxed{p(a,b,c,d)=p(a)p(b)p(c\mid a,b)p(d\mid c)}
$$

Compare the factors with the drawing. The variables that remain to the right of each conditioning bar are exactly the parents of that node. For instance, $D$ has three ancestors, yet we condition only on its one parent, $C$.

> [!Definition] DAG Factorization
> We say that the joint distribution $P$ factorizes according to a DAG $G$ if we can write
>
> $$
> p(\mathbf x)=\prod_{j=1}^p p(x_j\mid x_{\operatorname{pa}_G(j)}).
> $$
>
> For a node with no parents, the corresponding factor is its marginal distribution $p(x_j)$. A Bayesian network specifies a joint distribution through a DAG and these local conditional distributions.

If I can draw a graph and multiply together the corresponding conditional distributions, why would I ever need to check whether a distribution factorizes according to a graph? It depends on what I have to begin with.

**1. Start with a joint distribution.** Suppose we know $p(a,c,d)$ and want to represent it by $A\to C\to D$. We have to check whether we can drop $a$ from the last factor $p(d\mid a,c)$ in the chain rule. If $A\perp\!\!\!\perp D\mid C$ fails in the actual distribution, this DAG can’t represent it. For example, if the selection committee awards extra credit for study time, we might consider adding $A\to D$.

**2. Start with a DAG.** Now suppose we don’t know $p(a,c,d)$. We draw $A\to C\to D$ and specify $p(a)$, $p(c\mid a)$, and $p(d\mid c)$ separately. We’re constructing a new joint distribution by multiplying three functions. The question now is *can we choose each of them freely and still get a product that integrates to one?*

### Topological Ordering and Normalization

Every DAG admits an ordering of its nodes in which each parent precedes all its children. This is a ***topological ordering***. Both $(A,B,C,D)$ and $(B,A,C,D)$ work for the exam graph.

Why must such an ordering exist? Suppose every node in a finite DAG had a parent. We could start anywhere and keep walking backward to a parent. Eventually we’d revisit a node, giving us a directed cycle. So there must be a node with no parents. Place it first and remove it. The remaining graph is still a DAG, so we can repeat the argument.

> [!Theorem] A product of local conditional distributions
> In a finite DAG, specify a valid conditional distribution for each node given its parents. Their product is a joint distribution and requires no additional normalizing constant.

> [!Proof]
> All the factors are nonnegative, so it suffices to show that the product sums or integrates to one. In our example, sum in reverse topological order.
>
> $$
> \begin{aligned}
> &\sum_{a,b,c}p(a)p(b)p(c\mid a,b)
> \underbrace{\sum_d p(d\mid c)}_{1}\\
> &=\sum_{a,b}p(a)p(b)
> \underbrace{\sum_c p(c\mid a,b)}_{1}\\
> &=\sum_a p(a)\sum_b p(b)=1.
> \end{aligned}
> $$
>
> For a general topological ordering $(v_1,\ldots,v_p)$, the last node $v_p$ has no children. Its own conditional distribution is the only factor in which $x_{v_p}$ appears. Integrating over that variable eliminates the factor and leaves the product for the DAG with $v_p$ removed. Repeat from $v_{p-1}$ down to $v_1$ and we’re left with one.

What would make it awkward to start with the parents? The variable $a$ appears in both $p(a)$ and $p(c\mid a,b)$. We can’t integrate $p(a)$ in isolation. That’s why it’s convenient to **start with the parents when sampling and with the children when checking the total mass**.

None of this requires a causal interpretation of the arrows. We may even be able to factor the same distribution in a different order. Asking which causal mechanisms actually generate the data takes us to *causal modeling*, the other branch of modeling in the opening post.


### Chain, Fork, and Collider

With four variables we could write down the joint distribution and sum out the variables we didn’t need. Would we want to do that every time we checked an independence statement among a hundred variables? This is one reason we introduced graphs as mathematical objects. We can turn a probability calculation into a question about paths.

![In the three paths, M is an intermediate node in a chain, a common parent in a fork, and a common child in a collider.](./images/three-paths-en.svg)

Consider three consecutive nodes $X,M,Y$ on a path. Look at the orientations of the two edges incident to the middle node $M$.

**Chain.** For $X\to M\to Y$, we have $p(x,m,y)=p(x)p(m\mid x)p(y\mid m)$. Once we know $m$, learning $x$ doesn’t change the conditional distribution of $Y$. Reversing both arrows gives the same independence, $X\perp\!\!\!\perp Y\mid M$.

**Fork.** For $X\leftarrow M\to Y$, we have $p(x,m,y)=p(m)p(x\mid m)p(y\mid m)$. Divide both sides by $p(m)$ and we have the definition of conditional independence. As with the chain, conditioning on $M$ blocks this path.

**Collider.** For $X\to M\leftarrow Y$, we have $p(x,m,y)=p(x)p(y)p(m\mid x,y)$. This time, sum over $m$.

$$
p(x,y)=p(x)p(y)\sum_m p(m\mid x,y)=p(x)p(y).
$$

The variables are independent before we condition on anything. Fixing $M=m$ gives

$$
p(x,y\mid m)=\frac{p(x)p(y)p(m\mid x,y)}{p(m)}
$$

The factor containing both $x$ and $y$ is still there. Let’s calculate the dependence it can induce.

### Explaining Away

Back to the exam. Let $A$ and $B$ be independent, each with a $\operatorname{Bernoulli}(1/2)$ distribution. Suppose the probabilities of a high score are as follows.

| Studied a lot, $A$ | Easy exam, $B$ | $P(C=1\mid A,B)$ |
| :---: | :---: | ---: |
| 0 | 0 | 0.1 |
| 0 | 1 | 0.7 |
| 1 | 0 | 0.7 |
| 1 | 1 | 0.9 |

We haven’t observed $D$, so $\sum_d p(d\mid c)=1$ and we need only the first three variables. Each of the four rows has prior probability $1/4$. Among high scorers, the relative sizes of the four groups are therefore $1,7,7,9$.

> [!Example] A group of 24 high scorers
> Imagine 24 high scorers in exactly those proportions. Of the 24, $7+9=16$ studied a lot. Now suppose we learn that our student got the easier version. Our comparison group shrinks to the $7+9=16$ who took that version, and only 9 of them studied a lot.
>
> $$
> \begin{aligned}
> P(A=1\mid C=1)&=\frac{16}{24}=\frac23,\\
> P(A=1\mid B=1,C=1)&=\frac9{16}.
> \end{aligned}
> $$

Before we learned the score, $P(A=1)$ and $P(A=1\mid B=1)$ were both $1/2$. Among high scorers, learning that the exam was easy lowers the probability of having studied a lot from about $66.7\%$ to $56.3\%$. We’ve learned of a second possible explanation for the high score. This effect is called ***explaining away***. It’s one reason to ask how a dependence arose before interpreting it in a group selected on a collider.

What if someone tells us only that the student passed? We never observed $C$ directly. Are $A$ and $B$ independent again? Suppose high scorers pass with probability $0.8$ and everyone else with probability $0.2$. Then

$$
\begin{aligned}
P(D=1\mid a,b)
&=\sum_c P(D=1\mid c)p(c\mid a,b)\\
&=0.2+0.6\,P(C=1\mid a,b).
\end{aligned}
$$

Among students who passed, the four groups have relative sizes $26,62,62,74$. Compare the share who studied a lot among all who passed with the share among those who passed the easier version.

$$
\begin{aligned}
P(A=1\mid D=1)&=\frac{136}{224}=\frac{17}{28},\\
P(A=1\mid B=1,D=1)&=\frac{74}{136}=\frac{37}{68}.
\end{aligned}
$$

The probabilities differ again. Observing $D$, a descendant of $C$, was enough to induce dependence between $A$ and $B$.

### Active Path and d-Separation

We can extend the rules we found for three nodes to paths of any length. An interior node is a *collider* on a path when the two arrowheads on that path meet at the node. Every other interior node is a *non-collider*.

In the first diagram, $C$ is a non-collider on $A\to C\to D$ and a collider on $A\to C\leftarrow B$. **Whether a node is a collider depends on which path we’re looking at.** That’s why observing $C$ blocks the path between study time and the final outcome and opens the one between study time and exam version.

> [!Definition] Active Path
> Given a conditioning set $S$ that excludes both endpoints, a path $\pi$ is active if it meets both of the following conditions.
>
> 1. Every non-collider $j$ on $\pi$ satisfies $j\notin S$.
> 2. Every collider $j$ on $\pi$ satisfies $(\{j\}\cup\operatorname{de}(j))\cap S\ne\varnothing$.
>
> If either condition fails, the path is blocked.

Consider the path $A\to B\to C\leftarrow D$ with one extra edge $C\to E$. For this path to be open, we need $B\notin S$ and at least one of $C,E$ in $S$. Observing $E$ alone opens it. Observing both $B$ and $E$ closes it again. Even a node off the path can affect the answer.

> [!Definition] d-Separation
> For three pairwise disjoint sets of nodes $U,W,S$ in a DAG $G$, write $U\perp_G^d W\mid S$ if $S$ blocks **every path** from $U$ to $W$. If at least one path remains open, the sets are d-connected given $S$.

Notice that no random variables appear in $U\perp_G^d W\mid S$. A graph and three sets of nodes are enough to decide whether it’s true. What lets us conclude that $X_U\perp\!\!\!\perp X_W\mid X_S$, a statement about a probability distribution? That step takes us to the Markov property.

### Directed Markov Properties

Once we know the parents of a node, can we ignore everything else? Suppose we know both parents of $C$, the student’s study time and exam version. Learning that the student passed could still change the probability we assign to a high score. The final outcome is a descendant of $C$. We need to be precise about which variables we can ignore once we know the parents.

> [!Definition] Directed Local Markov Property
> Let $\operatorname{nd}(i)=V\setminus(\{i\}\cup\operatorname{de}(i))$ be the set of non-descendants of $i$, excluding $i$ itself. The local Markov property requires the following for every $i$.
>
> $$
> X_i\perp\!\!\!\perp X_{\operatorname{nd}(i)\setminus\operatorname{pa}(i)}
> \mid X_{\operatorname{pa}(i)}.
> $$

For instance, $D$ has non-descendants $\{A,B,C\}$ and parent set $\{C\}$, so $D\perp\!\!\!\perp(A,B)\mid C$. The word *local* tells us we’re looking at one node at a time.

> [!Definition] Directed Global Markov Property
> For all pairwise disjoint sets $U,W,S$, d-separation in the graph implies the corresponding conditional independence in the distribution.
>
> $$
> U\perp_G^d W\mid S
> \quad\Longrightarrow\quad X_U\perp\!\!\!\perp X_W\mid X_S.
> $$

> [!Theorem] Equivalence of Markov Properties for DAGs
> For a given DAG $G$ and distribution $P$, the following three conditions are equivalent.
>
> $$
> \begin{aligned}
> &\text{DAG Factorization}\\
> \iff{}&\text{Local Markov Property}\\
> \iff{}&\text{Global Markov Property}.
> \end{aligned}
> $$

Let’s see how to get from each condition to the next.

**Global to local.** Take a path from node $i$ to a non-descendant $j$ that isn’t a parent. If the path starts through a parent of $i$, that parent is a non-collider we’ve conditioned on, so the path is blocked. What if we start through a child? We can’t follow arrows forward all the way to a non-descendant. The first time the arrowheads meet, we encounter a collider that’s a descendant of $i$. Neither that node nor any of its descendants can be a parent of $i$, since that would create a cycle. This path is blocked as well. We can now apply the global Markov property.

**Local to factorization.** Fix a topological ordering $(v_1,\ldots,v_p)$ and apply the chain rule. Every node before $v_k$ is a non-descendant of $v_k$, and all its parents occur among those earlier nodes. By the local Markov property,

$$
p(x_{v_k}\mid x_{v_1},\ldots,x_{v_{k-1}})
=p(x_{v_k}\mid x_{\operatorname{pa}(v_k)})
$$

Substituting this equality into every factor gives the DAG factorization.

**Factorization to global.** This direction establishes the *soundness* of d-separation. The main idea is to keep only the ancestors relevant to our question and join variables that occur in the same factor by undirected edges. To see why that works, we’ll first study undirected graphs. I’ll come back to this part of the proof toward the end.


## Undirected Graphical Models

### What If We Remove the Arrows?

Drop the arrowheads from $A\to C\to D$ and we get $A-C-D$. Removing $C$ disconnects $A$ from $D$. That seems like another way to express their conditional independence given $C$.

In an undirected graph $H$, we say that $S$ *separates* $U$ and $W$ if removing the nodes in $S$ and their incident edges leaves no path between $U$ and $W$. We write $U\perp_H W\mid S$. We don’t have to check for colliders.

Could we simply drop the arrowheads from a DAG and apply this rule?

![Dropping the arrowheads preserves separation in the chain but changes it in the collider.](./images/drop-arrows-en.svg)

The second row is where we run into trouble. In $A\to C\leftarrow B$, the nodes $A,B$ are d-separated with no conditioning. Once we drop the arrowheads, we have $A-C-B$, where conditioning on $C$ separates the endpoints. The distribution that gave us $2/3$ and $9/16$ violates the conditional independence this undirected graph requires.

Let’s now build a probability model directly on an undirected graph. This is the ***Markov random field (MRF)*** we saw under *probability models* in the opening post.

### Clique and Potential

An undirected graph has no parents. How should we group variables when we factor a joint distribution?

![A triangle on A, B, and C shares node C with the edge joining C to D.](./images/cliques-en.svg)

A set of nodes is a ***clique*** if every pair in the set is adjacent. A ***maximal clique*** is a clique that no larger clique contains. In the figure, $\{A,B\}$ is a clique, but we can add $C$ to it. We can’t add either $A$ or $B$ to $\{C,D\}$. The set of maximal cliques is therefore

$$
\mathcal C(H)=\big\{\{A,B,C\},\{C,D\}\big\}.
$$

Even $\{C,D\}$, with just two nodes, is maximal. The word *maximal* means we can’t extend the clique any further.

For each maximal clique $K$, define a nonnegative function $\psi_K(x_K)$ of the variables in that clique. This ***potential*** assigns a relative weight to each combination of values.

> [!Definition] Clique Factorization
> Write $\tilde p$ for the product of the potentials and $Z$ for its sum or integral over all possible configurations. For discrete variables,
>
> $$
> \tilde p(x)=\prod_{K\in\mathcal C(H)}\psi_K(x_K),\qquad
> Z=\sum_x\tilde p(x).
> $$
>
> If $0<Z<\infty$, we can define the joint distribution by $p(x)=Z^{-1}\tilde p(x)$. We call $\tilde p$ the unnormalized joint kernel and $Z$ the normalizing constant or partition function.

For four binary variables, let $\psi_{ABC}$ assign weight 5 when all three values agree and 1 otherwise. Let $\psi_{CD}$ assign weight 3 when the two values agree and 1 otherwise. The four values of $\psi_{CD}$ sum to 8. A potential needn’t be a probability distribution.

We can avoid listing all sixteen configurations by fixing $c$. Summing the first potential over $a,b$ gives $5+1+1+1=8$. Summing the second over $d$ gives $3+1=4$. Hence

$$
\begin{aligned}
Z&=\sum_c\left(\sum_{a,b}\psi_{ABC}(a,b,c)\right)
\left(\sum_d\psi_{CD}(c,d)\right)\\
&=2\times8\times4=64.
\end{aligned}
$$

For instance, $p(1,1,1,1)=15/64$. We could turn one large sum into a product of smaller sums because each factor depends on only a subset of the variables. Finding efficient ways to carry out calculations like this in a specified model takes us into *probabilistic inference*, under *inference* in the opening post.

### Undirected Markov Properties

Now condition on $C=c$ in this distribution. We’ve fixed the one variable the two potentials share.

$$
p(a,b,d\mid c)=
\frac{\psi_{ABC}(a,b,c)}{\sum_{a',b'}\psi_{ABC}(a',b',c)}
\frac{\psi_{CD}(c,d)}{\sum_{d'}\psi_{CD}(c,d')}.
$$

The first fraction is $p(a,b\mid c)$ and the second is $p(d\mid c)$. It follows that $(A,B)\perp\!\!\!\perp D\mid C$. We can see the same separation in the graph. Removing $C$ puts $\{A,B\}$ and $\{D\}$ in different connected components.

There are three ways to generalize this observation. Let $N(i)$ denote the set of neighbors of $i$.

- **Pairwise Markov property.** Nonadjacent nodes are conditionally independent given all the remaining nodes. If $i,j$ are nonadjacent, $X_i\perp\!\!\!\perp X_j\mid X_{V\setminus\{i,j\}}$.
- **Local Markov property.** Given its neighbors, a node is independent of the remaining nodes. In symbols, $X_i\perp\!\!\!\perp X_{V\setminus(\{i\}\cup N(i))}\mid X_{N(i)}$.
- **Global Markov property.** If $U\perp_H W\mid S$, then $X_U\perp\!\!\!\perp X_W\mid X_S$.

In general, the implications run in the following direction.

$$
\begin{aligned}
&\text{Clique Factorization}\\
\implies{}&\text{Global Markov Property}\\
\implies{}&\text{Local Markov Property}\\
\implies{}&\text{Pairwise Markov Property}.
\end{aligned}
$$

To see the first implication, delete $S$ from the graph. Two nodes in different connected components can’t have belonged to the same clique. If they had, they’d still share an edge. Once we fix $x_S$, each factor depends on variables in at most one remaining component. Group the factors by component and normalize each group separately, as we did above. The conditional distribution factors across components.

The other two implications follow as well. Removing all the neighbors of a node isolates it, giving us the local property from the global one. For the final step, pick nonadjacent nodes $i,j$. Once we know the neighbors of $i$, learning **all** the remaining variables leaves the distribution of $X_i$ unchanged. So does learning all of them except $X_j$. Comparing the two gives the pairwise property.

### Hammersley–Clifford Theorem

We now have two ways to define a probability model for a graph.

1. Collect all distributions satisfying the conditional independences the graph requires. Call this set $\mathcal M(H)$.
2. Collect all distributions that factor into clique potentials. Call this set $\mathcal F(H)$.

We’ve just shown that $\mathcal F(H)\subseteq\mathcal M(H)$. Can we always work backward from the conditional independences to a set of potentials?

> [!Theorem] Hammersley–Clifford
> Consider distributions with strictly positive joint mass functions or densities on the entire product space $\mathcal X=\prod_i\mathcal X_i$. For an undirected graph $H$, clique factorization and the global, local, and pairwise Markov properties are all equivalent. Adding a $+$ to indicate the restriction to positive distributions, we have $\mathcal F_+(H)=\mathcal M_+(H)$.

Let’s check the reverse direction directly in the chain $A-C-D$. If we know that $A\perp\!\!\!\perp D\mid C$, we can write

$$
p(a,c,d)=\underbrace{p(a,c)}_{\psi_{AC}(a,c)}
\underbrace{p(d\mid c)}_{\psi_{CD}(c,d)}
$$

Here $Z=1$. Simply multiplying the two clique marginals would count $p(c)$ twice. That’s why we used $p(d\mid c)$ as the second factor.

Where does positivity matter? Take three nodes with no edges and let $X=Y=Z$ be the outcome of a single fair coin toss. Given any one variable, the other two are fixed. All the pairwise conditions hold, including $X\perp\!\!\!\perp Y\mid Z$. Yet $X$ and $Y$ are marginally dependent. The global Markov property for the empty graph fails. Only two of the eight possible configurations have positive mass.

A distribution with zeros may still factor, as the chain example illustrates. What we lose without positivity is the general guarantee that we can use all four conditions interchangeably.


## Constructing a Valid Joint Distribution

So far we’ve usually started with a distribution $P$ and asked which graphs it factors over. Let’s return to our second starting point. For a DAG we specified a conditional distribution for each node given its parents. For an undirected graph, could we specify a conditional distribution for each node given its neighbors?

### Full Conditionals and Compatibility

Write $X_{-i}$ for all the variables other than $X_i$. We call $p(x_i\mid x_{-i})$ a ***full conditional distribution***. In $A-C-D$, for instance, the full conditional of $C$ is $p(c\mid a,d)$. Compare this with the $p(c\mid a)$ we specified to build $A\to C\to D$.

If we already have potentials for an undirected graph, we need only collect the factors containing $x_i$.

$$
p(x_i\mid x_{-i})\propto
\prod_{K\in\mathcal C(H):\,i\in K}\psi_K(x_K).
$$

The proportionality is with respect to $x_i$, holding $x_{-i}$ fixed. The global constant $Z$ and the potentials for cliques that exclude $i$ all cancel between the numerator and denominator. This also tells us why no variables outside the neighborhood of $i$ can appear alongside $x_i$ in this expression.

Now work backward. Suppose we start by specifying the two full conditionals $p(x\mid y)$ and $p(y\mid x)$. Can we multiply them to get $p(x,y)$? Recall that one of the two factors in the chain rule would have to be a marginal. There’s an even more basic question. Does any joint distribution give rise to both conditionals?

> [!Definition] Compatibility
> A set of full conditionals is ***compatible*** if there exists a single joint probability distribution whose full conditionals agree with all of them.

For the positive densities and mass functions we’ll consider, we can check compatibility in two steps. First, can we derive all the conditionals from a common joint kernel? Second, does that kernel have finite, positive total mass? The latter question is one of *normalizability*. Either step can fail.

### Gaussian Model

Each of the following is a valid normal distribution for any real values of $a,b$.

$$
X\mid Y=y\sim N(ay,1),\qquad
Y\mid X=x\sim N(bx,1).
$$

If a common joint density exists, then $p(x,y)=p(x\mid y)p_Y(y)=p(y\mid x)p_X(x)$. Take logs, collecting terms that don’t depend on $x$ into $f(y)$ and those that don’t depend on $y$ into $g(x)$.

$$
\begin{aligned}
\log p(x,y)&=-\tfrac12 x^2+axy+f(y)\\
&=-\tfrac12 y^2+bxy+g(x).
\end{aligned}
$$

No choice of a function of $x$ alone and a function of $y$ alone can absorb a difference in the coefficient of $xy$. To see why, evaluate the two expressions at distinct values $x_1,x_2$ and subtract. Comparing slopes in $y$ gives $a(x_1-x_2)=b(x_1-x_2)$. We must have $a=b$.

Call their common value $s$. Rearranging determines the joint kernel up to a multiplicative constant.

$$
\tilde p_s(x,y)=
\exp\left[-\frac12(x^2+y^2-2sxy)\right].
$$

Completing the square in $x$ gives $(x-sy)^2+(1-s^2)y^2$. Holding $y$ fixed, we recover the desired distribution $N(sy,1)$ for $X$. Symmetry gives us the other conditional as well. Now integrate over the whole plane.

$$
\begin{aligned}
Z(s)&=\iint\tilde p_s(x,y)\,dx\,dy\\
&=\sqrt{2\pi}\int_{\mathbb R}
\exp\left[-\tfrac12(1-s^2)y^2\right]dy.
\end{aligned}
$$

If $1-s^2>0$, then $Z(s)=2\pi/\sqrt{1-s^2}$. At $s=\pm1$, the integrand in the last integral is identically one. For $|s|>1$, it grows as we move away from the origin. Putting both steps together, we have

$$
\boxed{\text{Compatibility}\iff a=b,\quad |a|<1}
$$

We can read the same condition from a matrix. The matrix of the quadratic form above is

$$
K=\begin{pmatrix}1&-s\\-s&1\end{pmatrix}
$$

Its eigenvalues are $1-s$ and $1+s$. The condition $|s|<1$ says exactly that $K$ is positive definite. In that case $K$ is the *precision matrix*, the inverse of the covariance matrix.

| $(a,b)$ | Each conditional | Common kernel | Joint distribution |
| --- | --- | --- | --- |
| $(1/2,1/2)$ | Valid | Exists | Exists |
| $(1/2,1/5)$ | Valid | None | None |
| $(2,2)$ | Valid | Exists | Kernel can’t be normalized |

In the Gaussian graphical model (GGM), which appeared alongside the MRF in our first diagram on modeling, this condition extends to higher dimensions. With mean zero, $p(x)\propto \exp(-x^\top Kx/2)$ and we need $K\succ0$. Keeping only the terms in $x_i$ and completing the square gives

$$
X_i\mid X_{-i}=x_{-i}
\sim N\left(-\frac{1}{K_{ii}}\sum_{j\ne i}K_{ij}x_j,\ \frac{1}{K_{ii}}\right).
$$

If $K_{ij}=0$, then once we know the remaining variables, learning $x_j$ doesn’t change the conditional distribution of $X_i$. The converse also holds for a nondegenerate Gaussian distribution. This explains why looking for zeros in the precision matrix with the graphical lasso counts as *structure learning* in the opening post.

### Ising Model

Now let $X,Y\in\{-1,+1\}$ and $\tilde p_b(x,y)=e^{bxy}$. A pair of matching values gets weight $e^b$ and a mismatched pair gets weight $e^{-b}$.

$$
Z(b)=2e^b+2e^{-b}=4\cosh b.
$$

However large we make the real number $b$, we’re adding four finite terms. More generally, on a finite state space, finite nonnegative weights with at least one positive entry can always be normalized. The key word is **finite**. What if our random variables are discrete but their state space is infinite?

### Pairwise Poisson Model

Consider the following full conditionals for $X,Y\in\mathbb N_0$.

$$
\begin{aligned}
X\mid Y=y&\sim\operatorname{Pois}(e^{\theta_1+cy}),\\
Y\mid X=x&\sim\operatorname{Pois}(e^{\theta_2+cx}).
\end{aligned}
$$

Increasing $Y$ by one multiplies the conditional mean of $X$ by $e^c$. With $c>0$, it looks as though we could build a model in which a large value of one variable goes along with a large value of the other. Both conditional means are indeed positive and finite for any fixed finite $x,y$.

To find a common kernel, use the ratio of consecutive terms in the Poisson mass function.

$$
\begin{aligned}
\frac{p(x+1,y)}{p(x,y)}
&=\frac{p(x+1\mid y)}{p(x\mid y)}
=\frac{e^{\theta_1+cy}}{x+1},\\
\frac{p(0,y+1)}{p(0,y)}
&=\frac{e^{\theta_2}}{y+1}.
\end{aligned}
$$

Multiply these ratios along a path from $(0,0)$ to $(0,y)$ and then to $(x,y)$. Apart from the constant $p(0,0)$, this determines the joint mass function.

$$
\tilde p(x,y)=
\frac{\exp(\theta_1x+\theta_2y+cxy)}{x!\,y!}.
$$

Fixing $y$ leaves $(e^{\theta_1+cy})^x/x!$ as the part that depends on $x$. Normalizing over $x$ gives the first Poisson conditional. Fixing $x$ gives the second. We still haven’t imposed any restriction on the sign of $c$.

**When $c>0$.** Take just the diagonal terms $u_n$ with $x=y=n$ from the full sum.

$$
u_n=\frac{e^{(\theta_1+\theta_2)n+cn^2}}{(n!)^2},
\qquad
\frac{u_{n+1}}{u_n}=
\frac{e^{\theta_1+\theta_2+c(2n+1)}}{(n+1)^2}.
$$

The ratio tends to infinity. Even the diagonal terms fail to approach zero, so the sum of all the weights diverges.

**When $c\leq0$.** Since $x,y$ are nonnegative, $e^{cxy}\leq1$. Consequently,

$$
\begin{aligned}
0<Z
&\leq\left(\sum_{x=0}^{\infty}\frac{e^{\theta_1 x}}{x!}\right)
\left(\sum_{y=0}^{\infty}\frac{e^{\theta_2 y}}{y!}\right)\\
&=\exp(e^{\theta_1}+e^{\theta_2})<\infty.
\end{aligned}
$$

The two full conditionals are compatible if and only if $c\leq0$. At $c=0$, the joint distribution factors into two independent Poisson distributions. The restriction comes from our choice of log-linear full conditionals. Other models for pairs of counts can accommodate positive associations.

### Directed and Undirected Models

| Model above | State space | Normalizable interactions |
| --- | --- | --- |
| Gaussian | $\mathbb R^2$ | $-1<s<1$ |
| Ising | $\{-1,+1\}^2$ | $b\in\mathbb R$ |
| Pairwise Poisson | $\mathbb N_0^2$ | $c\leq0$ |

When we specified $p(x\mid y)$ in a DAG, were we free to choose $p(y\mid x)$ as well? Drawing $Y\to X$ let us choose $p(y)$ and $p(x\mid y)$. Those two choices already determine $p(y\mid x)$. That’s how the earlier normalization proof fits with the counterexamples we’ve just seen.

| | Bayesian Network | Markov Random Field |
| --- | --- | --- |
| Local factor | Conditional distribution given parents | Clique potential |
| Normalization | Sum in reverse topological order to get one | Check the total weight $Z$ |
| Reading independences | d-Separation | Separation |
| Local Markov property | Given parents, independent of other non-descendants | Given neighbors, independent of all remaining nodes |

That last row suggests a question for DAGs. Can we remove the restriction to non-descendants and find a set that lets us **ignore every other variable** once we know its values?


## Connecting Directed and Undirected Graphs

### Markov Blanket

In our first diagram, suppose we know the final outcome, the score bracket, and the exam version, and want to infer how much the student studied. Keep only the factors involving $a$.

$$
\begin{aligned}
p(a\mid b,c,d)&\propto p(a)p(b)p(c\mid a,b)p(d\mid c)\\
&\propto p(a)p(c\mid a,b).
\end{aligned}
$$

The value of $D$ has dropped out. We’d expect $C$ to remain, since it’s a child of $A$. Why is $B$ still here when it doesn’t even share an edge with $A$? This is the calculation we made when we singled out students who took the easier exam among the high scorers. Once we condition on $C$, its other parent $B$ can tell us something about $A$. Two nodes that share a child, like $A$ and $B$, are sometimes called *spouses*.

> [!Definition] Markov Blanket
> A set $M\subseteq V\setminus\{i\}$ is a Markov blanket of $X_i$ if
>
> $$
> X_i\perp\!\!\!\perp X_{V\setminus(\{i\}\cup M)}\mid X_M.
> $$
>
> Equivalently, $p(x_i\mid x_{-i})=p(x_i\mid x_M)$.

In a DAG, one such set consists of a node’s parents, its children, and the other parents of those children.

$$
\operatorname{mb}_G(i)=
\left(\operatorname{pa}(i)\cup\operatorname{ch}(i)
\cup\bigcup_{j\in\operatorname{ch}(i)}\operatorname{pa}(j)\right)\setminus\{i\}.
$$

> [!Proof]
> Factor the joint distribution according to the DAG and hold $x_{-i}$ fixed. The only factors that can contain $x_i$ are its own conditional distribution and the conditional distributions of its children.
>
> $$
> p(x_i\mid x_{-i})\propto
> p(x_i\mid x_{\operatorname{pa}(i)})
> \prod_{j\in\operatorname{ch}(i)}p(x_j\mid x_{\operatorname{pa}(j)}).
> $$
>
> Normalizing the right-hand side over $x_i$ can’t introduce any variables beyond the parents, children, and spouses.

We’ve shown that this set suffices. Could we drop any of its members? If $p(c\mid a,b)$ happens not to depend on $b$ in a particular distribution, we could leave $B$ out of our example. Under *faithfulness*, which says the independences in the graph and the distribution match exactly, the graphical blanket is minimal. Parents and children share direct edges with the node, so they have to stay. Keeping a shared child in the conditioning set opens the two-edge path to its other parent, so the spouse has to stay too.

### Moral Graph

Compare the full conditional of $A$ with the way we find neighbors in an MRF. In our DAG, $C$ is the only node adjacent to $A$, yet the Markov blanket of $A$ is $\{B,C\}$. What if we connected parents that share a child before dropping the arrowheads?

![Connecting the parents A and B of C and dropping the arrowheads yields a moral graph with two maximal cliques.](./images/moralization-en.svg)

We call this procedure ***moralization***. Join every pair of parents that share a child, then drop all the arrowheads. In the resulting undirected graph $G^m$, the neighbors of $i$ are its parents, children, and spouses in $G$. In symbols,

$$
N_{G^m}(i)=\operatorname{mb}_G(i).
$$

Does that undirected graph look familiar? We used it to introduce cliques. In fact, we can group the factors in the exam distribution as follows.

$$
p(a,b,c,d)=
\underbrace{p(a)p(b)p(c\mid a,b)}_{\psi_{ABC}(a,b,c)}
\underbrace{p(d\mid c)}_{\psi_{CD}(c,d)}.
$$

Connecting the parents put all three variables in $p(c\mid a,b)$ into a single clique. Here $Z=1$. We’ve used the same undirected graph as in our earlier example with weights 5 and 3, even though the potentials are different.

One puzzle remains. We could read $A\perp\!\!\!\perp B$ from the original DAG. In the moral graph, $A$ and $B$ are right next to each other. **Two graphs can represent the same distribution without encoding the same set of independences.**

### Ancestral Set and Induced DAG

When we checked whether $A$ and $B$ were marginally independent, we summed out $D$ and then $C$. The factor $p(c\mid a,b)$ disappeared. Why connect $A$ and $B$ on account of a factor that’s no longer there?

Let’s apply that observation to the graph. For $T\subseteq V$, let $\operatorname{An}_G(T)$ consist of the nodes in $T$ and all their ancestors. Our convention includes $T$ itself. The *induced DAG* $G_L$ on $L\subseteq V$ keeps just the nodes in $L$ and the original edges whose endpoints both lie in $L$.

- If we care only about $A,B$, then $\operatorname{An}_G(\{A,B\})=\{A,B\}$.
- For $A,B,C$, we have $\operatorname{An}_G(\{A,B,C\})=\{A,B,C\}$.
- For $A,B,D$, all four nodes remain because $C$ is an ancestor of $D$.

Moralizing the remaining graph gives a different result in each case.

### d-Separation via Moralization

> [!Theorem] Ancestral Moral Graph Criterion
> Let $L=\operatorname{An}_G(U\cup W\cup S)$. Then
>
> $$
> U\perp_G^d W\mid S
> \quad\Longleftrightarrow\quad
> U\perp_{(G_L)^m} W\mid S.
> $$
>
> The right-hand side uses ordinary separation in an undirected graph.

Here’s how to apply the criterion.

1. Keep the two sets of endpoints, the conditioning set, and all their ancestors.
2. In the remaining DAG, connect parents that share a child and remove the arrowheads.
3. Remove the nodes in $S$ and check whether any path still connects the two sides.

![Ancestral graphs and the remaining connections between A and B with no conditioning, with C observed, and with D observed.](./images/ancestral-en.svg)

In the first row, $C$ disappears before we connect the parents. In the second, $C$ disappears afterward. Either way, $C$ is gone by the end, but only the second row retains the edge $A-B$. In the third row, observing $D$ forces us to keep its ancestor $C$. This is how the undirected construction accounts for conditioning on a collider or its descendant.

We can now finish the proof we set aside when we discussed the directed Markov properties.

> [!Proof] Why DAG factorization implies the global Markov property
> Suppose $U\perp_G^d W\mid S$. Integrate out the nodes outside $L$ in reverse topological order, using $L$ from the theorem above. No node outside $L$ can have a child in $L$. If it did, it would itself be an ancestor and would belong to $L$. Just as in the normalization proof, we eliminate one factor at a time.
>
> $$
> p(x_L)=\prod_{i\in L}p(x_i\mid x_{\operatorname{pa}_G(i)}).
> $$
>
> Each node $i$ and the parents that appear with it in a factor form a clique in $(G_L)^m$. So $p(x_L)$ admits a clique factorization over that undirected graph. By the criterion above, $S$ separates $U$ and $W$ in this graph. Clique factorization implies the undirected global Markov property, giving $X_U\perp\!\!\!\perp X_W\mid X_S$.

Did we need the positivity condition in the Hammersley–Clifford theorem? We only used the implication from clique factorization to independence, so we didn’t.

## What Can a Graph Tell Us?

Back to a question from the opening post. When we draw a DAG, what exactly have we fixed? In the exam example, we could change all four entries in the high-score probability table and use the same factorization. Whatever values we choose, $A\perp\!\!\!\perp B$ and $(A,B)\perp\!\!\!\perp D\mid C$ must still hold.

Writing this in terms of sets gives us a starting point for the next post. Collect the triples $(U,W,S)$ of pairwise disjoint sets of nodes as follows.

$$
\begin{aligned}
\mathcal I(G)&=\{(U,W,S):U\perp_G^d W\mid S\},\\
\mathcal I(P)&=\{(U,W,S):X_U\perp\!\!\!\perp X_W\mid X_S\}.
\end{aligned}
$$

We can obtain the first set from the drawing alone. The second depends on the particular distribution. In this notation, the global Markov property says

$$
\boxed{\mathcal I(G)\subseteq\mathcal I(P)}
$$

We then call $G$ an ***independence map (I-map)*** of $P$.

Consider an extreme case. Choose an ordering and draw an arrow from every earlier node to every later node. This complete DAG requires no nontrivial independences. By the chain rule it represents every distribution, so it’s an I-map of any distribution. A graph that can represent every distribution tells us nothing at all about independence.

That’s how far we’ve come with *modeling*. Now suppose all we have are the students’ records. Set aside our knowledge of the random assignment and erase the arrows we drew at the start. If we had so much data that we knew $\mathcal I(P)$ exactly, **how much of the original graph could we draw again?**

We’ll take up that question in [From Distributions to Graphs](../probabilistic-modeling-02/index.en.md).

---

This post draws on the 2026 lectures for *Multivariate Data Analysis and Lab*.
