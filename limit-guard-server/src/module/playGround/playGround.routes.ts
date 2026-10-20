import { Router } from "express";
import { Request, Response } from "express";
import authMiddleware from "../../middleware/authMiddleware";
import { getBooks, getEmployees, getMovies, getProducts, getStudents } from "./playGround.controller";
import activityMiddleware from "../activity/activity.middleware";
import { rateLimiter } from "../rateLimit/rateLimit.service";
import { usageLogger } from "../usage/usage.middleware";
import { getRoutes } from "./utils/getRoutes";

const PlayGroundRouter = Router()

// Defined here (not in the controller) to avoid a routes <-> controller circular import
const getApiList = (req: Request, res: Response) => {
  const routes = getRoutes(PlayGroundRouter);

  res.json({
    totalApis: routes.length,
    routes,
  });
};

PlayGroundRouter.use(authMiddleware)
PlayGroundRouter.use(activityMiddleware)
// usageLogger before rateLimiter so blocked (429) requests are recorded too
PlayGroundRouter.use(usageLogger)

PlayGroundRouter.get("/product",  rateLimiter, getProducts);
PlayGroundRouter.get("/student",  rateLimiter, getStudents);
PlayGroundRouter.get("/employee",  rateLimiter, getEmployees);
PlayGroundRouter.get("/movie", rateLimiter, getMovies);
PlayGroundRouter.get("/book",  rateLimiter, getBooks);

PlayGroundRouter.get("/api-list", getApiList);

export default PlayGroundRouter;
