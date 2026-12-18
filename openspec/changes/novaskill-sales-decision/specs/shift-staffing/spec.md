# Spec Delta

## Purpose

Считает нагрузку на менеджера в смене и штат NovaSkill для выбранного месяца: потребность, график 5/2, график в 6 смен и резерв.

## ADDED Requirements

### Requirement: Shift slider
The report SHALL let the reader set managers on shift to any integer from 2 through 16. The initial value MUST be 7. The value MUST stay when the month or the funnel changes.

#### Scenario: Opens at seven
- **WHEN** the reader opens the report
- **THEN** managers on shift equal 7

#### Scenario: Value survives June
- **WHEN** the reader sets managers on shift to 5 and then selects June
- **THEN** managers on shift remain 5

### Requirement: Load and one status
Load per person MUST equal the selected month's useful hours divided by managers on shift, shown to one decimal. The report MUST show exactly one status, taken from the unrounded load: deficit when load is above 7 hours, balance when load is above 6 and at most 7, reserve when load is at most 6.

#### Scenario: August at seven is balance
- **WHEN** August is selected and 7 managers are on shift
- **THEN** load shows 6.9 hours
- **AND** the status is balance

#### Scenario: August at six is deficit
- **WHEN** August is selected and 6 managers are on shift
- **THEN** load shows 8.0 hours
- **AND** the status is deficit

#### Scenario: August at eight is reserve
- **WHEN** August is selected and 8 managers are on shift
- **THEN** load shows 6.0 hours
- **AND** the status is reserve

#### Scenario: July at five stays balance
- **WHEN** July is selected and 5 managers are on shift
- **THEN** load shows 7.0 hours
- **AND** the status is balance

#### Scenario: June at seven is reserve
- **WHEN** June is selected and 7 managers are on shift
- **THEN** the status is reserve

### Requirement: Roster for the selected month
For the selected month the report MUST show shift need as useful hours divided by 7, a 5/2 base as useful hours divided by 5, a 6-shift roster as useful hours divided by 6, and a reserve roster as the 5/2 base plus 2. Headcount MUST be a whole number rounded up. The page MUST label +2 as an assumption that is not in the brief, and MUST label the 6-shift roster as an alternative schedule, not as the reserve.

#### Scenario: August roster
- **WHEN** August is selected
- **THEN** the report shows shift need 6.9 and 7 people, base 10, 6-shift roster 8, and reserve 12
- **AND** the reserve is marked as an assumption
- **AND** the 6-shift line is marked as an alternative schedule

#### Scenario: June roster
- **WHEN** June is selected
- **THEN** the report shows shift need 3.6 and 4 people, base 5, 6-shift roster 5, and reserve 7

#### Scenario: July roster
- **WHEN** July is selected
- **THEN** the report shows shift need 5.0 and 5 people, base 7, 6-shift roster 6, and reserve 9

### Requirement: Contractor baseline
The report MUST show the outsourced team as 12 managers on the roster, 9.2 on shift on average, 96 call attempts and 118 messages per manager per day, 128 minutes on the phone, and 6.2 hours of recorded activity. These figures MUST NOT change with the slider or the month. A mark of 9.2 MUST stay visible next to the slider.

#### Scenario: Baseline ignores the slider
- **WHEN** the reader sets managers on shift to 4
- **THEN** the contractor figures still show 12, 9.2, 96, 118, 128 minutes, and 6.2 hours
- **AND** the 9.2 mark is still visible
