import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, BookPlus } from "lucide-react";
import { toast } from "react-toastify";
import api from "../../api/axios";
import { DEPARTMENTS, SEMESTERS, YEARS } from "../../constants/departments";
import { BackgroundBeams } from "../ui/background-beams";
import { CardSpotlight } from "../ui/card-spotlight";
import { ShimmerButton } from "../ui/moving-border";

const inputClass =
  "h-11 w-full rounded-xl border border-zinc-800 bg-zinc-950/80 px-3.5 text-sm text-zinc-100 placeholder-zinc-500 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20";

const CreateSubjectPage = () => {
  const [name, setName] = useState("");
  const [className, setClassName] = useState("");
  const [sem, setSem] = useState("");
  const [department, setDepartment] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post("/subjects", {
        name: name.trim(),
        className,
        sem,
        department,
        description: description.trim(),
      });
      toast.success("Subject created successfully!");
      navigate("/teacher-dash");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to create subject."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-zinc-950 bg-grid-white px-4 py-10">
      <BackgroundBeams />
      <div className="relative z-10 w-full max-w-xl">
        <button
          type="button"
          onClick={() => navigate("/teacher-dash")}
          className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-zinc-400 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Dashboard</span>
        </button>

        <CardSpotlight className="p-6 sm:p-8">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-400 border border-indigo-500/30">
              <BookPlus className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-display text-xl font-bold text-white sm:text-2xl">
                Create New Subject
              </h1>
              <p className="text-xs text-zinc-400">
                A unique join code will be generated automatically.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                Subject Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Data Structures & Algorithms"
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                  Year
                </label>
                <select
                  required
                  value={className}
                  onChange={(e) => setClassName(e.target.value)}
                  className={inputClass}
                >
                  <option value="">Select Year</option>
                  {YEARS.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                  Semester
                </label>
                <select
                  required
                  value={sem}
                  onChange={(e) => setSem(e.target.value)}
                  className={inputClass}
                >
                  <option value="">Select Sem</option>
                  {SEMESTERS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                  Department
                </label>
                <select
                  required
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className={inputClass}
                >
                  <option value="">Select Dept</option>
                  {DEPARTMENTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                Description
              </label>
              <textarea
                rows={4}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Course overview, syllabus highlights, and expectations..."
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950/80 p-3.5 text-sm text-zinc-100 placeholder-zinc-500 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <ShimmerButton type="submit" disabled={loading} className="w-full">
              {loading ? "Creating Subject..." : "Create Subject"}
            </ShimmerButton>
          </form>
        </CardSpotlight>
      </div>
    </div>
  );
};

export default CreateSubjectPage;
