import { createCrudApi } from './createCrudApi'
import type { Course, CourseCreate, CourseUpdate } from '../types/course'

export const courseApi = createCrudApi<Course, CourseCreate, CourseUpdate>('courses')
