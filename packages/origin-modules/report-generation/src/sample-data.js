// ============================================
// SAMPLE DATA FOR DEMO MODE
// Replace mock functions with real API calls
// when your backend is ready.
// Search for "REPLACE_WITH_REAL_API"
// ============================================

const SAMPLE_XML = [
  '<Mongobot xmlns="http://mongobot.entrib.com"',
  '  Name="machine_downtime_weekly">',
  '  <DataObject Name="machineDowntime"',
  '    Collection="machineLogs">',
  '    <Aggregate>',
  '      <Pipeline>',
  '        <Match Name="dateFilter"',
  '          Condition="timestamp &gt;= $startdate$',
  '            and timestamp &lt;= $enddate$"/>',
  '      </Pipeline>',
  '      <Pipeline>',
  '        <Group Name="groupByMachine">',
  '          <GroupField Name="totalDowntime"',
  '            Field="downtime"',
  '            GroupFunction="Sum"/>',
  '          <Key Name="machine"',
  '            Field="machineId"/>',
  '          <Key Name="shift"',
  '            Field="shiftName"/>',
  '        </Group>',
  '      </Pipeline>',
  '      <Pipeline>',
  '        <Sort Name="sortByMachine">',
  '          <SortField Name="machine"',
  '            SortDirection="Asc"/>',
  '        </Sort>',
  '      </Pipeline>',
  '    </Aggregate>',
  '  </DataObject>',
  '</Mongobot>',
].join('\n');

const SAMPLE_VM = [
  '#set($data = $resultMap.get("machineDowntime"))',
  '{',
  '  "generatedAt": "$date.get(\'yyyy-MM-dd\')",',
  '  "period": {',
  '    "start": "$startdate",',
  '    "end": "$enddate"',
  '  },',
  '  "machines": [',
  '    #foreach($entry in $data.entrySet())',
  '    {',
  '      "machineId": "$entry.key",',
  '      "shift": "$entry.value.shift",',
  '      "totalDowntime": $entry.value.totalDowntime',
  '    }#if($foreach.hasNext),#end',
  '    #end',
  '  ]',
  '}',
].join('\n');

// --- API 1: POST /server/generatereport ---
// REPLACE_WITH_REAL_API
export function mockGenerateReport() {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        results: {
          reportXml: SAMPLE_XML,
          reportVm: SAMPLE_VM,
          reportObjects: [
            {
              reportObjectname: 'machineDowntime',
              reportObjectDesc:
                'Downtime aggregation by machine & shift',
              reportObjectParameters: [
                'startdate',
                'enddate',
              ],
            },
          ],
          designParams: ['startdate', 'enddate'],
          velocityParams: [],
          validationStatus: 'VALID',
          validationMessage: null,
        },
      });
    }, 6000);
  });
}

// --- API 2: POST /server/addreport ---
// REPLACE_WITH_REAL_API
export function mockSaveReport() {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        reportName: 'machine_downtime_weekly',
        results: {
          objectParameterIds: [6258, 6259],
          reportObjectIds: [6257],
          reportId: [6256],
          reportAccessIds: [6263],
        },
        created: true,
      });
    }, 1500);
  });
}

// --- API 3: PUT /server/modifyreport ---
// REPLACE_WITH_REAL_API
export function mockUpdateReport() {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        reportName: 'machine_downtime_weekly',
        updated: true,
      });
    }, 1500);
  });
}

// --- API 4: POST /server/executereport/{name} ---
// REPLACE_WITH_REAL_API
export function mockExecuteReport() {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        generatedAt: '2026-07-27 10:30:00',
        period: { start: '2026-07-20', end: '2026-07-27' },
        machines: [
          {
            machineId: 'MCH-001',
            shift: 'Morning',
            totalDowntime: 145,
          },
          {
            machineId: 'MCH-001',
            shift: 'Afternoon',
            totalDowntime: 82,
          },
          {
            machineId: 'MCH-002',
            shift: 'Morning',
            totalDowntime: 55,
          },
          {
            machineId: 'MCH-002',
            shift: 'Night',
            totalDowntime: 95,
          },
          {
            machineId: 'MCH-003',
            shift: 'Morning',
            totalDowntime: 30,
          },
          {
            machineId: 'MCH-003',
            shift: 'Night',
            totalDowntime: 180,
          },
        ],
      });
    }, 2000);
  });
}
