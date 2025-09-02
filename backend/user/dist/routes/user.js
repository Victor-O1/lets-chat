import express from "express";
import { getAllUsers, getAUser, loginUser, myProfile, updateName, updateProfilePic, verifyUser, } from "../controllers/user.js";
import { isAuth } from "../middlewares/isAuth.js";
const router = express.Router();
router.post("/login", loginUser);
router.post("/verify", verifyUser);
router.get("/me", isAuth, myProfile);
router.post("/update/user", isAuth, updateName);
router.get("/user/all", isAuth, getAllUsers);
router.get("/user/:id", getAUser);
router.put("/update/pic", isAuth, updateProfilePic);
export default router;
//# sourceMappingURL=user.js.map