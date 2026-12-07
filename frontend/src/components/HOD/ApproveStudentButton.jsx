import React, { useState } from "react";
import { Check } from "lucide-react";
import { toast } from "react-toastify";
import api from "../../api/axios";

const ApproveStudentButton = ({ studentId, onApproved }) => {
  const [loading, setLoading] = useState(false);

  const handleApprove = async () => {
    setLoading(true);
    try {
      await api.put(`/hod/students/approve/${studentId}`, {});
      toast.success("Student approved!");
      onApproved?.();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to approve student"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleApprove}
      disabled={loading}
      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-50"
    >
      <Check className="h-3.5 w-3.5" />
      <span>{loading ? "Approving..." : "Approve"}</span>
    </button>
  );
};

export default ApproveStudentButton;
