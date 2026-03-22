"use client";

import { useToast } from "@/hooks/use-toast";
import { X, CheckCircle, AlertCircle } from "lucide-react";

export function Toaster() {
  const { toasts, dismiss } = useToast();

  return (
    <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 max-w-sm w-full">
      {toasts
        .filter((t) => t.open)
        .map((toast) => (
          <div
            key={toast.id}
            className={`flex items-start gap-3 p-4 rounded-2xl shadow-lg border ${
              toast.variant === "destructive"
                ? "bg-red-50 border-red-200"
                : "bg-white border-rosa-100"
            }`}
          >
            <div className="flex-shrink-0 mt-0.5">
              {toast.variant === "destructive" ? (
                <AlertCircle className="text-red-500" size={18} />
              ) : (
                <CheckCircle className="text-green-500" size={18} />
              )}
            </div>
            <div className="flex-1">
              {toast.title && (
                <p className={`font-bold text-sm ${toast.variant === "destructive" ? "text-red-800" : "text-gray-800"}`}>
                  {toast.title}
                </p>
              )}
              {toast.description && (
                <p className={`text-xs mt-0.5 ${toast.variant === "destructive" ? "text-red-600" : "text-gray-600"}`}>
                  {toast.description}
                </p>
              )}
            </div>
            <button onClick={() => dismiss(toast.id)} className="flex-shrink-0 text-gray-400 hover:text-gray-600">
              <X size={14} />
            </button>
          </div>
        ))}
    </div>
  );
}