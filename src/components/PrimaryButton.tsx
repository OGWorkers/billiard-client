import "@/styles/PrimaryButton.css"

interface PrimaryButtonProps {
    text: string;
    width?: string;
    onClick?: () => void;
}

export default function PrimaryButton({ text, width, onClick }: PrimaryButtonProps) {
    return (
        <button
            type="button"
            className="primary-button"
            style={{ width: width }}
            onClick={onClick}
        >
            {text}
        </button>
    )
}