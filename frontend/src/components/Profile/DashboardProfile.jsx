import { FaUserCircle, FaHeart, FaFileAlt, FaComments, FaEdit, FaSignOutAlt } from "react-icons/fa";
import { useSelector, useDispatch } from "react-redux";
import axios from "axios"; 
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { authActions } from "../../store/auth";

const DashboardProfile = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const backendURL = useSelector((state) => state.prod.link);
  const [profile, setProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({
    myBlogs: 0,
    favourites: 0,
    comments: 0
  });

  // Fetch user profile
  useEffect(() => {
    const fetchUserProfile = async () => {
      if (!backendURL) {
        console.error("Backend URL not available");
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      try {
        const res = await axios.get(`${backendURL}/api/auth/getUserProfile`, {
          withCredentials: true
        });
        
        if (res.data && res.data.success) {
          setProfile(res.data.data);
          // Update Redux store with user data
          if (dispatch && authActions.setUser) {
            dispatch(authActions.setUser(res.data.data));
          }
          console.log("User profile fetched:", res.data.data);
        } else {
          toast.error(res.data.message || "Failed to fetch profile");
        }
      } catch (error) {
        console.error("Error fetching user profile:", error);
        if (error.response && error.response.status === 401) {
          toast.error("Session expired. Please login again.");
          navigate("/login");
        } else if (error.response) {
          toast.error(error.response.data?.message || "Failed to load profile");
        } else if (error.request) {
          toast.error("Cannot connect to server");
        } else {
          toast.error("An unexpected error occurred");
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchUserProfile();
  }, [backendURL, navigate, dispatch]);

  // Fetch user stats
  useEffect(() => {
    const fetchUserStats = async () => {
      if (!profile?._id) return;

      try {
        // Fetch user's blogs count
        const blogsRes = await axios.get(`${backendURL}/api/admin/blogs`, {
          withCredentials: true
        });
        
        const userBlogs = blogsRes.data.data || [];
        const userBlogsCount = userBlogs.length;
        
        // TODO: Implement these endpoints in your backend
        // For now, they remain 0 until you create the endpoints
        setStats({
          myBlogs: userBlogsCount,
          favourites: 0,  // Implement favourites endpoint
          comments: 0     // Implement comments endpoint
        });
      } catch (error) {
        console.error("Error fetching stats:", error);
        setStats({
          myBlogs: 0,
          favourites: 0,
          comments: 0
        });
      }
    };

    fetchUserStats();
  }, [profile, backendURL]);

  const handleEditProfile = () => {
    navigate("/profile/manage-account");
  };

  const handleLogout = async () => {
    try {
      await axios.post(`${backendURL}/api/auth/logout`, {}, {
        withCredentials: true
      });
      dispatch(authActions.logout());
      toast.success("Logged out successfully");
      navigate("/login");
    } catch (error) {
      console.error("Logout error:", error);
      toast.error("Failed to logout");
    }
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="container-fluid d-flex justify-content-center align-items-center" style={{ minHeight: "400px" }}>
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-3">Loading profile...</p>
        </div>
      </div>
    );
  }

  // Error state - no profile
  if (!profile) {
    return (
      <div className="container-fluid">
        <div className="alert alert-danger" role="alert">
          Failed to load profile. Please refresh the page or contact support.
        </div>
        <button className="btn btn-primary" onClick={() => window.location.reload()}>
          Refresh Page
        </button>
      </div>
    );
  }

  const statsArray = [
    {
      title: "My Blogs",
      value: stats.myBlogs,
      icon: <FaFileAlt />,
      color: "#0d6efd",
      bgColor: "#e3f2fd",
      onClick: () => navigate("/profile/my-blogs")
    },
    {
      title: "Favourites",
      value: stats.favourites,
      icon: <FaHeart />,
      color: "#dc3545",
      bgColor: "#ffe5e5",
      onClick: () => navigate("/profile/favourites")
    },
    {
      title: "Comments",
      value: stats.comments,
      icon: <FaComments />,
      color: "#198754",
      bgColor: "#e8f5e9",
      onClick: () => navigate("/profile/my-comments")
    },
  ];

  return (
    <div className="container-fluid px-2 px-md-4">
      {/* Profile Header Card */}
      <div className="card shadow border-0 rounded-4 mb-4 overflow-hidden">
        <div
          className="card-body p-4 d-flex flex-column flex-md-row align-items-center align-items-md-start gap-4"
          style={{
            background: "linear-gradient(135deg, #0d6efd, #4dabf7)",
            color: "white",
          }}
        >
          {/* Avatar */}
          <div
            className="d-flex justify-content-center align-items-center rounded-circle bg-white shadow overflow-hidden"
            style={{
              width: "90px",
              height: "90px",
              flexShrink: 0,
            }}
          >
            {profile?.userAvatar ? (
              <img
                src={profile.userAvatar}
                alt={profile.userName || "User Avatar"}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                }}
              />
            ) : (
              <FaUserCircle size={60} color="#0d6efd" />
            )}
          </div>

          {/* User Info */}
          <div className="flex-grow-1 text-center text-md-start">
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
              <div>
                <h2 className="fw-bold mb-1">
                  Welcome Back, {profile.userName || "User"}!
                </h2>
                <p className="mb-2 opacity-75">
                  Manage your blogs, favourites and profile here.
                </p>
              </div>

              <div className="d-flex gap-2">
                <button
                  onClick={handleEditProfile}
                  className="btn btn-light btn-sm rounded-pill px-3"
                  style={{
                    background: "rgba(255,255,255,0.2)",
                    backdropFilter: "blur(6px)",
                    color: "white",
                    border: "none"
                  }}
                >
                  <FaEdit className="me-1" /> Edit Profile
                </button>
                <button
                  onClick={handleLogout}
                  className="btn btn-light btn-sm rounded-pill px-3"
                  style={{
                    background: "rgba(255,255,255,0.2)",
                    backdropFilter: "blur(6px)",
                    color: "white",
                    border: "none"
                  }}
                >
                  <FaSignOutAlt className="me-1" /> Logout
                </button>
              </div>
            </div>

            {/* Email */}
            <div
              className="mt-3 px-3 py-2 rounded-3 d-inline-block"
              style={{
                background: "rgba(255,255,255,0.15)",
                backdropFilter: "blur(6px)",
              }}
            >
              <small className="d-block opacity-75">Email Address</small>
              <span className="fw-semibold">{profile.userEmail || "Not provided"}</span>
            </div>

            {/* Join Date */}
            {profile.createdAt && (
              <div
                className="mt-2 px-3 py-2 rounded-3 d-inline-block ms-md-2"
                style={{
                  background: "rgba(255,255,255,0.15)",
                  backdropFilter: "blur(6px)",
                }}
              >
                <small className="d-block opacity-75">Member Since</small>
                <span className="fw-semibold">
                  {new Date(profile.createdAt).toLocaleDateString()}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="row g-4">
        {statsArray.map((stat, index) => (
          <div className="col-md-4" key={index}>
            <div 
              className="card shadow-sm border-0 rounded-4 h-100 hover-card"
              style={{ cursor: stat.onClick ? "pointer" : "default", transition: "transform 0.3s ease" }}
              onClick={stat.onClick}
            >
              <div className="card-body d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="text-muted mb-1">{stat.title}</h6>
                  <h2 className="fw-bold mb-0">{stat.value}</h2>
                </div>
                <div
                  className="rounded-circle d-flex justify-content-center align-items-center"
                  style={{ 
                    width: "60px", 
                    height: "60px", 
                    fontSize: "1.8rem",
                    background: stat.bgColor,
                    color: stat.color
                  }}
                >
                  {stat.icon}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="card shadow-sm border-0 rounded-4 mt-4">
        <div className="card-body">
          <h4 className="mb-3">Recent Activity</h4>

          {profile.recentActivities && profile.recentActivities.length > 0 ? (
            <ul className="list-group list-group-flush">
              {profile.recentActivities.map((activity, index) => (
                <li key={index} className="list-group-item bg-transparent">
                  {activity}
                </li>
              ))}
            </ul>
          ) : (
            <div className="text-center py-4 text-muted">
              <p className="mb-0">No recent activities to show</p>
              <small>Start writing blogs to see your activity here!</small>
            </div>
          )}
        </div>
      </div>

      <style>
        {`
          .hover-card:hover {
            transform: translateY(-5px);
            box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.15) !important;
          }
          @media (max-width: 768px) {
            .container-fluid {
              padding: 0 15px;
            }
          }
        `}
      </style>
    </div>
  );
};

export default DashboardProfile;