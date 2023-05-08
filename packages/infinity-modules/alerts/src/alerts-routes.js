const routes = [
  {
    path: 'alerts',
    component: () => import(/* webpackChunkName: "alerts" */ './views/Index.vue'),
    meta: {
      permissionRequired: true,
    },
    children: [
      {
        path: '',
        name: 'alerts',
        component: () => import(/* webpackChunkName: "alerts" */ './views/Alerts.vue'),
      },
      {
        path: 'settings/:id?',
        name: 'alertsSettings',
        component: () => import(/* webpackChunkName: "alerts" */ './views/ProductionPlanSettings.vue'),
      },
      // {
      //   path: 'plan',
      //   name: 'addalerts',
      // component: () => import(/* webpackChunkName: "alerts" */ './views/AddProductionPlan.vue'),
      // },
      // {
      //   path: 'reorder',
      //   name: 'reorderAssemblyPlansTaco',
      //   component: () => import(/* : "alerts" */ './views/ReorderProductionPlans.vue'),
      // },
      // {
      //   path: 'plan/:id',
      //   name: 'assemblyPlanDetailsTaco',
      //   component: () => import(/*: "alerts" */ './views/ProductionPlanDetails.vue'),
      //   props: true,
      // },
      // {
      //   path: 'plan/:id/edit',
      //   name: 'editalerts',
      //   component: ()=>import(/* webpackChunkName:"alerts" */ './views/EditProductionPlan.vue'),
      //   props: true,
      // },
      // {
      //   path: 'plan/:id/duplicate',
      //   name: 'duplicatealerts',
      // component:()=>import(/*webpackChunkName:"alerts" */'./views/DuplicateProductionPlan.vue'),
      //   props: true,
      // },
    ],
  },
];

export default routes;
