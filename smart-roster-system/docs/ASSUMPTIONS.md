# Assumptions

1. Week runs Monday to Sunday.
2. Each employee gets 1 weekly off per week by default (configurable per employee).
3. An employee should not work more than 6 days in a row (warning, not error).
4. Calendar rules belong to the process, not the employee. Employee availability is calculated separately.
5. A process needs minStaff people on every required day. Specific dates can override this number.
6. An employee on several processes counts toward each of them. Someone on weekly off, leave, comp-off or holiday does not count.
7. An employee gets a public holiday off only if every process they work on is closed that day.
8. Mandatory rules (coverage, approved leave, fixed holidays) always beat preferences (preferred weekly-off day).
9. Approved leaves and comp-offs are fixed. The generator never moves them.
10. If a requirement cannot be met, the system flags it as a conflict. It never hides it.
11. Pod leads are also employees and are scheduled like anyone else.
12. Dates use the format YYYY-MM-DD. Day numbers follow JavaScript (0 = Sunday).
13. One shift per day. Shift timings are out of scope. "Overlapping responsibilities" is flagged as a warning when one employee carries too many processes on a day.
14. Sample data has 25 brands: 20 solo (80%) and 5 multi-person (2 or 3 people).
15. Zestiva is a deliberate solo brand with a 365-day process. It cannot give its only employee a weekly off without a backup, so the system must flag it.
16. Meera Pillai works on FitFuel and PureHome (cross-brand employee).
17. FitFuel CS needs 2 people on 31 Dec 2026 (date override).
18. First employee listed in each pod is that pod's lead.