import "@/styles/PrimaryButton.css"

interface PrimaryButtonProps {
    text: string;
    width?: string;
    onClick?: () => void;
    className?: string;
}

export default function PrimaryButton({ text, width, onClick, className }: PrimaryButtonProps) {
    return (
        <button
            type="button"
            className={["primary-button", className].filter(Boolean).join(" ")}
            style={{ width: width }}
            onClick={onClick}
        >
            {text}
        </button>
    )
}