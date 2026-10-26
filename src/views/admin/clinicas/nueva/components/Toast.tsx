interface ToastProps {
  type: 'success' | 'error';
  message: string;
}

export default function Toast({ type, message }: ToastProps) {
  const isSuccess = type === 'success';

  return (
    <div
      className={`fixed top-6 right-6 z-[60] flex items-center gap-3 px-5 py-4 rounded-xl text-sm font-medium text-white shadow-lg max-w-sm ${
        isSuccess ? 'bg-teal-600' : 'bg-red-500'
      }`}
    >
      <i className={`text-lg ${isSuccess ? 'ri-checkbox-circle-line' : 'ri-error-warning-line'}`}></i>
      <span>{message}</span>
    </div>
  );
}