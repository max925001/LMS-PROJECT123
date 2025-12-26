import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useGetAllCourses } from '../../api/courses/courseQueries';
import HomeLayout from '../../Layouts/HomeLayout';
import CourseCard from '../../Components/CourseCard';
import LoadingSpinner from '../../Components/ui/Loading.jsx';
import toast from 'react-hot-toast';

function CourseList() {
  const navigate = useNavigate();
  const { isLoggedIn } = useSelector((state) => state.auth);
  const { data: courseData, isLoading, isError, error } = useGetAllCourses({enabled: isLoggedIn,});

  // Optional: If you want to force login (your choice)
  useEffect(() => {
   if (!isLoggedIn) {
    toast('Please login to enroll in courses', {
      icon: 'ℹ️',              // optional info emoji/icon
      duration: 4000,
      style: {
        background: '#1e40af', // blue background for info feel
        color: '#fff',
      },
    });
    navigate('/login'); // Uncomment to force redirect
  }
  }, [isLoggedIn, navigate]);

  return (
    <HomeLayout>
      <div className="min-h-[90vh] w-full pt-12 pl-20 flex flex-col gap-10 text-white">
        <h1 className="text-center text-3xl font-semibold mb-5">
          Explore the course made by{' '}
          <span className="font-bold text-yellow-500">Industry Experts</span>
        </h1>

        {isLoading && (
          <div className="flex-grow flex items-center justify-center">
            <LoadingSpinner size="large" message="Loading amazing courses..." />
          </div>
        )}

        {isError && (
          <div className="flex flex-col items-center justify-center min-h-[50vh] text-red-500">
            <h2 className="text-2xl font-bold mb-4">Oops!</h2>
            <p>{error?.message || 'Failed to load courses'}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-6 px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700"
            >
              Retry
            </button>
          </div>
        )}

        {!isLoading && !isError && (
          <div className="mb-10 flex flex-wrap m-auto gap-14">
            {courseData?.length > 0 ? (
              courseData.map((course) => (
                <CourseCard key={course._id} data={course} />
              ))
            ) : (
              <p className="text-center text-gray-400 text-xl w-full">
                No courses available yet...
              </p>
            )}
          </div>
        )}
      </div>
    </HomeLayout>
  );
}

export default CourseList;