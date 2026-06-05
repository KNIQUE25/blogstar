import Blog from "../Models/blogModel.js";

// Fetch all blogs (public)
export const fetchAllBlogs = async (req, res) => {
    try {
        const blogs = await Blog.find()
            .sort({ createdAt: -1 })
            .populate("category", "categoryName");
        
        if (!blogs || blogs.length === 0) {
            return res.status(200).json({
                success: true,
                message: "No blogs found",
                data: []
            });
        }
        
        res.status(200).json({
            success: true,
            count: blogs.length,
            data: blogs
        });
    } catch (error) {
        console.error("Fetch all blogs error:", error);
        res.status(500).json({
            success: false,
            message: "Error fetching blogs!",
            error: error.message
        });
    }
};

// Fetch recent blogs (limit)
export const fetchRecentBlogs = async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 3;
        
        const blogs = await Blog.find()
            .sort({ createdAt: -1 })
            .limit(limit)
            .populate("category", "categoryName");
        
        res.status(200).json({
            success: true,
            count: blogs.length,
            data: blogs
        });
    } catch (error) {
        console.error("Fetch recent blogs error:", error);
        res.status(500).json({
            success: false,
            message: "Error fetching recent blogs!"
        });
    }
};

// Fetch blog by ID
export const fetchBlogById = async (req, res) => {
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
        console.error("Fetch blog by ID error:", error);
        res.status(500).json({
            success: false,
            message: "Error fetching blog!"
        });
    }
};