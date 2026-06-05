import User from "../Models/userModel.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Blog from "../Models/blogModel.js";
import Category from "../Models/categoryModel.js";

export const loginAdmin = async (req, res) => {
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

        if (user.userRole !== "admin") {
            return res.status(403).json({
                success: false,
                message: "Access denied. Admin only!"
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
            message: `Welcome Admin ${userEmail}!`,
            user: {
                id: user._id,
                userName: user.userName,
                userEmail: user.userEmail,
                userRole: user.userRole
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

// create blog
export const createBlog = async (req, res) => {
    try {
        const { blogTitle, blogDescription, blogContent, category } = req.body;

        if (!blogTitle || !blogDescription || !blogContent || !category) {
            return res.status(400).json({
                success: false,
                message: "All form fields including category are required!"
            });
        }
        
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "No image selected!"
            });
        }

        // Verify that the category exists
        const existingCategory = await Category.findById(category);
        
        if (!existingCategory) {
            return res.status(400).json({
                success: false,
                message: "Invalid category! Please select a valid category."
            });
        }

        const newBlog = new Blog({
            blogTitle,
            blogDescription,
            blogContent,
            blogImage: req.file.path,
            category: req.validatedCategory._id 
        });

        await newBlog.save();

        // Populate category details for response
        const populatedBlog = await Blog.findById(newBlog._id).populate("category", "categoryName");

        res.status(201).json({
            success: true,
            message: "Blog created successfully!",
            data: populatedBlog
        });

    } catch (error) {
        console.error("Create blog error:", error);
        res.status(500).json({
            success: false,
            message: "Something went wrong while creating the blog!"
        });
    }
}

// Get all blogs (with populated category)
export const getAllBlogs = async (req, res) => {
    try {
        const blogs = await Blog.find()
            .sort({ createdAt: -1 })
            .populate("category", "categoryName");
            
        res.status(200).json({
            success: true,
            data: blogs
        });
    } catch (error) {
        console.error("Get blogs error:", error);
        res.status(500).json({
            success: false,
            message: "Error fetching blogs!"
        });
    }
}

// Get single blog (with populated category)
export const getBlogById = async (req, res) => {
    try {
        const { id } = req.params;
        const blog = await Blog.findById(id).populate("category", "categoryName");
        
        if (!blog) {
            return res.status(404).json({
                success: false,
                message: "Blog not found!"
            });
        }
        
        res.status(200).json({
            success: true,
            data: blog
        });
    } catch (error) {
        console.error("Get blog error:", error);
        res.status(500).json({
            success: false,
            message: "Error fetching blog!"
        });
    }
}

// Get blogs by category
export const getBlogsByCategory = async (req, res) => {
    try {
        const { categoryId } = req.params;
        
        const category = await Category.findById(categoryId);
        if (!category) {
            return res.status(404).json({
                success: false,
                message: "Category not found!"
            });
        }
        
        const blogs = await Blog.find({ category: categoryId })
            .sort({ createdAt: -1 })
            .populate("category", "categoryName");
            
        res.status(200).json({
            success: true,
            data: {
                category,
                blogs
            }
        });
    } catch (error) {
        console.error("Get blogs by category error:", error);
        res.status(500).json({
            success: false,
            message: "Error fetching blogs for this category!"
        });
    }
}

// Update blog
export const updateBlog = async (req, res) => {
    try {
        const { id } = req.params;
        const { blogTitle, blogDescription, blogContent, category } = req.body;
        
        const updateData = { blogTitle, blogDescription, blogContent };
        
        if (category) {
            // Verify category exists
            const existingCategory = await Category.findById(category);
            if (!existingCategory) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid category!"
                });
            }
            updateData.category = category;
        }
        
        if (req.file) {
            updateData.blogImage = req.file.path;
        }
        
        const updatedBlog = await Blog.findByIdAndUpdate(id, updateData, { new: true })
            .populate("category", "categoryName");
        
        if (!updatedBlog) {
            return res.status(404).json({
                success: false,
                message: "Blog not found!"
            });
        }
        
        res.status(200).json({
            success: true,
            message: "Blog updated successfully!",
            data: updatedBlog
        });
    } catch (error) {
        console.error("Update blog error:", error);
        res.status(500).json({
            success: false,
            message: "Error updating blog!"
        });
    }
}

// Delete blog
export const deleteBlog = async (req, res) => {
    try {
        const { id } = req.params;
        const deletedBlog = await Blog.findByIdAndDelete(id);
        
        if (!deletedBlog) {
            return res.status(404).json({
                success: false,
                message: "Blog not found!"
            });
        }
        
        res.status(200).json({
            success: true,
            message: "Blog deleted successfully!"
        });
    } catch (error) {
        console.error("Delete blog error:", error);
        res.status(500).json({
            success: false,
            message: "Error deleting blog!"
        });
    }
}

// Get categories for public use
export const getPublicCategories = async (req, res) => {
    try {
        const categories = await Category.find().sort({ categoryName: 1 });
        
        res.status(200).json({
            success: true,
            data: categories
        });
    } catch (error) {
        console.error("Get public categories error:", error);
        res.status(500).json({
            success: false,
            message: "Error fetching categories!"
        });
    }
}