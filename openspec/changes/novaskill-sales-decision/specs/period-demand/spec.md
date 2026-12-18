# Spec Delta

## Purpose

Показывает коммерческому директору, как рос дневной поток NovaSkill с июня по август 2026 года и в какие часы этот поток приходит.

## ADDED Requirements

### Requirement: Three months stay on screen
The report MUST show June, July, and August 2026 together, with warm contacts per day and hot leads per day: June 92 and 9, July 127 and 14, August 176 and 18. The selected month MUST be visually distinct.

#### Scenario: August is selected on open
- **WHEN** the reader opens the report
- **THEN** all three months are visible with those daily volumes
- **AND** August is the selected month

### Requirement: Period switch updates demand
The report SHALL let the reader select June, July, or August. The selection MUST update warm contacts per day, hot leads per day, warm contacts per one hot lead, and useful hours. Useful hours MUST be 48.0 in August. June and July MUST scale 48 hours by that month's warm-plus-hot total divided by 194, shown to one decimal: June 25.0 and July 34.9. The ratio MUST be shown to one decimal: June 10.2, July 9.1, August 9.8.

#### Scenario: June volumes
- **WHEN** the reader selects June
- **THEN** the report shows 92 warm contacts per day, 9 hot leads per day, ratio 10.2, and 25.0 useful hours

#### Scenario: July volumes
- **WHEN** the reader selects July
- **THEN** the report shows 127 warm contacts per day, 14 hot leads per day, ratio 9.1, and 34.9 useful hours

#### Scenario: August volumes
- **WHEN** the reader selects August
- **THEN** the report shows 176 warm contacts per day, 18 hot leads per day, ratio 9.8, and 48 useful hours

### Requirement: Evening window follows the month
The report MUST show that 64% of contacts arrive from 18:30 to 22:30, that the department works 7 days a week, and that a launch peak usually lasts 2 days. Evening presence MUST equal 64% of the selected month's useful hours divided by 4, shown to one decimal. The 64% share and the clock window MUST NOT change with the month.

#### Scenario: August evening
- **WHEN** August is selected
- **THEN** the report shows 64%, the window 18:30–22:30, 7 days, a 2-day launch peak, and evening presence 7.7

#### Scenario: June evening
- **WHEN** the reader selects June
- **THEN** evening presence shows 4.0
- **AND** the share remains 64% and the window remains 18:30–22:30

#### Scenario: July evening
- **WHEN** the reader selects July
- **THEN** evening presence shows 5.6

### Requirement: Launch peak stays fixed
The report MUST show a launch-day average of 420 new contacts, a single-day peak of 690 new contacts, and a single-day peak of 86 hot leads. These three figures MUST NOT change when the month changes.

#### Scenario: July keeps the launch figures
- **WHEN** the reader selects July
- **THEN** the launch figures still show 420, 690, and 86
