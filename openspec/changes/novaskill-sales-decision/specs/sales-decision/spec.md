# Spec Delta

## Purpose

Даёт коммерческому директору вывод: свой штат сам скорость не поднимает. Закрывают два правила — человек отвечает первым, и вечером в окне около 8 человек. 7, 10 и 12 остаются размером августа.

## ADDED Requirements

### Requirement: Verdict is visible without a click
On load, before the recommendation is opened, the report MUST show that an in-house roster alone does not fix speed. It MUST name two rules: a human answers first, and about 8 people are present in the 18:30–22:30 window. It MUST show 7, 10, and 12 as August's size.

#### Scenario: First screen
- **WHEN** the reader opens the report
- **THEN** the verdict says the roster alone does not fix speed, names a human answering first and about 8 people in the evening window, and shows 7, 10, and 12
- **AND** the recommendation panel is closed

### Requirement: Outsource speed stays on the page
The report MUST show a median first touch of 8 hours 40 minutes, 6% of leads answered within 15 minutes, and 34% answered within 3 working hours. It MUST also show that on 65% of incoming messages automation answers first, and a human joins later or does not join. These facts MUST NOT change with the month, the funnel, or the slider.

#### Scenario: Speed survives the controls
- **WHEN** the reader selects June and sets managers on shift to 4
- **THEN** the speed figures still show 8 ч 40 мин, 6%, 34%, and 65%
- **AND** the 65% line says a human joins later or does not join

### Requirement: Recommendation button opens the method
The report MUST include a control labeled «Показать рекомендацию». Activating it MUST show a recommendation the reader can close. The recommendation MUST say an in-house roster does not by itself fix first response. It MUST require a human to answer first and about 8 people in the 18:30–22:30 window. It MUST name August rosters 7, 10, and 12 as that month's size, and MUST say launch days of 420 to 690 contacts are a two-day protocol.

#### Scenario: Open and close
- **WHEN** the reader activates «Показать рекомендацию»
- **THEN** the recommendation says the roster alone does not fix first response, requires a human first and about 8 people in the evening window, names 7, 10, and 12, and states the two-day launch protocol
- **WHEN** the reader closes the recommendation
- **THEN** the recommendation panel is closed

### Requirement: Recommendation names the human gap
The open recommendation MUST state that on 65% of incoming messages automation answers first and a human joins later or does not join.

#### Scenario: Human gap is named
- **WHEN** the reader opens the recommendation
- **THEN** the text states that on 65% of messages a human joins later or does not join

### Requirement: Recommendation names the current shift status
The open recommendation MUST name the current shift status: deficit, balance, or reserve.

#### Scenario: Deficit is named
- **WHEN** August is selected, managers on shift equal 6, and the reader opens the recommendation
- **THEN** the recommendation states that the current scenario is deficit

### Requirement: Phone width stays usable
At a viewport width of about 360 px the report MUST stack in one column. The period control, the funnel control, the shift slider, and «Показать рекомендацию» MUST remain operable. The verdict MUST remain visible without horizontal scrolling of the page.

#### Scenario: Narrow viewport
- **WHEN** the viewport is 360 px wide
- **THEN** those four controls can be operated
- **AND** the verdict is visible without horizontal page scroll

### Requirement: Every control does something
Every visible button, switch, or slider MUST change visible content or disclose the recommendation. The report MUST NOT show a control that has no effect.

#### Scenario: The four controls work
- **WHEN** the reader uses the period control, the funnel control, the shift slider, or «Показать рекомендацию»
- **THEN** each one changes what is visible on the page
