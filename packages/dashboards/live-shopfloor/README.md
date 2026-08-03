# Live Shopfloor Role Flags

The live shopfloor dashboard groups machines by `linename` and uses these
boolean flags to decide which machine supplies each part of the assembly-line
card.

## True Conditions

The flags must be boolean `true`. String values like `"true"` are not treated
as true by the dashboard.

| Flag | True condition | Used for |
| --- | --- | --- |
| `isdowntime` | `machine.isdowntime === true` | Line status, downtime machine list, and status priority |
| `isproduction` | `machine.isproduction === true` | Production values like performance, produced quantity, net weight, and plan data |
| `isrejection` | `machine.isrejection === true` | Rejected quantity |

## Dashboard Logic

Report data is accepted only when at least one machine has one of these flags
set to boolean `true`:

```js
machine.isdowntime === true
|| machine.isproduction === true
|| machine.isrejection === true
```

For each `linename`, the dashboard builds one assembly-line card:

- Status machine: prefers machines where `isdowntime === true`; if none exist,
  it checks all machines in the line.
- Production machine: prefers a machine where `isproduction === true` and
  `production.length` exists; otherwise it falls back to any
  `isproduction === true` machine, then the first machine in the line.
- Rejection machine: prefers a machine where `isrejection === true`; otherwise
  it falls back to the selected production machine.

Status priority is:

```text
DOWN -> NOPLAN -> UP -> first machine
```

## Example

```json
[
  {
    "linename": "Line 1",
    "machinename": "Machine A",
    "isdowntime": true,
    "isproduction": false,
    "isrejection": false
  },
  {
    "linename": "Line 1",
    "machinename": "Machine B",
    "isdowntime": false,
    "isproduction": true,
    "isrejection": false,
    "production": []
  },
  {
    "linename": "Line 1",
    "machinename": "Machine C",
    "isdowntime": false,
    "isproduction": false,
    "isrejection": true
  }
]
```
