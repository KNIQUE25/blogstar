import { Route, Routes } from "react-router-dom"
import Home from "./pages/Home/page"
import MainLayout from "./Layout/MainLayout"
import OtherLayout from "./Layout/OtherLayout"
import Login from "./pages/Login/page"
import SignUp from "./pages/SignUp/page"
import Profile from "./pages/profile/page"
import BlogList from "./pages/BlogList/page"


function App() {

  return (
    <div>
      <Routes>
        <Route path="/" element={<MainLayout />}>
          <Route index element={<Home />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/blogs" element={<BlogList />} />
        </Route>
        <Route element={<OtherLayout />}>
          <Route path="/login" element={<Login />} />
          <Route path="/sign-up" element={<SignUp />} />
        </Route>
      </Routes>
    </div>
  )
}

export default App
