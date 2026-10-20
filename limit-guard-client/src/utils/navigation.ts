interface NavigatableRouter {
  navigate(to: string): Promise<unknown>;
}

let router: NavigatableRouter | null = null;

export const setRouter = (dataRouter: NavigatableRouter) => {
  router = dataRouter;
};

// Router-aware redirect: falls back to a full page load when the
// router has not been registered yet.
export const navigateTo = (path: string) => {
  if (router) {
    void router.navigate(path);
    return;
  }
  window.location.assign(path);
};
