# Indorama Dashboard Data Sources

This note maps each widget in `indorama-machine-dashboard` to the store data it consumes and the upstream element/report source that fills that state.

## Widget Map

| Widget | Store state used | Upstream source |
| --- | --- | --- |
| `MACHINE OEE - Shift` | `summaryData`, `machineData`, `label` | `report/executeReport` -> `shiftliveshopfloor`, plus `element/getRecords` -> `machinestatus`, plus `HourService.getNonWorkingTime()` for available time |
| `CYCLE TIME - Shift` | `currentDataArray`, `inProgressData`, `label`, `config` | `element/getRecordsByTags` -> `cycletime`, with `stdcycletime` coming from `planning` where `status=="inProgress"` |
| `ENERGY kWh/kg` | `energydata`, `label` | Consumed by the widget, but the fetch/setter is not defined in `src/indorama-machine-dashboard-store.js` |
| `PRODUCTION STATUS - Shift` | `productionstatus`, `label` | `report/executeReport` -> `shiftliveshopfloor`, with `planning` lookups for the in-progress plan; planning is the source of truth for `stdcycletime`, `netweight`, `plannedquantity`, and cavity values used in production status; live `cycletime` ASM `shift`/`plan` events update quantity, target, ETA, efficiency, and resin |
| `DOWNTIME PARETO - MTD` | `downtimeparetodata`, `label` | `report/executeReport` -> `shiftwisemachinedowntime` |
| `SCRAP PARETO - MTD` | `scrapparetodata`, `label` | `report/executeReport` -> `planrejectionpareto`, using the selected machine's active `planid` as `planFilter` |
| `NEXT PLAN` | `nextplandata`, `label` | `element/getRecords` -> `planning` with `status=="notStarted"` |
| `TODAY'S EVENTS` | `todayDowntimeData`, `plannedEvent`, `dayStart`, `currentDate`, `currentTime`, `config` | `element/getRecords` -> `downtime` for today's downtime rows; `element/getRecords` -> `planning` for completed records used in the planned timeline; the event timeline base timestamp comes from `businesshours[0].starttime` combined with the business date from `calendar/getBusinessTime`; `plannedEvent` is built in the store and rendered by the widget |

## Store Actions

The main data-loading actions live in `src/indorama-machine-dashboard-store.js`:

- `GET_MACHINE_DATA` loads the selected machine from the `shiftliveshopfloor` report, then resolves the selected machine's active plan and next plan.
- `GET_CYCLETIME_DATA` loads the `cycletime` tag via `element/getRecordsByTags` for the selected machine and active plan.
- `GET_DOWNTIME_DATA` loads the monthly downtime report from `shiftwisemachinedowntime`.
- `GET_TODAY_DOWNTIME_DATA` loads today's downtime rows from the `downtime` element.
- `GET_SCRAP_DATA` loads plan-level scrap pareto data from `planrejectionpareto` using the active `planid`.
- `GET_NEXTPLAN_DATA` loads the next plan from the `planning` element with `status=="notStarted"`.
- `GET_INPROGRESS_PLAN_DATA` loads the active plan from the `planning` element with `status=="inProgress"` and is the source of truth for `stdcycletime`, `netweight`, `plannedquantity`, and active cavity used by production status.
- `GET_PLANNED_EVENT_DATA` loads completed and aborted planning records and builds the `plannedEvent` timeline.

## Refresh Frequency

The dashboard does not refresh every data source at the same rate. The current cadence in code is:

### Initial load only

These run during `GET_DASHBOARD_DATA` when the dashboard page opens:

- `GET_SHIFTS` -> `element/getRecords` on `businesshours`
- `GET_SERVER_TIME` -> `HourService.getCurrentTime()`
- `GET_BUSINESS_TIME` -> `calendar/getBusinessTime`
- `GET_MACHINE_STATUS` -> `element/getRecords` on `machinestatus`
- `GET_MACHINE_DATA` -> `report/executeReport` on `shiftliveshopfloor`
- `GET_CYCLETIME_DATA` -> `element/getRecordsByTags` on `cycletime`
- `GET_DOWNTIME_DATA` -> `report/executeReport` on `shiftwisemachinedowntime`
- `GET_SCRAP_DATA` -> `report/executeReport` on `dailyrejectionbyreason`
- `GET_PRODUCTIONSTATUS_DATA` -> derived from `shiftliveshopfloor` plus planning lookups
- `GET_CURRENT_DATE_SCRAP_TOTAL` -> `report/executeReport` on `dailyrejectionbyreason`
- `GET_TODAY_DOWNTIME_DATA` -> `element/getRecords` on `downtime`
- `GET_PLANNED_EVENT_DATA` -> planning queries for timeline bars

### Every 30 seconds

`src/views/ShopfloorView.vue` runs a `setInterval(..., 30000)` and calls:

- `GET_MACHINE_STATUS` -> `element/getRecords` on `machinestatus`
- `GET_PRODUCTIONSTATUS_DATA` -> recalculates from the selected machine in `shiftliveshopfloor` state and related planning state

Note:

- The config getter still exposes `pollinginMs: 60000`, but the active polling used in the view is currently `30000` ms.

### When selected machine changes

`REFRESH_SELECTED_MACHINE_DATA` runs when the selected machine is refreshed/switched and calls:

- `GET_MACHINE_STATUS`
- `GET_MACHINE_DATA`
- `GET_CYCLETIME_DATA`
- `GET_PRODUCTIONSTATUS_DATA`
- `GET_CURRENT_DATE_SCRAP_TOTAL`
- `GET_TODAY_DOWNTIME_DATA`
- `GET_PLANNED_EVENT_DATA`

### Live event driven

`src/views/Index.vue` opens SSE on `/sse/asm`. These are not fixed-interval API polls; they update whenever ASM pushes events:

- `shift`
- `hourly`
- `plan`

Those events flow into:

- `HANDLE_ASM_PRODUCTION`
- `HANDLE_ASM_DOWNTIME`
- `HANDLE_ASM_REJECTION`

And may trigger follow-up reads such as:

- `GET_INPROGRESS_PLAN_DATA` -> `planning`
- `GET_CURRENT_DATE_SCRAP_TOTAL` -> `dailyrejectionbyreason`

### Every 1 second, but not an API call

`updateServerTime` uses `setTimeout(..., 1000)` to advance `currentTime` locally in the store. This does not call the backend every second; it only updates frontend state based on the last fetched server time.

## ASM Live Events

The dashboard also listens to ASM SSE updates in `src/views/Index.vue`:

- SSE endpoint: `/sse/asm`
- Event names: `shift`, `hourly`, `plan`
- Parsed payloads are sent to `HANDLE_ASM_EVENT`

`HANDLE_ASM_EVENT` routes by `elementName` in `src/indorama-machine-dashboard-store.js`:

- `cycletime` + `type == shift || type == plan` -> `HANDLE_ASM_PRODUCTION`
- `downtime` -> `HANDLE_ASM_DOWNTIME`
- `rejection` -> `HANDLE_ASM_REJECTION`

These handlers update the same state slices used by the widgets:

- `HANDLE_ASM_PRODUCTION` updates `machineData`, `summaryData`, `productionstatus`, and preserves the planning-derived `inProgressData`
- `HANDLE_ASM_DOWNTIME` updates `machineData`, `summaryData`, and `productionstatus`
- `HANDLE_ASM_REJECTION` updates the production-related state used by the product and pareto views

For production status, ASM `cycletime` events map these fields:

- `qty` / `produced` / `producedqty` -> `actualquantity` and `planWiseActual`
- `plannedquantity` -> `plannedquantity`
- `targetQty` / `targetqty` -> `stdproduction` and `timeTarget`
- `remainingDuration` -> ETA date/time when present
- `performance` -> production efficiency gauge
- `availability`, `quality`, `oee`, and `runtime` -> machine summary values
- planning `netweight` with actual quantity -> `resinweight`, calculated as `(actualquantity * netweight) / 1000`
- `activecavity` plus `cavity` -> `cavitystatus`, displayed as active cavity / total cavity

## Production Status Object

`productionstatus` is not a raw API response. The dashboard builds it as a composed store object.

Main builder flow in `src/indorama-machine-dashboard-store.js`:

- `mapShopfloorMachine(...)` builds a base `production` object from the selected machine returned by `shiftliveshopfloor`
- `mergeProductionStatusWithPlan(...)` merges that base object with the current `planning` record
- `patchProductionStatus(...)` is the final shape helper used to create/update the stored `productionstatus`
- `markAsmProductionStatus(...)` and `markPlanningProductionStatus(...)` add metadata about which source last updated the object

The stored `productionstatus` object can include:

- machine identity: `machinename`, `machinestatus`, `planid`, `partname`, `color`
- quantities: `planWiseActual`, `actualquantity`, `produced`, `rejected`, `rejectedqty`, `plannedquantity`
- performance values: `performance`, `quality`, `productionefficiency`
- target values: `stdproduction`, `timeTarget`
- part/planning values: `netweight`, `activecavity`, `cavityTotal`, `cavitystatus`
- ETA values: `eta`, `remainingDuration`, `etaRead`
- derived totals: `resinweight`, `scrap`, `workingTime`
- source tracking: `source`, `sourceMachine`, `sourceShift`, `sourceUpdatedAt`

Where the fields come from:

- `shiftliveshopfloor` supplies the base machine + production payload
- `planning` supplies the verified plan values used for `plannedquantity`, `stdcycletime`-based target, `netweight`, and cavity fields
- ASM SSE `cycletime` / `production` / `rejection` events can overwrite live values like actual quantity, rejected quantity, ETA inputs, and efficiency-related fields
- current-date scrap is patched later from `dailyrejectionbyreason`

In practice this means `productionstatus` should be treated as a dashboard view model, not as a 1:1 backend contract.

## Notes

- `MACHINE OEE - Shift` and `PRODUCTION STATUS - Shift` are both derived from the same selected machine payload, but they render different slices of the mapped state.
- `PRODUCTION STATUS - Shift` displays actual/plan from `planWiseActual` and `plannedquantity`, shift actual/target from `actualquantity` and `stdproduction`, ETA from `etaRead`, total resin from `resinweight`, active/total cavity from `cavitystatus`, and efficiency from explicit ASM `performance` when present.
- `etaRead` is shown as a date/time string. It uses `currentTime + remainingDuration` when `remainingDuration` is available, otherwise it falls back to a calculated ETA based on `(plannedquantity - actualquantity) * stdcycletime / activecavity`.
- The `TODAY'S EVENTS` planned bar now comes from planning records, while the downtime timeline uses the today downtime rows directly.
- The `TODAY'S EVENTS` timeline start is based on the first `businesshours` record (`sortindex==1`) plus the business date from `calendar/getBusinessTime`.
- `stdcycletime` now comes from planning only. If planning briefly returns `0`, the line chart keeps the last valid non-zero value instead of falling back to machine or ASM data.
- `energydata` is still a consumed state value, but this module does not currently show where it is populated.
