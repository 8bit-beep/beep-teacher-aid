import { queryOptions, useQuery, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { CLASSES, GRADES } from "@/shared/constants/grade";
import { StudentApi } from "../api";

// prefetch 직후 아코디언이 마운트될 때 같은 데이터를 다시 요청하지 않도록 짧게 fresh로 유지
const STUDENTS_BY_CLASS_STALE_TIME = 60 * 1000;

export const studentsByClassOptions = (grade: number, classNumber: number) =>
  queryOptions({
    queryKey: ["students", grade, classNumber],
    queryFn: async () => await StudentApi.getStudentByClass(grade, classNumber),
    staleTime: STUDENTS_BY_CLASS_STALE_TIME,
  });

export const useGetStudentsByClass = (grade: number, classNumber: number) => {
  return useSuspenseQuery(studentsByClassOptions(grade, classNumber));
};

/** 1~3학년 전 반 학생 목록을 백그라운드로 미리 받아 캐시에 채운다. UI에는 영향 없음. */
export const usePrefetchAllStudents = () => {
  const queryClient = useQueryClient();

  useEffect(() => {
    GRADES.forEach(grade =>
      CLASSES.forEach(classNumber => {
        void queryClient.prefetchQuery(studentsByClassOptions(grade, classNumber));
      })
    );
  }, [queryClient]);
};

export const useGetStudentsByKeyword = (keyword: string) => {
  return useQuery({
    queryKey: ["students", "search", keyword],
    queryFn: async () => await StudentApi.getStudentByKeyword(keyword),
  });
};

export const useGetStudentsByClassOptional = (grade?: number, classNumber?: number) => {
  return useQuery({
    queryKey: ["students", grade, classNumber],
    queryFn: async () => await StudentApi.getStudentByClass(grade!, classNumber!),
    enabled: grade !== undefined && classNumber !== undefined,
  });
};
