import { Route, Routes } from "react-router-dom";
import Home from "./pages/Home/page";
import MainLayout from "./Layout/MainLayout";
import OtherLayout from "./Layout/OtherLayout";
import Login from "./pages/Login/page";
import SignUp from "./pages/SignUp/page";
import Profile from "./pages/profile/page";
import BlogList from "./pages/BlogList/page";
import Contact from "./pages/Contact/page";
import DashboardProfile from "./components/Profile/DashboardProfile";
import Favourites from "./components/Profile/Favourites";
import LikedBlogs from "./components/Profile/LikedBlogs";
import Description from "./pages/Description/Description";
import Categories from "./pages/Categories/Categories";
import CategoryBlogs from "./pages/Categories/CategoryBlogs";
import AdminLogin from "./pages/AdminLogin/AdminLogin";
import AdminDashboard from "./pages/Admin/page";
import Dashboard from "./components/AdminComponents/Dashboard/Dashboard";
import AddBlog from "./components/AdminComponents/AddBlog/AddBlog";
import ManageBlogs from "./components/AdminComponents/ManageBlogs/ManageBlogs";
import UpdateBlog from "./components/AdminComponents/ManageBlogs/Update/UpdateBlog";
import ManageAccount from "./components/Profile/ManageAccount";
import Help from "./components/Profile/Help";
import ManageCategories from "./components/AdminComponents/ManageCategories/ManageCategories";
import MyBlogs from "./components/Profile/MyBlogs";
import MyComments from "./components/Profile/MyComments";
import { ToastContainer } from "react-toastify";
import 'react-toastify/dist/ReactToastify.css';
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import { useEffect } from "react";
import { authActions } from "./store/auth";

function App() {
  // Safe selector with fallback
  const backendLink = useSelector((state) => state.prod?.link || "http://localhost:5000");
  const dispatch = useDispatch();

  // Check if cookie exists
  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await axios.get(`${backendLink}/api/auth/check-cookie`, {
          withCredentials: true
        });
        if (res.data.authenticated === true) {
          dispatch(authActions.login());
        }
      } catch (error) {
        console.error("Cookie check error:", error);
      }
    };
    fetch();
  }, [backendLink, dispatch]);

  // Fetch user data
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const res = await axios.get(`${backendLink}/api/auth/getUserProfile`, {
          withCredentials: true
        });
        if (res.data && res.data.success) {
          dispatch(authActions.setUser(res.data.data));
          console.log("User data fetched:", res.data.data);
        }
      } catch (error) {
        console.error("Fetch user data error:", error);
      }
    };
    fetchUserData();
  }, [backendLink, dispatch]);

  return (
    <div>
      <ToastContainer 
        style={{ zIndex: 9999 }}
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      />
      <Routes>
        {/* Main Layout Routes (with Navbar & Footer) */}
        <Route path="/" element={<MainLayout />}>
          <Route index element={<Home />} />
          <Route path="blogs" element={<BlogList />} />
          <Route path="contact" element={<Contact />} />
          <Route path="description/:id" element={<Description />} />
          <Route path="categories" element={<Categories />} />
          <Route path="categories/:categoryId" element={<CategoryBlogs />} />

          {/* Profile Routes */}
          <Route path="profile" element={<Profile />}>
            <Route index element={<DashboardProfile />} />
            <Route path="favourites" element={<Favourites />} />
            <Route path="liked-blogs" element={<LikedBlogs />} />
            <Route path="my-blogs" element={<MyBlogs />} />
            <Route path="my-comments" element={<MyComments />} />
            <Route path="manage-account" element={<ManageAccount />} />
            <Route path="help-section" element={<Help />} />
          </Route>
        </Route>
        
        {/* Other Layout Routes (No Navbar/Footer) */}
        <Route element={<OtherLayout />}>
          <Route path="login" element={<Login />} />
          <Route path="sign-up" element={<SignUp />} />
          <Route path="admin-login" element={<AdminLogin />} />

          {/* Admin Dashboard Routes */}
          <Route path="admin-dashboard" element={<AdminDashboard />}>
            <Route index element={<Dashboard />} />
            <Route path="add-blog" element={<AddBlog />} />
            <Route path="manage-blog" element={<ManageBlogs />} />
            <Route path="update-blog/:id" element={<UpdateBlog />} />
            <Route path="categories" element={<ManageCategories />} />
          </Route>
        </Route>
      </Routes>
    </div>
  );
}

export default App;