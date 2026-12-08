import { Router } from "express";
import { educationRouter } from "./education.routes.js";
import { healthRouter } from "./health.routes.js";
import { messagesRouter } from "./messages.routes.js";
import { profileRouter } from "./profile.routes.js";
import { projectsRouter } from "./projects.routes.js";
import { skillsRouter } from "./skills.routes.js";
import { uploadRouter } from "./upload.routes.js";

export const apiRouter: Router = Router();

apiRouter.use("/health", healthRouter);
apiRouter.use("/upload", uploadRouter);
apiRouter.use("/projects", projectsRouter);
apiRouter.use("/skills", skillsRouter);
apiRouter.use("/education", educationRouter);
apiRouter.use("/profile", profileRouter);
apiRouter.use("/messages", messagesRouter);
