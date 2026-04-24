import { createBrowserRouter } from "react-router-dom";
import StudentLogin from "./pages/student-login";
import AdminLogin from "./pages/admin-login";
import StudentDashboard from "./pages/student-dashboard";
import Instructions from "./pages/instructions";
import ExamInterface from "./pages/exam-interface";
import AdminDashboard from "./pages/admin-dashboard";
import CreateExam from "./pages/create-exam";
import Results from "./pages/results";
import Profile from "./pages/profile";
import NotFound from "./pages/not-found";
import AdminStudents from "./pages/admin-students";
import AdminResults from "./pages/admin-results";
import AdminAnalytics from "./pages/admin-analytics";
import ManageQuestions from "./pages/manage-questions";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: StudentLogin,
  },
  {
    path: "/admin",
    Component: AdminLogin,
  },
  {
    path: "/dashboard",
    Component: StudentDashboard,
  },
  {
    path: "/instructions/:examId",
    Component: Instructions,
  },
  {
    path: "/exam/:examId",
    Component: ExamInterface,
  },
  {
    path: "/admin/dashboard",
    Component: AdminDashboard,
  },
  {
    path: "/admin/create-exam",
    Component: CreateExam,
  },
  {
    path: "/admin/students",
    Component: AdminStudents,
  },
  {
    path: "/admin/results",
    Component: AdminResults,
  },
  {
    path: "/admin/analytics",
    Component: AdminAnalytics,
  },
  {
    path: "/admin/exams/:examId/questions",
    Component: ManageQuestions,
  },
  {
    path: "/results/:examId",
    Component: Results,
  },
  {
    path: "/profile",
    Component: Profile,
  },
  {
    path: "*",
    Component: NotFound,
  },
]);