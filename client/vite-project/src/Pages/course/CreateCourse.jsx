// src/pages/CreateCourse.jsx  (or wherever you place it)
import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useCreateNewCourse } from "../../api/courses/courseQueries"; // Adjust path based on your structure
import HomeLayout from "../../Layouts/HomeLayout";
import LoadingSpinner from "../../Components/ui/Loading.jsx"; // Adjust path
import { AiOutlineArrowLeft } from "react-icons/ai";

function CreateCourse() {
  const navigate = useNavigate();

  // React Query mutation hook
  const { mutate: createCourse, isPending: isCreating } = useCreateNewCourse();

  const [userInput, setUserInput] = useState({
    title: "",
    category: "",
    createdBy: "",
    description: "",
    thumbnail: null,
    previewImage: "",
  });

  // Handle image upload + preview
  const handleImageLoad = (e) => {
    e.preventDefault();
    const uploadedImage = e.target.files[0];
    
    if (uploadedImage) {
      const fileReader = new FileReader();
      fileReader.readAsDataURL(uploadedImage);
      fileReader.addEventListener("load", function () {
        setUserInput({
          ...userInput,
          previewImage: this.result,
          thumbnail: uploadedImage,
        });
      });
    }
  };

  // Handle text input changes
  const handleUserInput = (e) => {
    const { name, value } = e.target;
    setUserInput({
      ...userInput,
      [name]: value,
    });
  };

  // Form submission
  const onFormSubmit = (e) => {
    e.preventDefault();

    // Basic validation
    if (
      !userInput.title.trim() ||
      !userInput.description.trim() ||
      !userInput.category.trim() ||
      !userInput.createdBy.trim() ||
      !userInput.thumbnail
    ) {
      alert("Please fill all required fields!");
      return;
    }

    const courseData = {
      title: userInput.title.trim(),
      description: userInput.description.trim(),
      category: userInput.category.trim(),
      createdBy: userInput.createdBy.trim(),
      thumbnail: userInput.thumbnail,
    };

    createCourse(courseData, {
      onSuccess: () => {
        // Reset form after success
        setUserInput({
          title: "",
          category: "",
          createdBy: "",
          description: "",
          thumbnail: null,
          previewImage: "",
        });

        // Small delay so user can see success state before redirect
       navigate('/courses')
      },
      // Note: Error handling can be added in the mutation hook if needed
    });
  };

  return (
    <HomeLayout>
      <div className="flex items-center justify-center min-h-screen bg-gray-900 text-gray-200 p-4 relative">
        <form
          onSubmit={onFormSubmit}
          className="flex flex-col gap-6 p-6 bg-gray-800 shadow-xl rounded-xl max-w-[520px] w-full sm:p-10 relative"
        >
          {/* Back Button */}
          <Link
            to="/courses"
            className="absolute top-4 left-4 text-3xl text-gray-400 hover:text-gray-200 transition-colors"
            title="Go back to courses"
          >
            <AiOutlineArrowLeft />
          </Link>

          {/* Title */}
          <h1 className="text-center text-2xl sm:text-3xl font-bold text-gray-100 mt-8">
            {isCreating ? "Creating Your Course..." : "Create New Course"}
          </h1>

          {/* Thumbnail Upload Section */}
          <div className="mt-4">
            <label
              htmlFor="image_upload"
              className={`cursor-pointer flex flex-col items-center justify-center border-2 border-dashed border-gray-600 p-6 rounded-lg hover:bg-gray-700 transition-colors ${
                isCreating ? "opacity-50 pointer-events-none" : ""
              }`}
            >
              {userInput.previewImage ? (
                <img
                  className="w-full max-h-48 object-cover rounded-md shadow-md"
                  src={userInput.previewImage}
                  alt="Course thumbnail preview"
                />
              ) : (
                <div className="text-center text-gray-400">
                  <p className="font-medium">Upload Course Thumbnail</p>
                  <p className="text-sm mt-1">Click or drag file here (jpg, jpeg, png)</p>
                </div>
              )}
            </label>
            <input
              type="file"
              id="image_upload"
              accept=".jpg,.jpeg,.png"
              className="hidden"
              onChange={handleImageLoad}
              disabled={isCreating}
            />
          </div>

          {/* Form Fields */}
          <div className="flex flex-col gap-5">
            <div className="flex flex-col">
              <label htmlFor="title" className="text-gray-300 font-medium mb-2">
                Course Title *
              </label>
              <input
                type="text"
                id="title"
                name="title"
                placeholder="Enter course title"
                className="border border-gray-600 px-4 py-3 rounded-lg bg-gray-900 focus:outline-none focus:ring-2 focus:ring-yellow-500 transition"
                value={userInput.title}
                onChange={handleUserInput}
                disabled={isCreating}
              />
            </div>

            <div className="flex flex-col">
              <label htmlFor="createdBy" className="text-gray-300 font-medium mb-2">
                Instructor Name *
              </label>
              <input
                type="text"
                id="createdBy"
                name="createdBy"
                placeholder="Enter instructor name"
                className="border border-gray-600 px-4 py-3 rounded-lg bg-gray-900 focus:outline-none focus:ring-2 focus:ring-yellow-500 transition"
                value={userInput.createdBy}
                onChange={handleUserInput}
                disabled={isCreating}
              />
            </div>

            <div className="flex flex-col">
              <label htmlFor="category" className="text-gray-300 font-medium mb-2">
                Category *
              </label>
              <input
                type="text"
                id="category"
                name="category"
                placeholder="e.g. Web Development, Python, Data Science..."
                className="border border-gray-600 px-4 py-3 rounded-lg bg-gray-900 focus:outline-none focus:ring-2 focus:ring-yellow-500 transition"
                value={userInput.category}
                onChange={handleUserInput}
                disabled={isCreating}
              />
            </div>

            <div className="flex flex-col">
              <label htmlFor="description" className="text-gray-300 font-medium mb-2">
                Description *
              </label>
              <textarea
                id="description"
                name="description"
                placeholder="Provide a brief description of the course..."
                className="border border-gray-600 px-4 py-3 rounded-lg bg-gray-900 focus:outline-none focus:ring-2 focus:ring-yellow-500 transition h-32 resize-none"
                value={userInput.description}
                onChange={handleUserInput}
                disabled={isCreating}
              />
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isCreating}
            className={`mt-4 w-full py-3 px-6 font-semibold rounded-lg transition-all ${
              isCreating
                ? "bg-yellow-700 cursor-not-allowed"
                : "bg-yellow-500 hover:bg-yellow-600 active:bg-yellow-700"
            } text-gray-900 shadow-md`}
          >
            {isCreating ? (
              <span className="flex items-center justify-center gap-3">
                <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-gray-900"></div>
                Creating Course...
              </span>
            ) : (
              "Create Course"
            )}
          </button>
        </form>

        {/* Full-screen Loading Overlay */}
        {isCreating && (
          <LoadingSpinner
            fullScreen={true}
            size="large"
            message="Creating your new course... Please wait"
          />
        )}
      </div>
    </HomeLayout>
  );
}

export default CreateCourse;