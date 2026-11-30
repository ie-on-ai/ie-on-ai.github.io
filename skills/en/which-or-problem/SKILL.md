---
name: which-or-problem
description: "Use when a production planning problem (what to make, how much, with limited capacity) has to be matched to an OR model before it is solved: writing the decision, the constraints and the objective in plant terms, checking whether it is a product mix under limited capacity (an LP) and saying so when it is not, solving the LP and reading the plan and the shadow prices, checking the answer by re-solving, by the dual LP and with a second solver, and reporting each shadow price with its valid range."
license: CC-BY-4.0
---

# Which OR problem is your production problem?

## Questions to ask

Ask these of the production problem, and of the person who hands it to you, before you choose a model or a solver. On the floor it often comes in this form: there are more orders than the line has hours for, so which products should those hours be assigned to, and how much more profit would one more machine-hour bring?

1. **What is decided?** How many of each product to make in one period, or which job runs on which machine and when? Write down the unit and the period of the decision as well.
2. **What limits that decision?** Write down everything that is limited, such as the available hours of each machine group, material limits and demand caps. Check also how much of each resource is available, and how much of it one unit of each product uses.
3. **What is maximised or minimised?** Check whether it is profit or cost, and how much it is per unit of each product.
4. **Is it proportional to quantity?** If you double a quantity, do its hours and its profit double too? Are there setups, minimum lots, or decisions that choose whether to do something at all?
5. **Where is the bottleneck, and what is one unit of that resource worth?** Knowing how much profit one more hour on the bottleneck machine group brings lets you put a number on the value of overtime or outsourcing.
6. **Over what range does that value hold?** A value that holds for one more hour is not guaranteed to hold for ten more hours.
7. **What checked the answer?** Apart from the solver reporting an optimum, is there an independent check, such as re-solving, the dual problem or a second solver?

## Guide

Before you turn a production problem into an OR (operations research) model, settle what shape it is. The shape of an OR problem is set by three things: what is decided (the decision variables), what limits that decision (the constraints), and what is maximised or minimised (the objective). Written in plant terms, these three show which model fits.

The one shape this guide covers so far is the product mix under limited capacity, which is solved as an LP (linear programming). Other shapes exist, and the cards that work through them (learning material that holds a small example and its checks) are added later. Until then, if a problem is not a product mix, this guide only tells you that it is not.

Work through these steps in order, and write each answer down before you start the next.

### Step 1: write the decision, the constraints and the objective in plant terms

Write one sentence for each of the three.

- **Decision:** what is decided, in what unit, over what period.
- **Constraints:** which resources are limited, how much of each is available, and how much of it one unit of each product uses.
- **Objective:** what is maximised or minimised, and how much profit or cost one unit of each product carries.

Agree on these three sentences with the person who handed you the problem before you collect any numbers.

### Step 2: check whether it is a product mix, and look for signs of another shape

If all five items below hold, the problem is a product mix under limited capacity.

| Item | For a product mix |
|---|---|
| Decision | The quantity of each product made in one period. Order and timing are not decided |
| Constraints | Limited resources such as the available hours of each machine group, material limits and demand caps. The use of each resource is linear in the quantities |
| Objective | Maximise profit. The profit per unit of each product stays the same whatever the quantity |
| Proportionality | Doubling a quantity doubles its hours and its profit. There are no setups |
| Divisibility | Fractional quantities are acceptable, or quantities are large enough that rounding barely changes the plan |

If, on the other hand, any of the following is present, the problem is not the shape this guide covers. Do not force that part into an LP; write down which sign you found.

- A setup comes with every change of product, there is a minimum lot, or a decision chooses whether to do something at all.
- Which job runs on which machine and when, that is, order and timing, has to be decided. A product mix model is a plan, not a schedule.
- The hours or the profit per unit of a product change as the quantity grows, that is, they are not proportional to quantity.
- Quantities must be whole numbers or batches, and are small enough that rounding changes the plan.

### Step 3: write the model

Write the decision variables, the objective and the constraints as linear expressions. With `x_j` the quantity of product j, `p_j` the profit per unit of product j, `h_ij` the amount of resource i that one unit of product j uses, and `c_i` the amount of resource i available, the model is:

```text
maximise     Σ_j p_j · x_j
subject to   Σ_j h_ij · x_j ≤ c_i    (for each resource i)
             x_j ≥ 0                 (for each product j)
```

Put the input data in one table. The rows are the resources and the columns the products; each cell holds the use per unit of product, and the last column holds the amount available, each with its unit. A name for each constraint makes the values for each constraint easy to find in the solver's output.

### Step 4: choose a solver, solve, and read three things

Choose the solver by its licence, how easily it installs and how readable its code is, not by a speed ranking. Published solver benchmarks compare how fast large, hard problems are solved; they do not tell you which solver is better for a small model with a few dozen variables. Pin the versions of the solver and the packages you used, and record them. When a version changes, the interface or the answer can change.

Read three things from the solver's output.

- The optimal plan (the quantity of each product) and the objective value.
- The constraints whose available amount is used up, that is, the active constraints. They show where the bottleneck is.
- The shadow price of each constraint: how much the optimal objective value rises when the right-hand side of that constraint goes up by one unit. It is how much profit one more hour on a bottleneck machine group brings. The shadow price of a constraint with spare capacity is 0.

Solvers differ in the sign convention of shadow prices. A solver that only minimises is given the negated objective, and its shadow prices then come back with the opposite sign. Check the sign before you read them.

### Step 5: check the answer independently

Do not stop at the solver reporting an optimum. Run the checks below, and compare not only the objective value but every variable and every shadow price, within a tolerance fixed in advance. Floating-point error means you look at whether values agree within the tolerance, not at whether they are exactly equal.

- **Feasibility:** check that the plan keeps every constraint and that every quantity is 0 or more.
- **One-unit increase:** raise the amount available of one resource by one unit, solve again, and see whether the rise in the objective value equals that resource's shadow price. Do this for each resource.
- **Dual LP:** solve the dual problem on its own, and see whether its variables equal the shadow prices and whether its objective value equals that of the original problem (strong duality).
- **A second solver:** export the model to a standard file such as `.mps`, solve it with another solver, and compare.
- **By hand:** when the plan is a vertex, keep the products whose quantity is 0 at 0. When the number of products with a positive quantity equals the number of active constraints, write the active constraints as equalities and solve them; the solution must equal the plan.

Write down too whether the plan is degenerate. The test below and the hand-solve condition above are standard LP results, and they hold when the plan is a vertex. The simplex method gives a vertex, but an interior-point method may not without a crossover step. Count every limit as a constraint, demand caps included. If the number of products with a positive quantity plus the number of constraints with spare capacity is smaller than the number of constraints, the plan is degenerate [1], and then the shadow prices may not be uniquely determined.

If two solvers disagree, check this before calling either wrong. A degenerate plan can have more than one set of shadow prices, and a product left at 0 that could enter without changing the profit means more than one optimal plan. Then compare the objective values, check that each plan keeps every constraint, and check that each set of shadow prices is feasible for the dual LP with the same objective value. A one-unit re-solve that differs from the shadow price means the range ends within that unit.

### Step 6: report each shadow price with its range

A shadow price holds only while the right-hand side of its constraint stays within a certain range. MIT's lecture slides [2] put it this way: "The Shadow Price of the i-th constraint is ONLY valid within the RHS range of the i-th constraint." A one-unit check shows only that the value holds for that one unit; it does not tell you how far the range reaches. When you weigh a larger change, such as several hours of overtime or another machine, find the range with the solver's ranging, or solve again with the changed amount available. In the report, say whether the range was found, and give it if it was.

## Checks

Run these on your own write-up before you solve the model and before you report the answer:

- It writes the decision, the constraints and the objective in one plant-terms sentence each, and states the unit and the period of the decision.
- Every limited resource has its use per unit of each product and its amount available, with units.
- The proportionality and divisibility assumptions have been checked: there are no setups, minimum lots, decisions that choose whether to do something at all, parts that decide order and timing, or whole-number quantities small enough that rounding would change the plan, or, where there are, it says that this is not the shape.
- The plan keeps every constraint, and every quantity is 0 or more.
- Every shadow price has been checked by re-solving with a one-unit increase, and the objective value, every variable and every shadow price have been compared with the dual LP or a second solver, within a tolerance fixed in advance. Where they differ, it checks whether the plan is degenerate or has more than one optimum, and compares the objective values, whether each plan is feasible, and whether each set of shadow prices is feasible for the dual LP.
- The solver's sign convention has been checked, and whether the plan is a vertex and whether it is degenerate are written down.
- Each reported shadow price says whether its valid range was found, and gives the range if it was.
- The versions of the solver and packages used are pinned and recorded.

## Limits

Keep these limits in mind when you rely on this guide:

- The one shape this guide covers so far is the product mix under limited capacity. For any other shape, it only tells you that the problem is not this shape.
- The division into shapes is this guide's working frame, not a standard classification.
- An LP assumes that hours and profit are proportional to quantity, and does not cover setups. A product mix model is a plan, not a schedule.
- An LP can return fractional quantities, and rounding them can break a constraint or lose the optimum.
- A shadow price holds only while the right-hand side of its constraint stays within a certain range. A change beyond the range has to be solved again.
- A model's answer is only as right as its input data. This guide does not tell you whether the hours and the profit per product are right.
- A worked example on one small problem shows the method, not a result that carries over to another line.
