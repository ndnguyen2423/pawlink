# Pet matching · PAW-73 (M2)

## Purpose

Return a reproducible set of currently eligible pets for validated UC13 criteria and explain each suggestion using only facts that the public record supports.

## ADDED Requirements

### Requirement: Current eligibility and mandatory constraints

For an authorized User, PawLink SHALL query only Published and Available records and require positive evidence for every mandatory condition. It SHALL enforce eligibility on the server before ranking and recheck returned facts after model processing. Matching SHALL leave business state unchanged.

#### Scenario: M2-01 Public visibility precedes scoring
- **GIVEN** pets with matching traits in Draft, Hidden, On Hold, Not Ready, Adopted and Published plus Available states
- **WHEN** matching runs across the catalogue
- **THEN** only Published plus Available pets can enter ranking, explanation payloads and results, regardless of preference scores

#### Scenario: M2-02 Unknown cannot satisfy a mandatory constraint
- **GIVEN** the PA4 seed and a requirement for a young small cat
- **WHEN** the server filters the candidates
- **THEN** Patches qualifies, Maple fails the age requirement and Bí Ngô is excluded because age is unknown
- **AND** a required colour with no verified colour field qualifies no pet

#### Scenario: M2-03 A listing changes during or after matching
- **GIVEN** an initially eligible candidate
- **WHEN** staff hide the listing or put the pet On Hold before the response is assembled
- **THEN** the stale candidate and its explanation are omitted from the response and a fresh match
- **AND** opening an older result link after the change invokes UC05 and reveals no unavailable record

### Requirement: Deterministic preference ordering

The backend SHALL rank all eligible candidates by the count of distinct verified preferences, one point per match, with ascending pet ID for ties. Unknown or unverified preferences SHALL contribute zero without excluding the pet. The response SHALL contain at most three results after ranking.

#### Scenario: M2-04 A preference changes the order
- **GIVEN** the original PA4 seed, required Cat and Small, and preferred trait “Tinh nghịch”
- **WHEN** PawLink ranks the verified candidates
- **THEN** the order is Maple (008), Patches (005), Bí Ngô (009)
- **AND** repeating the same preference does not give Maple extra points

#### Scenario: M2-05 Unknown colour and tied scores
- **GIVEN** Cat and Small are required and yellow is preferred
- **WHEN** PA4 has no recorded colour field
- **THEN** the results are Patches (005), Maple (008), Bí Ngô (009) in stable ID order, with colour shown as unknown
- **AND** a breed name or photo does not count as verified colour

#### Scenario: M2-06 Eligible results span multiple pages
- **GIVEN** more than one catalogue page of eligible animals and the highest-scoring eligible pet on the last page
- **WHEN** the server selects suggestions
- **THEN** that pet ranks first and the result limit is applied only after global ranking

### Requirement: Grounded explanations and public links

PawLink SHALL constrain model explanations to facts associated with the chosen candidate, show important unknowns and provide a link to the current public detail page. It SHALL NOT expose an unsupported claim, adoption recommendation to staff, approval, reservation or promise of success.

#### Scenario: M2-07 Show verified reasons and unknowns
- **GIVEN** a User requires a small cat and prefers a young one
- **WHEN** Bí Ngô appears with no recorded age
- **THEN** the reason identifies Cat and Small, labels age unknown and links to `/pets/00000000-0000-4000-8000-000000000009`
- **AND** no pet, listing, hold, application, appointment or request is modified

#### Scenario: M2-08 An explanation is invalid or late
- **GIVEN** an explanation cites another pet, invents health facts, promises adoption, changes ranking, fails validation or misses the shared deadline
- **WHEN** the server checks the model result
- **THEN** the invalid response is suppressed and the User receives a safe message and usable manual search, with no invented substitute or raw errors

#### Scenario: M2-09 No candidates remain
- **GIVEN** no currently public pet satisfies every requirement, including after the final check
- **WHEN** the system prepares the response
- **THEN** it states that no current pet meets the verified requirements and offers to revise the input or browse manually
- **AND** no requirement is relaxed and no explanation call is made for an initially empty set

### Requirement: Refill from the complete current eligible set

PawLink SHALL use the complete eligible pool after explanation, refresh changed selections at most once under the original 20-second budget, and report continuing change separately from a verified empty result.

#### Scenario: M2-10 A fourth candidate remains (PAW-99)
- **GIVEN** four qualifying candidates and the first three selected by score then ID
- **WHEN** all three become hidden or held before explanation completes
- **THEN** the backend reads the complete pool again and explains the fourth candidate with a fresh batch
- **AND** the old reasons are discarded, a new search excludes the first three and UC05 denies stale links

#### Scenario: M2-11 The replacement times out or changes again (PAW-99)
- **GIVEN** the first explanation completes after 19 seconds and the selection changed
- **WHEN** the refreshed explanation misses the remaining second or the second selection changes again
- **THEN** the User sees a change notice with retry and manual search, never an unverified empty claim or stale results
- **AND** this includes a sequence of eligible sets [A], [B], [] with valid explanations at 19,000 and 19,999 ms, while two initially empty reads follow M2-09
- **AND** if B is still eligible at 19,999 ms, return B with its new explanation

#### Scenario: M2-12 A catalogue read completes after the shared deadline
- **GIVEN** a catalogue query is still in flight when the shared 20 seconds expire
- **WHEN** the server has returned a safe failure or a change notice and the read later resolves
- **THEN** the late result is discarded without ranking, explaining or starting another read
- **AND** an initially empty result within budget still gets the second read required by M2-09

#### Scenario: M2-13 Only exact reason identifiers issued for the candidate are valid
- **GIVEN** the only issued options for a small cat are `f0` and `f1`
- **WHEN** the provider returns `f00`, `f01`, `f2` or an identifier issued only for another candidate
- **THEN** the server rejects the batch before rechecking the catalogue and offers manual discovery under M2-08
- **AND** either exact issued identifier may select the leading reason without changing the pet order

#### Scenario: M2-14 Use positive evidence for animal kinds within Other
- **GIVEN** eligible records for a parrot, a sparrow, a rabbit and a dog whose breed mentions rabbits
- **WHEN** a User requires a rabbit
- **THEN** only an Other record with a recognized rabbit breed qualifies
- **AND** a bird request can include a parrot while a parrot request cannot include a sparrow
- **AND** a missing or unrecognized breed cannot satisfy a requirement or earn a preference point
- **AND** a breed change during explanation triggers the same catalogue recheck as any other change to required evidence
