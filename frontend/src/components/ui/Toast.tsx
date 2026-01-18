import { useEffect, useState } from "react";
import { Spinner } from "./Spinner";

type ToastType = "success" | "error" | "loading";

interface ToastProps {
    message: string;
    type: ToastType;
    isVisible: boolean;
    onClose: () => void;
}

export function Toast({ message, type, isVisible, onClose }: ToastProps) {
    const [shouldRender, setShouldRender] = useState(isVisible);

    useEffect(() => {
        if (isVisible) {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setShouldRender(true);
        } else {
            const timer = setTimeout(() => setShouldRender(false), 300); // 300ms matches animation duration
            return () => clearTimeout(timer);
        }
    }, [isVisible]);

    useEffect(() => {
        if (isVisible && type !== "loading") {
            const timer = setTimeout(() => {
                onClose();
            }, 5000);
            return () => clearTimeout(timer);
        }
    }, [isVisible, type, onClose]);

    if (!shouldRender) return null;

    const getIcon = () => {
        switch (type) {
            case "success":
                return <span className="material-symbols-outlined text-green-500">check_circle</span>;
            case "error":
                return <span className="material-symbols-outlined text-red-500">error</span>;
            case "loading":
                return <Spinner className="size-5" color="text-primary" />;
        }
    };

    const getColors = () => {
        switch (type) {
            case "success": return "border-green-500/50 bg-surface-dark";
            case "error": return "border-red-500/50 bg-black";
            case "loading": return "border-primary/50 bg-surface-dark";
        }
    };

    return (
        <div className={`fixed bottom-6 right-6 z-50 transition-all duration-300 transform ${isVisible ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"}`}>
            <div className={`flex items-center gap-3 px-4 py-3 rounded-xl border shadow-2xl shadow-black/50 max-w-sm backdrop-blur-xl ${getColors()}`}>
                <div className="flex items-center justify-center shrink-0">
                    {getIcon()}
                </div>
                <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium ${type === 'error' ? 'text-red-400' : 'text-white'}`}>
                        {message}
                    </p>
                </div>
                {type !== "loading" && (
                    <button onClick={onClose} className="ml-2 text-slate-500 hover:text-white transition-colors">
                        <span className="material-symbols-outlined text-[18px]">close</span>
                    </button>
                )}
            </div>
        </div>
    );
}
