# smart-roster-system
# Smart Roster Management System

A browser-based tool that lets an operations manager generate, validate and edit monthly rosters across many brands, processes and pods.

**Live app:** ➜ http://localhost:5173/

## Tech

React + Vite, plain JavaScript, data saved in the browser (localStorage), hosted on Vercel. Scheduling logic is deterministic and lives in `src/logic`, separate from the screens.

## Run locally

    npm install
    npm run dev

No environment variables are needed (see `.env.example`).

## Project structure

    src/data/schema.js        shared names and rules
    src/data/sampleData.js    33 employees, 25 brands, 4 pods
    src/logic/dateUtils.js    date helpers
    src/logic/demand.js       who must be covered each day
    src/logic/generator.js    builds the monthly roster
    src/logic/validator.js    finds conflicts, suggests backups
    src/pages, src/components screens

Assumptions are in `docs/ASSUMPTIONS.md`.

## Tell us how you think

**1. How did you model employees, brands, processes, pods, and their relationships?**
They are separate records. A pod has many employees. A brand has many processes. An Assignment record links an employee to a process, so one person can work on many processes or brands, and one process can have many people. Calendar rules (365 days, daily except holidays, Mon-Sat) and minimum staff live on the process, not on the employee. This keeps the brand's operating calendar separate from an employee's availability.

**2. How does your system generate a roster and determine whether it satisfies the required constraints?**
The demand calculator works out how many people each process needs on each date. The generator then fills fixed items first (approved leave, comp-offs, holidays) and places weekly offs week by week. It prefers an employee's preferred day, spreads offs across days, and only accepts a day if none of that person's processes drops below its required staff. A separate validator checks any roster and reports coverage gaps, missing weekly offs, long work streaks and missed preferences.

**3. How did you handle the difference between single-resource brands and brands with multiple employees?**
Both use the same structure. A solo brand is a brand where one employee holds all the assignments. The logic counts available people against the requirement, so no special-case code is needed. A solo employee on a Mon-Sat brand gets Sunday off. A solo employee on a 365-day process cannot get an off, and this is flagged.

**4. What happens when an employee manages all processes for a brand but is unavailable on a required working day?**
Every process of that brand shows a red gap on that day. The issues list explains who is unavailable and why, and suggests backup employees who are free that day, ranked by same brand, same process and spare capacity. If nobody is free, it says a manual decision is needed.

**5. How does your system handle conflicting requirements or insufficient staffing?**
Mandatory rules (coverage, approved leave, holidays) always beat preferences (preferred weekly-off day). The generator never hides a conflict: weekly offs it cannot place safely are left unplaced and reported as errors. Issues have three levels: error, warning and preference.

**6. Which parts of the process did you automate, and which did you leave under human control? Why?**
Automated: demand calculation, weekly-off placement, validation and backup suggestions. Human-controlled: approving leave, editing cells, choosing which backup to use, and resolving conflicts the system cannot solve. A wrong automatic change to someone's schedule is costly, so the manager decides.

**7. If the company doubled its team and brand count, what would you change about your solution?**
Move data from localStorage to a real database with user accounts. Replace the greedy generator with an optimisation solver (such as OR-Tools) for better fairness across larger teams. Add pagination and filtering to the grid, and cache demand calculations.

**8. If you had one additional week to work on this, what would you improve first?**
A one-click "Assign backup" button, automatic regeneration after approved leave, CSV/Excel export, fairer rotation of weekly offs across months, and an approval flow for pod leads.