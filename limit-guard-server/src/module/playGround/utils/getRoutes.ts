import { Router } from "express";

const excludedRoutes = ["/api-list"];

interface RouteLayer {
  route?: {
    path: string;
    methods: Record<string, boolean>;
  };
}

export const getRoutes = (router: Router) => {
  const layers = (router as unknown as { stack: RouteLayer[] }).stack;

  return layers
    .filter(
      (layer) =>
        layer.route &&
        !excludedRoutes.includes(layer.route.path)
    )
    .map((layer) => ({
      path: layer.route!.path,
      methods: Object.keys(layer.route!.methods).map((m) =>
        m.toUpperCase()
      ),
    }));
};
