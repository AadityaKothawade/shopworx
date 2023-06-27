const routes = [
  {
    path: 'assembly-production',
    component: () => import(/* webpackChunkName: "assembly-production" */ './views/Index.vue'),
    meta: {
      permissionRequired: true,
    },
    children: [
      {
        path: '',
        name: 'assemblyProduction',
        component: () => import(/* webpackChunkName: "assembly-production" */ './views/Plans.vue'),
      },
      {
        path: 'child-part/:id',
        name: 'childPart',
        component: () => import(/* webpackChunkName: "assembly-production" */ './views/ChildPart.vue'),
      },
      {
        path: 'production-checklist/:id',
        name: 'productionChecklist',
        component: () => import(/* webpackChunkName: "assembly-production" */ './views/ProductionChecklist.vue'),
      },
    ],
  },
];

export default routes;
