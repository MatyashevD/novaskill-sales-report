# Spec Delta

## Purpose

Сравнивает, какая доля тёплых контактов и горячих заявок доходит до диалога, заказа и полной оплаты за 14 дней.

## ADDED Requirements

### Requirement: Funnel starts on warm contacts
On load the report MUST show the warm-contact funnel.

#### Scenario: First funnel
- **WHEN** the reader opens the report
- **THEN** warm contacts are the selected funnel

### Requirement: Two funnels share three stages
The report SHALL switch between warm contacts and hot leads. Both funnels MUST show the same three stages per 100 leads: dialog started, order placed or money paid in, and fully paid within 14 days. Warm contacts MUST show 64, 18, and 7. Hot leads MUST show 82, 61, and 43.

#### Scenario: Warm stages
- **WHEN** warm contacts are selected
- **THEN** the stages show 64, 18, and 7 per 100

#### Scenario: Hot stages
- **WHEN** the reader selects hot leads
- **THEN** the stages show 82, 61, and 43 per 100

### Requirement: Funnel leaves the other controls alone
Switching the funnel MUST NOT change the selected month or the managers-on-shift value.

#### Scenario: June and five managers stay
- **WHEN** June is selected and managers on shift equal 5
- **AND** the reader switches from warm contacts to hot leads
- **THEN** June remains selected and managers on shift remain 5
