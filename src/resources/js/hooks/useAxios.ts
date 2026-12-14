import { useCallback, useEffect, useState } from 'react'
import axios from 'axios'
import { getErrorMessage } from '../api/_clientApi'

type UseAxiosResult<T> = {
    data: T | null
    isLoading: boolean
    error: string
    reload: () => void
}

export function useAxios<T>(fetcher: (signal: AbortSignal) => Promise<T>): UseAxiosResult<T> {
    const [data, setData] = useState<T | null>(null)
    const [isLoading, setIsLoading] = useState<boolean>(true)
    const [error, setError] = useState<string>('')
    const [reloadTick, setReloadTick] = useState<number>(0)

    const reload = useCallback(() => {
        setReloadTick((current) => current + 1)
    }, [])

    useEffect(() => {
        const controller = new AbortController()
        setIsLoading(true)
        setError('')

        const run = async () => {
            try {
                const result = await fetcher(controller.signal)
                if (!controller.signal.aborted) {
                    setData(result)
                }
            } catch (err: unknown) {
                const isCanceled = axios.isCancel(err) || controller.signal.aborted
                if (!isCanceled) {
                    setError(getErrorMessage(err))
                }
            } finally {
                if (!controller.signal.aborted) {
                    setIsLoading(false)
                }
            }
        }

        void run()

        return () => {
            controller.abort()
        }
    }, [fetcher, reloadTick])

    return { data, isLoading, error, reload }
}
