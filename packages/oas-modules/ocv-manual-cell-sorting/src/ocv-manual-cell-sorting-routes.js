const routes = [
  {
    path: 'ocv-manual-cell-sorting',
    name: 'ocvManualCellSorting',
    component: () => import(/* webpackChunkName: "ocv-manual-cell-sorting" */ './views/Index.vue'),
    meta: {
      permissionRequired: true,
    },
  },
];

export default routes;
