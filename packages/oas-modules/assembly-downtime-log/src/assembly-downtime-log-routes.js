const routes = [
  {
    path: 'assembly-downtime-log',
    name: 'assemblyDowntimeLog',
    component: () => import(/* webpackChunkName: "assembly-downtime-log" */ './views/DowntimeLog.vue'),
    meta: {
      permissionRequired: true,
    },
  },
];

export default routes;
