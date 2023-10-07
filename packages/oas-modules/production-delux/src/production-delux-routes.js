const routes = [
  {
    path: 'delux-production',
    component: () => import(/* webpackChunkName: "production-grinding" */ './views/Index.vue'),
    meta: {
      permissionRequired: true,
    },
    children: [
      {
        path: '',
        name: 'productionDelux',
        component: () => import(/* webpackChunkName: "productionGrinding" */ './components/Plans.vue'),
      },
      {
        path: 'production-form/:id',
        name: 'productionForm',
        component: () => import(/* webpackChunkName: "productionGrinding" */ './components/ProductionEntry.vue'),
      },
    ],
  },
];

export default routes;
