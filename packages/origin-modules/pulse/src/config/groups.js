/**
 * Service group definitions for the Pulse dashboard.
 * Each group maps a logical category to a list of Monit service names.
 * Services not matched by any group appear in an "Other" catch-all.
 */
// eslint-disable-next-line import/prefer-default-export
export const SERVICE_GROUPS = [
  {
    id: 'platform',
    labelKey: 'pulse.groups.platform',
    icon: 'mdi-server',
    services: ['apache2', 'tomcat'],
    defaultOpen: true,
  },
  {
    id: 'database',
    labelKey: 'pulse.groups.database',
    icon: 'mdi-database',
    services: ['mongod'],
    defaultOpen: true,
  },
  {
    id: 'eventAnalyzers',
    labelKey: 'pulse.groups.eventAnalyzers',
    icon: 'mdi-lightning-bolt',
    services: [
      'alarm-ea',
      'conveyor-chassisline-ea',
      'conveyor-finalassembly-ea',
      'conveyor-trimline-ea',
      'conveyor-trimline-ea-downtime',
      'conveyor-with-equipment-downtime',
      'process-event-analyzer-health',
    ],
    defaultOpen: false,
  },
  {
    id: 'sqlPreAnalyzers',
    labelKey: 'pulse.groups.sqlPreAnalyzers',
    icon: 'mdi-database-search',
    services: [
      'sql-pre-analyzer-chassisline',
      'sql-pre-analyzer-finalassembly',
      'sql-pre-analyzer-trimline',
      'sql-pre-analyzer-trimline-downtime',
      'sql-pre-analyzer-equipment',
    ],
    defaultOpen: false,
  },
  {
    id: 'modbusPreAnalyzers',
    labelKey: 'pulse.groups.modbusPreAnalyzers',
    icon: 'mdi-ethernet',
    services: [
      'modbus-pre-analyzer',
      'modbus-pre-analyzer-code-reader',
      'modbus-pre-analyzer-cvt',
      'modbus-pre-analyzer-smon',
      'modbus-pre-analyzer-shower-out',
    ],
    defaultOpen: false,
  },
  {
    id: 'socketStreaming',
    labelKey: 'pulse.groups.socketStreaming',
    icon: 'mdi-connection',
    services: [
      'kafka-to-socket-pbsout',
      'kafka-to-socket-smon',
      'kafka-to-socket-cvt',
      'kafka-to-socket-shower',
      'kafka-sse-service',
    ],
    defaultOpen: false,
  },
  {
    id: 'webhooks',
    labelKey: 'pulse.groups.webhooks',
    icon: 'mdi-webhook',
    services: [
      'socketwebhook-10190',
      'socketwebhook-10191',
      'socketwebhook-10192',
    ],
    defaultOpen: false,
  },
  {
    id: 'infrastructure',
    labelKey: 'pulse.groups.infrastructure',
    icon: 'mdi-harddisk',
    services: ['var'],
    defaultOpen: true,
  },
  {
    id: 'networkEdge',
    labelKey: 'pulse.groups.networkEdge',
    icon: 'mdi-router-network',
    services: [
      'ga_edge_panel',
      'ga_shopfloor',
      'ga_codereader_emon',
      'ga_codereader_swrout',
      'ga_codereader_smon',
      'ga_codereader_cvtin',
    ],
    defaultOpen: false,
  },
];
