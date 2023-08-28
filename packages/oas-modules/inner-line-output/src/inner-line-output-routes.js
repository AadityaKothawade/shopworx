const routes = [
  {
    path: 'inner-line-output',
    component: () => import(/* webpackChunkName: "quality" */ './views/Index.vue'),
    meta: {
      permissionRequired: true,
    },
    children: [
      {
        path: '',
        name: 'innerLineOutput',
        component: () => import(/* webpackChunkName: "plans" */ './components/Plans.vue'),
      },
      {
        path: 'innerLineOutput-form',
        name: 'innerLineOutputForm',
        component: () => import(/* webpackChunkName: "innerLineInput" */ './components/InnerLineOutputEntry.vue'),
      },
    ],
  },
];

export default routes;
