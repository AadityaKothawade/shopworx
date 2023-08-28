const routes = [
  {
    path: 'production-grinding',
    component: () => import(/* webpackChunkName: "production-grinding" */ './views/Index.vue'),
    meta: {
      permissionRequired: true,
    },
    children: [
      {
        path: '',
        name: 'productionGrinding',
        component: () => import(/* webpackChunkName: "productionGrinding" */ './components/Plans.vue'),
      },
      {
        path: 'grinding-form',
        name: 'grindingForm',
        component: () => import(/* webpackChunkName: "productionGrinding" */ './components/ProductionGrindingEntry.vue'),
      },
    ],
  },
];

export default routes;
