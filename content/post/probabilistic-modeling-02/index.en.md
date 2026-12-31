---
title: "From Distributions to Graphs"
short: "From D to G"
date: "2026-12-31"
genre: study
tags: ["Graphical Model", "Probabilistic Modeling", "Graph Theory", "Independence Theory", "Causal Discovery"]
series: [Probabilistic Modeling]
description: "Can we recover a graph from conditional independences? We use the PC algorithm to reconstruct the exam example and see which arrows survive when one variable is missing."
coverAlt: "Gold and teal paths split from one bright point and converge on a single dark point"
draft: false
toc: true
typora-copy-images-to: ./images
---


# Markov Equivalence and Causal Structure Learning

In [the previous post](../probabilistic-modeling-01/index.en.md), we started with a graph of an exam. This time, erase the drawing and keep just the four variables. $A$ records study time, $B$ the exam version, $C$ the score bracket, and $D$ whether the student passed.

Suppose an analysis of the data gives us the following three facts.

$$
\begin{aligned}
A&\perp\!\!\!\perp B,\\
A&\perp\!\!\!\perp D\mid C,\\
B&\perp\!\!\!\perp D\mid C.
\end{aligned}
$$

Take a sheet of paper, draw four nodes, and try to connect them using those three lines. Which pairs can we leave unconnected? Even if we work out where the edges go, how do we decide which way to point the arrows?

There’s an important distinction between knowing **that these three independences hold** and knowing **the answers to every other conditional independence question as well**. If all four variables were mutually independent, the three statements would still be true. We need a reason to keep an edge as well as a reason to remove one.

## From Modeling to Learning

Let’s return to the map in [Graphical Models at a Glance](../graphical-model-01/index.en.md). In the previous post, we used DAGs and MRFs to represent conditional independence, part of *probabilistic modeling* under *modeling*. We’ll start in the same area here and see why faithfulness and Markov equivalence appeared under *independence theory*.

We’ll then shift perspectives twice, first to learning and then to statistical theory.

| Where we are on the map | Question |
| --- | --- |
| Modeling → Probabilistic Modeling → Independence Theory | What do graphs encoding the same independences have in common? |
| Modeling → Probabilistic Modeling → Graph Theory | How can a single CPDAG capture the agreements and disagreements among several DAGs? |
| Learning → Causal Discovery → Constraint-Based | How does the PC algorithm recover that CPDAG from conditional independences? |
| Statistical Theory → Identifiability | Which directions might remain ambiguous even if we knew the entire observational distribution? |

You might remember *structure learning* under *statistical learning* as well. Estimating the precision matrix of a Gaussian distribution and finding its zero entries is one example. Here we also want to know when we can interpret the directions we infer as **causal directions**. That’s what will take us into causal discovery.

### What Do We Know about the Distribution?

Let’s set aside the possibility of getting an independence test wrong because we have too little data. Imagine a device that answers any question of the form $X_U\perp\!\!\!\perp X_W\mid X_S$ for pairwise disjoint sets $U,W,S$, and always gets it right. We call it a ***conditional independence oracle***. It gives us one particular ability we’d have if we knew the population distribution exactly.

We can’t ask the device for the value of $P(C=1\mid A=1,B=0)$ or how many times more likely a student is to pass. It can only tell us whether variables are independent or dependent. We can write down exactly what information that gives us.

$$
\mathcal I(P)=\{(U,W,S):X_U\perp\!\!\!\perp X_W\mid X_S\}.
$$

The set we obtain by reading d-separations from the graph alone is

$$
\mathcal I(G)=\{(U,W,S):U\perp_G^d W\mid S\}.
$$

In the previous post we knew $G$ and used $\mathcal I(G)$ to learn part of $\mathcal I(P)$. Now we have all of $\mathcal I(P)$ and want to determine $G$. Let’s break the problem into two questions.

1. If we know $\mathcal I(P)$, can we recover $\mathcal I(G)$?
2. If we know $\mathcal I(G)$, can we recover $G$?

Even if we answer the first question, the second remains.

## Markov Property and Faithfulness

### Can Two Active Paths Cancel Each Other?

When $P$ satisfies the Markov property with respect to $G$, we have $\mathcal I(G)\subseteq\mathcal I(P)$. In other words, $G$ is an I-map of $P$. Every independence implied by the graph holds in the distribution. Can we go the other way and infer d-separation in the graph from an independence in the distribution?

![Two paths lead from A to D through B and C. The coefficients of B and C in the equation for D are 1 and minus 1.](./images/cancellation-en.svg)

For this example only, let $A,B,C,D$ be continuous random variables in the following linear structural equation model. Take the four errors to be independent standard normal variables.

$$
\begin{aligned}
A&:=\epsilon_A,\\
B&:=A+\epsilon_B,\\
C&:=A+\epsilon_C,\\
D&:=B-C+\epsilon_D.
\end{aligned}
$$

There are two paths from $A$ to $D$, namely $A\to B\to D$ and $A\to C\to D$. Both are open when we condition on nothing. Now substitute the equations for $B$ and $C$ into the last equation.

$$
\begin{aligned}
D&=(A+\epsilon_B)-(A+\epsilon_C)+\epsilon_D\\
&=\epsilon_B-\epsilon_C+\epsilon_D.
\end{aligned}
$$

The two copies of $A$ have disappeared. Since $A$ depends only on $\epsilon_A$ and $D$ depends only on the other independent errors, $A\perp\!\!\!\perp D$. We didn’t even need normality for this conclusion. The products of the coefficients along the two paths are $1$ and $-1$, so the contributions cancel exactly. This is ***path cancellation***.

Did the Markov property fail? The graph never required $A$ and $D$ to be independent. All the independences it requires still hold, and the distribution has an extra one. In this case $\mathcal I(G)\subsetneq\mathcal I(P)$.

Would collecting more observations help? Even the oracle would give us the correct answer that $A$ and $D$ are independent. The mistake would be to conclude from that answer that every path between them was blocked.

### I-map and Perfect Map

> [!Definition] Faithfulness
> Consider the condition that d-separation in the graph accounts for every conditional independence in the distribution.
>
> $$
> X_U\perp\!\!\!\perp X_W\mid X_S
> \quad\Longrightarrow\quad U\perp_G^d W\mid S.
> $$
>
> If the Markov property also holds, then $\mathcal I(G)=\mathcal I(P)$. We call $G$ a *perfect map* of $P$ and say that $P$ is faithful to $G$.

Some authors use *faithfulness assumption* specifically for the reverse implication above. Following the convention in the lectures, I’ll say that a distribution is faithful to a graph when the two sets coincide. When we list the assumptions for causal structure learning, we’ll keep the two directions separate to see where each one is used.

| Condition | In set notation | What it lets us infer |
| --- | --- | --- |
| Markov property | $\mathcal I(G)\subseteq\mathcal I(P)$ | Independence from separation |
| Reverse implication | $\mathcal I(P)\subseteq\mathcal I(G)$ | Separation from independence |
| Perfect map | $\mathcal I(G)=\mathcal I(P)$ | Either one from the other |

Change one coefficient in our example so that $D:=B-tC+\epsilon_D$. Then $D=(1-t)A+\epsilon_B-t\epsilon_C+\epsilon_D$. At $t=1$ the term in $A$ vanishes. At $t=0.999$ it survives with a tiny coefficient. An oracle that can distinguish zero from any nonzero value gives different answers in these two cases. We’ll come back to the difficulty of telling them apart in a finite sample.

We’ve answered our first question. Under faithfulness, we can read $\mathcal I(P)$ as $\mathcal I(G)$. What about the second question?

## Markov Equivalence

### Three DAGs and One Distribution

In the opening post we used $X,Y,Z$ for study time, exam score, and whether a student passes. We assumed $X\perp\!\!\!\perp Z\mid Y$. Suppose this is the only nontrivial independence among the three variables, up to symmetry. Before drawing a graph, let’s rearrange the factors.

$$
\begin{aligned}
p(x,y,z)&=p(x)p(y\mid x)p(z\mid y)\\
&=p(y)p(x\mid y)p(z\mid y)\\
&=p(z)p(y\mid z)p(x\mid y).
\end{aligned}
$$

To get the second line from the first, we used $p(x)p(y\mid x)=p(y)p(x\mid y)$. We did the same thing for $Y,Z$ to get the third line. Each line gives us a different DAG.

![The three paths with a non-collider at Y belong to one equivalence class. The path with two arrows pointing into Y belongs to another.](./images/equivalence-en.svg)

In the first three graphs, observing $Y$ closes the only path between $X$ and $Z$. Without that observation the path is open. The pairs $X,Y$ and $Y,Z$ are adjacent, so no other variable can separate either pair. We’ve now compared every d-separation statement in the three graphs. The fourth graph differs because $X$ and $Z$ are separated before we observe $Y$.

We already know that students study, sit the exam, and then find out whether they passed. We could use that time order to narrow down the candidates. The three alternatives survived because we used only conditional independence information.

> [!Definition] Markov Equivalence Class
> Two DAGs $G_1,G_2$ on the same node set are Markov equivalent if they have exactly the same d-separation relations.
>
> $$
> G_1\sim G_2\iff\mathcal I(G_1)=\mathcal I(G_2).
> $$
>
> The ***Markov equivalence class (MEC)*** of $G$ is the set $[G]=\{G':G'\sim G\}$ of all DAGs Markov equivalent to $G$.

The first three DAGs form one equivalence class. Whichever of them generated the data, every answer from the oracle would be identical. **Faithfulness lets us recover the independences encoded by the graph. Several DAGs can encode exactly those independences.**

### Skeleton, Unshielded Triple, and V-structure

Comparing two DAGs by listing the d-separations for every possible conditioning set would bring us back to the $2^{p-2}$ candidate sets per pair that we encountered in the opening post. A theorem reduces the comparison to two graphical features. Let’s define the terms it uses.

- The ***skeleton*** of a DAG is the undirected graph obtained by dropping all the arrowheads. We leave the edge set otherwise intact, skipping the step in moralization that joins co-parents.
- An ***unshielded triple*** $i-k-j$ consists of three nodes for which $i,k$ and $k,j$ are adjacent but the endpoints $i,j$ are nonadjacent.
- An ***unshielded collider*** is an unshielded triple with a collider at its center, $i\to k\leftarrow j$. This is what I’ll mean by a *v-structure*.

Why does nonadjacency of the endpoints matter? Add $i\to j$ to $i\to k\leftarrow j$. The node $k$ is still a collider on that path. But the direct edge between $i$ and $j$ keeps the two nodes connected under every allowed conditioning set. With all three nodes pairwise adjacent, we can even move the collider to a different node by reorienting edges without introducing a cycle. We still can’t read off a single nontrivial independence.

> [!Theorem] Markov Equivalence Theorem (Verma–Pearl)
> Two DAGs are Markov equivalent if and only if they have the same skeleton and the same set of unshielded colliders.
>
> $$
> G_1\sim G_2\iff
> \begin{cases}
> \operatorname{Skel}(G_1)=\operatorname{Skel}(G_2),\\
> \operatorname{Vstr}(G_1)=\operatorname{Vstr}(G_2).
> \end{cases}
> $$

To see how this theorem leads to a structure learning algorithm, it’s worth proving why each of the two conditions is necessary.


### Recovering the Skeleton

> [!Theorem] Adjacency and d-Separation
> Two distinct nodes $i,j$ in a DAG are nonadjacent if and only if some conditioning set d-separates them.
>
> $$
> i,j\text{ nonadjacent}\iff
> \exists S\subseteq V\setminus\{i,j\}:\ i\perp_G^d j\mid S.
> $$

> [!Proof]
> **Adjacent nodes.** There’s a path of length one, either $i\to j$ or $i\leftarrow j$. It has no interior nodes, so no conditioning set excluding $i,j$ can block it.
>
> **Nonadjacent nodes.** A DAG has no directed cycles, so $i,j$ can’t be descendants of each other. Without loss of generality, suppose $j$ is a non-descendant of $i$. Because the nodes are nonadjacent, $j$ can’t be a parent of $i$ either. By the path-blocking argument we used to derive the local property from the global one in the previous post,
>
> $$
> i\perp_G^d j\mid\operatorname{pa}_G(i).
> $$
>
> We’ve found at least one such set, $S=\operatorname{pa}_G(i)$. If $i$ has no parents, $S=\varnothing$.

This result does two jobs. First, if we know $\mathcal I(G)$, we can determine whether each pair of nodes shares an edge. Two DAGs with the same $\mathcal I(G)$ must therefore have the same skeleton.

The second use will matter when we get to the algorithm. Do we have to search through every variable other than the endpoints for a separating set? The proof showed that for nonadjacent nodes, **the parents of one endpoint** will always do. We don’t know who those parents are yet, but we do know they’re among the node’s neighbors.

### Recovering the V-structures

Suppose the skeleton we’ve recovered contains the unshielded triple $i-k-j$. Since $i,j$ are nonadjacent, at least one set separates them. Pick any such set and call it $\operatorname{Sep}(i,j)$.

**If the middle node is a non-collider**, we have one of three orientations.

$$
i\to k\to j,\qquad i\leftarrow k\to j,\qquad i\leftarrow k\leftarrow j.
$$

If we leave $k$ out of the conditioning set, this two-edge path stays open. Even if we’ve blocked every other path, the endpoints are still connected. So **every** set that separates $i$ and $j$ must contain $k$.

**If the middle node is a collider**, conditioning on $k$ opens the path $i\to k\leftarrow j$. Conditioning on a descendant of $k$ does the same. A set separating $i$ and $j$ must therefore exclude both $k$ and all its descendants.

We can now look up the one separating set we saved.

$$
\boxed{k\notin\operatorname{Sep}(i,j)
\iff i\to k\leftarrow j\quad\text{(unshielded triple)}}
$$

The fact that we only need to save one set is useful. Separating sets may differ in which other nodes they contain, but they all agree on whether they contain $k$.

> [!Remark] Conditioning sets and separating sets
> Finding $k\notin S$ for an arbitrary set $S$ tells us very little. We need to know that $S$ **actually separates $i$ and $j$**. Likewise, conditioning on a non-collider $k$ blocks this path, but other paths may still be open.

So $\mathcal I(G)$ determines both the skeleton and every unshielded collider. That proves necessity in the Markov equivalence theorem.

### Why Are These Two Conditions Sufficient?

The reverse direction takes a bit more work. Checking the effect of a reversal on short paths alone doesn’t tell us what happens to d-separation along longer paths. Let’s use the ancestral moral graph from the previous post to finish the argument.

Suppose the parents of $X$ form a set $K$ and the parents of $Y$ are exactly $K\cup\{X\}$. We call $X\to Y$ a ***covered edge***. Apart from the edge between them, $X$ and $Y$ have the same parents. We’ll follow the edge selection procedure in Chickering (1995).

**1. Can we transform one DAG into the other one edge at a time?** Let $G$ be our current graph and $H$ our target. Assume they have the same skeleton and v-structures. In a topological ordering of $G$, choose the first node $Y$ with an incoming edge oriented differently in $H$. Among the parents sending such an edge into $Y$, pick the last one in the ordering and call it $X$. Then we have $X\to Y$ in $G$ and $Y\to X$ in $H$.

- If $Z\to X$ in $G$, that orientation must be the same in $H$ because $X$ precedes $Y$. If $Z,Y$ were nonadjacent, only $H$ would contain the v-structure $Z\to X\leftarrow Y$. So they must be adjacent, and the ordering gives us $Z\to Y$ in $G$.
- Now suppose $Z\to Y$ in $G$ with $Z\ne X$. If $Z,X$ were nonadjacent, $G$ would have a v-structure $Z\to Y\leftarrow X$ missing from $H$. So $Z,X$ are adjacent. If $X\to Z$ in $G$, the ordering places $X,Z,Y$ in that order. Our choice of $Y$ means $H$ retains $X\to Z$, and our choice of $X$ means it retains $Z\to Y$. That gives the cycle $Y\to X\to Z\to Y$ in $H$. Hence $Z\to X$ in $G$.

Together, these results say that $X\to Y$ is covered. Reversing it can’t create a directed cycle. If there were another directed path from $X$ to $Y$, the last node before $Y$ on that path would also be a parent of $X$, giving a cycle in the original graph. All other parents of either endpoint are adjacent to both, so the reversal can neither create nor destroy an unshielded collider.

Each reversal reduces the number of edges oriented differently from $H$ by one. Repeating the procedure eventually gives us $H$.

**2. Why does reversing a covered edge preserve d-separation?** Fix a query $U\perp_G^d W\mid S$ and put $T=U\cup W\cup S$. Temporarily delete $X\to Y$ and check which of $X,Y$ belong to $T$ or are ancestors of $T$. The choice of orientation can’t change whether any other node belongs to the ancestral set. Any path entering one endpoint from an outside parent can enter the other endpoint from that same parent.

- **Both qualify.** Both nodes remain in the ancestral graph under either orientation. Moralization turns $K\cup\{X,Y\}$ into a clique in both cases, and the rest of the moral graph is unchanged.
- **Neither qualifies.** Both nodes disappear under either orientation.
- **Only one qualifies.** The direction can bring one additional node into the ancestral graph. Suppose only $Y$ qualifies. Then $X$ appears only under $X\to Y$. Its only child in the ancestral graph is $Y$. Any other surviving child would already have made $X$ an ancestor with the edge deleted. After moralization, the neighbors of $X$ form the clique $K\cup\{Y\}$. Also, $X\notin T$. Any path through $X$ can therefore bypass it using the edge between the two neighbors, even after we remove $S$. If only $X$ qualifies, the argument is symmetric.

In every case we get the same answer to whether $S$ separates $U,W$ in the ancestral moral graph. One reversal preserves all d-separation relations, and the sequence of reversals in step 1 proves sufficiency.

### Equivalent DAGs and Distribution Families

Let’s examine the same phenomenon from the perspective of *probability models*. Define the family of all distributions that factorize according to $G$ by

$$
\begin{aligned}
\mathcal M(G)
&=\left\{P:p(x)=\prod_i p(x_i\mid x_{\operatorname{pa}_G(i)})\right\}\\
&=\{P:\mathcal I(G)\subseteq\mathcal I(P)\}.
\end{aligned}
$$

The second equality uses the equivalence of DAG factorization and the global Markov property from the previous post. It follows that $G_1\sim G_2$ implies $\mathcal M(G_1)=\mathcal M(G_2)$.

For a covered edge, a single identity illustrates the result. Fix the values $k$ of the common parents.

$$
p(x\mid k)p(y\mid x,k)
=p(x,y\mid k)
=p(y\mid k)p(x\mid y,k).
$$

We can represent the same joint distribution by changing just these two factors and leaving every other factor alone. It’s the calculation we used earlier to turn a three-node chain into a fork.

What the graphs share is **the family of distributions they can represent**. Picking arbitrary numerical parameters for each DAG needn’t produce matching distributions. We’ve also allowed the local conditionals to take any form. Once we impose constraints such as linearity or a particular error distribution, we have to check whether a distribution that fits one direction can still fit the other.

## Completed Partially Directed Acyclic Graph

Suppose we finish learning the structure and still have 1,000 candidate DAGs. Do we have to draw all 1,000 to find out which arrows we can rely on? Let’s return to *graph theory* and see how to represent a whole class in a single graph.

### Compelled and Reversible Edges

Every DAG in an MEC has the same skeleton. Pick an edge and look at its orientation in each DAG. There are two possibilities.

- **Compelled edge.** Every DAG gives it the same orientation. Draw an arrow in that direction.
- **Reversible edge.** Some DAGs orient it one way and others orient it the other way. Leave the edge undirected.

The graph that displays all the compelled orientations in an MEC is the ***completed partially directed acyclic graph (CPDAG)***. All its edges may be undirected. At the other extreme, every direction may be fixed, leaving a single DAG.

![Two DAGs agree on the arrows from A and C into B and differ only on the edge between C and D. Their CPDAG leaves just that edge undirected.](./images/cpdag-en.svg)

Take a graph with a different shape from our exam graph. Compare $A\to B\leftarrow C\to D$ with $A\to B\leftarrow C\leftarrow D$. They have the same skeleton $A-B-C-D$ and just one v-structure, $A\to B\leftarrow C$. The CPDAG for this class is therefore $A\to B\leftarrow C-D$. Flipping the edge $C-D$ leaves the collider at $B$ intact.

### What Does an Undirected Edge Mean?

In the previous post we saw an undirected graph $X-Y-Z$. The CPDAG for our three equivalent DAGs also looks like $X-Y-Z$. Can we treat these two drawings in the same way?

| | Undirected graph of an MRF | CPDAG |
| --- | --- | --- |
| What it represents | Graphical constraints on a joint distribution | The DAGs in one Markov equivalence class |
| Meaning of $X-Y$ | The nodes are neighbors. | Both orientations occur in the class. |
| How to read independences | Separation in the undirected graph | d-Separation in any DAG in the class |
| Direction | The model assigns no direction. | Every individual DAG assigns a direction. |

If both $X-Y$ and $Y-Z$ can go either way in the CPDAG, shouldn’t we get $2\times2=4$ DAGs? We found only three. Choosing $X\to Y\leftarrow Z$ would introduce a new v-structure. Each edge is reversible, but we can’t pick their orientations independently.

We’ve transformed graphs several times now. To get the **skeleton**, drop every arrowhead. To get the **moral graph**, connect parents that share a child as well. In the **CPDAG**, keep arrowheads only on edges whose orientations agree across the whole class.


## Constraint-Based Causal Discovery

We’ve reached **Learning → Causal Discovery → Constraint-Based** on the map from the opening post. Earlier we could take two graphs and decide whether they belonged to the same MEC. Now we’ll start without a graph.

One possibility is to generate every DAG and check whether its d-separations match the oracle’s answers. The survivors would form the MEC we want. But the theorem we just proved suggests a shortcut. The skeleton and the v-structures already determine the class. The ***PC algorithm*** takes advantage of this fact.

### Assumptions

In studying Markov equivalence, we’ve only needed to ask how a DAG represents a probability distribution. To interpret the output of PC as information about the actual causal structure, we need assumptions about how the data arose.

| Assumption | What we assume here |
| --- | --- |
| Acyclicity | A DAG can represent the causal structure among the variables of interest. |
| Causal sufficiency | The observed variables have no unobserved common causes. |
| Causal Markov property | Variables d-separated in the true causal DAG are conditionally independent in the distribution. |
| Faithfulness | d-Separation in the true causal DAG accounts for the independences in the distribution. |

We’ll also assume there’s no selection bias. For instance, if our records came **only from the list of students who passed**, we couldn’t use the independence $A\perp\!\!\!\perp B$ that held among all exam takers in the first step. Recall the two different probabilities we calculated in the previous post after observing $D=1$.

We’ll first work under these assumptions with an oracle that always answers correctly. It’s useful to separate access to the oracle from our assumptions about the data-generating process. When we work with a sample, a statistical test takes the oracle’s place.

### Skeleton Discovery

Let’s translate our graphical result into a statement about the observational distribution.

$$
\begin{aligned}
&i,j\text{ nonadjacent in }G\\
&\iff \exists S\subseteq V\setminus\{i,j\}: i\perp_G^d j\mid S\\
&\iff \exists S\subseteq V\setminus\{i,j\}:
X_i\perp\!\!\!\perp X_j\mid X_S.
\end{aligned}
$$

Which assumption do we use in each direction of the second equivalence?

- If there’s no edge, some set d-separates the nodes. The **Markov property** ensures that conditioning on this set reveals an independence in the distribution.
- If we find an independence in the distribution, **faithfulness** tells us the nodes are separated in the graph. We can safely remove the edge between them.

PC starts with a complete undirected graph, with an edge between every pair of nodes. Why start with all the edges and remove them one at a time? To rule out an edge, one set that gives us independence suffices. In contrast, finding $X_i$ and $X_j$ marginally dependent leaves open the possibility of a long chain between them.

Let $H$ be the current working graph and $\operatorname{Adj}_H(i)$ the current neighbors of $i$. Starting at zero, increase the conditioning set size $\ell$ one at a time. For each **ordered pair** of adjacent nodes $(i,j)$, examine sets satisfying

$$
S\subseteq\operatorname{Adj}_H(i)\setminus\{j\},
\qquad |S|=\ell
$$

At $\ell=0$ we test marginal independence. At $\ell=1$ we condition on one variable at a time. As soon as the oracle reports independence, remove $i-j$ and record the set that worked in both $\operatorname{Sep}(i,j)$ and $\operatorname{Sep}(j,i)$.

Why can we restrict the search to current neighbors? For a true edge, the oracle never reports independence under any allowed conditioning set, so we never remove it. Every true parent therefore remains a candidate neighbor throughout the search. For nonadjacent nodes, we proved that the parents of at least one endpoint separate the pair. That’s why we check both $(i,j)$ and $(j,i)$.

The number of subsets can still be large when nodes have many neighbors. In sparse graphs where neighborhoods shrink quickly, the number of sets we need to examine falls sharply.

### Orienting Unshielded Colliders

We now have the skeleton. Find every triple $i-k-j$ with nonadjacent endpoints $i,j$. Retrieve the set $\operatorname{Sep}(i,j)$ we saved when we removed $i-j$.

| What we find | What we can conclude |
| --- | --- |
| $k\notin\operatorname{Sep}(i,j)$ | Orient the triple as $i\to k\leftarrow j$. |
| $k\in\operatorname{Sep}(i,j)$ | Record that $k$ is a non-collider on this path. |

In the second case, resist the temptation to orient both edges. Three combinations are consistent with a non-collider. We may need information from surrounding edges before we can tell which combinations are allowed.

### Meek Rules

We already know the skeleton and all the unshielded colliders, so we’ve determined the MEC. Yet the only arrowheads we’ve drawn so far belong to v-structures. Some edges outside the v-structures may also have the same orientation in every DAG in the class.

Let’s ask a different question. *What would happen if we tried the opposite direction for an unoriented edge?* If that would introduce a new unshielded collider or a directed cycle, we can rule it out. Here are the three rules we’ll use for an observational equivalence class with no background knowledge.

![Meek’s rules R1, R2, and R3. Each graph on the right highlights the newly compelled arrow in green.](./images/meek-en.svg)

**R1. Avoiding New Unshielded Colliders**

Suppose we have $A\to B-C$ and $A,C$ are nonadjacent. Choosing $C\to B$ would give us $A\to B\leftarrow C$. If the triple were a collider, we’d have oriented it in the v-structure step. We must have $B\to C$. The argument would fail if $A,C$ were adjacent.

**R2. Avoiding Directed Cycles**

Suppose the edge $A-B$ remains undirected and we already have $A\to C\to B$. Choosing $B\to A$ would create the cycle $A\to C\to B\to A$. We must have $A\to B$. The same reasoning rules out the reverse direction whenever there’s a longer directed path from $A$ to $B$.

**R3. Two Parents Force an Orientation**

Suppose $A-B,A-C,A-D$ are undirected and we’ve already established $C\to B\leftarrow D$. The nodes $C,D$ are nonadjacent. We want to orient $A-B$.

1. Assume $B\to A$.
2. Choosing $A\to C$ would give $B\to A\to C\to B$, so we must have $C\to A$. The same argument forces $D\to A$.
3. We’ve just created a new unshielded collider, $C\to A\leftarrow D$.

The orientations needed to avoid a cycle would violate the other constraint. That leaves $A\to B$.

Orienting an edge may enable a rule that didn’t apply a moment ago. Suppose we have $A\to C\leftarrow B$ with just $C-D-E$ attached. Once R1 forces $C\to D$, we can apply R1 again to $C\to D-E$ to obtain $D\to E$.

Continue this *orientation propagation* until no more edges change. We haven’t asked the oracle a single new question. **The MEC is the same size as before. We’ve made explicit the orientations its members already shared.**

### The PC Algorithm

Putting these steps together gives us PC. In the population-level pseudocode below, $\operatorname{CI}(i,j,S)$ returns True when $X_i\perp\!\!\!\perp X_j\mid X_S$.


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

In the middle step, use adjacency in the skeleton to identify triples $i-k-j$. Orienting one triple shouldn’t cause us to skip another triple that shares an edge with it.

### Reconstructing the Exam Graph

Let’s return to the four variables we began with. We can construct an oracle from the probability table in the previous post. Each combination of $A,B$ has probability $1/4$. In row order, the probabilities of $C=1$ were $(0.1,0.7,0.7,0.9)$. The probabilities of $D=1$ given $C=0,1$ were $0.2,0.8$, respectively. Imagine we know only the **sixteen joint probabilities** these numbers produce. PC gets only a yes or no answer to each conditional independence query.

For instance, should we keep the edge between $A$ and $D$? Start by averaging over exam versions.

$$
\begin{aligned}
P(D=1\mid A=0)&=(0.26+0.62)/2=0.44,\\
P(D=1\mid A=1)&=(0.62+0.74)/2=0.68.
\end{aligned}
$$

So $A,D$ are dependent. If we stopped here, we’d keep $A-D$. But among students with $C=1$, the probability of passing is $0.8$ whether $A$ is 0 or 1. Among those with $C=0$, it’s $0.2$ in both cases. We’ve found that $A\perp\!\!\!\perp D\mid C$. We can now remove $A-D$.

With four variables we have six pairs of nodes. Each pair leaves two other nodes with four possible subsets, for a total of 24 queries. To understand which ones PC will actually need, let’s first tabulate all the answers.

| Pair | All sets $S$ that give independence |
| --- | --- |
| $A,B$ | $\varnothing$ |
| $A,C$ | None |
| $A,D$ | $\{C\},\,\{B,C\}$ |
| $B,C$ | None |
| $B,D$ | $\{C\},\,\{A,C\}$ |
| $C,D$ | None |

The $\varnothing$ in the first row means something different from “None” in the second. In the first row, we found one set that works, the empty set. In the second row, no conditioning set gives us independence.

![PC starts with a complete graph, deletes A–B and then two more edges, identifies the v-structure, and uses R1 to orient C toward D.](./images/pc-exam-en.svg)

**1. Skeleton.** We start with $\binom42=6$ edges. At $\ell=0$, we remove $A-B$. At $\ell=1$, we remove $A-D$ and $B-D$. These pairs are now gone, so we never need to find their separating sets of size two. None of the three surviving edges can be removed by conditioning on larger sets.

**2. Separating sets.** We recorded a separating set for each edge we removed. All three remaining edges meet at $C$, giving three unshielded triples with $C$ in the middle.

| Triple | Stored separating set | Role of $C$ |
| --- | --- | --- |
| $A-C-B$ | $\operatorname{Sep}(A,B)=\varnothing$ | Collider |
| $A-C-D$ | $\operatorname{Sep}(A,D)=\{C\}$ | Non-collider |
| $B-C-D$ | $\operatorname{Sep}(B,D)=\{C\}$ | Non-collider |

**3. V-structure.** The first row gives us $A\to C\leftarrow B$. The empty set we saved when we erased the edge between $A$ and $B$ has just determined two arrows.

**4. Meek R1.** Orienting $C-D$ as $D\to C$ would create both $A\to C\leftarrow D$ and $B\to C\leftarrow D$. We just established that $C$ is a non-collider on both paths. This forces $C\to D$.

$$
\boxed{A\to C\leftarrow B,\qquad C\to D}
$$

We’ve recovered the first diagram from the previous post. Every edge in this CPDAG has a direction, so the MEC contains exactly one DAG. Under our assumptions we recovered all three directions without telling the algorithm when the students received their papers or when the results came out.

### What If We Had Only Three Variables?

What if we hadn’t recorded the exam version $B$? Keep only the queries from the table in which $B$ appears neither as an endpoint nor in the conditioning set. The only nontrivial independence among $A,C,D$ is $A\perp\!\!\!\perp D\mid C$.

The skeleton is $A-C-D$. Since $\operatorname{Sep}(A,D)=\{C\}$, we know $C$ is a non-collider. With no v-structure, there’s no arrow to start orientation propagation. The final CPDAG is $A-C-D$.

| Recorded variables | DAGs indistinguishable by conditional independence | Compelled edges |
| --- | ---: | ---: |
| $A,C,D$ | 3 | 0 |
| $A,B,C,D$ | 1 | 3 |

At first, knowing which exam a student took seemed to tell us nothing about how much they studied. Yet recording $B$ allowed us to orient even $C-D$, an edge that doesn’t touch $B$. That’s what we gained by adding one variable to the example that ended with three factorizations in the opening post.

Whenever we leave out a variable, we should check causal sufficiency again. Here $B$ has only one direct child, $C$, so it doesn’t become a hidden common cause of two remaining variables. Allowing for hidden common causes leads to FCI, another constraint-based approach we saw alongside PC in the opening post.

## What Can We Identify from Observational Data?

### Identifiability and Estimation

Let’s put away the oracle and use a sample. How much damage can a single wrong test result do? Suppose study time and exam version are independent in the population, but the sample leads us to declare them dependent. We fail to remove $A-B$ in the first step. If that edge survives to the end, $A-C-B$ is no longer an unshielded triple, and our earlier orientation rule no longer applies.

Compare this with the case in which we observed only three variables from the start.

- With a finite sample of four variables, a mistaken independence test can make our estimated graph differ from the target CPDAG. Under suitable conditions, consistent tests can reduce this error as the sample grows.
- With three variables, even exact independence information left us with three DAGs. Asking the oracle again won’t narrow the field. Here the question is which directions are identifiable.

This brings us to *statistical theory* in the opening post. Can we consistently estimate the true CPDAG? How large a sample do we need for a given accuracy? How sensitive is the result to small violations of our assumptions? These are questions of consistency, sample complexity, and robustness, respectively. Recall the difference between $t=1$ and $t=0.999$. In that model, $A$ and $D$ are independent only when the two path contributions cancel exactly. With a finite sample, near cancellation can look like independence too.

### Observational Equivalence in Gaussian Models

So far, PC has had access only to conditional independence information. What if we used every detail of the joint distribution? Let’s reduce the problem to two variables. Take $b\ne0$ and $\tau^2>0$ and suppose

$$
X\sim N(0,1),\quad Y:=bX+\epsilon,\quad
\epsilon\sim N(0,\tau^2),\quad X\perp\!\!\!\perp\epsilon
$$

Write $v=b^2+\tau^2$. Then $\operatorname{Var}(Y)=v$ and $\operatorname{Cov}(X,Y)=b$. Both variables are linear combinations of independent normal variables, giving the joint distribution

$$
\begin{pmatrix}X\\Y\end{pmatrix}
\sim N_2\left(
\begin{pmatrix}0\\0\end{pmatrix},
\begin{pmatrix}1&b\\b&v\end{pmatrix}\right).
$$

Let’s try to produce the same distribution in the reverse direction, $Y\to X$. Regressing $X$ on $Y$ gives the population coefficient $\operatorname{Cov}(X,Y)/\operatorname{Var}(Y)=b/v$. Define the residual $\eta=X-(b/v)Y$. Then

$$
\begin{aligned}
\operatorname{Cov}(\eta,Y)&=b-\frac bv v=0,\\
\operatorname{Var}(\eta)
&=1-\frac{2b^2}{v}+\frac{b^2}{v}
=\frac{\tau^2}{v}.
\end{aligned}
$$

The choice of regression coefficient guarantees zero covariance. Here’s where the Gaussian assumption matters. The pair $(\eta,Y)$ is jointly Gaussian, so zero covariance implies independence. We can therefore construct a structural equation model in the reverse direction.

$$
\begin{aligned}
Y&\sim N(0,v),\\
X&:=\frac bv Y+\eta,\\
\eta&\sim N\left(0,\frac{\tau^2}{v}\right),\qquad
\eta\perp\!\!\!\perp Y.
\end{aligned}
$$

This model also gives $\operatorname{Var}(X)=b^2/v+\tau^2/v=1$ and $\operatorname{Cov}(X,Y)=b$. The two bivariate normal distributions have identical mean vectors and covariance matrices. **The entire observational distribution is the same.** Even the information we withheld from the oracle can’t distinguish the two directions in this case.

A brief return to *inference* reveals where the two models differ. Take each set of equations as a description of the actual data-generating mechanism. What happens if we intervene to set $X$ to $x$?

| Model | $\mathbb E[Y\mid X=x]$ | $\mathbb E[Y\mid\operatorname{do}(X=x)]$ |
| --- | --- | --- |
| $X\to Y$ | $bx$ | $bx$ |
| $Y\to X$ | $bx$ | $0$ |

In the first model, fixing $X$ gives $Y=bx+\epsilon$. In the second, the only equation we replace is $X:=(b/v)Y+\eta$. The distribution of $Y$ remains $N(0,v)$. The very same observational distribution can give rise to two different answers about an intervention. This is why we distinguished the orientation in a probabilistic graph from a causal direction.

### Beyond Markov Equivalence

Let’s bring together the questions that motivated these two posts.

| What we have | What we want to know | What we used |
| --- | --- | --- |
| A DAG $G$ | Which independences must hold? | Factorization and the Markov property |
| Observational independences $\mathcal I(P)$ | Which separations hold in the graph? | The Markov property and faithfulness |
| Graphical separations $\mathcal I(G)$ | Which DAGs are possible? | Markov equivalence theorem |
| A way to determine conditional independence | How can we find and represent the class? | PC algorithm and CPDAG |
| Several SCMs with the same observational distribution | Do they agree under intervention? | The equations we replace in each SCM |

Before we finish, let’s revisit just one line from the derivation of the reverse model.

$$
\operatorname{Cov}(\eta,Y)=0
\quad\Longrightarrow\quad \eta\perp\!\!\!\perp Y.
$$

This is where we used joint normality. Suppose instead that the errors in the forward model are independent and non-Gaussian. Regressing in the reverse direction still gives a residual with zero covariance with the regressor. Can we still conclude that the two are independent?

That question connects two approaches we saw side by side under *causal discovery* in the opening post. PC used conditional independences among the variables. LiNGAM, under *functional models*, assumes linear structural equations with independent non-Gaussian errors. It exploits the difference that reversing the direction can make to the independence of the errors and their inputs.

---

This post draws on the 2026 lectures for *Multivariate Data Analysis and Lab*. For the transformation by covered edge reversals, I followed [Chickering (1995), *A Transformational Characterization of Equivalent Bayesian Network Structures*](https://maxchickering.com/publications/uai95.pdf).
