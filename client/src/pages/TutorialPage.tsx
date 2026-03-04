import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, BookOpen } from 'lucide-react';

const TUTORIAL_CONTENT: Record<string, { title: string; content: string }> = {
  'ga-intro': {
    title: 'Introduction to Genetic Algorithms',
    content: `
# Introduction to Genetic Algorithms

## What is Optimization?

Optimization is the process of finding the best solution from a set of possible solutions.
Given a problem with many possible configurations, we want to find the configuration that
maximizes (or minimizes) some objective function.

## Biological Inspiration

Genetic Algorithms (GAs) are inspired by Charles Darwin's theory of evolution by natural selection.
Just as organisms evolve over generations to become better adapted to their environment, GAs evolve
a population of candidate solutions toward better and better fitness values.

## Key Concepts

**Individual (Chromosome)**: A single candidate solution, represented as a sequence of genes.

**Population**: A collection of individuals. Typical sizes range from 20 to 500 individuals.

**Fitness Function**: Evaluates how good a solution is. Higher fitness = better solution.

**Selection**: Choose which individuals reproduce. Better fitness = higher chance of selection.

**Crossover (Recombination)**: Combine two parent chromosomes to create offspring.

**Mutation**: Randomly alter genes in an individual to maintain diversity.

**Generation**: One complete cycle of evaluate → select → crossover → mutate → replace.

## The Standard GA Loop

\`\`\`
1. INITIALIZE population with random individuals
2. EVALUATE fitness of each individual
3. WHILE termination criterion not met:
   a. SELECT parents based on fitness
   b. CROSSOVER pairs of parents to produce offspring
   c. MUTATE offspring with small probability
   d. REPLACE population with offspring (+ elites)
   e. EVALUATE fitness of new population
4. RETURN best individual found
\`\`\`

## Why Does GA Work?

GAs combine **exploitation** (making use of good solutions found so far) and **exploration**
(searching new areas of the solution space). Crossover exploits by combining good partial
solutions, while mutation explores by introducing new genetic material.

The **Schema Theorem** (Holland, 1975) provides theoretical backing: short, low-order schemata
with above-average fitness increase exponentially in frequency over generations.
    `,
  },
  'search-intro': {
    title: 'Introduction to Informed Search',
    content: `
# Introduction to Informed Search

## Search Problems

A search problem consists of:
- **State space**: All possible configurations
- **Initial state**: Where we start
- **Goal test**: How to know if we've succeeded
- **Actions**: What moves are available
- **Path cost**: The cost of each action

## Uninformed vs Informed Search

**Uninformed search** (like BFS, DFS) has no knowledge about where the goal is.
It systematically explores all states.

**Informed search** uses a **heuristic function h(n)** to estimate how close node n is
to the goal. This guides the search toward the goal more efficiently.

## The Heuristic Function h(n)

A heuristic function h(n) estimates the cost from node n to the goal.

**Admissible heuristic**: h(n) never overestimates the true cost — h(n) ≤ h*(n).
This guarantees A* finds the optimal solution.

**Consistent heuristic**: h(n) ≤ cost(n, n') + h(n') for any successor n'.
Consistency implies admissibility.

## Common Heuristics for Grid Pathfinding

- **Manhattan distance**: |Δrow| + |Δcol| — for 4-directional movement
- **Euclidean distance**: √(Δrow² + Δcol²) — for any direction
- **Chebyshev/Diagonal**: max(|Δrow|, |Δcol|) — for 8-directional movement with unit cost
- **Octile distance**: max(|Δrow|, |Δcol|) + (√2 - 1)·min(|Δrow|, |Δcol|) — for 8-directional with √2 diagonal cost

## Key Property: Completeness and Optimality

- **Complete**: Always finds a solution if one exists
- **Optimal**: Always finds the cheapest solution

A* with an admissible heuristic is both complete and optimal.
    `,
  },
  'a-star-mastery': {
    title: 'Mastering A* Search',
    content: `
# Mastering A* Search

## The A* Algorithm

A* is the gold standard of informed search. It evaluates nodes using:

**f(n) = g(n) + h(n)**

- **g(n)**: actual cost from start to n
- **h(n)**: admissible heuristic estimate from n to goal
- **f(n)**: estimated total cost of cheapest path through n

## Why A* is Optimal

**Theorem**: A* with an admissible heuristic is optimal.

**Proof sketch**:
Suppose A* returns a suboptimal path to goal G₂ with cost f(G₂) > C* (optimal cost).
Then there must be a node n on an optimal path still in the open set.
Since h is admissible: f(n) = g(n) + h(n) ≤ C* < f(G₂).
So A* would expand n before G₂ — contradiction!

## Efficiency vs Admissibility Trade-off

More informed heuristics (h closer to h*) expand fewer nodes but harder to compute.
Less informed heuristics expand more nodes.

For **Weighted A***: f(n) = g(n) + ε·h(n)
- ε = 1: standard A* (optimal)
- ε > 1: faster but ε-suboptimal (path cost ≤ ε × optimal)

## Practical Tips

1. **Prefer consistent heuristics** — avoids re-expanding nodes (more efficient)
2. **Domain-specific heuristics** work better than generic ones
3. **Pattern databases** can give near-perfect heuristics for puzzle problems
4. **Tie-breaking** helps when many nodes have equal f values
    `,
  },
};

const TutorialPage: React.FC = () => {
  const { tutorialId = '' } = useParams<{ tutorialId: string }>();
  const tutorial = TUTORIAL_CONTENT[tutorialId];

  if (!tutorial) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 text-center">
        <p className="text-text-secondary">Tutorial not found.</p>
        <Link to="/learn" className="btn-primary mt-4 inline-flex items-center gap-2">
          <ArrowLeft size={14} />
          Back to Tutorials
        </Link>
      </div>
    );
  }

  // Simple markdown-like renderer
  const renderContent = (content: string) => {
    return content.split('\n').map((line, i) => {
      if (line.startsWith('# ')) {
        return <h1 key={i} className="text-3xl font-bold text-text-primary mt-8 mb-4">{line.slice(2)}</h1>;
      }
      if (line.startsWith('## ')) {
        return <h2 key={i} className="text-2xl font-semibold text-text-primary mt-6 mb-3">{line.slice(3)}</h2>;
      }
      if (line.startsWith('**') && line.endsWith('**')) {
        return <p key={i} className="font-semibold text-text-primary mb-2">{line.slice(2, -2)}</p>;
      }
      if (line.startsWith('```')) return null;
      if (line.startsWith('- **')) {
        const parts = line.slice(2).split('**: ');
        return (
          <li key={i} className="text-text-secondary mb-1">
            <strong className="text-accent">{parts[0].slice(2)}</strong>: {parts[1]}
          </li>
        );
      }
      if (line.startsWith('- ')) {
        return <li key={i} className="text-text-secondary mb-1">{line.slice(2)}</li>;
      }
      if (line.trim() === '') return <br key={i} />;
      return <p key={i} className="text-text-secondary mb-2 leading-relaxed">{line}</p>;
    });
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <Link to="/learn" className="inline-flex items-center gap-2 text-text-secondary hover:text-accent transition-colors mb-6 text-sm">
        <ArrowLeft size={14} />
        Back to Tutorials
      </Link>
      <article className="prose-custom">
        <div className="flex items-center gap-3 mb-6">
          <BookOpen size={24} className="text-accent" />
          <h1 className="text-3xl font-bold text-text-primary">{tutorial.title}</h1>
        </div>
        <div className="space-y-1">
          {renderContent(tutorial.content)}
        </div>
      </article>
    </div>
  );
};

export default TutorialPage;
