import User from "../Models/userModel.js";
import jwt from "jsonwebtoken";

export const authMiddleware = {
    //check if user token exists
    verifyToken: async (req, res, next) => {
        const token = req.cookies.COOL_cookie;
        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Token doesn't exist!"
            });
        }

        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRETKEY);
            // fetch user data

            const user = await User.findById(decoded.id);
            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: "User does not exist!"
                });
            }
            req.user = user;
            next();

        } catch (error) {
            console.log(error);
            return res.status(401).json({
                success: false,
                message: "Access Denied , no data found!"
            });
        }
    },
    authRole: (userRole) => {
        return (req, res, next) => {
            if (!req.user || req.user.userRole !== userRole) {
                return res.status(403).json({
                    success: false,
                    message: "Access Denied!"
                })
            }

        }
        next();
    }
}