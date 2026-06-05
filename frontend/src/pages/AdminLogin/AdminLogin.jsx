import { useState } from "react";
import axios from "axios";
import { useSelector, useDispatch } from "react-redux";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { authActions } from "../../store/auth";

const AdminLogin = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const backendUrl = useSelector((state) => state.prod?.link || "http://localhost:5000");
    
    const [isLoading, setIsLoading] = useState(false);
    const [inputs, setInputs] = useState({
        userEmail: "",
        userPassword: "",
    });

    const change = (e) => {
        const { name, value } = e.target;
        setInputs({ ...inputs, [name]: value });
    }

    const handleAdminLogin = async (e) => {
        e.preventDefault();
        
        // Validation
        if (!inputs.userEmail || !inputs.userPassword) {
            toast.error("Please fill in all fields");
            return;
        }
        
        setIsLoading(true);
        
        try {
            const res = await axios.post(`${backendUrl}/api/admin/admin-login`, inputs, {
                withCredentials: true,
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            if (res.data.success) {
                toast.success(res.data.message);
                // Store user in Redux
                dispatch(authActions.login(res.data.user));
                // Redirect to admin dashboard
                navigate("/admin-dashboard");
            } else {
                toast.error(res.data.message || "Login failed");
            }
        } catch (error) {
            console.error("Login error:", error);
            
            if (error.response?.status === 401) {
                toast.error("Invalid email or password");
            } else if (error.response?.status === 403) {
                toast.error("Access denied. Admin only!");
            } else if (error.response?.data?.message) {
                toast.error(error.response.data.message);
            } else if (error.code === 'ECONNABORTED') {
                toast.error("Request timeout. Server not responding.");
            } else if (error.message === 'Network Error') {
                toast.error("Cannot connect to server. Please check if backend is running.");
            } else {
                toast.error("Login failed. Please try again.");
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="container py-5">
            <div className="row justify-content-center align-items-center min-vh-100">
                <div className="col-md-8 col-lg-6">
                    <div className="card shadow-lg border-0 rounded-4">
                        <div className="card-body p-5">
                            <div className="text-center mb-4">
                                <h2 className="fw-bold text-primary">
                                    Welcome Admin
                                </h2>
                                <p className="text-muted">
                                    Login to Continue!
                                </p>
                            </div>
                            
                            <form onSubmit={handleAdminLogin}>
                                <div className="form-floating mb-3">
                                    <input
                                        type="email"
                                        value={inputs.userEmail}
                                        name="userEmail"
                                        className="form-control"
                                        id="floatingEmail"
                                        placeholder="name@example.com"
                                        onChange={change}
                                        disabled={isLoading}
                                        required
                                    />
                                    <label htmlFor="floatingEmail">Enter Your Email</label>
                                </div>
                                
                                <div className="form-floating mb-4">
                                    <input
                                        type="password"
                                        value={inputs.userPassword}
                                        name="userPassword"
                                        className="form-control"
                                        id="floatingPassword"
                                        placeholder="Password"
                                        onChange={change}
                                        disabled={isLoading}
                                        required
                                    />
                                    <label htmlFor="floatingPassword">Enter Password</label>
                                </div>
                                
                                <button
                                    type="submit"
                                    className="btn btn-primary btn-lg w-100"
                                    disabled={isLoading}
                                >
                                    {isLoading ? (
                                        <>
                                            <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                            Logging in...
                                        </>
                                    ) : (
                                        "Login"
                                    )}
                                </button>
                            </form>
                            
                            <div className="text-center mt-4">
                                <p className="text-muted">
                                    <a href="/login" className="text-decoration-none">User Login</a>
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default AdminLogin;