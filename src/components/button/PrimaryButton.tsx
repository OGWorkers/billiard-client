import "@/styles/PrimaryButton.css"

interface PrimaryButtonProps {
    text: string;
    width?: string;
    onClick?: () => void;
    className?: string;
    disabled?: boolean;
}

export default function PrimaryButton({ text, width, onClick, className, disabled = false }: PrimaryButtonProps) {
    return (
        <button
            type="button"
            className={["primary-button", className].filter(Boolean).join(" ")}
            style={{ width: width }}
            onClick={onClick}
            disabled={disabled}
        >
            {text}
        </button>
    )
}