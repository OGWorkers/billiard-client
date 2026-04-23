import "@/styles/buttons/PrimaryButton.css";
import { LucideIcon } from "lucide-react";
import ButtonBase, { type ButtonClickHandler } from "./ButtonBase";

interface IconButtonProps {
    width?: string;
    onClick?: ButtonClickHandler;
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
