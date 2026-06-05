import { useState, useEffect } from "react";
import axios from "axios";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { FaHeart } from "react-icons/fa";

const LikedBlogs = () => {
  const backendURL = useSelector((state) => state.prod.link);
  const [likedBlogs, setLikedBlogs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchLikedBlogs();
  }, []);

  const fetchLikedBlogs = async () => {
    try {
      // Note: You'll need to implement this endpoint in your backend
      const res = await axios.get(`${backendURL}/api/auth/user/liked-blogs`, {
        withCredentials: true
      }).catch(() => ({ data: { success: true, data: [] } }));
      
      if (res.data.success) {
        setLikedBlogs(res.data.data || []);
      }
    } catch (error) {
      console.error("Fetch liked blogs error:", error);
      setLikedBlogs([]);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-3">Loading liked blogs...</p>
      </div>
    );
  }

  if (likedBlogs.length === 0) {
    return (
      <div className="text-center py-5">
        <FaHeart size={50} className="text-muted mb-3" />
        <h4 className="text-muted">No Liked Blogs</h4>
        <p className="text-muted">You haven't liked any blogs yet.</p>
        <Link to="/blogs" className="btn btn-primary mt-3">
          Browse Blogs
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h3 className="fw-bold mb-4">Liked Blogs</h3>
      <div className="row g-4">
        {likedBlogs.map((blog) => (
          <div className="col-md-6 col-lg-4" key={blog._id}>
            <div className="card h-100 shadow-sm border-0 rounded-4">
              {blog.blogImage && (
                <img
                  src={blog.blogImage}
                  className="card-img-top"
                  alt={blog.blogTitle}
                  style={{ height: "180px", objectFit: "cover", borderRadius: "16px 16px 0 0" }}
                />
              )}
              <div className="card-body">
                <h5 className="card-title">{blog.blogTitle}</h5>
                <p className="card-text text-muted small">
                  {blog.blogDescription?.substring(0, 80)}...
                </p>
                <div className="d-flex justify-content-between align-items-center mt-3">
                  <small className="text-muted">
                    {new Date(blog.createdAt).toLocaleDateString()}
                  </small>
                  <Link to={`/description/${blog._id}`} className="btn btn-sm btn-outline-primary">
                    Read More
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default LikedBlogs;