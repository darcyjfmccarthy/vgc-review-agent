# Spec: Agentic VGC Preparation and Replay Review Assistant

## 1. Product overview

Build an agentic Pokémon VGC preparation assistant that helps a player:

1. Maintain a fixed “active team” from a Poképaste or Showdown importable.
2. Theory matchups between the active team and an opponent’s team.
3. Review Pokémon Showdown best-of-three replay sets retrospectively.
4. Compare replay outcomes against prior matchup theory.
5. Store, retrieve, and refine matchup-specific strategic notes over time.
6. Use deterministic tools, especially team parsing, replay parsing, and damage calculation, to ground all strategic reasoning.

The app should behave like a serious VGC prep partner or coach. It should not attempt to play games live. Its purpose is **preparation, retrospective review, and strategic memory**.

The system should also be straightforward to run and deploy in a containerized environment. Docker should be treated as a first-class deployment target so the app can be run locally or self-hosted with minimal machine-specific setup.

The primary product experience should be a web application with a TypeScript frontend talking to a Python backend API.

## 2. Non-goals

The system should **not**:

- Play Pokémon battles automatically.
- Provide live in-game decision support.
- Make unsupported claims about damage rolls, KO chances, speed interactions, or survival benchmarks without using deterministic tools where possible.
- Treat LLM output as factual when it conflicts with parsed logs, team data, or damage calculator results.
- Save strategic conclusions to memory without evidence and clear uncertainty metadata.
- Assume there is always one objectively correct line in a matchup.

The app should prioritise:

```text
Structured data first.
Tool-grounded reasoning second.
Evidence-backed memory third.
```

## 3. Core user workflows

### 3.1 Set active team

The user provides:

```text
- A Poképaste link, or
- Raw Pokémon Showdown importable text
```

The system should:

1. Parse the team deterministically.
2. Store it as the user’s active team.
3. Generate a stable team ID or fingerprint.
4. Display the parsed team for confirmation.
5. Use this active team as the default “my team” for all matchup and replay workflows.

Example user input:

```text
Set this as my active team: https://pokepast.es/...
```

Expected output:

```text
Active team saved: Koraidon Balance v1

Parsed:
- Koraidon @ ...
- Flutter Mane @ ...
- ...
```

### 3.2 Theory a matchup

The user provides:

```text
- Opponent Poképaste link, or
- Raw opponent Showdown importable
```

The system should:

1. Parse the opponent team.
2. Compare it against the active team.
3. Retrieve any existing matchup memory for this exact team or similar archetypes.
4. Use the damage calculator for any claims involving damage, KOs, survival, or relevant benchmarks.
5. Produce a structured matchup plan.
6. Mark assumptions, uncertain claims, and required follow-up tests.

The output should be strategic and practical, not generic.

The system should answer questions like:

- What are the opponent’s main threats?
- What are my likely win conditions?
- What leads should I test first?
- What board states am I trying to create?
- What board states am I trying to avoid?
- What does tera need to be saved for?
- What are the highest-risk opposing lines?
- What damage calculations are decisive?
- What should I test in practice games?

### 3.3 Review a replay or BO3 set

The user provides:

```text
- One Pokémon Showdown replay link, or
- Two to three Pokémon Showdown replay links from a best-of-three set, or
- Raw battle logs
```

The system should:

1. Fetch and parse the logs deterministically.
2. Identify player sides and align the user’s active team to the correct side.
3. Extract key battle facts:
   - winner
   - leads
   - brought Pokémon
   - unrevealed Pokémon where relevant
   - tera usage
   - revealed moves
   - revealed items
   - KOs
   - major damage events
   - status events
   - speed/order observations
   - board state per turn
4. Compare the game or set against existing matchup theory.
5. Identify turning points, good decisions, mistakes, and alternative lines.
6. Distinguish:
   - factual observations
   - strategic inferences
   - recommendations
   - uncertain assumptions
7. Produce a structured review.
8. Suggest memory updates, but do not silently overgeneralise from a small sample.

### 3.4 Maintain matchup memory

The system should maintain structured matchup notes over time.

Memory should support:

- exact team matchup notes
- archetype-level notes
- confirmed lines
- failed lines
- uncertain lines
- damage benchmarks
- common opponent adaptations
- open questions
- recommended tests
- replay evidence references

Memory should be evidence-backed.

A memory note should include:

```text
- what was learned
- source type: theory / replay / manual user note / calc
- confidence level
- scope: exact team / similar archetype / general principle
- evidence reference, such as game number and turn number
- whether the note is confirmed, invalidated, or still under testing
```

Bad memory update:

```text
Never lead Koraidon + Flutter Mane into this matchup.
```

Better memory update:

```text
Koraidon + Flutter Mane failed in Game 2 when the opponent led Indeedee-F + Calyrex-S and preserved redirection. This may require anti-redirection support or a different Turn 1 target priority. Needs more testing before treating it as a bad lead generally.
```

## 4. Intended architecture

Use a **single orchestrator agent with deterministic tools**, not a true multi-agent system for the first implementation.

Conceptual architecture:

```text
TypeScript Frontend
-> Python API
-> VGC Coach Agent
   -> Team Parser Tool
   -> Replay Parser Tool
   -> Damage Calculator Tool
   -> Matchup Memory Tool
   -> Similar Team / Archetype Retrieval Tool
   -> Line Evaluator Tool
   -> Report Generator
```

The agent should orchestrate tool calls and reasoning steps. It should not be responsible for parsing raw logs or calculating damage using free-form reasoning.

Deployment should also follow a simple container-first model:

```text
Docker services
-> frontend
-> backend API
-> deterministic tools
-> persistent storage
-> generated reports
```

The application should be designed so it can run:

- locally without Docker during development
- in Docker for reproducible local setup
- in Docker Compose or a similar orchestrator for self-hosted deployment

The frontend should own structured workflow screens, report presentation, and note approval actions. The backend should own orchestration, tool execution, persistence, and report generation.

## 5. Tooling requirements

### 5.1 Team parser tool

Input:

```text
- Poképaste URL, or
- Raw Showdown importable
```

Output:

```json
{
  "team_id": "string",
  "team_name": "string | null",
  "format": "string | null",
  "pokemon": [
    {
      "species": "string",
      "nickname": "string | null",
      "item": "string | null",
      "ability": "string | null",
      "tera_type": "string | null",
      "nature": "string | null",
      "evs": {
        "hp": 0,
        "atk": 0,
        "def": 0,
        "spa": 0,
        "spd": 0,
        "spe": 0
      },
      "ivs": {
        "hp": 31,
        "atk": 31,
        "def": 31,
        "spa": 31,
        "spd": 31,
        "spe": 31
      },
      "moves": ["string"],
      "level": 50,
      "gender": "string | null"
    }
  ],
  "raw_importable": "string"
}
```

The parser should be deterministic. The LLM should not be used as the primary parser.

### 5.2 Replay parser tool

Input:

```text
- Pokémon Showdown replay URL, or
- Raw battle log
```

Output:

```json
{
  "replay_id": "string",
  "format": "string",
  "players": {
    "p1": "string",
    "p2": "string"
  },
  "winner": "p1 | p2 | null",
  "turn_count": 0,
  "teams_preview": {
    "p1": ["string"],
    "p2": ["string"]
  },
  "leads": {
    "p1": ["string", "string"],
    "p2": ["string", "string"]
  },
  "brought_pokemon": {
    "p1": ["string"],
    "p2": ["string"]
  },
  "teras": [
    {
      "turn": 0,
      "player": "p1 | p2",
      "pokemon": "string",
      "tera_type": "string"
    }
  ],
  "revealed_moves": [
    {
      "turn": 0,
      "player": "p1 | p2",
      "pokemon": "string",
      "move": "string"
    }
  ],
  "revealed_items": [
    {
      "turn": 0,
      "player": "p1 | p2",
      "pokemon": "string",
      "item": "string",
      "reveal_reason": "string"
    }
  ],
  "kos": [
    {
      "turn": 0,
      "fainted_pokemon": "string",
      "fainted_player": "p1 | p2",
      "cause": "string | null"
    }
  ],
  "turns": [
    {
      "turn": 0,
      "events": [],
      "board_start": {},
      "board_end": {},
      "notes": []
    }
  ],
  "raw_log": "string"
}
```

The replay parser should prioritise factual accuracy over interpretive richness.

### 5.3 Damage calculator tool

The app should integrate a deterministic Pokémon damage calculator.

Input:

```json
{
  "attacker": {},
  "defender": {},
  "move": "string",
  "field": {
    "weather": "string | null",
    "terrain": "string | null",
    "reflect": false,
    "light_screen": false,
    "aurora_veil": false,
    "friend_guard": false,
    "helping_hand": false,
    "other_modifiers": []
  }
}
```

Output:

```json
{
  "damage_rolls": [0],
  "min_damage": 0,
  "max_damage": 0,
  "min_percent": 0.0,
  "max_percent": 0.0,
  "ko_chance": 0.0,
  "survival_chance": 0.0,
  "assumptions": []
}
```

The system should call this tool before making claims such as:

- “X always KOs Y.”
- “X survives Y.”
- “This is a roll.”
- “This double-up covers the slot.”
- “This tera is required to survive.”

If a calc is impossible due to missing data, the agent should say so and expose the missing assumptions.

### 5.4 Matchup memory tool

The memory tool should support:

- saving matchup notes
- retrieving exact matchup notes
- retrieving similar matchup notes
- retrieving archetype-level notes
- updating or invalidating prior notes
- linking memory notes to evidence

Memory note schema:

```json
{
  "note_id": "string",
  "my_team_id": "string",
  "opponent_team_id": "string | null",
  "opponent_team_fingerprint": "string | null",
  "archetype_tags": ["string"],
  "format": "string",
  "note_type": "confirmed_line | failed_line | theory_line | damage_benchmark | open_question | opponent_adaptation | general_observation",
  "status": "confirmed | invalidated | testing | theory_only",
  "content": "string",
  "evidence": [
    {
      "source_type": "replay | theory | calc | manual_note",
      "source_id": "string | null",
      "game_number": 0,
      "turn": 0,
      "description": "string"
    }
  ],
  "confidence": "low | medium | high",
  "created_at": "datetime",
  "updated_at": "datetime"
}
```

## 6. Agent behaviour requirements

The agent should be a careful strategic analyst.

It should:

- Use parsed structured data instead of raw text wherever possible.
- Use damage calculator results for damage claims.
- Cite replay turns when reviewing games.
- Separate facts, inferences, and recommendations.
- Make uncertainty explicit.
- Avoid generic advice.
- Give concrete, testable lines.
- Identify assumptions that need validation.
- Compare game outcomes against prior matchup theory.
- Suggest memory updates conservatively.

The agent should not:

- Invent Pokémon, moves, items, abilities, or tera types.
- Invent events that did not happen in the replay.
- Treat unrevealed information as known.
- Confuse player sides.
- Overgeneralise from one replay.
- Call a line bad without explaining the board state and assumptions.
- Make confident KO or survival claims without calculation support.

## 7. Strategic reasoning principles

The agent should reason in terms of:

- leads
- back Pokémon
- board states
- speed control
- redirection
- fake out pressure
- weather
- terrain
- positioning
- resource preservation
- tera timing
- win conditions
- endgame plans
- opponent adaptation across BO3
- information revealed between games
- variance versus decision quality

The agent should classify claims as:

```text
Fact: directly supported by parsed team data, replay logs, or calc output.
Inference: a strategic interpretation of facts.
Recommendation: a suggested action or line to test.
Assumption: something not known but required for the recommendation.
Open question: something that needs testing or calculation.
```

Example:

```text
Fact:
On Turn 3, Koraidon terastallized and targeted Indeedee-F.

Inference:
This suggests the line prioritised removing redirection before addressing Calyrex-S.

Recommendation:
Test whether a different lead can pressure Calyrex-S while ignoring Indeedee-F for one turn.

Open question:
Does Flutter Mane + Koraidon damage actually remove Indeedee-F through the expected bulk?
```

## 8. Matchup theory output schema

When theorying a matchup, the system should output structured data similar to:

```json
{
  "matchup_id": "string",
  "my_team_id": "string",
  "opponent_team_id": "string",
  "matchup_summary": "string",
  "opponent_core_threats": [
    {
      "pokemon": "string",
      "why_it_matters": "string",
      "relevant_assumptions": []
    }
  ],
  "my_win_conditions": [
    {
      "win_condition": "string",
      "how_to_enable": "string",
      "failure_modes": []
    }
  ],
  "default_gameplan": {
    "preferred_leads": [
      {
        "lead": ["string", "string"],
        "backs": ["string", "string"],
        "purpose": "string",
        "turn_1_options": [],
        "risks": [],
        "confidence": "low | medium | high"
      }
    ],
    "bad_or_risky_leads": [
      {
        "lead": ["string", "string"],
        "why_risky": "string"
      }
    ],
    "early_game_priorities": [],
    "mid_game_plan": [],
    "endgame_conditions": []
  },
  "tera_plan": {
    "preferred_tera_users": [],
    "tera_should_be_saved_for": [],
    "dangerous_early_tera_commitments": []
  },
  "danger_lines": [
    {
      "opponent_line": "string",
      "why_dangerous": "string",
      "possible_responses": []
    }
  ],
  "damage_calcs": [
    {
      "claim": "string",
      "calc_result": {},
      "impact_on_strategy": "string"
    }
  ],
  "open_questions": [
    {
      "question": "string",
      "how_to_test": "string",
      "priority": "low | medium | high"
    }
  ],
  "confidence": "low | medium | high"
}
```

## 9. BO3 review output schema

When reviewing a set, the system should output structured data similar to:

```json
{
  "set_summary": {
    "result": "win 2-0 | win 2-1 | loss 1-2 | loss 0-2 | unknown",
    "overall_assessment": "string",
    "main_reason_for_result": "string",
    "confidence": "low | medium | high"
  },
  "game_reviews": [
    {
      "game_number": 1,
      "result": "win | loss | unknown",
      "chosen_lead": ["string", "string"],
      "opponent_lead": ["string", "string"],
      "brought_pokemon": ["string"],
      "opponent_brought_pokemon": ["string"],
      "lead_assessment": "string",
      "turning_points": [
        {
          "turn": 0,
          "board_state": "string",
          "decision_or_event": "string",
          "why_it_mattered": "string",
          "alternative_lines": [
            {
              "line": "string",
              "pros": [],
              "cons": [],
              "requires_calc": false,
              "confidence": "low | medium | high"
            }
          ]
        }
      ],
      "good_decisions": [],
      "major_mistakes_or_questionable_decisions": [],
      "missed_information": [],
      "variance_events": [],
      "damage_calcs_relevant_to_review": [],
      "game_takeaway": "string"
    }
  ],
  "set_adaptation_review": {
    "what_changed_between_games": [],
    "what_opponent_adapted_to": [],
    "what_user_adapted_to": [],
    "missed_adjustments": [],
    "recommended_adjustment_for_next_set": "string"
  },
  "comparison_to_prior_matchup_theory": {
    "confirmed_theory": [],
    "invalidated_theory": [],
    "partially_supported_theory": [],
    "new_questions": []
  },
  "proposed_memory_updates": [
    {
      "note_type": "confirmed_line | failed_line | theory_line | damage_benchmark | open_question | opponent_adaptation | general_observation",
      "status": "confirmed | invalidated | testing | theory_only",
      "content": "string",
      "evidence": [],
      "confidence": "low | medium | high"
    }
  ]
}
```

## 10. Evaluation requirements

The system must include an evaluation harness.

Evals should be divided into:

```text
1. Parser correctness evals
2. Damage calculator evals
3. Replay-grounding evals
4. Strategic-quality evals
5. Memory-update evals
```

### 10.1 Parser correctness evals

Team parser tests should verify:

- species
- item
- ability
- tera type
- EVs
- IVs
- nature
- moves
- level
- gender

Replay parser tests should verify:

- winner
- leads
- turn count
- KOs
- tera usage
- revealed moves
- revealed items
- brought Pokémon
- player side mapping

### 10.2 Damage calculator evals

Damage calc tests should verify:

- damage ranges
- KO chances
- survival chances
- weather modifiers
- terrain modifiers
- tera interactions
- spread move modifiers
- doubles-specific modifiers where relevant

The agent should fail evals if it makes unsupported KO or survival claims without calling the calculator.

### 10.3 Replay-grounding evals

Replay review evals should check whether the agent:

- cites actual turns
- avoids hallucinated events
- correctly identifies leads and brought Pokémon
- correctly identifies tera usage
- correctly distinguishes revealed and unrevealed information
- identifies plausible turning points
- avoids blaming variance where the replay does not support it
- does not ignore games in a BO3 set

### 10.4 Strategic-quality evals

Strategic outputs should be judged using a rubric.

Criteria:

1. Threat identification
2. Win condition clarity
3. Lead logic
4. Tera planning
5. Speed and board-state awareness
6. Damage-calc awareness
7. Contingency planning
8. Uncertainty handling
9. Specificity
10. Practical testability

The goal is not to prove the agent always finds the optimal line. The goal is to ensure it reasons like a careful, evidence-grounded VGC analyst.

### 10.5 Memory-update evals

Memory updates should be checked for:

- evidence support
- appropriate confidence
- no overgeneralisation
- clear source reference
- correct status: confirmed, invalidated, testing, or theory-only
- preservation of uncertainty
- no contradiction with replay facts

## 11. Red-flag failures

The system should automatically fail or flag outputs that:

- invent Pokémon not in the team or replay
- invent moves not in the paste or not revealed
- invent items, abilities, or tera types
- claim KOs or survival benchmarks without calc support
- say a Pokémon was brought when it was not
- confuse player sides
- ignore one or more games in a BO3 review
- update memory with unsupported conclusions
- treat unknown information as known
- give generic advice with no team-specific references
- overgeneralise from a single game or small sample

## 12. Suggested storage entities

### Team

```json
{
  "team_id": "string",
  "name": "string",
  "format": "string",
  "pokemon": [],
  "raw_importable": "string",
  "created_at": "datetime",
  "updated_at": "datetime"
}
```

### Matchup

```json
{
  "matchup_id": "string",
  "my_team_id": "string",
  "opponent_team_id": "string",
  "format": "string",
  "archetype_tags": [],
  "created_at": "datetime",
  "updated_at": "datetime"
}
```

### Matchup Plan

```json
{
  "plan_id": "string",
  "matchup_id": "string",
  "plan": {},
  "confidence": "low | medium | high",
  "created_at": "datetime"
}
```

### Replay

```json
{
  "replay_id": "string",
  "url": "string | null",
  "format": "string",
  "parsed_log": {},
  "raw_log": "string",
  "created_at": "datetime"
}
```

### Set Review

```json
{
  "set_review_id": "string",
  "matchup_id": "string",
  "replay_ids": [],
  "review": {},
  "created_at": "datetime"
}
```

### Damage Calc

```json
{
  "calc_id": "string",
  "input": {},
  "result": {},
  "created_at": "datetime"
}
```

### Matchup Memory Note

```json
{
  "note_id": "string",
  "my_team_id": "string",
  "opponent_team_id": "string | null",
  "archetype_tags": [],
  "note_type": "string",
  "status": "string",
  "content": "string",
  "evidence": [],
  "confidence": "low | medium | high",
  "created_at": "datetime",
  "updated_at": "datetime"
}
```

Storage should be abstracted behind repositories so the first implementation can use SQLite with a mounted Docker volume, while later deployments can swap to Postgres or another database without rewriting core workflow logic.

## 13. Interface expectations

The preferred interface is a web app with a TypeScript frontend.

Minimum useful UI:

- Set active team
- View active team
- Paste opponent team
- Generate matchup theory
- Submit replay links
- Generate replay or BO3 review
- View matchup memory
- Approve, edit, or reject proposed memory updates
- Query previous matchup notes

Recommended frontend characteristics:

- TypeScript-based
- optimized for structured screens rather than chat alone
- able to display report sections alongside supporting evidence
- able to surface pending memory updates with explicit approve, edit, and reject actions

Suggested top-level screens:

- Active Team
- Matchup Prep
- Replay Review
- Memory
- Reports

The CLI can still exist for development, testing, and batch workflows, but it should not be treated as the primary long-term interface.

Deployment expectations:

- the app should ship with a `Dockerfile`
- local deployment should be supported through `docker compose`
- Docker Compose should support both frontend and backend services
- persistent data such as the database, cached inputs, and generated reports should be stored on mounted volumes
- configuration should be environment-variable driven so the same image can run in development and deployment environments

The backend architecture should not depend heavily on the frontend framework, but the product should be designed with a web UI as the default experience.

## 14. Report style

Outputs should be readable by a serious VGC player.

Reports should be:

- specific
- structured
- evidence-backed
- concise where possible
- explicit about uncertainty
- practical for testing

Avoid vague advice such as:

```text
Play aggressively and maintain offensive pressure.
```

Prefer concrete advice such as:

```text
Test Koraidon + Flutter Mane as an opening lead only if the opponent lacks immediate redirection pressure. Into Indeedee-F + Calyrex-S, this line may require either committing damage into Indeedee-F immediately or bringing a support option that prevents Calyrex-S from freely setting the pace. This needs damage validation before being treated as a default line.
```

## 15. Final product goal

The intended final state is a VGC analysis system that creates a feedback loop:

```text
Active team
→ opponent team
→ matchup theory
→ practice BO3
→ replay review
→ memory update
→ improved matchup theory
```

The system should become more useful as the player practices, because it accumulates evidence-backed matchup knowledge and can re-evaluate prior assumptions when new replay evidence contradicts them.

The success criterion is not whether the agent always recommends the objectively best line. The success criterion is whether it consistently produces grounded, testable, strategically useful analysis that helps the player prepare better and learn faster from practice.
