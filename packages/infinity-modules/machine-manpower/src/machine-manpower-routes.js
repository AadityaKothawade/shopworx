const routes = [
  {
    path: 'machine-manpower',
    name: 'machineManpower',
    component: () => import(/* webpackChunkName: "machine-manpower" */ './views/ManpowerLog.vue'),
    meta: {
      permissionRequired: true,
    },
  },
];

export default routes;
