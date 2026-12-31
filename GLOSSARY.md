# Judo Championship Management

Domain language for organizing judo tournaments, conducting digital match scoring, and evaluating tournament bracket and pool classifications under the **International Judo Federation (IJF) Sport and Organisation Rules (August 2026)**.

## Tournament & Competition Structures

**Tournament**:
A named sports event grouping multiple **Category** divisions under a single identifier.
_Avoid_: Championship, competition, event

**Category**:
A distinct competition division within a **Tournament**, defined by age, gender, weight class, contest duration, and competition format (**Single Pool**, **Double Pool**, or **Brackets**).
_Avoid_: Division, bracket, group

**Single Pool**:
A round-robin **Category** format where every **Judoka** faces all other **Judoka** in the division.
_Avoid_: Round robin, pool, league

**Double Pool**:
A **Category** format for 4 or more **Judoka** splitting athletes into two separate pools (Pool A and Pool B) followed by crossover semifinals and a gold medal final, awarding two Bronze medals (3rd ex-aequo) to semifinal losers (an explicit club override to IJF Sec. 2.6.2 when 4–5 **Judoka** compete).
_Avoid_: Dual pool, two-tier pool

**Brackets**:
A double-elimination **Category** tree following the IJF _Full Repechage_ system, pairing a championship winner tree with a complete **Repechage** tree to contest two bronze medals.
_Avoid_: 2KO, knockout, elimination ladder

**Repechage**:
The secondary path within **Brackets** that gives **Judoka** defeated in championship rounds the opportunity to compete for bronze medals.
_Avoid_: Loser bracket, consolation ladder

**Bye**:
An empty **Match** slot assigned when a **Category** size is uneven or not a power of two, advancing the lone **Judoka** without a contest.
_Avoid_: Walkover, free pass

## Competitors, Match Execution & Display

**Judoka**:
A judo athlete registered in a **Category** representing a **Club**.
_Avoid_: Athlete, competitor, fighter, player

**Weigh-in**:
The pre-competition weight verification confirming that a **Judoka** meets the weight limit for their registered **Category**.
_Avoid_: Weight check, weight ok, weigh check

**Club**:
A judo sports organization or dojo to which one or more **Judoka** belong.
_Avoid_: Team, school, association

**Match**:
A single scheduled contest between a **White Judoka** and a **Blue Judoka** within a **Category**.
_Avoid_: Bout, fight, game

**White Judoka**:
The **Judoka** occupying the first (top) draw slot of a **Match**, wearing a white judogi or sash.
_Avoid_: First fighter, home competitor

**Blue Judoka**:
The **Judoka** occupying the second (bottom) draw slot of a **Match**, wearing a blue judogi or sash.
_Avoid_: Second fighter, away competitor

**Spectator Scoreboard**:
The public, read-only display view mirroring the live **Match** state, scores, **Match Timer**, **Osae-komi**, and upcoming contest for spectators and officials on a secondary screen.
_Avoid_: Public view, local view, TV view

## Scoring, Penalties & Special Outcomes (IJF 2026 Rules)

**Ippon**:
The highest technical score in judo, which immediately awards victory and concludes the **Match**.
_Avoid_: Knockout, full point

**Waza-ari**:
A major technical score awarded for a substantial throwing technique or a 10 to 19 second **Osae-komi**.
_Avoid_: Half point, near-ippon

**Waza-ari-awasete-ippon**:
The accumulation of two **Waza-ari** by the same **Judoka** in one **Match**, awarding immediate victory by **Ippon**.
_Avoid_: Double waza-ari, two-half-points

**Yuko**:
A minor technical score awarded for a lesser throwing technique or a 5 to 9 second **Osae-komi**, breaking ties when **Waza-ari** counts are equal without accumulating into **Waza-ari**.
_Avoid_: Quarter point, minor score, koka

**Shido**:
A penalty awarded for minor infringements, non-combativity, or prohibited postures; two **Shido** do not decide a tied **Match**, while a third triggers **Hansoku-make**.
_Avoid_: Warning, yellow card, foul

**Hansoku-make**:
A disqualification resulting from accumulating three **Shido** penalties or from a **Direct Hansoku-make**, awarding the **Match** to the opponent.
_Avoid_: Red card, expulsion, forfeit

**Direct Hansoku-make**:
An immediate **Hansoku-make** awarded for a single grave infringement, either allowing the **Judoka** to continue in the **Tournament** (technical infringement) or excluding them from the entire **Tournament** (act against the spirit of judo).
_Avoid_: Instant red card, direct disqualification

**Double Hansoku-make**:
Simultaneous disqualification of both **Judoka** in a **Match** (recorded `0-0`), advancing neither athlete, awarding 2nd place (Silver) to both in a gold final and 5th place to both in a bronze final or semifinal.
_Avoid_: Mutual red card, dual disqualification

**Fusen-gachi**:
Victory by default awarded when the opposing **Judoka** fails to appear on the mat for a scheduled **Match**.
_Avoid_: No-show win, walkover

**Kiken-gachi**:
Victory by withdrawal awarded when the opposing **Judoka** cannot start or continue a **Match** due to injury or withdrawal.
_Avoid_: Injury win, retirement

## Timing & Groundwork Controls

**Match Timer**:
The official countdown clock tracking regulation fight time for a **Match**, reversing into an elapsed-time count-up during **Golden Score**.
_Avoid_: Main clock, stopwatch

**Mate**:
The referee command pausing the **Match Timer** and terminating any active **Osae-komi** outside **Osae-komi Extra Time**.
_Avoid_: Stop, pause

**Osae-komi**:
An immobilization timer tracking a valid groundwork hold applied by one **Judoka** against the other, automatically escalating through **Yuko**, **Waza-ari**, and **Ippon**.
_Avoid_: Hold-down, pin clock

**Osae-komi Extra Time**:
The continuation of a **Match** past zero on the **Match Timer** while an **Osae-komi** is active, lasting until the holding **Judoka** achieves a winning score or the hold is broken by **Toketa**.
_Avoid_: Hold overtime, pin extension

**Toketa**:
The referee command indicating that the pinned **Judoka** has escaped an active **Osae-komi**, stopping the immobilization clock while preserving any score already achieved.
_Avoid_: Hold broken, pin break

**Sonomama**:
The referee command freezing both the **Match Timer** and an active **Osae-komi** simultaneously without breaking the groundwork position.
_Avoid_: Freeze, hold still

**Yoshi**:
The referee command resuming both the **Match Timer** and the frozen **Osae-komi** after **Sonomama**.
_Avoid_: Resume, fight on

**Golden Score**:
Sudden-death overtime initiated when regulation time expires with identical technical scores, won immediately by the first technical score (including a 5-second **Yuko** **Osae-komi**) or **Hansoku-make**.
_Avoid_: Overtime, sudden death

## Standings & Tie-Breaking

**Match Points**:
Primary round-robin standing criterion representing contests won by a **Judoka** within a **Single Pool** or **Double Pool** subgroup.
_Avoid_: Win points, table points

**Evaluation Points**:
Secondary round-robin standing criterion aggregating technical score quality achieved by a **Judoka** across pool **Match** contests.
_Avoid_: Quality points, technique points

**Circle of Beating**:
A cyclic tie among three or more **Judoka** with identical **Match Points** and **Evaluation Points** where each defeated another in the tied group.
_Avoid_: Circular tie, three-way tie

**Remaining Time in Win**:
The net remaining contest time accumulated across victories—positive for regulation wins and negative for **Golden Score** wins—used by the current pool engine to break a **Circle of Beating**.
_Avoid_: Fight duration, total match time

**Podium**:
The medal classification of a completed **Category** following IJF rules by default—one Gold (1st) and one Silver (2nd) for 2 **Judoka**; one Gold, one Silver, and one Bronze (3rd) for 3–5 **Judoka**; and one Gold, one Silver, and two Bronze (3rd ex-aequo) medals for 6 or more **Judoka**—with explicit club overrides allowing two Bronze medals for 4–5 **Judoka** in **Double Pool** or when the opt-in double-bronze option is enabled on a **Single Pool**.
_Avoid_: Top three, single bronze

**Club Ranking**:
The aggregate **Tournament** medal table ranking each **Club** by total Gold, Silver, and Bronze medals earned on completed **Category** **Podium** results.
_Avoid_: Team standings, club medal tally

## Access & Roles

**Operator**:
An approved user authorized to manage **Tournament** **Category** divisions, conduct **Weigh-in** verification, print competition sheets, and score live **Match** contests.
_Avoid_: User, table judge, staff, regular admin

**Administrator**:
An **Operator** with additional privileges to review access requests, pre-authorize accounts, approve or revoke access, and manage roles.
_Avoid_: Superadmin, owner, root
