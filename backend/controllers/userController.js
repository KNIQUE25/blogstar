import User from "../Models/userModel.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

// Sign up controller
export const signUpUser = async (req, res) => {
    try {
        const { userName, userEmail, userPassword, userRole } = req.body;

        if (!userName || !userEmail || !userPassword || !userRole) {
            return res.status(400).json({
                success: false,
                message: "All fields Required!"
            });
        }

        const existingUser = await User.findOne({
            $or: [{ userName }, { userEmail }]
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Username or Email already exists!"
            });
        }

        const hashedPassword = await bcrypt.hash(userPassword, 10);

        const newUser = new User({
            userName,
            userEmail,
            userPassword: hashedPassword,
            userRole:userRole ||"user"
        });

        await newUser.save();

        res.status(200).json({
            success: true,
            message: `${userName} is created successfully`
        });

    } catch (error) {
        console.error("Signup error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error. Please try again later."
        });
    }
}

// login controller
export const loginUser = async (req, res) => {
    try {
        const { userEmail, userPassword } = req.body;
        
        if (!userEmail || !userPassword) {
            return res.status(400).json({
                success: false,
                message: "All fields required!"
            });
        }
        
        const user = await User.findOne({ userEmail }).select("+userPassword");

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid Credentials!"
            });
        }
        
        const isMatch = await bcrypt.compare(userPassword, user.userPassword);

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid Credentials!"
            });
        }

        const token = jwt.sign({
            id: user._id,
            userRole: user.userRole
        },
            process.env.JWT_SECRETKEY,
            { expiresIn: "2d" }
        );
        
        res.cookie("COOL_cookie", token, {
            httpOnly: true,
            maxAge: 2 * 24 * 60 * 60 * 1000,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            path: "/"
        });

        res.status(200).json({
            success: true,
            message: `Welcome ${userEmail}, you have been logged in!`,
            user: {
                id: user._id,
                userName: user.userName,
                userEmail: user.userEmail,
                userRole: user.userRole,
                userAvatar: user.userAvatar
            }
        });

    } catch (error) {
        console.log(error);
        res.status(500).json({
            success: false,
            message: "Something went wrong when trying to login!"
        });
    }
}

// check cookie
export const checkCookie = (req, res) => {
    try {
        const token = req.cookies.COOL_cookie;
        if (token) {
            return res.status(200).json({ authenticated: true });
        } else {
            return res.status(200).json({ authenticated: false });
        }
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: "Error while checking authentication!"
        });
    }
}

// logout
export const logoutUser = (req, res) => {
    try {
        res.clearCookie("COOL_cookie", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            path: "/"
        });

        res.status(200).json({
            success: true,
            message: "Logged out successfully!"
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Something went wrong while trying to logout!"
        });
    }
}

// fetch user data
export const getUserData = async (req, res) => {
    try {
        const { user } = req;
        return res.status(200).json({
            success: true,
            data: user
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: "Error while fetching Data!"
        });
    }
}

// change password
export const changePassword = async (req, res) => {
    try {
        const { user } = req;
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({
                success: false,
                message: "Current password and new password are required!"
            });
        }

        const fullUser = await User.findById(user._id).select("+userPassword");

        if (!fullUser) {
            return res.status(404).json({
                success: false,
                message: "User not found!"
            });
        }

        const isCurrentCorrect = await bcrypt.compare(
            currentPassword,
            fullUser.userPassword
        );

        if (!isCurrentCorrect) {
            return res.status(401).json({
                success: false,
                message: "Current password is incorrect!"
            });
        }

        const isSameAsOld = await bcrypt.compare(
            newPassword,
            fullUser.userPassword
        );

        if (isSameAsOld) {
            return res.status(400).json({
                success: false,
                message: "New password cannot be same as old password!"
            });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 6 characters long!"
            });
        }

        fullUser.userPassword = await bcrypt.hash(newPassword, 10);
        await fullUser.save();

        return res.status(200).json({
            success: true,
            message: "Password changed successfully! Please login again."
        });

    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: "Error while changing password!"
        });
    }
};

// change Avatar
export const changeAvatar = async (req, res) => {
    try {
        const { user } = req;
        
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "No avatar uploaded!"
            });
        }
        
        user.userAvatar = req.file.path;
        await user.save();

        return res.status(200).json({
            success: true,
            message: "Avatar updated successfully!",
            data: { userAvatar: req.file.path }
        });

    } catch (error) {
        console.error("Avatar upload error:", error);
        return res.status(500).json({
            success: false,
            message: "Error while uploading avatar!"
        });
    }
}

// Get user's blogs count
export const getUserBlogsCount = async (req, res) => {
    try {
        const { user } = req;
        const Blog = await import("../Models/blogModel.js").then(m => m.default);
        
        // If blogs have user reference
        const blogCount = await Blog.countDocuments({ author: user._id });
        
        res.status(200).json({
            success: true,
            count: blogCount
        });
    } catch (error) {
        console.error("Get user blogs count error:", error);
        res.status(500).json({
            success: false,
            message: "Error fetching blogs count!"
        });
    }
};