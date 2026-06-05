import { Link } from "react-router-dom";

const BlogTable = ({ blogs = [] }) => {
    return (
        <div className="table-responsive">
            <table className="table table-hover align-middle">
                
                <thead className="table-primary">
                    <tr>
                        <th>Date</th>
                        <th>Title</th>
                        <th>Category</th>
                        <th>Excerpt</th>
                        <th>Action</th>
                    </tr>
                </thead>

                <tbody>
                    {blogs.length > 0 ? (
                        blogs.map((blog) => (
                            <tr key={blog.id || blog._id}>
                                <td className="text-muted">
                                    {blog.date || new Date(blog.createdAt).toLocaleDateString()}
                                </td>
                                <td className="fw-bold">
                                    {blog.blogTitle || blog.title}
                                </td>
                                <td>
                                    {blog.category && (
                                        <span className="badge bg-primary bg-opacity-10 text-primary px-2 py-1 rounded-pill">
                                            {typeof blog.category === 'object' ? blog.category.name : blog.category}
                                        </span>
                                    )}
                                </td>
                                <td className="text-muted" style={{ maxWidth: "400px" }}>
                                    {(blog.blogDescription || blog.excerpt || "").substring(0, 30)} . . .
                                </td>
                                <td>
                                    <Link
                                        to={`/admin-dashboard/update-blog/${blog._id || blog.id}`}
                                        className="btn btn-outline-primary btn-sm me-2"
                                    >
                                        Edit
                                    </Link>
                                    <Link
                                        to={`/description/${blog._id || blog.id}`}
                                        className="btn btn-outline-danger btn-sm"
                                    >
                                        Delete
                                    </Link>
                                </td>
                            </tr>
                        ))
                    ) : (
                        <tr>
                            <td colSpan="5" className="text-center text-muted py-4">
                                No blogs available
                            </td>
                        </tr>
                    )}
                </tbody>

            </table>
        </div>
    );
};

export default BlogTable;