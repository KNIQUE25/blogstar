import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import { FaUpload, FaSpinner } from "react-icons/fa";

const UpdateBlog = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const backendURL = useSelector((state) => state.prod.link);
  
  const [blogTitle, setBlogTitle] = useState("");
  const [blogDescription, setBlogDescription] = useState("");
  const [blogContent, setBlogContent] = useState("");
  const [blogImage, setBlogImage] = useState(null);
  const [currentImage, setCurrentImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchBlog();
  }, [id]);

  const fetchBlog = async () => {
    try {
      const res = await axios.get(`${backendURL}/api/admin/blogs/${id}`, {
        withCredentials: true
      });
      
      if (res.data.success) {
        const blog = res.data.data;
        setBlogTitle(blog.blogTitle);
        setBlogDescription(blog.blogDescription);
        setBlogContent(blog.blogContent);
        setCurrentImage(blog.blogImage);
      } else {
        toast.error("Blog not found");
        navigate("/admin-dashboard/manage-blog");
      }
    } catch (error) {
      console.error("Fetch blog error:", error);
      toast.error("Failed to load blog");
      navigate("/admin-dashboard/manage-blog");
    } finally {
      setIsLoading(false);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setBlogImage(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleUpdateBlog = async (e) => {
    e.preventDefault();
    
    if (!blogTitle || !blogDescription || !blogContent) {
      toast.error("Please fill in all fields");
      return;
    }

    setIsSubmitting(true);
    
    try {
      const formData = new FormData();
      formData.append("blogTitle", blogTitle);
      formData.append("blogDescription", blogDescription);
      formData.append("blogContent", blogContent);
      if (blogImage) {
        formData.append("blogImage", blogImage);
      }

      const res = await axios.put(`${backendURL}/api/admin/blogs/${id}`, formData, {
        withCredentials: true,
        headers: {
          "Content-Type": "multipart/form-data"
        }
      });

      if (res.data.success) {
        toast.success("Blog updated successfully!");
        navigate("/admin-dashboard/manage-blog");
      } else {
        toast.error(res.data.message || "Failed to update blog");
      }
    } catch (error) {
      console.error("Update blog error:", error);
      toast.error(error.response?.data?.message || "Something went wrong!");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: "400px" }}>
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-3">Loading blog...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="px-2 px-sm-3 px-md-4 py-3 py-md-4">
      <div className="mb-4">
        <h2 className="fw-bold mb-2">Update Blog</h2>
        <p className="text-muted">Edit your blog post details below</p>
      </div>

      <form className="card border-0 shadow-sm rounded-4 p-3 p-md-4" onSubmit={handleUpdateBlog}>
        <div className="row g-4">
          <div className="col-12 col-lg-8">
            <div className="mb-4">
              <label className="form-label fw-semibold">Blog Title</label>
              <input
                type="text"
                className="form-control form-control-lg"
                placeholder="Enter an engaging title"
                value={blogTitle}
                onChange={(e) => setBlogTitle(e.target.value)}
                required
              />
            </div>

            <div className="mb-4">
              <label className="form-label fw-semibold">Short Description</label>
              <input
                type="text"
                className="form-control"
                placeholder="Brief description (max 200 chars)"
                value={blogDescription}
                onChange={(e) => setBlogDescription(e.target.value)}
                maxLength={200}
                required
              />
              <small className="text-muted">{blogDescription.length}/200 characters</small>
            </div>

            <div className="mb-4">
              <label className="form-label fw-semibold">Blog Content</label>
              <textarea
                className="form-control"
                placeholder="Write your blog content here..."
                rows="10"
                value={blogContent}
                onChange={(e) => setBlogContent(e.target.value)}
                required
              ></textarea>
            </div>
          </div>

          <div className="col-12 col-lg-4">
            <div className="mb-4">
              <label className="form-label fw-semibold">Featured Image</label>
              <div 
                className="border rounded-3 p-4 text-center"
                style={{ cursor: "pointer", backgroundColor: "#f8f9fa" }}
                onClick={() => document.getElementById("imageInput").click()}
              >
                {imagePreview || currentImage ? (
                  <img
                    src={imagePreview || currentImage}
                    alt="Preview"
                    className="img-fluid rounded-3 mb-3"
                    style={{ maxHeight: "200px", width: "100%", objectFit: "cover" }}
                  />
                ) : (
                  <FaUpload size={40} className="text-muted mb-3" />
                )}
                <p className="text-muted mb-0">
                  {imagePreview || currentImage ? "Click to change image" : "Click to upload image"}
                </p>
                <small className="text-muted">JPG, JPEG, PNG up to 5MB</small>
              </div>
              <input
                id="imageInput"
                type="file"
                className="d-none"
                accept=".jpg,.jpeg,.png"
                onChange={handleImageChange}
              />
            </div>
          </div>
        </div>

        <div className="d-flex gap-2 justify-content-end mt-4 pt-3 border-top">
          <button
            type="button"
            className="btn btn-outline-secondary px-4"
            onClick={() => navigate("/admin-dashboard/manage-blog")}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn btn-primary px-4"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <FaSpinner className="spinner-border-sm me-2" />
                Updating...
              </>
            ) : (
              "Update Blog"
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default UpdateBlog;