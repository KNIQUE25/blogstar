import { useState, useEffect } from "react";
import axios from "axios";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { FaStar } from "react-icons/fa";

const Favourites = () => {
  const backendURL = useSelector((state) => state.prod.link);
  const [favourites, setFavourites] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchFavourites();
  }, []);

  const fetchFavourites = async () => {
    try {
      // Note: You'll need to implement this endpoint in your backend
      const res = await axios.get(`${backendURL}/api/auth/user/favourites`, {
        withCredentials: true
      }).catch(() => ({ data: { success: true, data: [] } }));
      
      if (res.data.success) {
        setFavourites(res.data.data || []);
      }
    } catch (error) {
      console.error("Fetch favourites error:", error);
      setFavourites([]);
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
        <p className="mt-3">Loading favourites...</p>
      </div>
    );
  }

  if (favourites.length === 0) {
    return (
      <div className="text-center py-5">
        <FaStar size={50} className="text-muted mb-3" />
        <h4 className="text-muted">No Favourites Yet</h4>
        <p className="text-muted">You haven't added any blogs to favourites.</p>
        <Link to="/blogs" className="btn btn-primary mt-3">
          Browse Blogs
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h3 className="fw-bold mb-4">Favourite Blogs</h3>
      <div className="row g-4">
        {favourites.map((blog) => (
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
                <div className="d-flex justify-content-between align-items-start">
                  <h5 className="card-title">{blog.blogTitle}</h5>
                  <FaStar className="text-warning" />
                </div>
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

export default Favourites;