import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import HomeLayout from "../../Layouts/HomeLayout";
import LoadingSpinner from "../../Components/ui/Loading.jsx";
import {
  useGetLecturesByCourse,
  useDeleteLecture,
} from "../../api/courses/lectures";

function DisplayLecture() {
  const navigate = useNavigate();
  const { role } = useSelector((state) => state.auth);
  const location = useLocation();
  const course = location?.state;

  const courseId = course?._id;

  // Fetch lectures
  const {
    data: lectures = [],
    isLoading,
    isError,
    error,
  } = useGetLecturesByCourse(courseId);

  const { mutate: deleteLecture, isPending: isDeleting } = useDeleteLecture();

  const [currentVideo, setCurrentVideo] = useState(0);

  // Safe navigation – moved to useEffect
  useEffect(() => {
    if (!courseId) {
      navigate("/courses", { replace: true });
    }
  }, [courseId, navigate]); // dependencies: only run when courseId changes

  // Prevent rendering main content if we're about to redirect
  if (!courseId) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900">
        <LoadingSpinner message="Redirecting..." />
      </div>
    );
  }

  const handleDeleteLecture = (lectureId) => {
    if (!window.confirm("Are you sure you want to delete this lecture?")) return;

    deleteLecture(
      { courseId, lectureId },
      {
        onSuccess: () => {
          // toast is already handled in mutation
        },
      }
    );
  };

  return (
    <HomeLayout>
      <div className="min-h-[90vh] py-10 px-4 bg-gray-900 text-gray-200">
        <div className="max-w-7xl mx-auto">
          {/* Title */}
          <h1 className="text-3xl md:text-4xl font-bold text-yellow-500 mb-10 text-center">
            {course?.title || "Course Lectures"}
          </h1>

          {isLoading && (
            <div className="flex justify-center items-center py-20">
              <LoadingSpinner size="large" message="Loading lectures..." />
            </div>
          )}

          {isError && (
            <div className="bg-red-900/50 border border-red-600 text-red-200 p-6 rounded-lg text-center">
              <h2 className="text-xl font-bold mb-3">Error loading lectures</h2>
              <p>{error?.message || "Please try again later"}</p>
              <button
                onClick={() => window.location.reload()}
                className="mt-4 px-6 py-2 bg-red-600 hover:bg-red-700 rounded-md"
              >
                Retry
              </button>
            </div>
          )}

          {!isLoading && !isError && (
            <div className="grid lg:grid-cols-2 gap-8">
              {/* Video Player */}
              <div className="bg-gray-800 rounded-xl overflow-hidden shadow-2xl">
                {lectures.length > 0 ? (
                  <>
                    <video
                      src={lectures[currentVideo]?.lecture?.secure_url}
                      className="w-full aspect-video"
                      controls
                      controlsList="nodownload"
                      disablePictureInPicture
                    />
                    <div className="p-5">
                      <h2 className="text-2xl font-semibold text-yellow-500 mb-3">
                        {lectures[currentVideo]?.title}
                      </h2>
                      <p className="text-gray-300">
                        {lectures[currentVideo]?.description || "No description provided."}
                      </p>
                    </div>
                  </>
                ) : (
                  <div className="aspect-video flex items-center justify-center text-gray-400">
                    No lectures available yet
                  </div>
                )}
              </div>

              {/* Lectures List */}
              <div className="bg-gray-800 rounded-xl p-6 shadow-2xl">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-2xl font-bold text-yellow-500">Lectures</h3>

                  {role === "ADMIN" && (
                    <button
                      onClick={() =>
                        navigate("/course/addLecture", { state: { ...course } })
                      }
                      className="px-5 py-2 bg-yellow-500 hover:bg-yellow-600 text-gray-900 rounded-lg font-medium transition"
                    >
                      + Add Lecture
                    </button>
                  )}
                </div>

                {lectures.length === 0 ? (
                  <p className="text-gray-400 text-center py-10">
                    No lectures yet. {role === "ADMIN" ? "Add your first one!" : ""}
                  </p>
                ) : (
                  <ul className="space-y-3 max-h-[500px] overflow-y-auto pr-2">
                    {lectures.map((lecture, idx) => (
                      <li
                        key={lecture._id}
                        className={`p-4 rounded-lg transition-all cursor-pointer ${
                          currentVideo === idx
                            ? "bg-yellow-600/20 border-l-4 border-yellow-500"
                            : "hover:bg-gray-700"
                        }`}
                        onClick={() => setCurrentVideo(idx)}
                      >
                        <div className="flex justify-between items-center">
                          <div>
                            <span className="font-bold">Lecture {idx + 1}:</span>{" "}
                            {lecture.title}
                          </div>

                          {role === "ADMIN" && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteLecture(lecture._id);
                              }}
                              disabled={isDeleting}
                              className={`px-4 py-1.5 text-sm rounded-md ${
                                isDeleting
                                  ? "bg-gray-600 cursor-not-allowed"
                                  : "bg-red-600 hover:bg-red-700"
                              }`}
                            >
                              {isDeleting ? "Deleting..." : "Delete"}
                            </button>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </HomeLayout>
  );
}

export default DisplayLecture;