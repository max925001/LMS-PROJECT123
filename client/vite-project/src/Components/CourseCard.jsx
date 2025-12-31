import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useDeleteCourse, useEnrollCourse } from '../api/courses/courseQueries';
import LoadingSpinner from '../Components/ui/Loading.jsx';
import toast from 'react-hot-toast';

function CourseCard({ data ,showEnrollButton = true}) {
 
  const navigate = useNavigate();
  const { role, isLoggedIn } = useSelector((state) => state.auth);

  const { mutate: deleteCourse, isPending: isDeleting } = useDeleteCourse();
  const { mutate: enrollCourse, isPending: isEnrolling } = useEnrollCourse();

  const handleDelete = () => {
    if (!window.confirm('Are you sure you want to delete this course?')) return;
    deleteCourse(data._id);
  };

  const handleEnroll = () => {
    if (!isLoggedIn) {
      toast.error('Please login to enroll in this course');
      navigate('/login', { state: { from: location.pathname } });
      return;
    }
    enrollCourse(data._id);
  };

  // Show Delete ONLY for ADMIN
  const isAdmin = role === 'ADMIN';

  return (
    <div className="text-white w-[22rem] min-h-[460px] shadow-lg rounded-xl overflow-hidden bg-zinc-800 hover:bg-zinc-700 transition-all duration-300 flex flex-col relative">
      {/* Clickable area for course details */}
      <div
        onClick={() => navigate('/course/description/', { state: { ...data } })}
        className="flex-grow overflow-hidden rounded-t-xl cursor-pointer"
      >
        <img
          src={data?.thumbnail?.secure_url || '/placeholder-course.jpg'}
          alt={data?.title || 'Course thumbnail'}
          className="h-48 w-full object-cover transition-transform duration-500 ease-in-out group-hover:scale-105"
          loading="lazy"
          decoding="async"
        />

        <div className="p-4 space-y-3">
          <h2 className="text-xl font-bold text-yellow-500 line-clamp-2">{data?.title}</h2>
          <p className="text-gray-300 line-clamp-2 text-sm">{data?.description}</p>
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

      {/* Buttons Section - Fixed at bottom, no overflow */}
      <div className="p-4 border-t border-zinc-700 mt-auto flex flex-col gap-3">
        {/* Enroll Button - Always visible */}
       {showEnrollButton && (
         <button
          onClick={handleEnroll}
          disabled={isEnrolling}
          className={`w-full py-2.5 px-4 rounded-lg font-semibold text-sm transition-all flex items-center justify-center gap-2 ${
            isEnrolling
              ? 'bg-green-800 cursor-not-allowed'
              : 'bg-green-600 hover:bg-green-700'
          } text-white shadow-md`}
        >
          {isEnrolling ? (
            <>
              <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
              Enrolling...
            </>
          ) : (
            'Enroll Now'
          )}
        </button>
       )}

        {/* Delete Button - Only for ADMIN */}
        {isAdmin && (
          <button
            onClick={handleDelete}
            disabled={isDeleting}
            className={`w-full py-2.5 px-4 rounded-lg font-semibold text-sm transition-all flex items-center justify-center gap-2 ${
              isDeleting
                ? 'bg-red-800 cursor-not-allowed'
                : 'bg-red-600 hover:bg-red-700'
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
        )}
      </div>

      {/* Full-screen loading during deletion */}
      {isDeleting && <LoadingSpinner fullScreen size="medium" message="Deleting course..." />}
    </div>
  );
}

export default CourseCard;