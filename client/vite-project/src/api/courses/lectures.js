// src/api/courses/lectures.js
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axiosInstance from "../../Helpers/axiosinstance";
import toast from "react-hot-toast";

// ─────────────────────────────────────────────────────────────
// Get all lectures for a course
// ─────────────────────────────────────────────────────────────
export const useGetLecturesByCourse = (courseId) => {
  return useQuery({
    queryKey: ["lectures", courseId],
    queryFn: async () => {
      if (!courseId) throw new Error("Course ID is required");
      const response = await axiosInstance.get(`/course/${courseId}`);
      return response.data.lectures || [];
    },
    enabled: !!courseId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    select: (data) => data || [],
  });
};

// ─────────────────────────────────────────────────────────────
// Add new lecture (multipart form)
// ─────────────────────────────────────────────────────────────
export const useAddLecture = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ courseId, title, description, lectureFile }) => {
      const formData = new FormData();
      formData.append("title", title);
      formData.append("description", description);
      formData.append("lecture", lectureFile);

      const response = await axiosInstance.post(`/course/${courseId}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      return response.data;
    },

    onSuccess: (data, variables) => {
      // Invalidate lectures list for this course
      queryClient.invalidateQueries(["lectures", variables.courseId]);
      toast.success("Lecture added successfully");
    },

    onError: (error) => {
      toast.error(error?.response?.data?.message || "Failed to add lecture");
    },
  });
};

// ─────────────────────────────────────────────────────────────
// Delete lecture
// ─────────────────────────────────────────────────────────────
export const useDeleteLecture = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ courseId, lectureId }) => {
      // Note: your backend expects query params → courseId & lectureId
      const response = await axiosInstance.delete(
        `/course?courseId=${courseId}&lectureId=${lectureId}`
      );
      return response.data;
    },

    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries(["lectures", variables.courseId]);
      toast.success("Lecture deleted successfully");
    },

    onError: (error) => {
      toast.error(error?.response?.data?.message || "Failed to delete lecture");
    },
  });
};