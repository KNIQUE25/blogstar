import { useState, useEffect } from "react";
import axios from "axios";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import { FaPlus, FaEdit, FaTrash, FaSpinner } from "react-icons/fa";

const ManageCategories = () => {
    const backendURL = useSelector((state) => state.prod.link);
    const [categories, setCategories] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null);
    const [categoryName, setCategoryName] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        setIsLoading(true);
        try {
            const res = await axios.get(`${backendURL}/api/admin/categories`, {
                withCredentials: true
            });
            if (res.data.success) {
                setCategories(res.data.data || []);
            }
        } catch (error) {
            console.error("Fetch categories error:", error);
            toast.error("Failed to load categories");
        } finally {
            setIsLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!categoryName.trim()) {
            toast.error("Category name is required");
            return;
        }

        setIsSubmitting(true);
        try {
            let res;
            if (editingCategory) {
                res = await axios.put(
                    `${backendURL}/api/admin/categories/${editingCategory._id}`,
                    { categoryName: categoryName.trim() },
                    { withCredentials: true }
                );
            } else {
                res = await axios.post(
                    `${backendURL}/api/admin/categories`,
                    { categoryName: categoryName.trim() },
                    { withCredentials: true }
                );
            }
            
            if (res.data.success) {
                toast.success(res.data.message);
                fetchCategories();
                setShowModal(false);
                setCategoryName("");
                setEditingCategory(null);
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Operation failed");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = async (category) => {
        if (window.confirm(`Delete "${category.categoryName}"?`)) {
            try {
                const res = await axios.delete(`${backendURL}/api/admin/categories/${category._id}`, {
                    withCredentials: true
                });
                if (res.data.success) {
                    toast.success("Category deleted!");
                    fetchCategories();
                }
            } catch (error) {
                toast.error(error.response?.data?.message || "Delete failed");
            }
        }
    };

    const formatName = (name) => name?.charAt(0).toUpperCase() + name?.slice(1);

    if (isLoading) {
        return (
            <div className="text-center py-5">
                <div className="spinner-border text-primary" />
            </div>
        );
    }

    return (
        <div className="px-3 px-md-4 py-4">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h2 className="fw-bold mb-1">Manage Categories</h2>
                    <p className="text-muted">Create and manage blog categories</p>
                </div>
                <button className="btn btn-primary rounded-pill px-4" onClick={() => setShowModal(true)}>
                    <FaPlus className="me-2" /> Add Category
                </button>
            </div>

            <div className="card border-0 shadow-sm rounded-4">
                <div className="card-body p-0">
                    <div className="table-responsive">
                        <table className="table table-hover align-middle mb-0">
                            <thead className="bg-light">
                                <tr><th className="ps-4">#</th><th>Name</th><th>Created</th><th className="text-center">Actions</th></tr>
                            </thead>
                            <tbody>
                                {categories.map((cat, idx) => (
                                    <tr key={cat._id}>
                                        <td className="ps-4">{idx + 1}</td>
                                        <td><span className="badge bg-primary bg-opacity-10 text-primary px-3 py-2 rounded-pill">{formatName(cat.categoryName)}</span></td>
                                        <td>{new Date(cat.createdAt).toLocaleDateString()}</td>
                                        <td className="text-center">
                                            <button className="btn btn-sm btn-outline-primary me-2 rounded-circle" onClick={() => {
                                                setEditingCategory(cat);
                                                setCategoryName(cat.categoryName);
                                                setShowModal(true);
                                            }}><FaEdit size={14} /></button>
                                            <button className="btn btn-sm btn-outline-danger rounded-circle" onClick={() => handleDelete(cat)}><FaTrash size={14} /></button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {showModal && (
                <div className="modal show d-block" style={{ backgroundColor: "rgba(0,0,0,0.5)", zIndex: 1050 }} onClick={() => setShowModal(false)}>
                    <div className="modal-dialog modal-dialog-centered" onClick={e => e.stopPropagation()}>
                        <div className="modal-content rounded-4">
                            <div className="modal-header border-0 pt-4 px-4">
                                <h5 className="modal-title fw-bold">{editingCategory ? "Edit" : "Add"} Category</h5>
                                <button type="button" className="btn-close" onClick={() => setShowModal(false)}></button>
                            </div>
                            <form onSubmit={handleSubmit}>
                                <div className="modal-body px-4">
                                    <input type="text" className="form-control form-control-lg" placeholder="Category Name" value={categoryName} onChange={e => setCategoryName(e.target.value)} autoFocus required />
                                    <small className="text-muted mt-2 d-block">Unique name (2-50 characters)</small>
                                </div>
                                <div className="modal-footer border-0 pb-4 px-4">
                                    <button type="button" className="btn btn-outline-secondary px-4" onClick={() => setShowModal(false)}>Cancel</button>
                                    <button type="submit" className="btn btn-primary px-4" disabled={isSubmitting}>
                                        {isSubmitting ? <><FaSpinner className="spinner-border-sm me-2" /> {editingCategory ? "Updating..." : "Creating..."}</> : (editingCategory ? "Update" : "Create")}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ManageCategories;