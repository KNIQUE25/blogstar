import Category from "../Models/categoryModel.js";
import mongoose from "mongoose";

// Validate category ID format and existence
export const validateCategoryId = async (req, res, next) => {
    const categoryId = req.params.id || req.body.category || req.query.category;
    
    if (!categoryId) {
        // If it's for blog creation, category is required but will be caught later
        if (req.method === "POST" && req.path.includes("/create-blog")) {
            return next();
        }
        return res.status(400).json({
            success: false,
            message: "Category ID is required!"
        });
    }

    // Check if ID is valid MongoDB ObjectId
    if (!mongoose.Types.ObjectId.isValid(categoryId)) {
        return res.status(400).json({
            success: false,
            message: "Invalid category ID format!"
        });
    }

    // Check if category exists
    const category = await Category.findById(categoryId);
    if (!category) {
        return res.status(404).json({
            success: false,
            message: "Category not found!"
        });
    }

    req.category = category;
    next();
};

// Validate category name (for creation/update)
export const validateCategoryName = (req, res, next) => {
    const { categoryName } = req.body;
    
    if (!categoryName || categoryName.trim() === "") {
        return res.status(400).json({
            success: false,
            message: "Category name is required and cannot be empty!"
        });
    }

    if (categoryName.length < 2) {
        return res.status(400).json({
            success: false,
            message: "Category name must be at least 2 characters long!"
        });
    }

    if (categoryName.length > 50) {
        return res.status(400).json({
            success: false,
            message: "Category name cannot exceed 50 characters!"
        });
    }

    // Sanitize: remove extra spaces, convert to lowercase for storage
    req.sanitizedCategoryName = categoryName.trim().toLowerCase();
    next();
};

// Check for duplicate category names
export const checkDuplicateCategory = async (req, res, next) => {
    const { sanitizedCategoryName } = req;
    const categoryId = req.params.id;
    
    try {
        let existingCategory;
        
        if (categoryId) {
            // For update: check if another category has the same name
            existingCategory = await Category.findOne({
                categoryName: sanitizedCategoryName,
                _id: { $ne: categoryId }
            });
        } else {
            // For creation: check if category already exists
            existingCategory = await Category.findOne({
                categoryName: sanitizedCategoryName
            });
        }
        
        if (existingCategory) {
            return res.status(409).json({
                success: false,
                message: `Category "${sanitizedCategoryName}" already exists!`
            });
        }
        
        next();
    } catch (error) {
        console.error("Duplicate check error:", error);
        return res.status(500).json({
            success: false,
            message: "Error checking duplicate category!"
        });
    }
};

// Check if category has blogs before deletion
export const checkCategoryHasBlogs = async (req, res, next) => {
    const { id } = req.params;
    
    try {
        const Blog = await import("../Models/blogModel.js").then(m => m.default);
        const blogsCount = await Blog.countDocuments({ category: id });
        
        if (blogsCount > 0) {
            return res.status(400).json({
                success: false,
                message: `Cannot delete category. It is being used by ${blogsCount} blog(s)!`,
                blogsCount
            });
        }
        
        next();
    } catch (error) {
        console.error("Check category blogs error:", error);
        return res.status(500).json({
            success: false,
            message: "Error checking category usage!"
        });
    }
};

// Validate category in blog creation/update
export const validateBlogCategory = async (req, res, next) => {
    const { category } = req.body;
    
    if (!category) {
        return res.status(400).json({
            success: false,
            message: "Category is required for the blog!"
        });
    }
    
    if (!mongoose.Types.ObjectId.isValid(category)) {
        return res.status(400).json({
            success: false,
            message: "Invalid category ID format!"
        });
    }
    
    try {
        const existingCategory = await Category.findById(category);
        if (!existingCategory) {
            return res.status(404).json({
                success: false,
                message: "Selected category does not exist!"
            });
        }
        
        req.validatedCategory = existingCategory;
        next();
    } catch (error) {
        console.error("Validate blog category error:", error);
        return res.status(500).json({
            success: false,
            message: "Error validating category!"
        });
    }
};

// Optional: Add category filter middleware for fetching blogs
export const applyCategoryFilter = async (req, res, next) => {
    const { categoryId, categoryName } = req.query;
    
    if (categoryId) {
        if (!mongoose.Types.ObjectId.isValid(categoryId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid category ID format!"
            });
        }
        
        const category = await Category.findById(categoryId);
        if (!category) {
            return res.status(404).json({
                success: false,
                message: "Category not found!"
            });
        }
        
        req.categoryFilter = { category: categoryId };
    } else if (categoryName) {
        const category = await Category.findOne({ 
            categoryName: categoryName.toLowerCase().trim() 
        });
        
        if (category) {
            req.categoryFilter = { category: category._id };
        } else {
            req.categoryFilter = null;
        }
    }
    
    next();
};

// Get category statistics middleware
export const attachCategoryStats = async (req, res, next) => {
    try {
        const Blog = await import("../Models/blogModel.js").then(m => m.default);
        const categories = await Category.find();
        
        const categoryStats = await Promise.all(categories.map(async (category) => {
            const blogCount = await Blog.countDocuments({ category: category._id });
            return {
                ...category.toObject(),
                blogCount
            };
        }));
        
        req.categoryStats = categoryStats;
        next();
    } catch (error) {
        console.error("Category stats error:", error);
        req.categoryStats = [];
        next();
    }
};

// Bulk category operations middleware
export const validateBulkCategoryOperation = (req, res, next) => {
    const { categoryIds } = req.body;
    
    if (!categoryIds || !Array.isArray(categoryIds) || categoryIds.length === 0) {
        return res.status(400).json({
            success: false,
            message: "Category IDs array is required!"
        });
    }
    
    // Validate each ID
    for (const id of categoryIds) {
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: `Invalid category ID format: ${id}`
            });
        }
    }
    
    next();
};

// Cache category data middleware (optional, for performance)
export const cacheCategories = (req, res, next) => {
    // You can implement caching here if needed
    // For example, using node-cache or Redis
    next();
};