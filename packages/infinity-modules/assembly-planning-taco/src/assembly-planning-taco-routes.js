const routes = [
  {
    path: 'assembly-planning-taco',
    component: () => import(/* webpackChunkName: "assembly-planning-taco" */ './views/Index.vue'),
    meta: {
      permissionRequired: true,
    },
    children: [
      {
        path: '',
        name: 'assemblyPlanningDover',
        component: () => import(/* webpackChunkName: "assembly-planning-taco" */ './views/ProductionPlanning.vue'),
      },
      {
        path: 'settings/:id?',
        name: 'assemblyPlanSettings',
        component: () => import(/* webpackChunkName: "assembly-planning-taco" */ './views/ProductionPlanSettings.vue'),
      },
      {
        path: 'plan',
        name: 'addAssemblyPlan',
        component: () => import(/* webpackChunkName: "assembly-planning-taco" */ './views/AddProductionPlan.vue'),
      },
      {
        path: 'reorder',
        name: 'reorderAssemblyPlans',
        component: () => import(/* webpackChunkName: "assembly-planning-taco" */ './views/ReorderProductionPlans.vue'),
      },
      {
        path: 'plan/:id',
        name: 'assemblyPlanDetails',
        component: () => import(/* webpackChunkName: "assembly-planning-taco" */ './views/ProductionPlanDetails.vue'),
        props: true,
      },
      {
        path: 'plan/:id/edit',
        name: 'editAssemblyPlan',
        component: () => import(/* webpackChunkName: "assembly-planning-taco" */ './views/EditProductionPlan.vue'),
        props: true,
      },
      {
        path: 'plan/:id/duplicate',
        name: 'duplicateAssemblyPlan',
        component: () => import(/* webpackChunkName: "assembly-planning-taco" */ './views/DuplicateProductionPlan.vue'),
        props: true,
      },
    ],
  },
];

export default routes;
