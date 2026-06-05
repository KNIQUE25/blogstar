import SideBar from "../../components/Profile/SideBar";
import { Outlet } from "react-router-dom";

const Profile = () => {
  return (
    <div className="container my-4">
      <div className="row g-4">
        {/* Sidebar column */}
        <div className="col-md-3 col-lg-2">
          <SideBar />
        </div>

        {/* Main content column (nested routes) */}
        <div className="col-md-9 col-lg-10">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default Profile;