const routes = [
  {
    path: 'assembly-plan-input',
    component: () => import(/* webpackChunkName: "production-grinding" */ './views/Index.vue'),
    meta: {
      permissionRequired: true,
    },
    children: [
      {
        path: '',
        name: 'assemblyPlanInput',
        component: () => import(/* webpackChunkName: "productionGrinding" */ './components/Plans.vue'),
      },
      {
        path: 'assembly-form/:id',
        name: 'assemblyForm',
        component: () => import(/* webpackChunkName: "productionGrinding" */ './components/AssemblyPlanInputEntry.vue'),
      },
    ],
  },
];

export default routes;
