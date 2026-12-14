import { clientApi } from './_clientApi'
import type { ChatMessage } from '../types/socket'

export const listCourseMessages = async (
    courseId: number,
    signal?: AbortSignal
): Promise<ChatMessage[]> => {
    const { data } = await clientApi.get<ChatMessage[]>(`/courses/${courseId}/messages`, {
        signal
    })
    return data
}
