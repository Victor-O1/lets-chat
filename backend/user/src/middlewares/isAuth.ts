import type { NextFunction, Request, Response } from "express";
import type { Iuser } from "../model/user.js";
import jwt, { type JwtPayload } from "jsonwebtoken";
import dotenv from "dotenv";
dotenv.config();

export interface AuthenticatedRequest extends Request {
  user?: Iuser | null;
}

export const isAuth = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      res.status(401).json({
        message: "Please login - No auth header, authorization denied",
      });
      return;
    }
    const token = authHeader.split(" ")[1];
    if (!token) {
      res
        .status(401)
        .json({ message: "Please login - No token, authorization denied" });
      return;
    }
    const decodedValue = jwt.verify(
      token,
      process.env.JWT_SECRET as string
    ) as JwtPayload;
    if (!decodedValue || !decodedValue.user) {
      res.status(401).json({
        message: "Please login - Invalid token, authorization denied",
      });
      return;
    }
    req.user = decodedValue.user;
    next();
  } catch (err) {
    res.status(401).json({ message: "Please Login - JWT error" });
    return;
  }
};
