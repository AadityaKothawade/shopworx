const routes = [
  {
    path: 'production-store',
    name: '',
    component: () => import(/* webpackChunkName: "quality" */ './views/Index.vue'),
    meta: {
      permissionRequired: true,
    },
    children: [
      {
        path: '',
        name: 'productionStore',
        component: () => import(/* webpackChunkName: "productionGrinding" */ './components/ProductionOrderEntry.vue'),
      },
    ],
  },
];

export default routes;
