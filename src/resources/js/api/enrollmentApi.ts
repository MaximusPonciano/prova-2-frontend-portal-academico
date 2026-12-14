import { clientApi } from './_clientApi'
import type { Course } from '../types/course'

export const syncMyCourses = async (courseIds: number[]): Promise<Course[]> => {
    const { data } = await clientApi.post<{ courses: Course[] }>('/me/courses', { courseIds })
    return data.courses
}

export const unenrollCourse = async (courseId: number): Promise<void> => {
    await clientApi.delete(`/me/courses/${courseId}`)
}
