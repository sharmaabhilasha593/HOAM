import { Loader2 } from 'lucide-react';

const LoadingSpinner = ({ label = 'Loading data...', size = 28 }) => {
  return (
    <div className="loading-container">
      <Loader2 className="spinner-icon" size={size} />
      {label && <span className="loading-label">{label}</span>}
    </div>
  );
};

export default LoadingSpinner;
