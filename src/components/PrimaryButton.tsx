import "@/app/styles/PrimaryButton.css"

interface PrimaryButtonProps {
    text: string;
    width?: string;
}

export default function PrimaryButton({ text, width }: PrimaryButtonProps) {
    return (
        <button
            type="button"
            className="primary-button"
            style={{ width: width }}
        >
            {text}
        </button>
    )
}