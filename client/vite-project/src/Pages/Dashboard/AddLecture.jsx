import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAddLecture } from "../../api/courses/lectures"; // Adjust path
import HomeLayout from "../../Layouts/HomeLayout";
import { AiOutlineArrowLeft } from "react-icons/ai";
import LoadingSpinner from "../../Components/ui/Loading.jsx"; // Your reusable component

function AddLecture() {
  const navigate = useNavigate();
  const location = useLocation();
  const course = location?.state;

  const courseId = course?._id;

  const { mutate: addLecture, isPending: isAdding } = useAddLecture();

  const [userInput, setUserInput] = useState({
    title: "",
    description: "",
    lecture: null,
    videoSrc: "",
  });

  // Redirect if no course data
  useEffect(() => {
    if (!courseId) {
      toast.error("No course selected");
      navigate("/courses" );
    }
  }, [courseId, navigate]);
  

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setUserInput((prev) => ({ ...prev, [name]: value }));
  };

  const handleVideoUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Optional: Validate file type/size
    if (!file.type.startsWith("video/")) {
      toast.error("Please select a video file");
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    setUserInput((prev) => ({
      ...prev,
      lecture: file,
      videoSrc: previewUrl,
    }));

    // Cleanup preview URL on unmount/component change
    return () => URL.revokeObjectURL(previewUrl);
  };

  const onFormSubmit = (e) => {
    e.preventDefault();

    if (!userInput.title.trim() || !userInput.description.trim() || !userInput.lecture) {
      toast.error("All fields are required!");
      return;
    }

    const lectureData = {
      courseId,
      title: userInput.title.trim(),
      description: userInput.description.trim(),
      lectureFile: userInput.lecture,
    };

    addLecture(lectureData, {
      onSuccess: () => {
        toast.success("Lecture added successfully!");
        // Reset form
        setUserInput({
          title: "",
          description: "",
          lecture: null,
          videoSrc: "",
        });
        // Go back to previous page (lecture list)
        navigate(-1);
      },
      // onError already handled in mutation with toast
    });
  };

  return (
    <HomeLayout>
      <div className="min-h-[90vh] flex items-center justify-center bg-gray-900 text-white px-4 py-10">
        <div className="w-full max-w-lg bg-gray-800 rounded-xl shadow-2xl p-8 relative">
          {/* Back Button */}
          <button
            onClick={() => navigate(-1)}
            className="absolute top-6 left-6 text-3xl text-yellow-500 hover:text-yellow-400 transition"
            disabled={isAdding}
          >
            <AiOutlineArrowLeft />
          </button>

          <h1 className="text-3xl font-bold text-yellow-500 text-center mb-10">
            Add New Lecture
            <br />
            <span className="text-xl text-gray-400 mt-2 block">
              {course?.title || "Course"}
            </span>
          </h1>

          <form onSubmit={onFormSubmit} className="flex flex-col gap-6">
            {/* Title */}
            <div className="flex flex-col">
              <label className="text-gray-300 mb-2 font-medium">Lecture Title *</label>
              <input
                type="text"
                name="title"
                placeholder="Enter lecture title"
                value={userInput.title}
                onChange={handleInputChange}
                disabled={isAdding}
                className="bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-yellow-500 transition"
              />
            </div>

            {/* Description */}
            <div className="flex flex-col">
              <label className="text-gray-300 mb-2 font-medium">Description *</label>
              <textarea
                name="description"
                placeholder="Enter lecture description"
                value={userInput.description}
                onChange={handleInputChange}
                disabled={isAdding}
                rows={4}
                className="bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-yellow-500 transition resize-none"
              />
            </div>

            {/* Video Upload + Preview */}
            <div className="flex flex-col">
              <label className="text-gray-300 mb-2 font-medium">Lecture Video *</label>

              {userInput.videoSrc ? (
                <div className="relative rounded-lg overflow-hidden border border-gray-700">
                  <video
                    src={userInput.videoSrc}
                    controls
                    muted
                    controlsList="nodownload"
                    disablePictureInPicture
                    className="w-full h-56 object-cover"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setUserInput((prev) => ({ ...prev, lecture: null, videoSrc: "" }))
                    }
                    disabled={isAdding}
                    className="absolute top-2 right-2 bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded-full text-sm"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <label
                  htmlFor="lecture"
                  className={`border-2 border-dashed border-gray-600 rounded-lg h-48 flex items-center justify-center cursor-pointer hover:bg-gray-700 transition ${
                    isAdding ? "opacity-50 pointer-events-none" : ""
                  }`}
                >
                  <span className="text-gray-400 font-medium">Click to upload video (mp4, webm...)</span>
                </label>
              )}

              <input
                type="file"
                id="lecture"
                name="lecture"
                accept="video/mp4,video/webm,video/*"
                className="hidden"
                onChange={handleVideoUpload}
                disabled={isAdding}
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isAdding}
              className={`mt-4 w-full py-3 px-6 rounded-lg font-semibold transition-all flex items-center justify-center gap-3 ${
                isAdding
                  ? "bg-yellow-700 cursor-not-allowed"
                  : "bg-yellow-500 hover:bg-yellow-600"
              } text-gray-900 shadow-lg`}
            >
              {isAdding ? (
                <>
                  <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full" />
                  Adding Lecture...
                </>
              ) : (
                "Add Lecture"
              )}
            </button>
          </form>

          {/* Optional full-screen overlay during upload */}
          {isAdding && (
            <LoadingSpinner
              fullScreen
              size="large"
              message="Uploading lecture... Please wait"
            />
          )}
        </div>
      </div>
    </HomeLayout>
  );
}

export default AddLecture;