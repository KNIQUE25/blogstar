import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { toast } from "react-toastify"; 
import BlogCard from "../../components/BlogCard/BlogCard";

const Categories = () => {
    const backendUrl = useSelector((state)=>state.prod.link);
    const [categories, setCategories] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        try {
            const res = await axios.get(`${backendUrl}/api/auth/public/categories`);
            
            if (res.data.success) {
                setCategories(res.data.data);
            }
        } catch (error) {
            console.error("Fetch categories error:", error);
        } finally {
            setIsLoading(false);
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
                <p className="mt-3">Loading categories...</p>
            </div>
        );
    }

    if (categories.length === 0) {
        return (
            <div className="container my-5 text-center">
                <h3>No Categories Available</h3>
                <p className="text-muted">Check back later for new categories!</p>
            </div>
        );
    }

    return (
        <div className="container my-5">
            <h3 className="mb-4 fw-bold text-center">Explore Categories</h3>
            <div className="row g-3 justify-content-center">
                {categories.map((category) => (
                    <div key={category._id} className="col-12 col-md-4 col-lg-3">
                        <Link
                            to={`/categories/${category._id}`}
                            className="text-decoration-none"
                        >
                            <div className="p-4 text-center shadow-sm rounded category-card">
                                <h5 className="fw-semibold m-0">
                                    {formatCategoryName(category.categoryName)}
                                </h5>
                                {category.blogCount !== undefined && (
                                    <small className="text-muted mt-2 d-block">
                                        {category.blogCount} {category.blogCount === 1 ? 'blog' : 'blogs'}
                                    </small>
                                )}
                            </div>
                        </Link>
                    </div>
                ))}
            </div>
            <style>
                {`
                    .category-card {
                        background: #f8fafc;
                        border: 1px solid #e2e8f0;
                        transition: 0.3s ease;
                        cursor: pointer;
                    }

                    .category-card:hover {
                        transform: translateY(-5px);
                        border-color: #0ea5e9;
                        box-shadow: 0 10px 25px rgba(14, 165, 233, 0.15);
                    }
                `}
            </style>
        </div>
    );
};

export default Categories;