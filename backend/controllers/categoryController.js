import Category from "../Models/categoryModel.js";
import Blog from "../Models/blogModel.js";
import mongoose from "mongoose";

// ============ CREATE CATEGORY ============
export const createCategory = async (req, res) => {
    try {
        const newCategory = new Category({
            categoryName: req.sanitizedCategoryName || req.body.categoryName.trim().toLowerCase()
        });

        await newCategory.save();

        res.status(201).json({
            success: true,
            message: "Category created successfully!",
            data: newCategory
        });

    } catch (error) {
        console.error("Create category error:", error);
        res.status(500).json({
            success: false,
            message: "Something went wrong while creating the category!"
        });
    }
};

// ============ GET ALL CATEGORIES ============
export const getAllCategories = async (req, res) => {
    try {
        const categories = await Category.find().sort({ categoryName: 1 });
        
        res.status(200).json({
            success: true,
            count: categories.length,
            data: categories
        });
    } catch (error) {
        console.error("Get categories error:", error);
        res.status(500).json({
            success: false,
            message: "Error fetching categories!"
        });
    }
};

// ============ GET CATEGORY BY ID ============
export const getCategoryById = async (req, res) => {
    try {
        res.status(200).json({
            success: true,
            data: req.category
        });
    } catch (error) {
        console.error("Get category error:", error);
        res.status(500).json({
            success: false,
            message: "Error fetching category!"
        });
    }
};

// ============ UPDATE CATEGORY ============
export const updateCategory = async (req, res) => {
    try {
        const { id } = req.params;
        
        const updatedCategory = await Category.findByIdAndUpdate(
            id,
            { categoryName: req.sanitizedCategoryName },
            { new: true, runValidators: true }
        );

        if (!updatedCategory) {
            return res.status(404).json({
                success: false,
                message: "Category not found!"
            });
        }

        res.status(200).json({
            success: true,
            message: "Category updated successfully!",
            data: updatedCategory
        });

    } catch (error) {
        console.error("Update category error:", error);
        res.status(500).json({
            success: false,
            message: "Error updating category!"
        });
    }
};

// ============ DELETE CATEGORY ============
export const deleteCategory = async (req, res) => {
    try {
        const { id } = req.params;
        
        const deletedCategory = await Category.findByIdAndDelete(id);
        
        if (!deletedCategory) {
            return res.status(404).json({
                success: false,
                message: "Category not found!"
            });
        }
        
        res.status(200).json({
            success: true,
            message: "Category deleted successfully!"
        });
    } catch (error) {
        console.error("Delete category error:", error);
        res.status(500).json({
            success: false,
            message: "Error deleting category!"
        });
    }
};

// ============ GET CATEGORY STATISTICS ============
export const getCategoryStats = async (req, res) => {
    try {
        const totalCategories = await Category.countDocuments();
        
        const categoriesWithBlogCount = await Category.aggregate([
            {
                $lookup: {
                    from: "blogs",
                    localField: "_id",
                    foreignField: "category",
                    as: "blogs"
                }
            },
            {
                $project: {
                    categoryName: 1,
                    createdAt: 1,
                    blogCount: { $size: "$blogs" },
                    totalLikes: { $sum: "$blogs.blogLikes" }
                }
            },
            {
                $sort: { blogCount: -1 }
            }
        ]);
        
        const mostUsedCategory = categoriesWithBlogCount[0] || null;
        const leastUsedCategory = categoriesWithBlogCount[categoriesWithBlogCount.length - 1] || null;
        
        res.status(200).json({
            success: true,
            data: {
                totalCategories,
                categoriesWithBlogCount,
                mostUsedCategory,
                leastUsedCategory
            }
        });
    } catch (error) {
        console.error("Get category stats error:", error);
        res.status(500).json({
            success: false,
            message: "Error fetching category statistics!"
        });
    }
};

// ============ GET CATEGORIES WITH BLOG COUNT ============
export const getCategoriesWithBlogCount = async (req, res) => {
    try {
        // If middleware attached stats, use them
        if (req.categoryStats && req.categoryStats.length > 0) {
            return res.status(200).json({
                success: true,
                data: req.categoryStats
            });
        }
        
        // Fallback: calculate stats
        const categories = await Category.find().sort({ categoryName: 1 });
        const categoriesWithCount = await Promise.all(categories.map(async (category) => {
            const blogCount = await Blog.countDocuments({ category: category._id });
            return {
                ...category.toObject(),
                blogCount
            };
        }));
        
        res.status(200).json({
            success: true,
            data: categoriesWithCount
        });
    } catch (error) {
        console.error("Get categories with count error:", error);
        res.status(500).json({
            success: false,
            message: "Error fetching categories!"
        });
    }
};

// ============ PUBLIC: GET ALL CATEGORIES ============
export const getPublicCategories = async (req, res) => {
    try {
        let categories;
        
        if (req.categoryStats && req.categoryStats.length > 0) {
            categories = req.categoryStats;
        } else {
            categories = await Category.find().sort({ categoryName: 1 });
            
            // Add blog count to each category
            categories = await Promise.all(categories.map(async (category) => {
                const blogCount = await Blog.countDocuments({ category: category._id });
                return {
                    ...category.toObject(),
                    blogCount
                };
            }));
        }
        
        res.status(200).json({
            success: true,
            count: categories.length,
            data: categories
        });
    } catch (error) {
        console.error("Get public categories error:", error);
        res.status(500).json({
            success: false,
            message: "Error fetching categories!"
        });
    }
};

// ============ PUBLIC: GET BLOGS BY CATEGORY ============
export const getBlogsByCategory = async (req, res) => {
    try {
        const { categoryId } = req.params;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;
        
        // Get category (already validated by middleware)
        const category = req.category;
        
        // Get blogs for this category
        const blogs = await Blog.find({ category: categoryId })
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .populate("category", "categoryName");
        
        const totalBlogs = await Blog.countDocuments({ category: categoryId });
        
        res.status(200).json({
            success: true,
            data: {
                category,
                blogs,
                pagination: {
                    currentPage: page,
                    totalPages: Math.ceil(totalBlogs / limit),
                    totalBlogs,
                    limit
                }
            }
        });
    } catch (error) {
        console.error("Get blogs by category error:", error);
        res.status(500).json({
            success: false,
            message: "Error fetching blogs for this category!"
        });
    }
};

// ============ PUBLIC: GET CATEGORY DETAILS ============
export const getCategoryDetails = async (req, res) => {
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
            .limit(5)
            .populate("category", "categoryName");
        
        const blogCount = await Blog.countDocuments({ category: categoryId });
        const totalLikes = await Blog.aggregate([
            { $match: { category: new mongoose.Types.ObjectId(categoryId) } },
            { $group: { _id: null, total: { $sum: "$blogLikes" } } }
        ]);
        
        res.status(200).json({
            success: true,
            data: {
                category,
                stats: {
                    blogCount,
                    totalLikes: totalLikes[0]?.total || 0
                },
                recentBlogs: blogs
            }
        });
    } catch (error) {
        console.error("Get category details error:", error);
        res.status(500).json({
            success: false,
            message: "Error fetching category details!"
        });
    }
};

// ============ SEARCH CATEGORIES ============
export const searchCategories = async (req, res) => {
    try {
        const { q, limit = 10 } = req.query;
        
        if (!q) {
            return res.status(400).json({
                success: false,
                message: "Search query is required!"
            });
        }
        
        const categories = await Category.find({
            categoryName: { $regex: q, $options: 'i' }
        })
        .limit(parseInt(limit))
        .sort({ categoryName: 1 });
        
        res.status(200).json({
            success: true,
            count: categories.length,
            data: categories
        });
    } catch (error) {
        console.error("Search categories error:", error);
        res.status(500).json({
            success: false,
            message: "Error searching categories!"
        });
    }
};

// ============ GET POPULAR CATEGORIES ============
export const getPopularCategories = async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 5;
        
        const popularCategories = await Category.aggregate([
            {
                $lookup: {
                    from: "blogs",
                    localField: "_id",
                    foreignField: "category",
                    as: "blogs"
                }
            },
            {
                $project: {
                    categoryName: 1,
                    blogCount: { $size: "$blogs" },
                    totalLikes: { $sum: "$blogs.blogLikes" }
                }
            },
            {
                $sort: { blogCount: -1, totalLikes: -1 }
            },
            {
                $limit: limit
            }
        ]);
        
        res.status(200).json({
            success: true,
            data: popularCategories
        });
    } catch (error) {
        console.error("Get popular categories error:", error);
        res.status(500).json({
            success: false,
            message: "Error fetching popular categories!"
        });
    }
};

// ============ GET CATEGORIES WITH PAGINATION ============
export const getCategoriesPaginated = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;
        const sortBy = req.query.sortBy || "categoryName";
        const sortOrder = req.query.sortOrder === "desc" ? -1 : 1;
        
        const categories = await Category.find()
            .sort({ [sortBy]: sortOrder })
            .skip(skip)
            .limit(limit);
        
        const totalCategories = await Category.countDocuments();
        
        res.status(200).json({
            success: true,
            data: categories,
            pagination: {
                currentPage: page,
                totalPages: Math.ceil(totalCategories / limit),
                totalCategories,
                limit
            }
        });
    } catch (error) {
        console.error("Get paginated categories error:", error);
        res.status(500).json({
            success: false,
            message: "Error fetching categories!"
        });
    }
};

// ============ BULK DELETE CATEGORIES ============
export const bulkDeleteCategories = async (req, res) => {
    try {
        const { categoryIds } = req.body;
        
        // Check if any categories have blogs
        const categoriesWithBlogs = await Blog.distinct("category", {
            category: { $in: categoryIds }
        });
        
        if (categoriesWithBlogs.length > 0) {
            return res.status(400).json({
                success: false,
                message: `Cannot delete ${categoriesWithBlogs.length} category(ies) because they have associated blogs!`,
                categoriesWithBlogs
            });
        }
        
        const result = await Category.deleteMany({
            _id: { $in: categoryIds }
        });
        
        res.status(200).json({
            success: true,
            message: `${result.deletedCount} categories deleted successfully!`,
            deletedCount: result.deletedCount
        });
    } catch (error) {
        console.error("Bulk delete categories error:", error);
        res.status(500).json({
            success: false,
            message: "Error deleting categories!"
        });
    }
};

// ============ BULK UPDATE CATEGORIES ============
export const bulkUpdateCategories = async (req, res) => {
    try {
        const { updates } = req.body;
        
        if (!updates || !Array.isArray(updates) || updates.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Updates array is required!"
            });
        }
        
        const operations = updates.map(update => ({
            updateOne: {
                filter: { _id: update.id },
                update: { categoryName: update.categoryName.trim().toLowerCase() }
            }
        }));
        
        const result = await Category.bulkWrite(operations);
        
        res.status(200).json({
            success: true,
            message: `${result.modifiedCount} categories updated successfully!`,
            modifiedCount: result.modifiedCount
        });
    } catch (error) {
        console.error("Bulk update categories error:", error);
        res.status(500).json({
            success: false,
            message: "Error updating categories!"
        });
    }
};