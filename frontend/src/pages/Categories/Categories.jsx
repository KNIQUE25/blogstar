import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { useSelector } from "react-redux";
import BlogCard from "../../components/BlogCard/BlogCard";
import { toast } from "react-toastify";

const Categories = () => {
    const { categoryId } = useParams();
    const navigate = useNavigate();
    const backendUrl = useSelector((state) => state.prod.link);
    
    const [category, setCategory] = useState(null);
    const [blogs, setBlogs] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [allCategories, setAllCategories] = useState([]);

    useEffect(() => {
        fetchCategoryAndBlogs();
        fetchAllCategories();
    }, [categoryId]);

    const fetchCategoryAndBlogs = async () => {
        setIsLoading(true);
        try {
            const res = await axios.get(`${backendUrl}/api/auth/public/blogs/category/${categoryId}`);
            
            if (res.data.success) {
                setCategory(res.data.data.category);
                setBlogs(res.data.data.blogs);
            } else {
                toast.error("Category not found");
                navigate("/blogs");
            }
        } catch (error) {
            console.error("Fetch category error:", error);
            toast.error("Failed to load category");
            navigate("/blogs");
        } finally {
            setIsLoading(false);
        }
    };

    const fetchAllCategories = async () => {
        try {
            const res = await axios.get(`${backendUrl}/api/auth/public/categories`);
            if (res.data.success) {
                setAllCategories(res.data.data);
            }
        } catch (error) {
            console.error("Fetch categories error:", error);
        }
    };

    const formatCategoryName = (name) => {
        if (!name) return "";
        return name.charAt(0).toUpperCase() + name.slice(1);
    };

    if (isLoading) {
        return (
            <div className="container my-5 text-center">
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
                <p className="mt-3">Loading category...</p>
            </div>
        );
    }

    if (!category) {
        return (
            <div className="container my-5 text-center">
                <h3>Category not found</h3>
                <button className="btn btn-primary mt-3" onClick={() => navigate("/blogs")}>
                    Back to Blogs
                </button>
            </div>
        );
    }

    return ( 
        <div className="container my-5">
            <div className="row">
                {/* Sidebar with categories */}
                <div className="col-lg-3 mb-4">
                    <div className="card border-0 shadow-sm rounded-4 sticky-top" style={{ top: "20px" }}>
                        <div className="card-body p-4">
                            <h5 className="fw-bold mb-3">Categories</h5>
                            <div className="list-group list-group-flush">
                                {allCategories.map((cat) => (
                                    <button
                                        key={cat._id}
                                        onClick={() => navigate(`/categories/${cat._id}`)}
                                        className={`list-group-item list-group-item-action border-0 px-0 py-2 ${
                                            categoryId === cat._id ? "text-primary fw-semibold" : "text-muted"
                                        }`}
                                        style={{ background: "transparent" }}
                                    >
                                        {formatCategoryName(cat.categoryName)}
                                        <span className="float-end text-muted small">
                                            {cat.blogCount || 0}
                                        </span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Blogs Grid */}
                <div className="col-lg-9">
                    <div className="mb-4">
                        <h2 
                            className="fw-bold mb-2"
                            style={{ color: "#171819" }}
                        >
                            {formatCategoryName(category.categoryName)}
                        </h2>
                        <p className="text-muted">
                            {blogs.length} {blogs.length === 1 ? "blog" : "blogs"} in this category
                        </p>
                    </div>

                    {blogs.length === 0 ? (
                        <div className="card border-0 shadow-sm rounded-4 text-center py-5">
                            <div className="card-body">
                                <p className="text-muted mb-0">
                                    No blogs available in this category yet.
                                </p>
                            </div>
                        </div>
                    ) : (
                        <div className="row g-4">
                            {blogs.map((blog, index) => (
                                <div key={blog._id || index} className="col-12 col-md-6 col-xl-4">
                                    <BlogCard blog={blog} />
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
     );
};
 
export default Categories;