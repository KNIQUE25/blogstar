import { useState, useEffect } from "react";
import axios from "axios";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { FaEdit, FaTrash, FaEye, FaSpinner } from "react-icons/fa";

const MyBlogs = () => {
  const backendURL = useSelector((state) => state.prod.link);
  const [blogs, setBlogs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    fetchMyBlogs();
  }, []);

  const fetchMyBlogs = async () => {
    try {
      const res = await axios.get(`${backendURL}/api/admin/blogs`, {
        withCredentials: true
      });
      
      if (res.data.success) {
        setBlogs(res.data.data || []);
      }
    } catch (error) {
      console.error("Fetch blogs error:", error);
      toast.error("Failed to load your blogs");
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
          fetchMyBlogs();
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
      <div className="text-center py-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-3">Loading your blogs...</p>
      </div>
    );
  }

  if (blogs.length === 0) {
    return (
      <div className="text-center py-5">
        <h4 className="text-muted">No Blogs Yet</h4>
        <p className="text-muted">You haven't created any blogs yet.</p>
        <Link to="/admin-dashboard/add-blog" className="btn btn-primary mt-3">
          Create Your First Blog
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h3 className="fw-bold">My Blogs</h3>
        <Link to="/admin-dashboard/add-blog" className="btn btn-primary btn-sm">
          Create New Blog
        </Link>
      </div>

      <div className="table-responsive">
        <table className="table table-hover align-middle">
          <thead className="table-light">
            <tr>
              <th>Image</th>
              <th>Title</th>
              <th>Category</th>
              <th>Date</th>
              <th>Likes</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {blogs.map((blog) => (
              <tr key={blog._id}>
                <td>
                  <img
                    src={blog.blogImage}
                    alt={blog.blogTitle}
                    style={{
                      width: "50px",
                      height: "50px",
                      objectFit: "cover",
                      borderRadius: "8px"
                    }}
                  />
                </td>
                <td>
                  <div className="fw-semibold">{blog.blogTitle}</div>
                  <small className="text-muted">{blog.blogDescription?.substring(0, 50)}...</small>
                </td>
                <td>
                  <span className="badge bg-primary bg-opacity-10 text-primary">
                    {blog.category?.categoryName || "Uncategorized"}
                  </span>
                </td>
                <td>{new Date(blog.createdAt).toLocaleDateString()}</td>
                <td>{blog.blogLikes || 0} ❤️</td>
                <td>
                  <Link
                    to={`/description/${blog._id}`}
                    className="btn btn-sm btn-outline-primary me-2 rounded-circle"
                    style={{ width: "32px", height: "32px", padding: 0 }}
                  >
                    <FaEye size={14} />
                  </Link>
                  <Link
                    to={`/admin-dashboard/update-blog/${blog._id}`}
                    className="btn btn-sm btn-outline-warning me-2 rounded-circle"
                    style={{ width: "32px", height: "32px", padding: 0 }}
                  >
                    <FaEdit size={14} />
                  </Link>
                  <button
                    onClick={() => handleDelete(blog._id)}
                    disabled={deletingId === blog._id}
                    className="btn btn-sm btn-outline-danger rounded-circle"
                    style={{ width: "32px", height: "32px", padding: 0 }}
                  >
                    {deletingId === blog._id ? (
                      <FaSpinner className="spinner-border-sm" />
                    ) : (
                      <FaTrash size={14} />
                    )}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default MyBlogs;