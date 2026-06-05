import express from 'express';
import { 
  changeAvatar, 
  changePassword, 
  checkCookie, 
  getUserData, 
  loginUser, 
  logoutUser, 
  signUpUser 
} from '../controllers/userController.js';
import { 
  getPublicCategories, 
  getBlogsByCategory,
  getCategoryDetails,
  searchCategories
} from '../controllers/categoryController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';
import { 
  validateCategoryId, 
  attachCategoryStats,
  applyCategoryFilter 
} from '../middleware/categoryMiddleware.js';

import { 
    fetchAllBlogs, 
    fetchRecentBlogs, 
    fetchBlogById 
} from '../controllers/blogController.js';

const router = express.Router();

// ============ AUTH ROUTES ============

// Sign up
router.post("/sign-up", signUpUser);

// Login
router.post("/login", loginUser);

// Check cookie
router.get("/check-cookie", checkCookie);

// Logout
router.post("/logout", logoutUser);

// Get user profile
router.get("/getUserProfile",
  authMiddleware.verifyToken,
  authMiddleware.authRole("user"),
  getUserData
);

// Change password
router.put("/change-password",
  authMiddleware.verifyToken,
  authMiddleware.authRole("user"),
  changePassword
);

// Change avatar
router.put("/change-avatar",
  authMiddleware.verifyToken,
  authMiddleware.authRole("user"),
  upload.single("avatar"),
  changeAvatar
);

// ============ PUBLIC CATEGORY ROUTES (No Auth Required) ============

// Get all categories (for public viewing)
router.get("/public/categories", 
  attachCategoryStats,
  getPublicCategories
);

// Get categories with search
router.get("/public/categories/search", 
  searchCategories
);

// Get single category details with blogs
router.get("/public/categories/:categoryId/details", 
  validateCategoryId,
  getCategoryDetails
);

// Get blogs by category
router.get("/public/blogs/category/:categoryId", 
  validateCategoryId,
  getBlogsByCategory
);

// Get categories with pagination
router.get("/public/categories/paginated", 
  async (req, res) => {
    const { getCategoriesPaginated } = await import('../controllers/categoryController.js');
    return getCategoriesPaginated(req, res);
  }
);

// Get popular categories (most used)
router.get("/public/categories/popular", 
  async (req, res) => {
    const { getPopularCategories } = await import('../controllers/categoryController.js');
    return getPopularCategories(req, res);
  }
);

// router.get("/public/blogs", getPublicBlogs);
router.get("/public/categories", getPublicCategories);

router.get("/public/blogs", fetchAllBlogs);
router.get("/public/blogs/recent", fetchRecentBlogs);
router.get("/public/blogs/:id", fetchBlogById);
export default router;