import React from "react";
import { Route, Routes } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Welcome from "./components/Welcome";
import Login from "./components/Login";
import Signup from "./components/Signup";
import WaitingApproval from "./components/WaitingApproval";
import HODDash from "./components/HOD/HODDash";
import TeacherDash from "./components/Teacher/TeacherDash";
import StudentDash from "./components/Student/StudentDash";
import CreateSubjectPage from "./components/Subjects/CreateSubjectPage";
import SubjectPage from "./components/Subjects/SubjectPage";
import CreateAnnouncement from "./components/Subjects/CreateAnnouncement";
import AnnouncementDetails from "./components/Subjects/AnnouncementDetails";
import StudentSubjects from "./components/Student/StudentSubjects";
import TeacherMeetingsPage from "./components/Meetings/TeacherMeetingsPage";
import StudentMeetingsPage from "./components/Meetings/StudentMeetingsPage";
import VideoCall from "./components/Meetings/VideoCall";

function App() {
  return (
    <AuthProvider>
        <ToastContainer
          position="top-right"
          autoClose={3000}
          theme="dark"
          toastClassName="!bg-zinc-900 !text-zinc-100 !border !border-zinc-800 !rounded-xl"
        />
        <Routes>
          <Route path="/" element={<Welcome />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/waiting-approval" element={<WaitingApproval />} />

          <Route
            path="/hod-dash"
            element={
              <ProtectedRoute allowedRoles={["hod"]}>
                <HODDash />
              </ProtectedRoute>
            }
          />

          <Route
            path="/teacher-dash"
            element={
              <ProtectedRoute allowedRoles={["teacher"]}>
                <TeacherDash />
              </ProtectedRoute>
            }
          />
          <Route
            path="/create-subject"
            element={
              <ProtectedRoute allowedRoles={["teacher"]}>
                <CreateSubjectPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/create-announcement/:subjectId"
            element={
              <ProtectedRoute allowedRoles={["teacher"]}>
                <CreateAnnouncement />
              </ProtectedRoute>
            }
          />
          <Route
            path="/teacher-meetings"
            element={
              <ProtectedRoute allowedRoles={["teacher"]}>
                <TeacherMeetingsPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/student-dash"
            element={
              <ProtectedRoute allowedRoles={["student"]}>
                <StudentDash />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student-subjects/:subjectId"
            element={
              <ProtectedRoute allowedRoles={["student"]}>
                <StudentSubjects />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student-meetings"
            element={
              <ProtectedRoute allowedRoles={["student"]}>
                <StudentMeetingsPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/subjectpage/:subjectId"
            element={
              <ProtectedRoute allowedRoles={["teacher", "hod", "student"]}>
                <SubjectPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/announcement/:announcementId"
            element={
              <ProtectedRoute allowedRoles={["teacher", "student", "hod"]}>
                <AnnouncementDetails />
              </ProtectedRoute>
            }
          />
          <Route
            path="/video-call/:meetingId"
            element={
              <ProtectedRoute allowedRoles={["teacher", "student"]}>
                <VideoCall />
              </ProtectedRoute>
            }
          />
        </Routes>
    </AuthProvider>
  );
}

export default App;
