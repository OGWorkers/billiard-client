import "@/styles/PrimaryButton.css";
import { LucideIcon } from "lucide-react";

interface PrimaryButtonProps {
    width?: string;
    onClick?: () => void;
    className?: string;
    disabled?: boolean;
    icon?: LucideIcon;
}

export default function IconButton({
    width,
    onClick,
    className,
    disabled = false,
    icon,
}: PrimaryButtonProps) {
    const BtnIcon = icon;
    return (
        <button
            type="button"
            className={`custom-button icon-button ${className ?? ""} 
                `}
            style={{ width: width }}
            onClick={onClick}
            disabled={disabled}
        >
            {BtnIcon && <BtnIcon size={15} />}
        </button>
    );
}
