import React from 'react';
import { useApp } from '../context/AppContext';
import { CheckCircle, AlertTriangle, XCircle, Info as InfoIcon } from 'lucide-react';

export default function ToastStack() {
  const { toasts } = useApp();

  if (!toasts || toasts.length === 0) return null;

  const getToastStyles = (type) => {
    switch (type) {
      case 'success':
        return {
          bg: 'bg-green-50 border-green-200',
          text: 'text-green-800',
          icon: <CheckCircle className="h-5 w-5 text-success" />,
        };
      case 'warning':
        return {
          bg: 'bg-amber-50 border-amber-200',
          text: 'text-amber-800',
          icon: <AlertTriangle className="h-5 w-5 text-warning" />,
        };
      case 'danger':
        return {
          bg: 'bg-red-50 border-red-200',
          text: 'text-red-800',
          icon: <XCircle className="h-5 w-5 text-danger" />,
        };
      case 'info':
      default:
        return {
          bg: 'bg-blue-50 border-blue-200',
          text: 'text-blue-800',
          icon: <InfoIcon className="h-5 w-5 text-info" />,
        };
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full">
      {toasts.map((toast) => {
        const styles = getToastStyles(toast.type);
        return (
          <div
            key={toast.id}
            className={`flex items-start p-4 rounded-lg border shadow-lg ${styles.bg} ${styles.text} transition-all duration-200`}
          >
            <div className="flex-shrink-0 mr-3">{styles.icon}</div>
            <div className="flex-grow text-sm font-medium pr-2">{toast.message}</div>
          </div>
        );
      })}
    </div>
  );
}
