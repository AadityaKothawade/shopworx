const routes = [
  {
    path: 'inner-line-input',
    component: () => import(/* webpackChunkName: "quality" */ './views/Index.vue'),
    meta: {
      permissionRequired: true,
    },
    children: [
      {
        path: '',
        name: 'innerLineInput',
        component: () => import(/* webpackChunkName: "plans" */ './components/Plans.vue'),
      },
      {
        path: 'inner-line-input-form',
        name: 'innerLineInputForm',
        component: () => import(/* webpackChunkName: "innerLineInput" */ './components/InnerLineInputEntry.vue'),
      },
    ],
  },
];

export default routes;
