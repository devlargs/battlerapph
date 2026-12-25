import { useToastArea } from '#/store/useToastArea'

export function ToastHost() {
  const Area = useToastArea((state) => state.Area)
  return Area ? <Area /> : null
}
