import { useSelector, useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { FaUserCircle, FaSignOutAlt, FaTachometerAlt } from "react-icons/fa";
import { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { authActions } from "../../store/auth";

const Navbar = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    
    // Safe selectors with fallback values
    const checkLoggedIn = useSelector((state) => state.auth?.isLoggedIn || false);
    const user = useSelector((state) => state.auth?.user || null);
    const backendURL = useSelector((state) => state.prod?.link || "http://localhost:5000");
    
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [profileImage, setProfileImage] = useState(null);

    // Fetch user avatar if needed
    useEffect(() => {
        if (checkLoggedIn && user?.userAvatar) {
            setProfileImage(user.userAvatar);
        }
    }, [checkLoggedIn, user]);

    const handleLogout = async () => {
        try {
            await axios.post(`${backendURL}/api/auth/logout`, {}, {
                withCredentials: true
            });
            dispatch(authActions.logout());
            toast.success("Logged out successfully");
            navigate("/");
        } catch (error) {
            console.error("Logout error:", error);
            toast.error("Failed to logout");
        }
    };

    const closeMobileMenu = () => {
        setIsMobileMenuOpen(false);
    };

    return (
        <div>
            <nav className="navbar navbar-expand-lg navbar-dark bg-dark shadow-sm py-3 sticky-top">
                <div className="container">
                    <Link className="navbar-brand fw-bold fs-3 text-info brand-logo" to="/" onClick={closeMobileMenu}>
                        DEvcOn
                    </Link>

                    <button
                        className="navbar-toggler"
                        type="button"
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                        aria-label="Toggle navigation"
                    >
                        <span className="navbar-toggler-icon"></span>
                    </button>

                    <div className={`collapse navbar-collapse ${isMobileMenuOpen ? 'show' : ''}`} id="navbarNav">
                        <ul className="navbar-nav ms-auto align-items-center gap-3">
                            <li className="nav-item">
                                <Link className="nav-link nav-hover" to="/" onClick={closeMobileMenu}>Home</Link>
                            </li>
                            <li className="nav-item">
                                <Link className="nav-link nav-hover" to="/blogs" onClick={closeMobileMenu}>All Blogs</Link>
                            </li>
                            <li className="nav-item">
                                <Link className="nav-link nav-hover" to="/categories" onClick={closeMobileMenu}>Categories</Link>
                            </li>
                            <li className="nav-item">
                                <Link className="nav-link nav-hover" to="/contact" onClick={closeMobileMenu}>Contact</Link>
                            </li>

                            {checkLoggedIn && (
                                <>
                                    {user?.userRole === "admin" && (
                                        <li className="nav-item">
                                            <Link className="nav-link nav-hover" to="/admin-dashboard" onClick={closeMobileMenu}>
                                                <FaTachometerAlt className="me-1" /> Admin
                                            </Link>
                                        </li>
                                    )}
                                    <li className="nav-item">
                                        <Link className="nav-link nav-hover d-flex align-items-center gap-2" to="/profile" onClick={closeMobileMenu}>
                                            {profileImage ? (
                                                <img src={profileImage} alt="Profile" className="rounded-circle" style={{ width: "32px", height: "32px", objectFit: "cover" }} />
                                            ) : (
                                                <FaUserCircle size={24} />
                                            )}
                                            <span>Profile</span>
                                        </Link>
                                    </li>
                                    <li className="nav-item">
                                        <button className="btn btn-outline-danger px-4 py-2 fw-semibold logout-btn d-flex align-items-center gap-2" onClick={handleLogout}>
                                            <FaSignOutAlt /> Logout
                                        </button>
                                    </li>
                                </>
                            )}

                            {!checkLoggedIn && (
                                <>
                                    <li className="nav-item">
                                        <Link className="btn btn-outline-info px-4 py-2 fw-semibold login-btn" to="/login" onClick={closeMobileMenu}>Login</Link>
                                    </li>
                                    <li className="nav-item">
                                        <Link className="btn btn-info text-dark px-4 py-2 fw-semibold signup-btn" to="/sign-up" onClick={closeMobileMenu}>Sign-Up</Link>
                                    </li>
                                </>
                            )}
                        </ul>
                    </div>
                </div>
            </nav>
            <style>{`
                .navbar { transition: all 0.3s ease; }
                .brand-logo:hover { color: #66e3ff !important; transform: scale(1.05); }
                .nav-hover { position: relative; transition: 0.3s ease; color: #ffffff !important; font-weight: 500; }
                .nav-hover:hover { color: #0dcaf0 !important; transform: translateY(-2px); }
                .nav-hover::after { content: ''; position: absolute; left: 0; bottom: -5px; width: 0%; height: 2px; background: #0dcaf0; transition: 0.3s ease; }
                .nav-hover:hover::after { width: 100%; }
                .login-btn, .signup-btn, .logout-btn { transition: 0.3s ease; border-radius: 25px; }
                .login-btn:hover, .signup-btn:hover, .logout-btn:hover { transform: translateY(-2px); }
                @media (max-width: 991px) {
                    .navbar-nav { margin-top: 1rem; text-align: center; }
                    .nav-item { width: 100%; margin: 0.5rem 0; }
                    .login-btn, .signup-btn, .logout-btn { width: 100%; justify-content: center; }
                }
            `}</style>
        </div>
    );
}

export default Navbar;