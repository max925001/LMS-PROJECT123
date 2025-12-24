import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import axiosInstance from '../../Helpers/axiosinstance'; // Adjust path if needed

// Query Key Constants (for consistency and easy invalidation)
const COURSE_QUERY_KEY = ['courses'];

// Fetch all courses
export const useGetAllCourses = () => {
  return useQuery({
    queryKey: COURSE_QUERY_KEY,
    queryFn: async () => {
      try {
        const response = await axiosInstance.get('/course');
        return response.data.courses; // Match your original return
      } catch (error) {
        toast.error(error?.response?.data?.message || 'Failed to get courses');
        throw error; // Let React Query handle error state
      }
    },
    onSuccess: () => toast.success('Courses loaded successfully'),
    onError: () => {}, // Toast handled in queryFn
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