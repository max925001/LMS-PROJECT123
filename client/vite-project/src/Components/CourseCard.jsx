import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useDeleteCourse } from '../api/courses/courseQueries'; // Adjust path as needed
import LoadingSpinner from '../Components/ui/Loading.jsx'; // Your reusable spinner

function CourseCard({ data }) {
  const navigate = useNavigate();
  const { role } = useSelector((state) => state.auth);
  

  // Get the delete mutation from your existing hook
  const { mutate: deleteCourse, isPending: isDeleting } = useDeleteCourse();

  const handleDelete = () => {
    // Safety confirmation
    if (!window.confirm('Are you sure you want to delete this course?\nThis action cannot be undone.')) {
      return;
    }

    deleteCourse(data._id);
    // The hook will automatically:
    // 1. Show loading toast
    // 2. Show success/error toast
    // 3. Invalidate and refetch courses list
  };

  return (
    <div className="text-white w-[22rem] h-[438px] shadow-lg rounded-lg cursor-pointer group overflow-hidden bg-zinc-800 hover:bg-zinc-700 transition-all duration-300 relative">
      {/* Card content - clickable to course details */}
      <div
        onClick={() => navigate('/course/description/', { state: { ...data } })}
        className="overflow-hidden rounded-t-lg"
      >
        <img

          src={data?.thumbnail?.secure_url || '/placeholder-course.jpg'}
          alt={data?.title || 'Course thumbnail'}
          className="h-48 w-full object-cover transition-transform duration-500 ease-in-out group-hover:scale-105" // scale-105 instead of 110 for less overflow
          loading='lazy'
          
        />

        <div className="p-4 space-y-3">
          <h2 className="text-xl font-bold text-yellow-500 line-clamp-2">
            {data?.title}
          </h2>
          <p className="text-gray-300 line-clamp-2 text-sm">
            {data?.description}
          </p>
          <p className="font-medium">
            <span className="text-yellow-500 font-bold">Category:</span> {data?.category}
          </p>
          <p className="font-medium">
            <span className="text-yellow-500 font-bold">Lectures:</span> {data?.numberOfLectures || 0}
          </p>
          <p className="font-medium">
            <span className="text-yellow-500 font-bold">Instructor:</span> {data?.createdBy}
          </p>
        </div>
      </div>

      {/* Admin Delete Button */}
      {role === 'ADMIN' && (
        <div className="p-4 pt-2">
          <button
            onClick={handleDelete}
            disabled={isDeleting}
            className={`w-full py-2 px-4 rounded-md font-semibold text-sm transition-all flex items-center justify-center gap-2 ${
              isDeleting
                ? 'bg-red-800 cursor-not-allowed'
                : 'bg-red-600 hover:bg-red-700 active:bg-red-800'
            } text-white shadow-md`}
          >
            {isDeleting ? (
              <>
                <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
                Deleting...
              </>
            ) : (
              'Delete Course'
            )}
          </button>
        </div>
      )}

      {/* Optional: Full-screen loading overlay during deletion */}
      {isDeleting && (
        <LoadingSpinner
          fullScreen={true}
          size="medium"
          message="Deleting course..."
        />
      )}
    </div>
  );
}

export default CourseCard;