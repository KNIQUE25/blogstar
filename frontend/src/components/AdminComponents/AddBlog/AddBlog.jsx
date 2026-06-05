import axios from "axios";
import { toast } from "react-toastify";
import { useSelector } from "react-redux";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FaUpload, FaSpinner, FaPlus } from "react-icons/fa";

const AddBlog = () => {
  const navigate = useNavigate();
  const backendUrl = useSelector((state) => state.prod.link);
  const user = useSelector((state) => state.auth?.user);

  const [blogTitle, setBlogTitle] = useState("");
  const [blogDescription, setBlogDescription] = useState("");
  const [blogContent, setBlogContent] = useState("");
  const [blogImage, setBlogImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [isLoadingCategories, setIsLoadingCategories] = useState(true);

  // Category creation modal states
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [isCreatingCategory, setIsCreatingCategory] = useState(false);

  // Check authentication on mount
  useEffect(() => {
    checkAuthAndFetchCategories();
  }, []);

  const checkAuthAndFetchCategories = async () => {
    // Check if user is logged in and is admin
    if (!user) {
      toast.error("Please login as admin to create blogs");
      navigate("/adminLogin");
      return;
    }

    if (user.userRole !== "admin") {
      toast.error("Access denied. Admin privileges required.");
      navigate("/");
      return;
    }

    await fetchCategories();
  };

  const fetchCategories = async () => {
    try {
      console.log("Fetching categories...");
      const res = await axios.get(`${backendUrl}/api/admin/categories`, {
        withCredentials: true,
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      console.log("Categories response:", res.data);
      
      if (res.data.success) {
        setCategories(res.data.data || []);
        if (res.data.data && res.data.data.length > 0) {
          setSelectedCategory(res.data.data[0]._id);
        }
      } else {
        toast.error(res.data.message || "Failed to load categories");
      }
    } catch (error) {
      console.error("Fetch categories error:", error);
      
      if (error.response?.status === 401) {
        toast.error("Session expired. Please login again.");
        navigate("/admin-login");
      } else if (error.response?.status === 403) {
        toast.error("Access denied. Admin privileges required.");
        navigate("/");
      } else {
        toast.error("Failed to load categories. Please refresh the page.");
      }
    } finally {
      setIsLoadingCategories(false);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
      if (!validTypes.includes(file.type)) {
        toast.error("Please upload a valid image (JPEG, PNG, or WEBP)");
        return;
      }
      
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Image size should be less than 5MB");
        return;
      }
      
      setBlogImage(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    
    if (!newCategoryName.trim()) {
      toast.error("Category name is required");
      return;
    }

    if (newCategoryName.trim().length < 2) {
      toast.error("Category name must be at least 2 characters");
      return;
    }

    if (newCategoryName.trim().length > 50) {
      toast.error("Category name cannot exceed 50 characters");
      return;
    }

    setIsCreatingCategory(true);

    try {
      const res = await axios.post(
        `${backendUrl}/api/admin/categories`,
        { categoryName: newCategoryName.trim() },
        { 
          withCredentials: true,
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );

      if (res.data.success) {
        toast.success(`Category "${newCategoryName.trim()}" created successfully!`);
        
        // Refresh categories list
        await fetchCategories();
        
        // Auto-select the newly created category
        setSelectedCategory(res.data.data._id);
        
        // Close modal and reset form
        setShowCategoryModal(false);
        setNewCategoryName("");
      } else {
        toast.error(res.data.message || "Failed to create category");
      }
    } catch (error) {
      console.error("Create category error:", error);
      
      if (error.response?.status === 401) {
        toast.error("Session expired. Please login again.");
        navigate("/admin-login");
      } else if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error("Something went wrong while creating the category!");
      }
    } finally {
      setIsCreatingCategory(false);
    }
  };

  const handleCreateBlog = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!blogTitle.trim()) {
      toast.error("Please enter a blog title");
      return;
    }
    
    if (!blogDescription.trim()) {
      toast.error("Please enter a blog description");
      return;
    }
    
    if (!blogContent.trim()) {
      toast.error("Please enter blog content");
      return;
    }
    
    if (!blogImage) {
      toast.error("Please select a featured image");
      return;
    }

    if (!selectedCategory) {
      toast.error("Please select a category");
      return;
    }

    setIsSubmitting(true);
    
    try {
      const formData = new FormData();
      formData.append("blogTitle", blogTitle.trim());
      formData.append("blogDescription", blogDescription.trim());
      formData.append("blogContent", blogContent.trim());
      formData.append("blogImage", blogImage);
      formData.append("category", selectedCategory);

      const res = await axios.post(`${backendUrl}/api/admin/create-blog`, formData, {
        withCredentials: true,
        headers: {
          "Content-Type": "multipart/form-data"
        }
      });

      if (res.data.success) {
        toast.success("Blog created successfully!");
        // Reset form
        setBlogTitle("");
        setBlogDescription("");
        setBlogContent("");
        setBlogImage(null);
        setImagePreview(null);
        setSelectedCategory(categories[0]?._id || "");
        navigate("/admin-dashboard/manage-blog");
      } else {
        toast.error(res.data.message || "Failed to create blog");
      }
    } catch (error) {
      console.error("Create blog error:", error);
      
      if (error.response?.status === 401) {
        toast.error("Session expired. Please login again.");
        navigate("/admin-login");
      } else if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error("Something went wrong while creating the blog!");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatCategoryName = (name) => {
    if (!name) return "";
    return name.charAt(0).toUpperCase() + name.slice(1);
  };

  return (
    <div className="px-2 px-sm-3 px-md-4 py-3 py-md-4">
      <div className="mb-4">
        <h2 className="fw-bold mb-2">Create New Blog</h2>
        <p className="text-muted">Fill in the details below to publish a new blog post.</p>
      </div>

      <form className="card border-0 shadow-sm rounded-4 p-3 p-md-4" onSubmit={handleCreateBlog}>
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
              <label className="form-label fw-semibold">Category</label>
              <div className="d-flex gap-2">
                <select
                  className="form-select form-select-lg flex-grow-1"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  required
                  disabled={isLoadingCategories}
                >
                  <option value="">-- Select a Category --</option>
                  {categories.map((category) => (
                    <option key={category._id} value={category._id}>
                      {formatCategoryName(category.categoryName)}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  className="btn btn-outline-primary btn-lg"
                  onClick={() => setShowCategoryModal(true)}
                  title="Create new category"
                  style={{ minWidth: "50px" }}
                >
                  <FaPlus />
                </button>
              </div>
              {categories.length === 0 && !isLoadingCategories && (
                <small className="text-danger d-block mt-1">
                  No categories available. Click the + button to create a category.
                </small>
              )}
              {categories.length > 0 && (
                <small className="text-muted d-block mt-1">
                  Can't find the right category? Click the + button to add a new one.
                </small>
              )}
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
                {imagePreview ? (
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="img-fluid rounded-3 mb-3"
                    style={{ maxHeight: "200px", width: "100%", objectFit: "cover" }}
                  />
                ) : (
                  <FaUpload size={40} className="text-muted mb-3" />
                )}
                <p className="text-muted mb-0">
                  {imagePreview ? "Click to change image" : "Click to upload image"}
                </p>
                <small className="text-muted">JPG, JPEG, PNG up to 5MB</small>
              </div>
              <input
                id="imageInput"
                type="file"
                className="d-none"
                accept=".jpg,.jpeg,.png,.webp"
                onChange={handleImageChange}
                required
              />
            </div>

            <div className="bg-light rounded-3 p-3">
              <h6 className="fw-bold mb-3">Publishing Tips</h6>
              <ul className="small text-muted mb-0 ps-3">
                <li>Use descriptive titles</li>
                <li>Select appropriate category</li>
                <li>Add relevant keywords</li>
                <li>Break content into sections</li>
                <li>Use high-quality images</li>
                <li>Proofread before publishing</li>
              </ul>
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
                Publishing...
              </>
            ) : (
              "Publish Blog"
            )}
          </button>
        </div>
      </form>

      {/* Create Category Modal */}
      {showCategoryModal && (
        <>
          <div
            className="modal show d-block"
            tabIndex="-1"
            style={{ backgroundColor: "rgba(0,0,0,0.5)", zIndex: 1050 }}
            onClick={() => setShowCategoryModal(false)}
          >
            <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
              <div className="modal-content rounded-4">
                <div className="modal-header border-0 pt-4 px-4">
                  <h5 className="modal-title fw-bold">
                    <FaPlus className="me-2 text-primary" />
                    Create New Category
                  </h5>
                  <button
                    type="button"
                    className="btn-close"
                    onClick={() => {
                      setShowCategoryModal(false);
                      setNewCategoryName("");
                    }}
                  ></button>
                </div>
                <form onSubmit={handleCreateCategory}>
                  <div className="modal-body px-4">
                    <div className="mb-3">
                      <label className="form-label fw-semibold">
                        Category Name
                      </label>
                      <input
                        type="text"
                        className="form-control form-control-lg"
                        placeholder="e.g., Technology, Sports, Education, Health"
                        value={newCategoryName}
                        onChange={(e) => setNewCategoryName(e.target.value)}
                        autoFocus
                        required
                      />
                      <small className="text-muted d-block mt-2">
                        <strong>Example categories:</strong> Technology, Sports, Education, Health, Travel, Food, Business, Entertainment
                      </small>
                    </div>
                    
                    <div className="alert alert-info small mb-0">
                      <strong>Note:</strong> Category names must be unique and will be stored in lowercase.
                    </div>
                  </div>
                  <div className="modal-footer border-0 pb-4 px-4">
                    <button
                      type="button"
                      className="btn btn-outline-secondary px-4"
                      onClick={() => {
                        setShowCategoryModal(false);
                        setNewCategoryName("");
                      }}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="btn btn-primary px-4"
                      disabled={isCreatingCategory}
                    >
                      {isCreatingCategory ? (
                        <>
                          <FaSpinner className="spinner-border-sm me-2" />
                          Creating...
                        </>
                      ) : (
                        <>
                          <FaPlus className="me-2" />
                          Create Category
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
          <style>{`
            body {
              overflow: hidden;
            }
          `}</style>
        </>
      )}
    </div>
  );
};

export default AddBlog;