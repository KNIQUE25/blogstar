import { useState } from "react";
import { FaEnvelope, FaPhone, FaClock } from "react-icons/fa";
import { toast } from "react-toastify";
import axios from "axios";
import { useSelector } from "react-redux";

const Help = () => {
  const [formData, setFormData] = useState({
    subject: "",
    message: ""
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const backendLink = useSelector((state) => state.prod.link);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.subject || !formData.message) {
      toast.error("Please fill in all fields");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await axios.post(`${backendLink}/api/auth/sendSupportMessage`, formData, {
        withCredentials: true
      });
      
      if (response.data.success) {
        toast.success("Message sent successfully! We'll get back to you soon.");
        setFormData({ subject: "", message: "" });
      } else {
        toast.error(response.data.message || "Failed to send message");
      }
    } catch (error) {
      toast.error("Failed to send message. Please try again later.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const faqs = [
    {
      question: "How do I read a blog?",
      answer: "Simply click on any blog card or 'Read More' button to view the full article."
    },
    {
      question: "Can I save blogs for later?",
      answer: "Yes, you can use the favorite feature (heart icon) to bookmark blogs you like."
    },
    {
      question: "How do I manage my account?",
      answer: "Go to the 'Manage Account' section from your dashboard to update your profile details."
    },
    {
      question: "How can I write my own blog?",
      answer: "Navigate to your dashboard and click on 'Write New Blog' to start creating content."
    },
    {
      question: "I can't access a blog. What should I do?",
      answer: "Refresh the page or check your internet connection. If the issue persists, contact support."
    }
  ];

  return (
    <div className="container-fluid px-2 px-sm-3 px-md-4 py-3 py-md-4">
      <h2 className="fw-bold mb-4 text-center text-md-start">Help & Support</h2>

      <div className="row g-4">
        {/* FAQ Section */}
        <div className="col-12 col-lg-7">
          <div className="card border-0 shadow-sm">
            <div className="card-body p-3 p-md-4">
              <h5 className="fw-semibold mb-4">Frequently Asked Questions</h5>
              
              <div className="accordion" id="faqAccordion">
                {faqs.map((faq, index) => (
                  <div className="accordion-item border-0 mb-2" key={index}>
                    <h2 className="accordion-header">
                      <button
                        className="accordion-button bg-light rounded-3"
                        type="button"
                        data-bs-toggle="collapse"
                        data-bs-target={`#faq${index}`}
                        style={{ backgroundColor: "#f8f9fa" }}
                      >
                        <strong>{faq.question}</strong>
                      </button>
                    </h2>
                    <div
                      id={`faq${index}`}
                      className="accordion-collapse collapse"
                      data-bs-parent="#faqAccordion"
                    >
                      <div className="accordion-body text-muted">
                        {faq.answer}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Contact Support */}
        <div className="col-12 col-lg-5">
          <div className="card border-0 shadow-sm mb-4">
            <div className="card-body p-3 p-md-4">
              <h5 className="fw-semibold mb-4">Contact Support</h5>
              
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label fw-semibold">Subject</label>
                  <input
                    type="text"
                    name="subject"
                    className="form-control"
                    placeholder="Enter subject"
                    value={formData.subject}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label fw-semibold">Message</label>
                  <textarea
                    name="message"
                    className="form-control"
                    rows="5"
                    placeholder="Describe your issue in detail..."
                    value={formData.message}
                    onChange={handleChange}
                    required
                  ></textarea>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary w-100"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2"></span>
                      Sending...
                    </>
                  ) : (
                    <>
                      <FaEnvelope className="me-2" />
                      Send Message
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>

          {/* Support Info */}
          <div className="card border-0 shadow-sm">
            <div className="card-body p-3 p-md-4">
              <h6 className="fw-semibold mb-3">Other Ways to Reach Us</h6>
              <div className="d-flex flex-column gap-2">
                <div className="d-flex align-items-center gap-3">
                  <FaEnvelope className="text-primary" />
                  <span>support@blogapp.com</span>
                </div>
                <div className="d-flex align-items-center gap-3">
                  <FaPhone className="text-primary" />
                  <span>+1 (555) 123-4567</span>
                </div>
                <div className="d-flex align-items-center gap-3">
                  <FaClock className="text-primary" />
                  <span>Mon-Fri, 9AM - 6PM EST</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Help;