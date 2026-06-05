import express from 'express';
import { upload } from '../middleware/uploadMiddleware.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { 
  loginAdmin, 
  createBlog, 
  getAllBlogs, 
  getBlogById,
  updateBlog,
  deleteBlog
} from '../controllers/adminController.js';
import { 
  createCategory, 
  getAllCategories, 
  getCategoryById,
  updateCategory,
  deleteCategory,
  getCategoryStats,
  getCategoriesWithBlogCount,
  bulkDeleteCategories,
  bulkUpdateCategories
} from '../controllers/categoryController.js';
import {
  validateCategoryName,
  checkDuplicateCategory,
  validateCategoryId,
  checkCategoryHasBlogs,
  validateBlogCategory,
  attachCategoryStats,
  validateBulkCategoryOperation
} from '../middleware/categoryMiddleware.js';

const router = express.Router();

// ============ ADMIN LOGIN ============
router.post("/admin-login", loginAdmin);

// ============ CATEGORY ROUTES (Admin Only) ============

// Create a new category
router.post("/categories",
  authMiddleware.verifyToken,
  authMiddleware.authRole("admin"),
  validateCategoryName,
  checkDuplicateCategory,
  createCategory
);

// Get all categories
router.get("/categories",
  authMiddleware.verifyToken,
  authMiddleware.authRole("admin"),
  getAllCategories
);

// Get category statistics (blog counts, etc.)
router.get("/categories/stats",
  authMiddleware.verifyToken,
  authMiddleware.authRole("admin"),
  getCategoryStats
);

// Get categories with blog count
router.get("/categories/with-count",
  authMiddleware.verifyToken,
  authMiddleware.authRole("admin"),
  attachCategoryStats,
  getCategoriesWithBlogCount
);

// Get single category by ID
router.get("/categories/:id",
  authMiddleware.verifyToken,
  authMiddleware.authRole("admin"),
  validateCategoryId,
  getCategoryById
);

// Update category
router.put("/categories/:id",
  authMiddleware.verifyToken,
  authMiddleware.authRole("admin"),
  validateCategoryId,
  validateCategoryName,
  checkDuplicateCategory,
  updateCategory
);

// Delete category
router.delete("/categories/:id",
  authMiddleware.verifyToken,
  authMiddleware.authRole("admin"),
  validateCategoryId,
  checkCategoryHasBlogs,
  deleteCategory
);

// Bulk delete categories
router.delete("/categories/bulk/delete",
  authMiddleware.verifyToken,
  authMiddleware.authRole("admin"),
  validateBulkCategoryOperation,
  bulkDeleteCategories
);

// Bulk update categories
router.put("/categories/bulk/update",
  authMiddleware.verifyToken,
  authMiddleware.authRole("admin"),
  validateBulkCategoryOperation,
  bulkUpdateCategories
);

// ============ BLOG ROUTES (Admin) ============

// Get all blogs
router.get("/blogs", 
  authMiddleware.verifyToken, 
  authMiddleware.authRole("admin"), 
  getAllBlogs
);

// Get blogs by category
router.get("/blogs/category/:categoryId", 
  authMiddleware.verifyToken, 
  authMiddleware.authRole("admin"),
  validateCategoryId,
  async (req, res) => {
    const { getBlogsByCategory } = await import('../controllers/adminController.js');
    return getBlogsByCategory(req, res);
  }
);

// Get single blog
router.get("/blogs/:id", 
  authMiddleware.verifyToken, 
  authMiddleware.authRole("admin"), 
  getBlogById
);

// Create blog
router.post("/create-blog",
  authMiddleware.verifyToken,
  authMiddleware.authRole("admin"),
  upload.single("blogImage"),
  validateBlogCategory,
  createBlog
);

// Update blog
router.put("/blogs/:id",
  authMiddleware.verifyToken,
  authMiddleware.authRole("admin"),
  upload.single("blogImage"),
  validateBlogCategory,
  updateBlog
);

// Delete blog
router.delete("/blogs/:id",
  authMiddleware.verifyToken,
  authMiddleware.authRole("admin"),
  deleteBlog
);

export default router;