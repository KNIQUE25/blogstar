import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  FaTachometerAlt,
  FaPlusCircle,
  FaEdit,
  FaUserShield,
  FaSignOutAlt,
  FaBars,
  FaTimes,
  FaQuestionCircle,
} from "react-icons/fa";
import { useState, useEffect } from "react";
import axios from "axios";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";

const AdminSideBar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const backendURL = useSelector((state) => state.prod.link);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isTabletView, setIsTabletView] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);

  // Handle responsive breakpoints
  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      setIsTabletView(width >= 768 && width <= 1024);
      if (width > 1024) {
        setIsCollapsed(false);
      }
    };
    
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const Links = [
    {
      name: "Dashboard",
      to: "/admin-dashboard",
      icon: <FaTachometerAlt />,
    },
    {
      name: "Add Blog",
      to: "/admin-dashboard/add-blog",
      icon: <FaPlusCircle />,
    },
    {
      name: "Manage Blogs",
      to: "/admin-dashboard/manage-blog",
      icon: <FaEdit />,
    },
  ];

  const handleLogout = async () => {
    try {
      await axios.post(`${backendURL}/api/auth/logout`, {}, {
        withCredentials: true
      });
      toast.success("Logged out successfully");
      navigate("/admin-login");
    } catch (error) {
      console.error("Logout error:", error);
      toast.error("Failed to logout");
    }
  };

  const SidebarContent = ({ isCollapsedView = false }) => (
    <>
      <div className={`text-center mb-4 mb-md-5 ${isCollapsedView ? 'd-none d-xl-block' : ''}`}>
        <div 
          className="bg-primary bg-opacity-10 rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3"
          style={{ width: isCollapsedView ? "50px" : "80px", height: isCollapsedView ? "50px" : "80px", transition: "all 0.3s ease" }}
        >
          <FaUserShield size={isCollapsedView ? 25 : 40} className="text-primary" />
        </div>
        {!isCollapsedView && (
          <>
            <h5 className="fw-bold mb-1">Admin Panel</h5>
            <p className="text-muted small mb-0">Blog Management System</p>
          </>
        )}
      </div>

      <ul className="nav nav-pills flex-column gap-2">
        {Links.map((item, i) => {
          const isActive = location.pathname === item.to;

          return (
            <li className="nav-item" key={i}>
              <Link
                to={item.to}
                className="nav-link d-flex align-items-center gap-3 fw-semibold"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  if (isTabletView && !isCollapsedView) {
                    setIsCollapsed(true);
                  }
                }}
                style={{
                  padding: isCollapsedView ? "0.9rem" : "0.9rem 1rem",
                  borderRadius: "14px",
                  transition: "0.3s ease",
                  backgroundColor: isActive ? "#0d6efd" : "transparent",
                  color: isActive ? "white" : "#212529",
                  boxShadow: isActive ? "0 4px 12px rgba(13,110,253,0.25)" : "none",
                  justifyContent: isCollapsedView ? "center" : "flex-start",
                }}
                title={isCollapsedView ? item.name : ""}
              >
                <span style={{ fontSize: "1.2rem" }}>{item.icon}</span>
                {!isCollapsedView && <span>{item.name}</span>}
              </Link>
            </li>
          );
        })}
      </ul>

      <div className={`mt-auto mt-4 ${isCollapsedView ? 'd-none d-xl-block' : ''}`}>
        <div className="bg-primary bg-gradient rounded-4 p-3 mb-3 text-white">
          <FaQuestionCircle size={24} className="mb-2" />
          {!isCollapsedView && (
            <>
              <h6 className="fw-bold mb-2">Need Help?</h6>
              <p className="small mb-2">Check our documentation or contact support.</p>
            </>
          )}
          {!isCollapsedView && (
            <button className="btn btn-light btn-sm w-100 rounded-pill">
              Support Center
            </button>
          )}
        </div>

        <button
          className={`btn ${isCollapsedView ? 'btn-outline-danger' : 'btn-outline-danger'} w-100 rounded-pill py-2 d-flex align-items-center justify-content-center gap-2`}
          onClick={handleLogout}
          title={isCollapsedView ? "Logout" : ""}
        >
          <FaSignOutAlt />
          {!isCollapsedView && <span>Logout</span>}
        </button>
      </div>
    </>
  );

  // Toggle sidebar collapse for tablet view
  const toggleCollapse = () => {
    setIsCollapsed(!isCollapsed);
  };

  return (
    <>
      {/* Mobile Menu Button - Only visible on mobile */}
      <div className="d-block d-md-none position-fixed top-0 start-0 p-3" style={{ zIndex: 1000 }}>
        <button
          className="btn btn-primary rounded-circle shadow"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          style={{ width: "48px", height: "48px", fontSize: "1.2rem" }}
        >
          {isMobileMenuOpen ? <FaTimes /> : <FaBars />}
        </button>
      </div>

      {/* Tablet Collapse Toggle Button - Visible only on tablet */}
      {isTabletView && !isMobileMenuOpen && (
        <button
          className="d-none d-md-block d-xl-none position-fixed start-0 top-50 translate-middle-y btn btn-primary rounded-end shadow"
          onClick={toggleCollapse}
          style={{ 
            zIndex: 1000, 
            left: isCollapsed ? "80px" : "280px",
            transition: "left 0.3s ease",
            borderRadius: "0 8px 8px 0",
            padding: "12px 8px"
          }}
        >
          <FaBars />
        </button>
      )}

      {/* Mobile Sidebar Overlay */}
      {isMobileMenuOpen && (
        <div
          className="d-md-none position-fixed top-0 start-0 w-100 h-100 bg-dark bg-opacity-50"
          style={{ zIndex: 1040 }}
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Mobile Sidebar */}
      <div
        className={`d-md-none bg-white border-end d-flex flex-column ${
          isMobileMenuOpen ? "d-flex" : "d-none"
        }`}
        style={{
          width: "280px",
          minHeight: "100vh",
          padding: "2rem 1.5rem",
          position: "fixed",
          top: 0,
          left: 0,
          zIndex: 1045,
          transition: "transform 0.3s ease",
          transform: isMobileMenuOpen ? "translateX(0)" : "translateX(-100%)",
          boxShadow: "0 0 15px rgba(0,0,0,0.04)",
          overflowY: "auto"
        }}
      >
        <SidebarContent isCollapsedView={false} />
      </div>

      {/* Tablet/Desktop Sidebar - Collapsible */}
      <div
        className="d-none d-md-flex bg-white border-end flex-column"
        style={{
          width: isCollapsed && isTabletView ? "80px" : "280px",
          minHeight: "100vh",
          padding: isCollapsed && isTabletView ? "2rem 0.75rem" : "2rem 1.5rem",
          position: "sticky",
          top: 0,
          left: 0,
          transition: "all 0.3s ease",
          boxShadow: "0 0 15px rgba(0,0,0,0.04)",
          overflowY: "auto",
          flexShrink: 0,
        }}
      >
        <SidebarContent isCollapsedView={isCollapsed && isTabletView} />
        
        {/* Collapse/Expand Button for Tablet */}
        {isTabletView && (
          <button
            onClick={toggleCollapse}
            className="btn btn-light border rounded-circle p-0 position-absolute"
            style={{
              bottom: "20px",
              right: isCollapsed ? "-12px" : "-12px",
              width: "24px",
              height: "24px",
              fontSize: "12px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 10,
            }}
          >
            {isCollapsed ? "→" : "←"}
          </button>
        )}
      </div>

      {/* Main Content Area - Add this class to your main content */}
      <style jsx>{`
        @media (max-width: 767px) {
          .sidebar-mobile-open {
            overflow: hidden;
          }
        }
        
        @media (min-width: 768px) and (max-width: 1024px) {
          .admin-layout {
            display: flex;
            gap: 0;
          }
          
          .main-content {
            flex: 1;
            transition: margin-left 0.3s ease;
          }
        }
        
        /* Custom scrollbar for sidebar */
        .bg-white::-webkit-scrollbar {
          width: 4px;
        }
        
        .bg-white::-webkit-scrollbar-track {
          background: #f1f1f1;
        }
        
        .bg-white::-webkit-scrollbar-thumb {
          background: #888;
          border-radius: 2px;
        }
        
        .bg-white::-webkit-scrollbar-thumb:hover {
          background: #555;
        }
        
        /* Hover effects for nav links */
        .nav-link:hover {
          transform: translateX(4px);
          background-color: rgba(13, 110, 253, 0.1) !important;
        }
        
        @media (max-width: 768px) {
          .nav-link:hover {
            transform: translateX(0);
          }
        }
      `}</style>
    </>
  );
};

export default AdminSideBar;