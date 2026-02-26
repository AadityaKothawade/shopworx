const routes = [
  {
    path: 'voltage-ir-testing',
    name: 'voltageIRTesting',
    component: () => import(/* webpackChunkName: "ocv-cell-shorting" */ './views/Index.vue'),
    meta: {
      permissionRequired: true,
    },
  },
];

export default routes;
