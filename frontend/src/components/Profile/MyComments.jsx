import { useState, useEffect } from "react";
import axios from "axios";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { FaTrash, FaReply } from "react-icons/fa";

const MyComments = () => {
  const backendURL = useSelector((state) => state.prod.link);
  const [comments, setComments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    fetchMyComments();
  }, []);

  const fetchMyComments = async () => {
    try {
      // Note: You'll need to implement this endpoint in your backend
      // For now, we'll use a placeholder
      const res = await axios.get(`${backendURL}/api/auth/user/comments`, {
        withCredentials: true
      }).catch(() => ({ data: { success: true, data: [] } }));
      
      if (res.data.success) {
        setComments(res.data.data || []);
      }
    } catch (error) {
      console.error("Fetch comments error:", error);
      // Set empty array instead of showing error
      setComments([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (commentId) => {
    if (window.confirm("Are you sure you want to delete this comment?")) {
      setDeletingId(commentId);
      try {
        const res = await axios.delete(`${backendURL}/api/auth/comments/${commentId}`, {
          withCredentials: true
        }).catch(() => ({ data: { success: false } }));
        
        if (res.data.success) {
          toast.success("Comment deleted successfully!");
          fetchMyComments();
        } else {
          toast.error(res.data.message || "Failed to delete comment");
        }
      } catch (error) {
        console.error("Delete error:", error);
        toast.error("Failed to delete comment");
      } finally {
        setDeletingId(null);
      }
    }
  };

  if (isLoading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-3">Loading your comments...</p>
      </div>
    );
  }

  if (comments.length === 0) {
    return (
      <div className="text-center py-5">
        <h4 className="text-muted">No Comments Yet</h4>
        <p className="text-muted">You haven't posted any comments yet.</p>
        <Link to="/blogs" className="btn btn-primary mt-3">
          Browse Blogs
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h3 className="fw-bold mb-4">My Comments</h3>

      <div className="list-group">
        {comments.map((comment) => (
          <div key={comment._id} className="list-group-item list-group-item-action mb-3 rounded-3 shadow-sm">
            <div className="d-flex justify-content-between align-items-start">
              <div className="flex-grow-1">
                <div className="d-flex align-items-center gap-2 mb-2">
                  <strong>{comment.userName || "You"}</strong>
                  <small className="text-muted">
                    {new Date(comment.createdAt).toLocaleDateString()}
                  </small>
                  <span className="badge bg-secondary">on blog</span>
                </div>
                <p className="mb-2">{comment.content}</p>
                <Link 
                  to={`/description/${comment.blogId}`}
                  className="text-decoration-none small"
                >
                  <FaReply className="me-1" /> View Blog
                </Link>
              </div>
              <button
                onClick={() => handleDelete(comment._id)}
                disabled={deletingId === comment._id}
                className="btn btn-sm btn-outline-danger rounded-circle ms-2"
                style={{ width: "32px", height: "32px", padding: 0 }}
              >
                {deletingId === comment._id ? (
                  <div className="spinner-border spinner-border-sm" />
                ) : (
                  <FaTrash size={14} />
                )}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MyComments;