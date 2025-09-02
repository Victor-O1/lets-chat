import jwt, {} from "jsonwebtoken";
import dotenv from "dotenv";
dotenv.config();
export const isAuth = async (req, res, next) => {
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
        const decodedValue = jwt.verify(token, process.env.JWT_SECRET);
        if (!decodedValue || !decodedValue.user) {
            res.status(401).json({
                message: "Please login - Invalid token, authorization denied",
            });
            return;
        }
        req.user = decodedValue.user;
        next();
    }
    catch (err) {
        res.status(401).json({ message: "Please Login - JWT error" });
        return;
    }
};
//# sourceMappingURL=isAuth.js.map