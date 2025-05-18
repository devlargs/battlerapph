export interface CustomSelectProps {
  required: boolean;
  value: string;
  onChange: (value: string | null) => void;
  onBlur: () => void;
  name: string;
  error: string | undefined;
  disabled?: boolean;
}
