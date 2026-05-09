import { useState } from "react";
import { Link } from "react-router-dom";

const SignUp = () => {
    const [Inputs, setInputs] =useState({
        userName: "",
        userEmail: "",
        userPassword: "",
    });

    const change = (e)=>{
        const {name,value} = e.target;
        setInputs({...Inputs, [name]: value});
    }
    return (
        <div className="container py-5">
            <div className="row justify-content-center align-items-center min-vh-100">
                <div className="col-md-8 col-lg-6">
                    <div className="card shadow-lg border-0 rounded-4">
                        <div className="card-body p-5">
                            <div className="text-center mb-4">
                                <h2 className="fw-bold text-primary">
                                    Create Account
                                </h2>
                                <p className="text-muted">
                                    Join us today and start your journey
                                </p>
                            </div>
                            <form>
                                <div class="form-floating mb-3">
                                    <input 
                                        type="text" 
                                        value={Inputs.userName}
                                        name="userName"
                                        class="form-control" 
                                        id="floatingInput" 
                                        placeholder="Enter Your Name" 
                                        onChange={change}
                                        />
                                    <label for="floatingInput">Register Your Name</label>
                                </div>
                                <div class="form-floating mb-3">
                                    <input 
                                        type="email" 
                                        value={Inputs.userEmail}
                                        name="userEmail"
                                        class="form-control" 
                                        id="floatingInput" 
                                        placeholder="Enter Your Email" 
                                        onChange={change}
                                        />
                                    <label for="floatingInput">Register Your Email</label>
                                </div>
                                <div class="form-floating mb-3">
                                    <input 
                                        type="password" 
                                        value={Inputs.userPassword}
                                        name="userPassword"
                                        class="form-control" 
                                        id="floatingInput" 
                                        placeholder="Enter Your Password" 
                                        onChange={change}
                                        />
                                    <label for="floatingInput">Register Password</label>
                                </div>
                                <button
                                    type="submit"
                                    className="btn btn-primary btn-lg w-100"
                                >
                                    Sign Up
                                </button>

                            </form>
                            <div className="text-center mt-4">
                                <p className="text-muted mb-0">
                                    Already have an account?{" "}
                                    <Link className="text-decoration-none fw-semibold" to="/login">
                                        Login
                                    </Link>
                                </p>
                            </div>

                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SignUp;