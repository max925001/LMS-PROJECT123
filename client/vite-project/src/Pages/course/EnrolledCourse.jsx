import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useGetEnrolledCourses } from '../../api/courses/courseQueries';
import HomeLayout from '../../Layouts/HomeLayout';
import CourseCard from '../../Components/CourseCard';
import LoadingSpinner from '../../Components/ui/Loading.jsx';

function EnrolledCourse() {
  const navigate = useNavigate();
  const { data: enrolledCourses = [], isLoading, isError, error } = useGetEnrolledCourses();

  return (
    <HomeLayout>
      <div className="min-h-[90vh] w-full pt-12 pl-20 flex flex-col gap-10 text-white">
        <h1 className="text-center text-3xl font-semibold mb-5">
          My Enrolled Courses
          <span className="font-bold text-yellow-500"> - Continue Learning</span>
        </h1>

        {isLoading && (
          <div className="flex-grow flex items-center justify-center">
            <LoadingSpinner 
              size="large" 
              message="Loading your enrolled courses..." 
            />
          </div>
        )}

        {isError && (
          <div className="flex flex-col items-center justify-center min-h-[50vh] text-red-500">
            <h2 className="text-2xl font-bold mb-4">Oops!</h2>
            <p>{error?.message || 'Failed to load your enrolled courses'}</p>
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
            {enrolledCourses.length > 0 ? (
              enrolledCourses.map((course) => (
                <CourseCard key={course._id} data={course.course}  showEnrollButton = {false}/>
              ))
            ) : (
              <p className="text-center text-gray-400 text-xl w-full">
                No enrolled courses yet... Start learning today!
              </p>
            )}
          </div>
        )}
      </div>
    </HomeLayout>
  );
}

export default EnrolledCourse;