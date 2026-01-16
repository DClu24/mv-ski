/**
 * DemoButton Component
 * 
 * A reusable button for demo/recruiter presentations.
 * Visually distinct but not flashy.
 * Used to auto-fill forms and trigger actions for quick demos.
 */

interface DemoButtonProps {
  onClick: () => void;
  label?: string;
  disabled?: boolean;
  loading?: boolean;
}

export default function DemoButton({ 
  onClick, 
  label = "🚀 Run Demo Data",
  disabled = false,
  loading = false
}: DemoButtonProps) {
  return (
    <button
      className="demo-button"
      onClick={onClick}
      disabled={disabled || loading}
      title="Click to auto-fill with demo data"
    >
      {loading ? "Running..." : label}
    </button>
  );
}
