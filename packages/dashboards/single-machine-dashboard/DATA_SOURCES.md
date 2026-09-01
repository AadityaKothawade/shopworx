# Single Machine Dashboard Data Sources

This file explains where the dashboard data comes from, how it moves through the
store, and which widget reads which state.

## Quick Flow

1. `views/Index.vue` starts the dashboard.
2. The selected machine comes from the URL query first, then localStorage, then
   the first machine in the master list.
   - URL query: `?machine=<machine name>`
   - localStorage key: `singleMachineDashboard.selectedMachine`
3. `single-machine-dashboard-store.js` loads the common data:
   config, labels, shifts, server/business time, machine status, selected
   machine data, production status, current plan, next plan, and scrap totals.
4. Sub-stores load feature-specific data:
   - `cycle-time-shift-store.js`
   - `pareto-mtd-store.js`
   - `today-event-store.js`
   - `production-status-store.js`
5. Widgets read store state. Most widgets do not call APIs directly.
6. `/sse/asm` live events patch the same store state between normal refreshes.

## Main Store Shape

Main module: `src/single-machine-dashboard-store.js`

| State | Meaning | Filled by |
| --- | --- | --- |
| `machineData` | machine master list for the selector | `element/getRecords` on `machine` |
| `machineName` | selected machine or selected line name | URL query, localStorage, selector, or first machine fallback |
| `machines` | live shopfloor machine list for the current date/shift | `report/executeReport` on `shiftliveshopfloor` |
| `machinedata` | selected machine detail view model | selected record from `shiftliveshopfloor` |
| `summaryData` | machine OEE summary view model | derived from selected `shiftliveshopfloor` machine |
| `inProgressData` | verified current planning record | `element/getRecords` on `planning` |
| `nextplandata` | next scheduled planning record | `element/getRecords` on `planning` |
| `machineStatus` | no-plan/status override list | `element/getRecords` on `machinestatus` |
| `currentTime` | frontend server-time clock | `HourService.getCurrentTime()` plus local 1-second timer |
| `currentShift`, `currentDate` | active business shift/date | `calendar/getBusinessTime` |
| `dayStart` | timeline start time string | first business hour or active shift start |
| `energydata` | energy chart input | state exists, but this package does not currently load it |

## Sub-Stores

| Module | State | Source |
| --- | --- | --- |
| `productionStatus` | `productionstatus` | composed dashboard object; see Production Status below |
| `cycleTimeShift` | `currentDataArray` | `element/getRecordsByTags` on `cycletime` |
| `paretoMtd` | `downtimeparetodata` | `shiftwisemachinedowntime` report |
| `paretoMtd` | `scrapparetodata` | `dailyrejectionbyreason` report |
| `todayEvent` | `todayDowntimeData` | `element/getRecords` on `downtime` |
| `todayEvent` | `plannedEvent` | timeline built from `planning` records plus current/next plan state |

## Widget Map

| Widget | Component | Store state used | Upstream source |
| --- | --- | --- | --- |
| `Selection` | `SelectionWidget.vue` | `machineData`, `machineName`, `isLineDashboard` | machine master list from `machine` element |
| `Time` | toolbar time widget | `currentTime`, `currentShift` | server time and business time |
| `MACHINE OEE - Shift` | `MachineWidget.vue` | `summaryData`, `machineName`, `label` | derived from selected `shiftliveshopfloor` machine plus `machinestatus` |
| `CYCLE TIME - Shift` | `LinechartWidget.vue` | `cycleTimeShift.currentDataArray`, `inProgressData`, `productionstatus`, `config`, `label` | `cycletime` element by selected machine and active `planid`; standard cycle time comes from planning |
| `ENERGY kWh/kg` | `BarchartWidget.vue` | `energydata`, `label` | no loader is currently present in this package |
| `PRODUCTION STATUS - Shift` | `ProductWidget.vue` | `inProgressData`, `productionstatus`, `label` | composed from `shiftliveshopfloor`, current `planning`, scrap report, and ASM events |
| `DOWNTIME PARETO - MTD` | `ParetoWidget.vue` | `paretoMtd.downtimeparetodata`, `machineName`, `label` | `shiftwisemachinedowntime` report, filtered in the widget utils |
| `SCRAP PARETO - MTD` | `ParetoWidget.vue` | `paretoMtd.scrapparetodata`, `machineName`, `label` | `dailyrejectionbyreason` report, filtered in the widget utils |
| `NEXT PLAN` | `ProductWidget.vue` | `nextplandata`, `label` | `planning` records with non-terminal future/scheduled status |
| `TODAY'S EVENTS` | `EventWidget.vue` | `todayEvent.todayDowntimeData`, `todayEvent.plannedEvent`, `dayStart`, `currentTime`, `machinedata`, `summaryData`, `config` | downtime rows from `downtime`; plan timeline from `planning` |

## Load And Refresh

### Initial Page Load

`GET_DASHBOARD_DATA` runs the main startup flow:

1. `GET_CONFIG`
2. `GET_LABEL`
3. `GET_SHIFTS`
4. `GET_BUSINESS_TIME`
5. `GET_MACHINE_STATUS`
6. `GET_MACHINE_DATA`
7. cycle time, pareto, production status, current scrap, today downtime
8. planned event timeline

`GET_MACHINE_DATA` is the most important step. It loads the live shopfloor
machines, picks the selected machine, builds `machinedata` and `summaryData`,
loads the in-progress plan, loads the next plan, and updates the event timeline.

### Dashboard Interval

`views/ShopfloorView.vue` runs every `10000` ms:

1. `CHECK_SHIFT_CHANGE_AND_RELOAD`
2. if the shift did not change:
   - `GET_MACHINE_STATUS`
   - `GET_PRODUCTIONSTATUS_DATA`

The `dashboard-config.json` still contains `pollinginMs: 60000`, but the active
view interval is currently `10000` ms.

### Machine Change

When the selected machine changes:

1. `SET_SELECTED_MACHINE` stores it in Vuex and localStorage.
2. `Index.vue` syncs it into the URL query as `?machine=<machine>`.
3. `REFRESH_SELECTED_MACHINE_DATA` reloads:
   - machine status
   - selected machine data
   - cycle time
   - production status
   - current-date scrap
   - today downtime
   - planned event timeline

### Shift Change

`CHECK_SHIFT_CHANGE_AND_RELOAD` fetches server time and business time. If shift
or business date changed, it reruns `GET_DASHBOARD_DATA`.

### Local Clock

`updateServerTime` updates `currentTime` every second using the last server time
offset. This is not a backend poll.

## Production Status

`productionstatus` is a dashboard view model, not a raw backend response.

It is stored in:

```text
singleMachineDashboard/productionStatus.productionstatus
```

It is built by helpers in `single-machine-dashboard-store.js`:

| Helper | Role |
| --- | --- |
| `mapShopfloorMachine` | turns one `shiftliveshopfloor` machine into machine, summary, production, and in-progress-plan objects |
| `mergeProductionStatusWithPlan` | combines live production data with the verified planning record |
| `patchProductionStatus` | keeps the object shape consistent when fields are partially updated |
| `markAsmProductionStatus` | marks data updated from ASM SSE |
| `markPlanningProductionStatus` | marks data updated from planning |

Important fields:

| Field | Meaning |
| --- | --- |
| `machinename`, `machinestatus` | selected machine identity and status |
| `planid`, `partname` | active plan and part |
| `actualquantity` | shift produced quantity |
| `planWiseActual` | active-plan produced quantity |
| `plannedquantity` | plan quantity from planning |
| `stdproduction`, `timeTarget` | shift target quantity |
| `netweight`, `resinweight` | planning net weight and calculated resin |
| `activecavity`, `cavityTotal`, `cavitystatus` | cavity data from planning/live events |
| `eta`, `remainingDuration`, `etaRead` | ETA inputs and display value |
| `scrap` | current-date scrap total from `dailyrejectionbyreason` |
| `productionefficiency` | production efficiency for the gauge |
| `source`, `sourceMachine`, `sourceShift`, `sourceUpdatedAt` | last meaningful update source |

Source priority in practice:

1. `shiftliveshopfloor` gives the live machine and production base.
2. `planning` verifies the active plan and supplies planned quantity,
   standard cycle time, net weight, and cavity values.
3. ASM SSE events patch live quantities, downtime status, rejection values,
   ETA inputs, and efficiency values.
4. `dailyrejectionbyreason` patches the current scrap total.

## Planning Data

Planning helper: `src/service/planning.service.js`

Planning is used for three things:

| Use | Action/helper | Result |
| --- | --- | --- |
| current plan | `GET_INPROGRESS_PLAN_DATA` + `getInProgressPlan` | fills `inProgressData` and enriches `productionstatus` |
| next plan | `GET_NEXTPLAN_DATA` + `getNextScheduledPlan` | fills `nextplandata` |
| event timeline | `GET_PLANNED_EVENT_DATA` + `getPlanningPlansForWindow` | fills `todayEvent.plannedEvent` |

The event timeline uses a 24-hour business-day window:

```text
businessDayStartTimestamp -> businessDayStartTimestamp + 24 hours
```

Plan colors in the timeline:

| Plan type | Color |
| --- | --- |
| completed | `#007bff` |
| aborted | `#bf0025` |
| current | `#038F33` |
| next/scheduled | `#ffc107` |

## Cycle Time Data

Module: `src/store/cycle-time-shift-store.js`

Source:

```text
element/getRecordsByTags
elementName: cycletime
tags: [dashboard.cycleTime.tag]
```

Query filters:

| Filter | Value |
| --- | --- |
| `machinename` | selected machine, or station machine for line dashboard |
| `planid` | `inProgressData.planid` |
| `date` | current shift date |
| `purge` | optional, from `dashboard.cycleTime.purged` |

The returned records are sampled before display. The default display field is
`cycletimeinms`, divided by `1000` to show seconds.

The line chart plot line uses `inProgressData.stdcycletime`. If that value
temporarily becomes `0`, the widget keeps the last valid plot line value.

## Pareto Data

Module: `src/store/pareto-mtd-store.js`

Both pareto reports use month-to-date data from the first day of the month
through yesterday. The current day is excluded from the MTD report range.

| Pareto | Report | Display filtering |
| --- | --- | --- |
| downtime | `shiftwisemachinedowntime` | `buildParetoData` filters by selected `machineName` |
| scrap | `dailyrejectionbyreason` | `buildParetoData` filters by selected `machineName` |

## Today's Events

Module: `src/store/today-event-store.js`

The event widget draws two timeline rows:

| Row | Store state | Meaning |
| --- | --- | --- |
| planned row | `plannedEvent` | completed, aborted, current, and next planning segments |
| actual row | `todayDowntimeData` | downtime segments, running gaps, no-plan gaps, and future empty time |

Downtime query:

```text
element/getRecords
elementName: downtime
query: date == currentDate && machinename == selected machine
sortquery: downtimestart == 1
```

Actual row gap logic in `EventWidget.vue`:

| Condition | Gap label |
| --- | --- |
| machine is not `NOPLAN` | `Running` |
| machine is `NOPLAN` and a planning segment covers the gap | `PLANNING` |
| machine is `NOPLAN` and no planning segment covers the gap | `No Plan` |
| time after current time | empty future segment |

Reason colors come from `dashboard.departmentcolors`.

## ASM Live Events

`views/Index.vue` opens:

```text
/sse/asm
```

Subscribed event names:

```text
shift
hourly
plan
```

Events are parsed and sent to `HANDLE_ASM_EVENT`.

Routing rules:

| Payload | Handler |
| --- | --- |
| `elementName` is `cycletime`, `cycle time`, or `production` and event type is `shift` or `plan` | `HANDLE_ASM_PRODUCTION` |
| `elementName` is `downtime` | `HANDLE_ASM_DOWNTIME` |
| `elementName` is `rejection` | `HANDLE_ASM_REJECTION` |

Events are ignored unless they match the current shift, current date, and
selected machine.

Common live fields:

| ASM field | Dashboard effect |
| --- | --- |
| `qty`, `produced`, `producedqty`, `actualquantity` | produced quantity |
| `rqty`, `rejected`, `rejectedqty`, `rejectionqty` | rejected quantity |
| `runtime`, `actm_sum` | runtime and target calculation |
| `sctm`, `cycletimeinms` | target calculation |
| `activecavity`, `cavity`, `cavityTotal` | cavity status |
| `remainingDuration`, `eta` | ETA display |
| `performance`, `quality` | efficiency and quality values |
| downtime `status` | machine status changes to `DOWN` or `UP` |

## Source Reference

| Source name | Type | Used for |
| --- | --- | --- |
| `machine` | element | selector machine list |
| `machinestatus` | element | no-plan/status override |
| `businesshours` | element | shift start and business-day start |
| `planning` | element | current plan, next plan, planning timeline |
| `cycletime` | element tags | cycle-time chart |
| `downtime` | element | today's downtime timeline |
| `shiftliveshopfloor` | report | live machine list and selected machine production base |
| `shiftwisemachinedowntime` | report | downtime pareto MTD |
| `dailyrejectionbyreason` | report | scrap pareto MTD and current-date scrap |
| `HourService.getCurrentTime()` | API service | server time |
| `HourService.getNonWorkingTime()` | API service | available shift runtime |
| `calendar/getBusinessTime` | root Vuex action | current business date and shift |
| `/sse/asm` | SSE | live production, downtime, and rejection patches |

## Notes

- `machineName` should be treated as the selected dashboard key. For TV links,
  prefer sharing the URL with `?machine=<machine name>`.
- `productionstatus` is intentionally composed from multiple sources. Do not
  assume it matches one backend payload exactly.
- Energy state is still rendered by `BarchartWidget.vue`, but this package does
  not currently include a data-loading action for it.
- For line dashboards, some queries resolve station-specific machine names from
  the configured production stations.
