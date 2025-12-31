import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import axiosInstance from '../../Helpers/axiosinstance'; // Adjust path if needed
import { useSelector } from 'react-redux';

// Query Key Constants (for consistency and easy invalidation)
const COURSE_QUERY_KEY = ['courses'];

// Fetch all courses
export const useGetAllCourses = () => {
  const  userId  = useSelector((state) => state.auth.data._id); // Assume auth state has userId (or use email/role if no ID)

  return useQuery({
    queryKey: ['courses', userId || 'guest'], // ← Key changes with userId → separate cache per user
    queryFn: async () => {
      try {
        const response = await axiosInstance.get('/course');
        return response.data.courses;
      } catch (error) {
        toast.error(error?.response?.data?.message || 'Failed to get courses');
        throw error;
      }
    },
    enabled: !!userId, // Optional: only fetch if logged in (adjust if guests need data)
    staleTime: 5 * 60 * 1000, // 5 min cache per user
    onSuccess: () => toast.success('Courses loaded successfully'),
  });
};
// Create new course (mutation)
export const useCreateNewCourse = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data) => {
      const formData = new FormData();
      formData.append('title', data?.title);
      formData.append('description', data?.description);
      formData.append('category', data?.category);
      formData.append('createdBy', data?.createdBy);
      formData.append('thumbnail', data?.thumbnail);

      const response = await axiosInstance.post('/course', formData);
      return response.data; // Match your original return
    },
    // onMutate: () => toast.loading('Creating new course...'), // Optimistic toast
    onSuccess: () => {
      toast.success('Course created successfully');
      queryClient.invalidateQueries(COURSE_QUERY_KEY); // Auto-refetch courses
    },
    onError: (error) => toast.error(error?.response?.data?.message || 'Failed to create course'),
  });
};

// Delete course (mutation)
export const useDeleteCourse = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id) => {
      const response = await axiosInstance.delete(`/course/${id}`);
      return response.data; // Match your original return
    },
    // onMutate: () => toast.loading('Deleting course...'),
    onSuccess: () => {
      toast.success('Course deleted successfully');
      queryClient.invalidateQueries(COURSE_QUERY_KEY); // Auto-refetch courses
    },
    onError: (error) => toast.error(error?.response?.data?.message || 'Failed to delete course'),
  });
};


// Enroll in a course (mutation)
export const useEnrollCourse = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (courseId) => {
      const response = await axiosInstance.post(`/course/enroll/${courseId}`);
      return response.data;
    },

    onMutate: async (courseId) => {
      // Optimistic update: cancel ongoing queries
      await queryClient.cancelQueries({ queryKey: COURSE_QUERY_KEY });

      // Snapshot previous value
      const previousCourses = queryClient.getQueryData(COURSE_QUERY_KEY);

      // Optimistically remove the course from the list
      queryClient.setQueryData(COURSE_QUERY_KEY, (old = []) =>
        old.filter((course) => course._id !== courseId)
      );

      // Return context for rollback on error
      return { previousCourses };
    },

    onSuccess: () => {
      toast.success('Successfully enrolled in the course!');
      // Real refetch (just in case)
      queryClient.invalidateQueries(COURSE_QUERY_KEY);
      queryClient.invalidateQueries(['enrolledCourses']);
    },

    onError: (error, courseId, context) => {
      toast.error(error?.response?.data?.message || 'Failed to enroll');
      // Rollback optimistic update
      queryClient.setQueryData(COURSE_QUERY_KEY, context.previousCourses);
    },
  });
};


// Fetch user's enrolled courses
export const useGetEnrolledCourses = () => {
  return useQuery({
    queryKey: ['enrolledCourses'],
    queryFn: async () => {
      try {
        const response = await axiosInstance.get('course/getenrollcourse'); // Your backend endpoint
        return response.data.enrolledCourses ||[] ;
      } catch (error) {
        toast.error(error?.response?.data?.message || 'Failed to load enrolled courses');
        throw error;
      }
    },
    enabled: true, // Runs when component mounts (user must be logged in via auth)
    staleTime: 5 * 60 * 1000,
  });
};