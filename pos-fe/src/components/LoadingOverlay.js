import ReactDOM from 'react-dom';

const LoadingOverlay = ({ show, message = "" }) => {
    if (!show) return null;

    return ReactDOM.createPortal(
        <div
            className="position-fixed top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center"
            style={{

                zIndex: 9000,

                backgroundColor: "rgba(255, 255, 255, 0.1)",

                backdropFilter: "none",
                cursor: "wait" 
            }}
        >
            <div className="text-center p-3 rounded-4" style={{ backgroundColor: 'rgba(255,255,255,0.8)' }}>
                <div className="spinner-border text-primary spinner-border-sm" role="status"></div>
                {message && <span className="ms-2 fw-bold small text-dark">{message}</span>}
            </div>
        </div>,
        document.body
    );
};

export default LoadingOverlay;