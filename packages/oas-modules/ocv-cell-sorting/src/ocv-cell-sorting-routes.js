const routes = [
  {
    path: 'ocv-cell-sorting',
    name: 'ocvCellSorting',
    component: () => import(/* webpackChunkName: "ocv-cell-sorting" */ './views/Index.vue'),
    meta: {
      permissionRequired: true,
    },
  },
];

export default routes;
