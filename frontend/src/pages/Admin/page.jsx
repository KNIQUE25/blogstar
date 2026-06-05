import { Outlet } from "react-router-dom";
import AdminSideBar from "../../components/AdminComponents/Sidebar/SideBar";

const AdminDashboard = () => {
  return (
    <div className="container-fluid py-4">
      <div className="row g-4">
        {/* Fixed Sidebar */}
        <div className="col-md-3 col-lg-2 position-relative">
          <div className="position-fixed" style={{ width: "inherit", maxWidth: "280px" }}>
            <AdminSideBar />
          </div>
        </div>
        
        {/* Scrollable Main Content */}
        <div className="col-md-9 col-lg-10 ms-auto">
          <div className="bg-light rounded-4 shadow-sm p-4" style={{ minHeight: "100vh" }}>
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;