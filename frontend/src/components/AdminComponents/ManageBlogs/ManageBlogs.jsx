import BlogTable from "../../BlogCard/BlogTable";
import { useState, useEffect } from "react";
import axios from "axios";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import { FaEdit, FaTrash, FaEye, FaSpinner } from "react-icons/fa";
import { useNavigate } from "react-router-dom";

const EditBlog = () => {
  const navigate = useNavigate();
  const backendURL = useSelector((state) => state.prod.link);
  const [blogs, setBlogs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    fetchBlogs();
  }, []);

  const fetchBlogs = async () => {
    try {
      const res = await axios.get(`${backendURL}/api/admin/blogs`, {
        withCredentials: true
      });
      
      if (res.data.success) {
        setBlogs(res.data.data);
      }
    } catch (error) {
      console.error("Fetch blogs error:", error);
      toast.error("Failed to load blogs");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this blog?")) {
      setDeletingId(id);
      try {
        const res = await axios.delete(`${backendURL}/api/admin/blogs/${id}`, {
          withCredentials: true
        });
        
        if (res.data.success) {
          toast.success("Blog deleted successfully!");
          fetchBlogs();
        } else {
          toast.error(res.data.message || "Failed to delete blog");
        }
      } catch (error) {
        console.error("Delete error:", error);
        toast.error("Failed to delete blog");
      } finally {
        setDeletingId(null);
      }
    }
  };

  if (isLoading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: "400px" }}>
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-3">Loading blogs...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="px-2 px-sm-3 px-md-4 py-3 py-md-4">
      <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3 mb-4">
        <div>
          <h2 className="fw-bold mb-2">Manage Blogs</h2>
          <p className="text-muted mb-0">Create, edit, and manage your blog posts</p>
        </div>
        <button
          className="btn btn-primary rounded-pill px-4"
          onClick={() => navigate("/admin-dashboard/add-blog")}
        >
          <FaEdit className="me-2" /> Create New Blog
        </button>
      </div>

      <div className="card border-0 shadow-sm rounded-4">
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="bg-light">
                <tr>
                  <th className="ps-4">Image</th>
                  <th>Title</th>
                  <th>Date</th>
                  <th>Likes</th>
                  <th className="text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {blogs.length > 0 ? (
                  blogs.map((blog) => (
                    <tr key={blog._id}>
                      <td className="ps-4">
                        <img
                          src={blog.blogImage}
                          alt={blog.blogTitle}
                          className="rounded-3"
                          style={{
                            width: "60px",
                            height: "60px",
                            objectFit: "cover"
                          }}
                        />
                      </td>
                      <td>
                        <div className="fw-semibold">{blog.blogTitle}</div>
                        <small className="text-muted">{blog.blogDescription?.substring(0, 60)}...</small>
                      </td>
                      <td>{new Date(blog.createdAt).toLocaleDateString()}</td>
                      <td>
                        <span className="badge bg-danger bg-opacity-10 text-danger">
                          {blog.blogLikes || 0} likes
                        </span>
                      </td>
                      <td>
                        <div className="d-flex gap-2 justify-content-center">
                          <button
                            className="btn btn-sm btn-outline-primary rounded-circle"
                            onClick={() => navigate(`/blog/${blog._id}`)}
                            style={{ width: "32px", height: "32px" }}
                          >
                            <FaEye size={14} />
                          </button>
                          <button
                            className="btn btn-sm btn-outline-warning rounded-circle"
                            onClick={() => navigate(`/admin-dashboard/update-blog/${blog._id}`)}
                            style={{ width: "32px", height: "32px" }}
                          >
                            <FaEdit size={14} />
                          </button>
                          <button
                            className="btn btn-sm btn-outline-danger rounded-circle"
                            onClick={() => handleDelete(blog._id)}
                            disabled={deletingId === blog._id}
                            style={{ width: "32px", height: "32px" }}
                          >
                            {deletingId === blog._id ? (
                              <FaSpinner className="spinner-border-sm" />
                            ) : (
                              <FaTrash size={14} />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="text-center py-5">
                      <div className="text-center">
                        <FaEdit size={50} className="text-muted mb-3" />
                        <p className="text-muted mb-2">No blogs found</p>
                        <button
                          className="btn btn-primary btn-sm"
                          onClick={() => navigate("/admin-dashboard/add-blog")}
                        >
                          Create Your First Blog
                        </button>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <style jsx>{`
        @media (max-width: 768px) {
          .table td, .table th {
            font-size: 0.875rem;
            padding: 0.75rem 0.5rem;
          }
        }
      `}</style>
    </div>
  );
};

export default EditBlog;