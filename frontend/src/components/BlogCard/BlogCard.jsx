import { Link } from "react-router-dom";

const BlogCard = ({ blog }) => {
    const formatCategoryName = (name) => {
        if (!name) return "";
        return name.charAt(0).toUpperCase() + name.slice(1);
    };

    return (
        <div className="card blog-card border-0 shadow-sm h-100">
            <div className="card-body d-flex flex-column">
                <div className="d-flex justify-content-between align-items-start mb-2">
                    <small className="text-secondary">
                        {blog.date || new Date(blog.createdAt).toLocaleDateString()}
                    </small>
                    {blog.category && (
                        <span className="badge bg-primary bg-opacity-10 text-primary rounded-pill px-2 py-1">
                            {formatCategoryName(blog.category.categoryName)}
                        </span>
                    )}
                </div>

                <h4 className="fw-bold mb-3">
                    {blog.title || blog.blogTitle}
                </h4>

                <p className="text-muted flex-grow-1">
                    {blog.excerpt || blog.blogDescription?.substring(0, 100)}
                </p>

                <Link
                    to={`/description/${blog._id || blog.id}`}
                    className="btn btn-outline-primary btn-sm mt-3 align-self-start"
                >
                    Read More
                </Link>
            </div>
            <style>
                {`
                    .blog-card {
                        transition: 0.3s ease;
                        border-radius: 16px;
                        overflow: hidden;
                        background: #ffffff;
                    }

                    .blog-card:hover {
                        transform: translateY(-8px);
                        box-shadow: 0 15px 30px rgba(0,0,0,0.08) !important;
                    }
                `}
            </style>
        </div>
    );
};

export default BlogCard;