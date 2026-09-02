# Myanmar Billing Master Data Creation Guide

## Overview

This document explains how to configure the **Myanmar Billing Mode** using master data. The billing engine is completely configuration-driven, meaning that no calculation logic is hardcoded. Instead, the engine reads the cost categories and their dependencies from the `cost_categories` master.

---

# Generic Cost Category Naming Rules

The billing app does not require country-specific category names for TOU billing. It reads active records from the `cost_categories` master and uses these generic naming rules.

If `cost_categories` is empty, the app must not create fallback categories. Category dropdowns should show `Not available`.

## Required Fields

| Field | Purpose |
|--------|---------|
| `category_code` | Main calculation key. Must match Rate Master exactly. |
| `category_name` | User-facing display name. |
| `calculation_order` | Order used for display and percentage calculation sequence. |
| `is_base_charge` | `true` for direct charges, `false` for percentage charges. |
| `percentage_applies_to` | JSON string array of category codes used as percentage base. |
| `is_active` | Only active categories are used. |

`percentage_applies_to` must be stored as a valid JSON string:

```json
"[\"NORMAL_UNIT_CHARGE\",\"PEAK_UNIT_CHARGE\",\"OFF_PEAK_UNIT_CHARGE\"]"
```

Do not store it as:

```json
"[NORMAL_UNIT_CHARGE, PEAK_UNIT_CHARGE, OFF_PEAK_UNIT_CHARGE]"
```

## Category Code Rules

| Category Pattern | Meaning | Formula |
|------------------|---------|---------|
| `*_UNIT_CHARGE` | TOU/unit consumption charge | `kWh units x rate` |
| `*_DEMAND_CHARGE` | TOU demand charge | `demand x rate` |
| `KWH_FIXED_CHARGE` | Standard kWh charge | `total kWh x rate` |
| `KVA_DEMAND_CHARGE` or `KVA_PER_UNIT_CHARGE` | Standard demand charge | `kVA demand x rate` |
| `SERVICE_CHARGE` | Fixed or daily service charge | fixed amount or daily amount |
| `OIL_SURCHARGE` | Unit-based surcharge | `total kWh x rate` |
| Any non-base percentage category | Tax/fee/VAT | configured base amount x percentage |

For generic TOU, prefer descriptive country-specific category codes that end with `_UNIT_CHARGE`, for example:

```text
NORMAL_UNIT_CHARGE
PEAK_UNIT_CHARGE
OFF_PEAK_UNIT_CHARGE
```

The Rate Master `costCategory` must exactly match the Cost Category `category_code`.

## App Config Rules

| Setting | Use When |
|---------|----------|
| `Time Of Use` = ON | Bill has multiple unit periods such as normal, peak, off-peak. |
| `Use TOU Unit Cost` = ON | Final TOU amount should be recalculated from a unit-cost value. |
| `Use TOU Unit Cost` = OFF | Final TOU amount should be direct subtotal plus percentage charges. |
| `Split Demand By TOU Period` = ON | Demand is entered separately for each TOU period. |

## Vietnam TOU Example

Use these Cost Categories:

| Order | Category Code | Base Charge | Percentage Applies To |
|------:|---------------|-------------|------------------------|
| 1 | `NORMAL_UNIT_CHARGE` | Yes | `[]` |
| 2 | `PEAK_UNIT_CHARGE` | Yes | `[]` |
| 3 | `OFF_PEAK_UNIT_CHARGE` | Yes | `[]` |
| 4 | `VAT` | No | `["NORMAL_UNIT_CHARGE","PEAK_UNIT_CHARGE","OFF_PEAK_UNIT_CHARGE"]` |

Use these App Config settings:

```text
Time Of Use = ON
Use TOU Unit Cost = OFF
Split Demand By TOU Period = OFF
```

Do not create `SERVICE_CHARGE`, `OIL_SURCHARGE`, demand charge categories, or Thailand-specific categories unless the bill actually uses them.

---

# Billing Flow

The Myanmar billing calculation follows this sequence:

```
KWH_FIXED_CHARGE
        ↓
KVA_DEMAND_CHARGE
        ↓
SERVICE_CHARGE
        ↓
ADMINISTRATION_FEES
        ↓
COMMERCIAL_TAX
```

The `calculation_order` field determines the execution order.

---

# Cost Category Structure

Each record in the `cost_categories` master contains the following fields.

| Field | Description |
|--------|-------------|
| category_code | Unique identifier used internally in calculations |
| category_name | Display name shown in UI |
| description | Optional description |
| calculation_order | Order in which this category is calculated |
| is_base_charge | Whether the category is directly calculated from rates or derived from other categories |
| percentage_applies_to | List of categories whose calculated amount will be used as the base for percentage calculations |
| is_active | Enables or disables the category |

---

# Base Charges

Base charges are calculated directly from billing inputs (units, demand, fixed values, etc.).

For base charges:

```json
"is_base_charge": true
```

These categories do not depend on any other category.

---

## 1. KWH_FIXED_CHARGE

### Configuration

```json
{
    "category_code": "KWH_FIXED_CHARGE",
    "category_name": "kWh Fixed Charge",
    "calculation_order": 1,
    "is_base_charge": true,
    "percentage_applies_to": [],
    "is_active": true
}
```

### Purpose

Calculates the energy consumption charge.

Example formula

```
Energy Charge

=

Consumed kWh × Rate
```

---

## 2. KVA_DEMAND_CHARGE

### Configuration

```json
{
    "category_code": "KVA_DEMAND_CHARGE",
    "category_name": "Horse Power Charge",
    "calculation_order": 2,
    "is_base_charge": true,
    "percentage_applies_to": [],
    "is_active": true
}
```

### Purpose

Calculates maximum demand charge.

Example

```
Maximum Demand × Rate per KVA
```

---

## 3. SERVICE_CHARGE

### Configuration

```json
{
    "category_code": "SERVICE_CHARGE",
    "category_name": "Meter Service Charge",
    "calculation_order": 3,
    "is_base_charge": true,
    "percentage_applies_to": [],
    "is_active": true
}
```

### Purpose

Represents the fixed monthly service charge.

Example

```
Meter Service Charge

=

Fixed Amount
```

---

# Percentage Based Charges

Percentage based charges are not calculated directly.

Instead, they calculate a percentage over previously calculated categories.

For percentage-based charges

```json
"is_base_charge": false
```

---

## 4. ADMINISTRATION_FEES

### Configuration

```json
{
    "category_code": "ADMINISTRATION_FEES",
    "category_name": "Administration Fees",
    "calculation_order": 4,
    "is_base_charge": false,
    "percentage_applies_to": [
        "SERVICE_CHARGE",
        "KVA_DEMAND_CHARGE",
        "KWH_FIXED_CHARGE"
    ]
}
```

### Meaning

The billing engine first calculates

- KWH_FIXED_CHARGE
- KVA_DEMAND_CHARGE
- SERVICE_CHARGE

Then it sums those amounts.

```
Base Amount

=

KWH_FIXED_CHARGE

+

KVA_DEMAND_CHARGE

+

SERVICE_CHARGE
```

Administration Fee is then calculated as

```
Administration Fee

=

Base Amount × Administration Rate
```

### Example

| Category | Amount |
|----------|-------:|
| KWH Fixed Charge | 1,200,000 |
| Demand Charge | 4,000,000 |
| Service Charge | 50,000 |

Total Base

```
5,250,000
```

If Administration Fee Rate = 5%

```
Administration Fee

=

5,250,000 × 5%

=

262,500
```

---

## 5. COMMERCIAL_TAX

### Configuration

```json
{
    "category_code": "COMMERCIAL_TAX",
    "category_name": "Commercial Tax",
    "calculation_order": 5,
    "is_base_charge": false,
    "percentage_applies_to": [
        "ADMINISTRATION_FEES"
    ]
}
```

### Meaning

Commercial Tax depends only on the calculated Administration Fee.

```
Commercial Tax

=

Administration Fee × Commercial Tax Rate
```

Example

Administration Fee

```
262,500
```

Commercial Tax Rate

```
5%
```

Commercial Tax

```
262,500 × 5%

=

13,125
```

---

# Dependency Graph

```
                   +------------------+
                   | KWH_FIXED_CHARGE |
                   +------------------+
                            |
                            |
                   +------------------+
                   |KVA_DEMAND_CHARGE |
                   +------------------+
                            |
                            |
                   +------------------+
                   |  SERVICE_CHARGE  |
                   +------------------+
                            |
             Sum of all three categories
                            |
                            ▼
              +--------------------------+
              | ADMINISTRATION_FEES      |
              +--------------------------+
                            |
                            |
                            ▼
               +------------------------+
               | COMMERCIAL_TAX         |
               +------------------------+
```

---

# Calculation Order

| Order | Category | Type |
|------:|----------|------|
| 1 | KWH_FIXED_CHARGE | Base |
| 2 | KVA_DEMAND_CHARGE | Base |
| 3 | SERVICE_CHARGE | Base |
| 4 | ADMINISTRATION_FEES | Percentage |
| 5 | COMMERCIAL_TAX | Percentage |

---

# Important Rules

## Rule 1

Every category must have a unique `category_code`.

---

## Rule 2

Base charges should have

```json
"is_base_charge": true
```

---

## Rule 3

Percentage charges should have

```json
"is_base_charge": false
```

---

## Rule 4

`percentage_applies_to` should contain only categories that are calculated **before** the current category.

Correct

```
KWH_FIXED_CHARGE
↓

ADMINISTRATION_FEES
```

Incorrect

```
COMMERCIAL_TAX
↓

KWH_FIXED_CHARGE
```

because Commercial Tax is calculated later.

---

## Rule 5

Always assign increasing `calculation_order`.

Example

```
1
2
3
4
5
```

Do not skip or duplicate calculation orders.

---

## Rule 6

Only active categories participate in billing.

```
"is_active": true
```

Inactive categories are ignored.

---

# Example Master Data

| Order | Code | Base Charge | Applies To |
|------:|------|-------------|------------|
|1|KWH_FIXED_CHARGE|Yes|-|
|2|KVA_DEMAND_CHARGE|Yes|-|
|3|SERVICE_CHARGE|Yes|-|
|4|ADMINISTRATION_FEES|No|KWH_FIXED_CHARGE, KVA_DEMAND_CHARGE, SERVICE_CHARGE|
|5|COMMERCIAL_TAX|No|ADMINISTRATION_FEES|

---

# Complete Billing Flow

```
Read Cost Categories
        │
        ▼
Sort by calculation_order
        │
        ▼
Calculate KWH_FIXED_CHARGE
        │
        ▼
Calculate KVA_DEMAND_CHARGE
        │
        ▼
Calculate SERVICE_CHARGE
        │
        ▼
Calculate ADMINISTRATION_FEES
(using base charges)
        │
        ▼
Calculate COMMERCIAL_TAX
(using Administration Fee)
        │
        ▼
Generate Final Bill
```

---

## Summary

The Myanmar billing configuration is entirely driven by the `cost_categories` master. Base charges (`KWH_FIXED_CHARGE`, `KVA_DEMAND_CHARGE`, and `SERVICE_CHARGE`) are calculated first. Percentage-based charges (`ADMINISTRATION_FEES` and `COMMERCIAL_TAX`) are then computed according to the dependencies specified in `percentage_applies_to`. The `calculation_order` field ensures the engine evaluates each category in the correct sequence, making the billing process flexible and configurable without changing application code.


# Thailand (Rayong) Billing Master Data Guide

## Overview

This document explains how to configure the **Thailand (Rayong) Billing Mode** using the `cost_categories` master data.

Unlike Myanmar billing, the Thailand billing configuration contains **only base charge categories**. Every charge is calculated directly from billing inputs (units, demand, surcharge, etc.) and there are **no percentage-based dependencies**.

The billing engine reads the categories in the configured calculation order and computes each charge independently.

---

# Billing Flow

```
ON_PEAK_UNIT_CHARGE
        ↓
OFF_PEAK_UNIT_CHARGE
        ↓
SUNDAY_UNIT_CHARGE
        ↓
MISC_UNIT_CHARGE
        ↓
ON_PEAK_DEMAND_CHARGE
        ↓
OFF_PEAK_DEMAND_CHARGE
        ↓
SUNDAY_DEMAND_CHARGE
        ↓
OIL_SURCHARGE
        ↓
SERVICE_CHARGE
```

The calculation sequence is controlled by the `calculation_order` field.

---

# Cost Category Structure

Each category contains the following fields.

| Field | Description |
|--------|-------------|
| category_code | Internal calculation identifier |
| category_name | Display name shown in UI |
| description | Optional description |
| calculation_order | Billing calculation sequence |
| is_base_charge | Indicates whether this is a direct calculation |
| percentage_applies_to | Dependency list for percentage calculations |
| is_active | Whether this category is enabled |

---

# Important Configuration

Every Thailand category currently has

```json
"is_base_charge": true
```

and

```json
"percentage_applies_to": []
```

Meaning

- No category depends on another category.
- No percentage calculations exist.
- Every category is calculated independently.

---

# 1. ON_PEAK_UNIT_CHARGE

## Configuration

```json
{
    "category_code": "ON_PEAK_UNIT_CHARGE",
    "calculation_order": 1,
    "is_base_charge": true
}
```

### Purpose

Calculates electricity consumed during On-Peak hours.

Typical formula

```
On Peak Units
×

On Peak Rate
```

Example

```
316,585 kWh

×

4.1025 THB

=

1,298,790.62 THB
```

---

# 2. OFF_PEAK_UNIT_CHARGE

## Configuration

```json
{
    "category_code": "OFF_PEAK_UNIT_CHARGE",
    "calculation_order": 2,
    "is_base_charge": true
}
```

### Purpose

Calculates electricity consumed during Off-Peak hours.

Typical formula

```
Off Peak Units
×

Off Peak Rate
```

---

# 3. SUNDAY_UNIT_CHARGE

## Configuration

```json
{
    "category_code": "SUNDAY_UNIT_CHARGE",
    "calculation_order": 3,
    "is_base_charge": true
}
```

### Purpose

Calculates electricity consumed on Sundays or holidays.

Typical formula

```
Sunday Units
×

Sunday Rate
```

---

# 4. MISC_UNIT_CHARGE

## Configuration

```json
{
    "category_code": "MISC_UNIT_CHARGE",
    "calculation_order": 4,
    "is_base_charge": true
}
```

### Purpose

Calculates miscellaneous unit charges.

Typical formula

```
Miscellaneous Units
×

Configured Rate
```

---

# 5. ON_PEAK_DEMAND_CHARGE

## Configuration

```json
{
    "category_code": "ON_PEAK_DEMAND_CHARGE",
    "calculation_order": 5,
    "is_base_charge": true
}
```

### Purpose

Calculates maximum demand during On-Peak period.

Typical formula

```
Maximum Demand
×

Demand Rate
```

---

# 6. OFF_PEAK_DEMAND_CHARGE

## Configuration

```json
{
    "category_code": "OFF_PEAK_DEMAND_CHARGE",
    "calculation_order": 6,
    "is_base_charge": true
}
```

### Purpose

Calculates Off-Peak demand charges.

---

# 7. SUNDAY_DEMAND_CHARGE

## Configuration

```json
{
    "category_code": "SUNDAY_DEMAND_CHARGE",
    "calculation_order": 7,
    "is_base_charge": true
}
```

### Purpose

Calculates demand charge applicable during Sundays or holidays.

---

# 8. OIL_SURCHARGE

## Configuration

```json
{
    "category_code": "OIL_SURCHARGE",
    "calculation_order": 8,
    "is_base_charge": true
}
```

### Purpose

Calculates the fuel adjustment or oil surcharge.

Typical formula

```
Total Units
×

Oil Surcharge Rate
```

---

# 9. SERVICE_CHARGE

## Configuration

```json
{
    "category_code": "SERVICE_CHARGE",
    "calculation_order": 9,
    "is_base_charge": true
}
```

### Purpose

Represents the fixed monthly service charge.

Typical formula

```
Fixed Service Charge
```

---

# Dependency Graph

Unlike Myanmar, there are **no dependencies** between categories.

```
ON_PEAK_UNIT_CHARGE
        │
OFF_PEAK_UNIT_CHARGE
        │
SUNDAY_UNIT_CHARGE
        │
MISC_UNIT_CHARGE
        │
ON_PEAK_DEMAND_CHARGE
        │
OFF_PEAK_DEMAND_CHARGE
        │
SUNDAY_DEMAND_CHARGE
        │
OIL_SURCHARGE
        │
SERVICE_CHARGE
```

Each category is calculated independently.

---

# Calculation Order

| Order | Category | Type |
|------:|----------|------|
|1|ON_PEAK_UNIT_CHARGE|Base|
|2|OFF_PEAK_UNIT_CHARGE|Base|
|3|SUNDAY_UNIT_CHARGE|Base|
|4|MISC_UNIT_CHARGE|Base|
|5|ON_PEAK_DEMAND_CHARGE|Base|
|6|OFF_PEAK_DEMAND_CHARGE|Base|
|7|SUNDAY_DEMAND_CHARGE|Base|
|8|OIL_SURCHARGE|Base|
|9|SERVICE_CHARGE|Base|

---

# Important Rules

## Rule 1

Every category must have a unique `category_code`.

---

## Rule 2

Every category in Thailand mode is a base charge.

```json
"is_base_charge": true
```

---

## Rule 3

No percentage dependencies exist.

```json
"percentage_applies_to": []
```

---

## Rule 4

Maintain the configured calculation order.

```
1
2
3
4
5
6
7
8
9
```

---

## Rule 5

Only active categories participate in billing.

```json
"is_active": true
```

Inactive categories are ignored.

---

# Example Master Data

| Order | Category | Base Charge | Dependency |
|------:|----------|-------------|------------|
|1|ON_PEAK_UNIT_CHARGE|Yes|None|
|2|OFF_PEAK_UNIT_CHARGE|Yes|None|
|3|SUNDAY_UNIT_CHARGE|Yes|None|
|4|MISC_UNIT_CHARGE|Yes|None|
|5|ON_PEAK_DEMAND_CHARGE|Yes|None|
|6|OFF_PEAK_DEMAND_CHARGE|Yes|None|
|7|SUNDAY_DEMAND_CHARGE|Yes|None|
|8|OIL_SURCHARGE|Yes|None|
|9|SERVICE_CHARGE|Yes|None|

---

# Complete Billing Flow

```
Read Cost Categories
        │
        ▼
Sort by calculation_order
        │
        ▼
Calculate ON_PEAK_UNIT_CHARGE
        │
        ▼
Calculate OFF_PEAK_UNIT_CHARGE
        │
        ▼
Calculate SUNDAY_UNIT_CHARGE
        │
        ▼
Calculate MISC_UNIT_CHARGE
        │
        ▼
Calculate ON_PEAK_DEMAND_CHARGE
        │
        ▼
Calculate OFF_PEAK_DEMAND_CHARGE
        │
        ▼
Calculate SUNDAY_DEMAND_CHARGE
        │
        ▼
Calculate OIL_SURCHARGE
        │
        ▼
Calculate SERVICE_CHARGE
        │
        ▼
Generate Final Bill
```

---

# Summary

The Thailand (Rayong) billing configuration is entirely driven by the `cost_categories` master. All nine configured categories are **base charges**, meaning they are calculated directly from meter readings, demand values, configured rates, or fixed charges. The billing engine processes each category according to its `calculation_order`. Since there are no percentage-based categories or dependencies (`percentage_applies_to` is empty for all records), each charge is computed independently and then combined to produce the final electricity bill.
