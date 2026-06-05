import { useState } from "react";
import { FaUser, FaEye, FaEyeSlash } from "react-icons/fa";
import "bootstrap/dist/css/bootstrap.min.css";
import { CiMail } from "react-icons/ci";
import axios from "axios";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

const ManageAccount = () => {
  const navigate = useNavigate();
  const backendUrl = useSelector((state) => state.prod.link);
  const [changeAvatar, setChangeAvatar] = useState(null);
  const [isPasswordLoading, setIsPasswordLoading] = useState(false);
  const [isAvatarLoading, setIsAvatarLoading] = useState(false);

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [Passwords, setPasswords] = useState({
    userPassword: "",
    newPassword: "",
    confirmPassword: ""
  });

  const [errors, setErrors] = useState({});

  // You need to define user variable or get it from Redux
  const user = useSelector((state) => state.user?.name || "User");

  const changeImage = (e) => {
    setChangeAvatar(e.target.files[0]);
  };

  const changePass = (e) => {
    const { name, value } = e.target;
    setPasswords({ ...Passwords, [name]: value });
    if (errors[name]) {
      setErrors({ ...errors, [name]: "" });
    }
  };

  const validatePasswords = () => {
    const newErrors = {};

    if (!Passwords.userPassword) {
      newErrors.userPassword = "Current password is required";
    }

    if (!Passwords.newPassword) {
      newErrors.newPassword = "New password is required";
    } else if (Passwords.newPassword.length < 6) {
      newErrors.newPassword = "Password must be at least 6 characters";
    }

    if (!Passwords.confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password";
    } else if (Passwords.newPassword !== Passwords.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();

    if (!validatePasswords()) {
      return;
    }

    setIsPasswordLoading(true);

    try {
      console.log("Attempting to change password...");

      const response = await axios.put(
        `${backendUrl}/api/auth/change-password`,
        {
          currentPassword: Passwords.userPassword,
          newPassword: Passwords.newPassword
        },
        {
          withCredentials: true,
          timeout: 15000,
          headers: {
            "Content-Type": "application/json"
          }
        }
      );

      console.log("Response received:", response.data);

      if (response && response.data) {
        if (response.data.success === true) {
          toast.success(response.data.message || "Password changed successfully!");
          setPasswords({
            userPassword: "",
            newPassword: "",
            confirmPassword: ""
          });
          setErrors({});

          setTimeout(() => {
            navigate("/profile");
          }, 2000);
        } else {
          toast.error(response.data.message || "Failed to change password");
        }
      } else {
        toast.error("Invalid response from server");
      }
    } catch (error) {
      console.error("Password change error:", error);

      if (error.code === 'ECONNABORTED') {
        toast.error("Request timeout. Server is taking too long to respond.");
      } else if (error.response) {
        console.log("Error response data:", error.response.data);
        console.log("Error status:", error.response.status);

        if (error.response.status === 401) {
          toast.error("Current password is incorrect");
        } else if (error.response.status === 404) {
          toast.error("Password change endpoint not found. Please contact support.");
        } else if (error.response.data && error.response.data.message) {
          toast.error(error.response.data.message);
        } else {
          toast.error(`Server error: ${error.response.status}`);
        }
      } else if (error.request) {
        console.log("No response received:", error.request);
        toast.error("Cannot connect to server. Please check if backend is running.");
      } else {
        toast.error("An unexpected error occurred. Please try again!");
      }
    } finally {
      setIsPasswordLoading(false);
    }
  };

  const togglePasswordVisibility = (field) => {
    if (field === 'current') setShowCurrentPassword(!showCurrentPassword);
    if (field === 'new') setShowNewPassword(!showNewPassword);
    if (field === 'confirm') setShowConfirmPassword(!showConfirmPassword);
  };

  const handleChangeAvatar = async (e) => {
     e.preventDefault();
    if (!changeAvatar) {
      toast.error("Please select an image first");
      return;
    }

    setIsAvatarLoading(true);

    try {
      const formData = new FormData();
      formData.append("avatar", changeAvatar);

      const res = await axios.put(
        `${backendUrl}/api/auth/change-avatar`,
        formData,
        {
          withCredentials: true,
          headers: {
            "Content-Type": "multipart/form-data"
          }
        }
      );
      
      console.log(res);
      if (res.data.success) {
        toast.success(res.data.message);
        setChangeAvatar(null); // Clear the selected avatar after successful upload
      } else {
        toast.error(res.data.message || "Failed to change avatar");
      }
    } catch (error) {
      console.error("Avatar change error:", error);
      if (error.response && error.response.data) {
        if (error.response.data.success === false) {
          toast.error(error.response.data.message);
        } else {
          toast.error(error.response.data.message || "Failed to change avatar");
        }
      } else {
        toast.error("Server is unreachable. Please try again later!");
      }
    } finally {
      setIsAvatarLoading(false);
    }
  };

  return (
    <div className="container py-3 py-md-4 px-2 px-md-3">
      <div className="card shadow-sm border-0 p-3 p-md-4 mb-3 mb-md-4">
        <div className="d-flex flex-column flex-md-row align-items-center gap-3 gap-md-4">
          <div className="d-flex flex-column align-items-center w-100 w-md-auto">
            <div
              className="border rounded-circle d-flex align-items-center justify-content-center overflow-hidden shadow-sm"
              style={{ width: "120px", height: "120px", background: "#f8f9fa" }}
            >
              <label
                htmlFor="imgFile"
                className="w-100 h-100 d-flex align-items-center justify-content-center"
                style={{ cursor: "pointer" }}
              >
                {changeAvatar ? (
                  <img
                    src={URL.createObjectURL(changeAvatar)}
                    alt="Avatar"
                    className="w-100 h-100"
                    style={{ objectFit: "cover" }}
                  />
                ) : (
                  <FaUser size={50} className="text-secondary" />
                )}
              </label>
            </div>
            <input
              type="file"
              id="imgFile"
              className="d-none"
              onChange={changeImage}
              accept="image/*"
            />
            <button 
              className="btn btn-primary btn-sm mt-3 w-100 w-md-auto"
              onClick={handleChangeAvatar}
              disabled={isAvatarLoading}
            >
              {isAvatarLoading ? "Changing..." : "Change Avatar"}
            </button>
          </div>

          <div className="flex-grow-1 w-100">
            <div className="p-3 rounded-3 bg-light border">
              <h4 className="mb-1 fw-bold text-center text-md-start">
                {user}
              </h4>
              <p className="mb-2 text-muted text-center text-md-start">
                Blogger • Developer
              </p>
              <div className="d-flex flex-column gap-1">
                <small className="text-muted d-flex align-items-center justify-content-center justify-content-md-start gap-2">
                  <CiMail /> victor@gmail.com
                </small>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="card shadow-sm border-0 p-3 p-md-4">
        <h5 className="mb-3 mb-md-4 fw-bold text-center text-md-start">
          Change Password
        </h5>

        <form onSubmit={handleChangePassword}>
          <div className="mb-3">
            <label htmlFor="currentPassword" className="form-label fw-semibold">
              Current Password
            </label>
            <div className="position-relative">
              <input
                type={showCurrentPassword ? "text" : "password"}
                className={`form-control ${errors.userPassword ? 'is-invalid' : ''}`}
                id="currentPassword"
                placeholder="Enter current password"
                name="userPassword"
                value={Passwords.userPassword}
                onChange={changePass}
                disabled={isPasswordLoading}
              />
              <button
                type="button"
                className="position-absolute top-50 end-0 translate-middle-y btn btn-link text-dark"
                onClick={() => togglePasswordVisibility('current')}
                style={{ paddingRight: '10px', textDecoration: 'none' }}
              >
                {showCurrentPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
            {errors.userPassword && (
              <div className="invalid-feedback d-block">{errors.userPassword}</div>
            )}
          </div>

          <div className="mb-3">
            <label htmlFor="newPassword" className="form-label fw-semibold">
              New Password
            </label>
            <div className="position-relative">
              <input
                type={showNewPassword ? "text" : "password"}
                className={`form-control ${errors.newPassword ? 'is-invalid' : ''}`}
                id="newPassword"
                placeholder="Enter new password (min. 6 characters)"
                name="newPassword"
                value={Passwords.newPassword}
                onChange={changePass}
                disabled={isPasswordLoading}
              />
              <button
                type="button"
                className="position-absolute top-50 end-0 translate-middle-y btn btn-link text-dark"
                onClick={() => togglePasswordVisibility('new')}
                style={{ paddingRight: '10px', textDecoration: 'none' }}
              >
                {showNewPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
            {errors.newPassword && (
              <div className="invalid-feedback d-block">{errors.newPassword}</div>
            )}
          </div>

          <div className="mb-4">
            <label htmlFor="confirmPassword" className="form-label fw-semibold">
              Confirm New Password
            </label>
            <div className="position-relative">
              <input
                type={showConfirmPassword ? "text" : "password"}
                className={`form-control ${errors.confirmPassword ? 'is-invalid' : ''}`}
                id="confirmPassword"
                placeholder="Confirm new password"
                name="confirmPassword"
                value={Passwords.confirmPassword}
                onChange={changePass}
                disabled={isPasswordLoading}
              />
              <button
                type="button"
                className="position-absolute top-50 end-0 translate-middle-y btn btn-link text-dark"
                onClick={() => togglePasswordVisibility('confirm')}
                style={{ paddingRight: '10px', textDecoration: 'none' }}
              >
                {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
            {errors.confirmPassword && (
              <div className="invalid-feedback d-block">{errors.confirmPassword}</div>
            )}
          </div>

          <button
            type="submit"
            className="btn btn-primary w-100"
            disabled={isPasswordLoading}
          >
            {isPasswordLoading ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                Changing...
              </>
            ) : (
              "Change Password"
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ManageAccount;