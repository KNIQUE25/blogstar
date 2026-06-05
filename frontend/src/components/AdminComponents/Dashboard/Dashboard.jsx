import { useState, useEffect } from "react";
import {
  FaBlog,
  FaUsers,
  FaHeart,
  FaComments,
  FaEye,
  FaThumbsUp,
} from "react-icons/fa";
import axios from "axios";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";

const Dashboard = () => {
  const backendURL = useSelector((state) => state.prod.link);
  const [stats, setStats] = useState({
    blogs: 0,
    users: 0,
    likes: 0,
    comments: 0,
    views: 0
  });
  const [recentBlogs, setRecentBlogs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setIsLoading(true);
    try {
      // Fetch blogs
      const blogsRes = await axios.get(`${backendURL}/api/admin/blogs`, {
        withCredentials: true
      });
      
      if (blogsRes.data.success) {
        const blogs = blogsRes.data.data;
        setRecentBlogs(blogs.slice(0, 5));
        
        // Calculate total likes
        const totalLikes = blogs.reduce((sum, blog) => sum + (blog.blogLikes || 0), 0);
        
        setStats({
          blogs: blogs.length,
          users: 0, // You'll need a users endpoint
          likes: totalLikes,
          comments: 0, // You'll need a comments endpoint
          views: 0 // You'll need a views endpoint
        });
      }
      
      // Fetch users count (implement this endpoint)
      // const usersRes = await axios.get(`${backendURL}/api/admin/users/count`);
      
    } catch (error) {
      console.error("Dashboard error:", error);
      toast.error("Failed to load dashboard data");
    } finally {
      setIsLoading(false);
    }
  };

  const statsArray = [
    {
      title: "Total Blogs",
      value: stats.blogs,
      icon: <FaBlog />,
      color: "#0d6efd",
      bgColor: "#e3f2fd"
    },
    {
      title: "Total Users",
      value: stats.users,
      icon: <FaUsers />,
      color: "#198754",
      bgColor: "#e8f5e9"
    },
    {
      title: "Total Likes",
      value: stats.likes,
      icon: <FaHeart />,
      color: "#dc3545",
      bgColor: "#ffe5e5"
    },
    {
      title: "Total Comments",
      value: stats.comments,
      icon: <FaComments />,
      color: "#fd7e14",
      bgColor: "#fff3e0"
    },
    {
      title: "Total Views",
      value: stats.views,
      icon: <FaEye />,
      color: "#6f42c1",
      bgColor: "#f3e5f5"
    }
  ];

  if (isLoading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: "400px" }}>
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-3">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="px-2 px-sm-3 px-md-4">
      <div className="mb-4">
        <h2 className="fw-bold mb-2">Admin Dashboard</h2>
        <p className="text-muted">Welcome back! Here's what's happening with your blog today.</p>
      </div>

      <div className="row g-3 g-md-4 mb-4">
        {statsArray.map((item, i) => (
          <div className="col-12 col-sm-6 col-lg-4" key={i}>
            <div className="card border-0 shadow-sm rounded-4 h-100 hover-card">
              <div className="card-body p-3 p-md-4">
                <div className="d-flex justify-content-between align-items-start mb-3">
                  <div>
                    <h6 className="text-muted mb-1">{item.title}</h6>
                    <h3 className="fw-bold mb-0">{item.value.toLocaleString()}</h3>
                  </div>
                  <div
                    className="rounded-circle d-flex align-items-center justify-content-center"
                    style={{
                      width: "50px",
                      height: "50px",
                      backgroundColor: item.bgColor,
                      color: item.color,
                      fontSize: "1.5rem"
                    }}
                  >
                    {item.icon}
                  </div>
                </div>
                <div className="mt-2">
                  <small className="text-muted">
                    <FaThumbsUp className="me-1" /> Last 30 days
                  </small>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="row g-4">
        <div className="col-12 col-lg-8">
          <div className="card border-0 shadow-sm rounded-4">
            <div className="card-body p-3 p-md-4">
              <div className="d-flex justify-content-between align-items-center mb-4">
                <h5 className="fw-bold mb-0">Recent Blogs</h5>
                <button className="btn btn-sm btn-outline-primary rounded-pill">
                  View All
                </button>
              </div>

              {recentBlogs.length > 0 ? (
                <div className="table-responsive">
                  <table className="table table-hover align-middle">
                    <thead className="bg-light">
                      <tr>
                        <th>Title</th>
                        <th>Date</th>
                        <th>Likes</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentBlogs.map((blog) => (
                        <tr key={blog._id}>
                          <td>
                            <div className="fw-semibold">{blog.blogTitle}</div>
                            <small className="text-muted">{blog.blogDescription?.substring(0, 50)}...</small>
                          </td>
                          <td>{new Date(blog.createdAt).toLocaleDateString()}</td>
                          <td>
                            <span className="badge bg-danger bg-opacity-10 text-danger">
                              <FaHeart className="me-1" /> {blog.blogLikes || 0}
                            </span>
                          </td>
                          <td>
                            <span className="badge bg-success">Published</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-5">
                  <FaBlog size={50} className="text-muted mb-3" />
                  <p className="text-muted">No blogs created yet</p>
                  <button className="btn btn-primary btn-sm">Create First Blog</button>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="col-12 col-lg-4">
          <div className="card border-0 shadow-sm rounded-4">
            <div className="card-body p-3 p-md-4">
              <h5 className="fw-bold mb-4">Quick Actions</h5>
              <div className="d-grid gap-2">
                <button className="btn btn-primary rounded-3 py-2">
                  <FaBlog className="me-2" /> Create New Blog
                </button>
                <button className="btn btn-outline-primary rounded-3 py-2">
                  <FaUsers className="me-2" /> Manage Users
                </button>
                <button className="btn btn-outline-secondary rounded-3 py-2">
                  <FaComments className="me-2" /> Moderate Comments
                </button>
              </div>
            </div>
          </div>

          <div className="card border-0 shadow-sm rounded-4 mt-4">
            <div className="card-body p-3 p-md-4">
              <h5 className="fw-bold mb-3">System Info</h5>
              <div className="d-flex justify-content-between mb-2">
                <span className="text-muted">Version</span>
                <span className="fw-semibold">1.0.0</span>
              </div>
              <div className="d-flex justify-content-between mb-2">
                <span className="text-muted">Last Backup</span>
                <span className="fw-semibold">{new Date().toLocaleDateString()}</span>
              </div>
              <div className="d-flex justify-content-between">
                <span className="text-muted">Server Status</span>
                <span className="badge bg-success">Online</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .hover-card {
          transition: transform 0.3s ease, box-shadow 0.3s ease;
        }
        .hover-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 1rem 2rem rgba(0,0,0,0.1) !important;
        }
        @media (max-width: 768px) {
          .table-responsive {
            font-size: 0.875rem;
          }
        }
      `}</style>
    </div>
  );
};

export default Dashboard;