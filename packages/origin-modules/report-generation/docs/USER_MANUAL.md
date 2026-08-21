# Report Generation — User Manual

## Table of Contents
1. [Introduction](#1-introduction)
2. [Accessing the Application](#2-accessing-the-application)
3. [Creating a New Report](#3-creating-a-new-report)
4. [Understanding Generation Results](#4-understanding-generation-results)
5. [Previewing a Report](#5-previewing-a-report)
6. [Approving or Rejecting a Report](#6-approving-or-rejecting-a-report)
7. [Editing a Report](#7-editing-a-report)
8. [Saving a Report](#8-saving-a-report)
9. [Executing a Report](#9-executing-a-report)
10. [Viewing Results](#10-viewing-results)
11. [Starting Over](#11-starting-over)
12. [Demo Mode](#12-demo-mode)
13. [Tips for Writing Good Descriptions](#13-tips-for-writing-good-descriptions)
14. [Troubleshooting](#14-troubleshooting)

---

## 1. Introduction

The Report Generation app uses AI to create database reports from plain English descriptions. Instead of writing complex queries manually, you describe what you want in natural language, and the system generates the complete report definition.

**What it produces:**
- A Mongobot XML pipeline (the database query)
- An Apache Velocity template (how results are formatted)
- Report object definitions (parameters the report needs)

---

## 2. Accessing the Application

1. Log in to ShopWorx Infinity (or Origin)
2. Navigate to **Report Generation** from the sidebar menu
3. The main page shows a form on the left and tips on the right

**URL:** `http://your-server/#/report-generation`

**Required Role:** Administrator / Super Admin

---

## 3. Creating a New Report

### Step 3.1: Enter Report Details

On the main page, fill in the form:

| Field | Required | Description |
|-------|----------|-------------|
| **Report Name** | Yes | A unique identifier for the report (e.g., `machine_downtime_weekly`). Use lowercase with underscores. No spaces. |
| **Description** | Yes (min 10 chars) | Describe what you want in plain English. Be specific about what data, grouping, time range, and output columns you need. |
| **Render Type** | No (defaults to JSON) | Choose JSON, HTML, or PDF output format. |
| **Collections** | No (auto-detected) | Optionally specify which database collections to query. Leave empty for auto-detection. |

### Step 3.2: Click "Generate Report"

- The button becomes active when your description has at least 10 characters
- Click the blue **Generate Report** button
- A progress animation shows the AI working through 5 steps:
  1. Analyzing description...
  2. Inspecting collections...
  3. Generating XML pipeline...
  4. Building Velocity template...
  5. Validating output...
- Generation typically takes 10-30 seconds

### Step 3.3: Review the Result

After generation completes:
- A green "Validated Successfully" alert appears if the XML/VM parsed correctly
- A yellow "Validation Failed" alert appears if there were parsing errors
- The generated code is shown in tabs: XML, Velocity, Objects, Params

---

## 4. Understanding Generation Results

The results panel shows 4 tabs:

### XML Tab
The Mongobot XML pipeline — this is the database query. It defines:
- Which collection to query
- Match conditions (filters)
- Group operations (aggregations)
- Sort order
- Lookups (joins)

### Velocity Tab
The Apache Velocity template — this formats the output. It:
- Iterates over query results
- Formats values (e.g., milliseconds to HH:mm:ss)
- Structures the JSON/HTML output

### Objects Tab
Report Objects — these define:
- The data object name
- Parameters it requires (e.g., siteid, start, end)

### Params Tab
Lists all design parameters and velocity parameters the report uses.

---

## 5. Previewing a Report

Preview lets you test the report against REAL data WITHOUT saving it.

### Step 5.1: Click "Preview"

- The indigo **Preview** button is in the action bar
- If the report needs parameters, a parameter form appears

### Step 5.2: Fill Parameters

Parameters are auto-filled with defaults:
- **siteid** — Your site ID from the logged-in session
- **start** — Yesterday's date in YYYYMMDD format (e.g., 20260812)
- **end** — Today's date in YYYYMMDD format (e.g., 20260813)

You can change any parameter value before running.

### Step 5.3: Click "Run Preview"

The system sends the raw XML/VM to the server for execution.

### Step 5.4: Read Preview Results

| Indicator | Meaning |
|-----------|---------|
| Green "PASS" chip | Report executed successfully and returned data |
| Red "FAIL" chip | Report failed at some stage |
| "Rows: 46" | Number of data rows returned |
| "All values zero" (orange) | Warning — data exists but all numeric values are 0 |
| "Failed at: parameter_validation" | An invalid parameter name was used |
| "Failed at: execution" | Velocity template error |
| "Failed at: empty" | Query matched nothing |
| Sample Data | First few rows of actual results |

---

## 6. Approving or Rejecting a Report

After preview, you must approve before saving.

### Step 6.1: Review the Preview Results

Check if the data matches what you expected:
- Are the correct columns present?
- Do the values make sense?
- Is the row count reasonable?

### Step 6.2: Add Notes (Optional)

Type any notes in the "Notes / Description" textarea. These notes become the report's description when saved.

### Step 6.3: Click "Report OK" or "Report Not OK"

| Button | Effect |
|--------|--------|
| **Report OK** (green thumb-up) | Marks report as approved. Enables the Save button. |
| **Report Not OK** (red thumb-down) | Marks as rejected. Save stays disabled. User should Edit or Regenerate. |

---

## 7. Editing a Report

Click the orange **Edit** button to open the code editor.

### Edit Page Features:

#### Report Details Section
- Change report name
- Change description (this can trigger AI regeneration)
- Change render type (JSON/HTML/PDF)

#### XML Pipeline Editor
- Full code editor with line numbers
- Syntax highlighting for XML
- Real-time error detection (unclosed tags, missing quotes)
- Format button to auto-indent
- Copy button to copy to clipboard

#### Velocity Template Editor
- Syntax highlighting for Velocity
- Detects unclosed #foreach/#if blocks
- Tab key inserts spaces (not actual tab character)

#### Report Objects Section
- Add/remove report objects
- Edit object names and descriptions
- Add/remove parameters (as chips)

### Regenerate Button
If you change the description and want the AI to regenerate:
1. Modify the description field
2. Click **Regenerate** (indigo button in the header)
3. The AI generates new XML/VM based on the updated description
4. A success popup appears: "Report regenerated successfully!"
5. The editor updates with the new code

### Update Button
Click **Update** to save changes to the server via the modify API.

---

## 8. Saving a Report

### Prerequisites
- Report must be generated (green validation)
- Report must be approved ("Report OK" clicked)

### Step 8.1: Click "Save Report"

The green **Save Report** button calls the server to persist the report.

### What happens on save:
1. System fetches report categories from `GET /server/reportscategory`
2. Matches your description to the closest category:
   - "downtime" keywords → Downtime category
   - "production/output" keywords → Production category
   - "quality/rejection" keywords → Quality category
   - "performance/speed" keywords → Performance category
   - "energy/utility" keywords → Utility category
3. Saves with `POST /server/addreport`
4. Green "Saved" chip appears on success
5. Execute button becomes available

### If report already exists:
- Error message: "Report already exists. Edit mode enabled."
- Use the Edit page to modify and update instead

---

## 9. Executing a Report

After saving, click the blue **Execute** button to go to the output page.

### Step 9.1: Fill Runtime Parameters

The execute page shows all parameters the report needs:

| Parameter | Default Value | Format |
|-----------|--------------|--------|
| siteid | Your site ID (from session) | Number (e.g., 70705) |
| start | Yesterday | YYYYMMDD (e.g., 20260812) |
| end | Today | YYYYMMDD (e.g., 20260813) |

Change dates to query different time ranges.

### Step 9.2: Click "Execute"

The green **Execute** button runs the saved report against the database.

---

## 10. Viewing Results

After execution, results are displayed with 3 view options:

### Table View (Default)
- Clean data table with sticky headers
- Column headers show friendly descriptions (e.g., "Total downtime (mins)" instead of "totaldowntimeinmins")
- Row count and column count shown at bottom
- Scrollable for large datasets

### JSON View
- Raw JSON output with syntax highlighting
- Full formatted JSON structure
- Useful for developers and debugging

### CSV View
- Comma-separated values format
- Column headers use friendly descriptions
- Ready for copy-paste to Excel

### Report Metadata Bar
Above the results, you'll see:
- **Report name** (e.g., "Machine Downtime Weekly (Per Shift, By Reason)")
- **Aggregation function** (e.g., "Agg: sum")
- **Record count** (e.g., "2888 records")

### Download & Copy
- **Download icon** — Saves results as .csv or .json file
- **Copy icon** — Copies results to clipboard

---

## 11. Starting Over

To clear everything and start fresh:

- Click the **refresh icon** (🔄) next to the Generate Report button
- This resets: description, report name, generated results, preview, approval status
- You're back to a blank form

---

## 12. Demo Mode

For testing the UI without making real API calls:

1. Click the **flask icon** (🧪) in the top header
2. Orange "Demo" chip appears when active
3. All API calls return mock data instead of hitting the server
4. Useful for demonstrations and UI testing
5. Click the flask icon again to disable

---

## 13. Tips for Writing Good Descriptions

### Do's ✓
- Be specific: "Show total downtime per machine per shift for January 2026"
- Mention the data source: "from the downtime collection"
- Specify grouping: "grouped by machine name and downtime reason"
- Mention output columns: "include machine name, reason, duration in minutes, occurrence count"
- Specify sorting: "sorted by total downtime descending"
- Mention filters: "only completed downtimes with non-zero duration"

### Don'ts ✗
- Too vague: "show me data"
- Too short: "downtime report"
- Ambiguous: "production stuff"

### Example Descriptions:

**Downtime Report:**
> "Show total machine downtime per machine grouped by downtime reason for a given date range. Aggregates downtime duration (from downtimeinms) and occurrence count for each machine-reason combination, sorted by machine name ascending and downtime descending. Only includes completed downtime records with non-zero duration. Output includes machine name, reason, occurrence count, formatted duration (HH:mm:ss), and duration in minutes."

**Production Report:**
> "Show daily production output per machine with target vs actual, acceptance rate, and rejection percentage for a date range. Group by date and machine. Sort by date ascending."

**Quality Report:**
> "Show daily rejection count by rejection reason for all machines in a date range. Include reason code, reason description, total rejected quantity, and percentage of total production."

---

## 14. Troubleshooting

### "Validation Failed" after generation
- The AI-generated XML has syntax errors
- Try: Edit the XML manually to fix unclosed tags
- Or: Regenerate with a more specific description

### Preview shows "Failed at: parameter_validation"
- The XML uses a parameter name that doesn't exist in the platform
- Check the Objects tab — parameter names must match the platform's registered vocabulary
- Common valid parameters: `siteid`, `start`, `end`, `customerid`

### Preview shows "Failed at: empty"
- The query matched no data for the given parameters
- Try: Widen the date range (use older start date)
- Check: Is the siteid correct for your site?

### Preview shows "Failed at: execution"
- The Velocity template has a runtime error
- The error message often shows the exact issue (e.g., "For input string: ...")
- Edit the Velocity template to fix the error

### "Report already exists" on save
- A report with this name was already saved
- Use Edit page → Update to modify the existing report
- Or: Change the report name and save as new

### Table view shows "No tabular data found"
- The response format doesn't contain a recognizable data array
- Switch to JSON view to see the raw response structure
- The parser looks for: `reportData` array, or any top-level array of objects

### Parameters not auto-filling
- Make sure you're logged in with a valid session
- Site ID comes from `$store.state.user.activeSite`
- If it shows empty, check your user session

---

## Quick Reference Card

| Action | Button/Location | Shortcut |
|--------|----------------|----------|
| Generate report | Blue "Generate Report" button | — |
| Start over | 🔄 icon next to Generate | — |
| Preview report | Indigo "Preview" button | — |
| Approve report | Green "Report OK" button | — |
| Reject report | Red "Report Not OK" button | — |
| Edit report | Orange "Edit" button | — |
| Regenerate (in edit) | Indigo "Regenerate" button | — |
| Update (in edit) | Green "Update" button | — |
| Save report | Green "Save Report" button | — |
| Execute report | Green "Execute" button | — |
| Switch view | TABLE / JSON / CSV toggle | — |
| Download results | ⬇ download icon | — |
| Copy results | 📋 copy icon | — |
| Toggle demo | 🧪 flask icon in header | — |
