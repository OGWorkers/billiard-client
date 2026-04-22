import "@/styles/PrimaryButton.css";
import { LucideIcon } from "lucide-react";
import ButtonBase from "./ButtonBase";

interface IconButtonProps {
    width?: string;
    onClick?: () => void;
    className?: string;
    disabled?: boolean;
    icon: LucideIcon;
    iconSize?: number;
}

export default function IconButton({
    width,
    onClick,
    className,
    disabled = false,
    icon,
    iconSize = 15,
}: IconButtonProps) {
    const Icon = icon;
    return (
        <ButtonBase
            width={width}
            onClick={onClick}
            className={className}
            disabled={disabled}
            variantClassName="custom-button icon-button"
        >
            <Icon size={iconSize} />
        </ButtonBase>
    );
}
